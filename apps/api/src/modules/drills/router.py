from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fluentpilot_ai import SpeechOrchestrator
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.ai import get_speech_orchestrator
from src.core.rate_limit import limiter
from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.drills.schemas import ProgressResponse, ScoreRequest, ScoreResponse
from src.modules.drills.service import DrillService

router = APIRouter(prefix="/drills", tags=["drills"])


@router.post("/score", response_model=ScoreResponse)
@limiter.limit("15/minute")
async def score_reading(
    request: Request,
    payload: ScoreRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
    speech: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> ScoreResponse:
    """Grade how clearly the learner read ``text`` aloud (local Whisper, no quota)."""
    return await DrillService(db, speech, current_user.id).score(payload)


@router.get("/progress", response_model=ProgressResponse)
async def drill_progress(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
    speech: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> ProgressResponse:
    return await DrillService(db, speech, current_user.id).progress()
