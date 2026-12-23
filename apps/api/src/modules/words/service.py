import re
import uuid
from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.progress.service import record_practice
from src.modules.words.models import StudyWord
from src.modules.words.schedule import LEARNED_STAGE, next_review
from src.modules.words.schemas import (
    AddWordRequest,
    ReviewRequest,
    WordListResponse,
    WordResponse,
)

# Plenty for years of study; stops a runaway client filling the table.
MAX_WORDS = 3000


def _key(word: str) -> str:
    return re.sub(r"\s+", " ", word.strip().lower())


def _aware(moment: datetime) -> datetime:
    # SQLite (tests) hands back naive datetimes; they are stored as UTC.
    return moment if moment.tzinfo else moment.replace(tzinfo=UTC)


def _response(w: StudyWord) -> WordResponse:
    return WordResponse(
        id=w.id,
        word=w.word,
        meaning=w.meaning,
        example=w.example,
        source=w.source,
        stage=w.stage,
        due_at=_aware(w.due_at),
        reviews=w.reviews,
        lapses=w.lapses,
        learned=w.stage >= LEARNED_STAGE,
    )


class WordService:
    def __init__(self, db: AsyncSession, user_id: uuid.UUID) -> None:
        self._db = db
        self._user_id = user_id

    async def list(self) -> WordListResponse:
        words = list(
            await self._db.scalars(
                select(StudyWord)
                .where(StudyWord.user_id == self._user_id)
                .order_by(StudyWord.due_at, StudyWord.word)
            )
        )
        now = datetime.now(UTC)
        return WordListResponse(
            words=[_response(w) for w in words],
            due=sum(1 for w in words if _aware(w.due_at) <= now),
            learned=sum(1 for w in words if w.stage >= LEARNED_STAGE),
        )

    async def add(self, payload: AddWordRequest) -> tuple[WordResponse, bool]:
        """Add a word; returns it and whether it was new. Adding it again keeps its progress."""
        word = _key(payload.word)
        existing = await self._db.scalar(
            select(StudyWord).where(StudyWord.user_id == self._user_id, StudyWord.word == word)
        )
        if existing:
            return _response(existing), False
        count = await self._db.scalar(
            select(func.count()).select_from(StudyWord).where(StudyWord.user_id == self._user_id)
        )
        if (count or 0) >= MAX_WORDS:
            raise HTTPException(status.HTTP_409_CONFLICT, "Your word list is full.")
        study_word = StudyWord(
            user_id=self._user_id,
            word=word,
            meaning=payload.meaning,
            example=payload.example,
            source=payload.source,
            due_at=datetime.now(UTC),
        )
        self._db.add(study_word)
        await self._db.commit()
        return _response(study_word), True

    async def review(self, word_id: uuid.UUID, payload: ReviewRequest) -> WordResponse:
        study_word = await self._get(word_id)
        now = datetime.now(UTC)
        result = next_review(study_word.stage, payload.grade, now)
        study_word.stage = result.stage
        study_word.due_at = result.due_at
        study_word.reviews += 1
        study_word.lapses += int(result.forgotten)
        study_word.last_reviewed_at = now
        await self._db.commit()
        await record_practice(self._db, self._user_id, "review")
        return _response(study_word)

    async def delete(self, word_id: uuid.UUID) -> None:
        await self._db.delete(await self._get(word_id))
        await self._db.commit()

    async def _get(self, word_id: uuid.UUID) -> StudyWord:
        study_word = await self._db.get(StudyWord, word_id)
        # Someone else's word is reported as missing, not forbidden.
        if study_word is None or study_word.user_id != self._user_id:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Word not found.")
        return study_word
