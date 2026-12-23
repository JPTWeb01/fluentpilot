from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fluentpilot_ai import AIOrchestrator
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.ai import get_ai_orchestrator
from src.core.rate_limit import limiter
from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.progress.service import record_practice
from src.modules.writing.schemas import WritingCheckRequest, WritingFeedback
from src.modules.writing.service import WritingService

router = APIRouter(prefix="/writing", tags=["writing"])


@router.post("/check", response_model=WritingFeedback)
@limiter.limit("6/minute")
async def check_writing(
    request: Request,
    payload: WritingCheckRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
    ai_orchestrator: AIOrchestrator = Depends(get_ai_orchestrator),
) -> WritingFeedback:
    feedback = await WritingService(ai_orchestrator).check(payload, current_user.english_level)
    if feedback.score is not None:
        await record_practice(db, current_user.id, "writing")
    return feedback
