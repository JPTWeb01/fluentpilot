from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.progress.schemas import ActivityResponse
from src.modules.progress.service import activity

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/activity", response_model=ActivityResponse)
async def practice_activity(
    db: Annotated[AsyncSession, Depends(get_db)],
    days: Annotated[int, Query(ge=1, le=365)] = 90,
    current_user: User = Depends(get_current_user),
) -> ActivityResponse:
    return await activity(db, current_user.id, days)
