import logging
from dataclasses import asdict

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fluentpilot_ai import AIOrchestrator, SpeechOrchestrator
from redis.asyncio import Redis
from redis.exceptions import RedisError

from src.core.ai import get_ai_orchestrator, get_speech_orchestrator
from src.core.usage import get_redis, read_usage
from src.deps import get_current_user
from src.modules.auth.models import User
from src.modules.usage.schemas import DayUsageOut, UsageReport, UsageRowOut
from src.modules.voice.service import VoiceService

logger = logging.getLogger("fluentpilot.usage")

router = APIRouter(prefix="/usage", tags=["usage"])


@router.get("", response_model=UsageReport)
async def get_usage_report(
    days: int = Query(7, ge=1, le=31),
    tz_offset_minutes: int = Query(
        0, ge=-14 * 60, le=14 * 60, description="Viewer's offset from UTC, e.g. -300 for UTC-5."
    ),
    current_user: User = Depends(get_current_user),
    redis: Redis = Depends(get_redis),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
    speech_orchestrator: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> UsageReport:
    """AI and speech requests per local day (all users of this server), plus
    each provider's remaining quota as of its most recent call."""
    try:
        history = await read_usage(redis, days=days, tz_offset_minutes=tz_offset_minutes)
    except RedisError as exc:
        logger.warning("usage_read_failed error=%s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Usage data is unavailable right now (Redis is not reachable).",
        ) from exc

    limits = VoiceService(ai_orchestrator, speech_orchestrator).get_usage().providers
    return UsageReport(
        days=[
            DayUsageOut(date=day.date, rows=[UsageRowOut(**asdict(row)) for row in day.rows])
            for day in history
        ],
        limits=limits,
    )
