from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.rate_limit import limiter
from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.progress.schemas import ActivityResponse, PracticeRequest
from src.modules.progress.service import activity, record_practice

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/activity", response_model=ActivityResponse)
async def practice_activity(
    db: Annotated[AsyncSession, Depends(get_db)],
    days: Annotated[int, Query(ge=1, le=365)] = 90,
    current_user: User = Depends(get_current_user),
) -> ActivityResponse:
    return await activity(db, current_user.id, days)


@router.post("/practice", status_code=status.HTTP_204_NO_CONTENT)
@limiter.limit("30/minute")
async def report_practice(
    request: Request,
    payload: PracticeRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
) -> Response:
    """Records practice checked in the browser, such as a finished dictation."""
    await record_practice(db, current_user.id, payload.kind)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
