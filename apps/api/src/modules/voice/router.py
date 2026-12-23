from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fluentpilot_ai import AIOrchestrator, SpeechOrchestrator
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.ai import get_ai_orchestrator, get_speech_orchestrator
from src.core.rate_limit import limiter
from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.progress.service import record_practice
from src.modules.voice.schemas import (
    LessonOptionsResponse,
    OpeningRequest,
    OpeningResponse,
    SpeakRequest,
    SpeakResponse,
    UsageResponse,
    VoiceTurnRequest,
    VoiceTurnResponse,
)
from src.modules.voice.service import VoiceService

router = APIRouter(prefix="/voice", tags=["voice"])


@router.post("/turns", response_model=VoiceTurnResponse)
@limiter.limit("6/minute")
async def create_turn(
    request: Request,
    payload: VoiceTurnRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
    speech_orchestrator: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> VoiceTurnResponse:
    service = VoiceService(ai_orchestrator, speech_orchestrator, current_user.english_level)
    response = await service.handle_turn(payload)
    # Counts toward the practice streak; a turn where nothing was heard doesn't.
    if response.transcript.strip():
        await record_practice(db, current_user.id, "speaking")
    return response


@router.get("/lessons", response_model=LessonOptionsResponse)
async def lesson_options(current_user: User = Depends(get_current_user)) -> LessonOptionsResponse:
    return VoiceService.lesson_options()


@router.post("/opening", response_model=OpeningResponse)
@limiter.limit("6/minute")
async def open_lesson(
    request: Request,
    payload: OpeningRequest,
    current_user: User = Depends(get_current_user),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
    speech_orchestrator: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> OpeningResponse:
    service = VoiceService(ai_orchestrator, speech_orchestrator, current_user.english_level)
    return await service.open_lesson(payload.scenario, payload.focus_words)


@router.post("/speak", response_model=SpeakResponse)
@limiter.limit("30/minute")
async def speak(
    request: Request,
    payload: SpeakRequest,
    current_user: User = Depends(get_current_user),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
    speech_orchestrator: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> SpeakResponse:
    return await VoiceService(ai_orchestrator, speech_orchestrator).speak(payload.text)


@router.get("/usage", response_model=UsageResponse)
async def get_usage(
    current_user: User = Depends(get_current_user),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
    speech_orchestrator: SpeechOrchestrator = Depends(get_speech_orchestrator),
) -> UsageResponse:
    """Rate-limit state as of each provider's most recent call this server run.

    Reads in-memory state only (no external API calls), so it's safe to poll
    freely. Fields are null until the relevant provider/operation has been
    used at least once.
    """
    return VoiceService(ai_orchestrator, speech_orchestrator).get_usage()
