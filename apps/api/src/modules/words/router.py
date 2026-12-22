import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.rate_limit import limiter
from src.deps import get_current_user, get_db
from src.modules.auth.models import User
from src.modules.words.schemas import (
    AddWordRequest,
    ReviewRequest,
    WordListResponse,
    WordResponse,
)
from src.modules.words.service import WordService

router = APIRouter(prefix="/words", tags=["words"])


@router.get("", response_model=WordListResponse)
async def list_words(
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
) -> WordListResponse:
    return await WordService(db, current_user.id).list()


@router.post("", response_model=WordResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("120/minute")
async def add_word(
    request: Request,
    response: Response,
    payload: AddWordRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
) -> WordResponse:
    """Add a study word. A word already on the list keeps its progress (200)."""
    word, created = await WordService(db, current_user.id).add(payload)
    if not created:
        response.status_code = status.HTTP_200_OK
    return word


@router.post("/{word_id}/review", response_model=WordResponse)
@limiter.limit("120/minute")
async def review_word(
    request: Request,
    word_id: uuid.UUID,
    payload: ReviewRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
) -> WordResponse:
    return await WordService(db, current_user.id).review(word_id, payload)


@router.delete("/{word_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_word(
    word_id: uuid.UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: User = Depends(get_current_user),
) -> None:
    await WordService(db, current_user.id).delete(word_id)
