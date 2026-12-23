import base64
import uuid

from fastapi import HTTPException, status
from fluentpilot_ai import SpeechOrchestrator
from fluentpilot_ai.exceptions import AllProvidersFailedError
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.drills.models import PronunciationAttempt
from src.modules.drills.schemas import (
    ProgressResponse,
    ScoreRequest,
    ScoreResponse,
    SentenceProgress,
    WordResult,
)


class DrillService:
    def __init__(self, db: AsyncSession, speech: SpeechOrchestrator, user_id: uuid.UUID) -> None:
        self._db = db
        self._speech = speech
        self._user_id = user_id

    async def score(self, payload: ScoreRequest) -> ScoreResponse:
        try:
            audio = base64.b64decode(payload.audio_base64, validate=True)
        except Exception as exc:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY, "audio_base64 is not valid base64."
            ) from exc
        try:
            result = await self._speech.score_pronunciation(audio, payload.text)
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Pronunciation scoring is unavailable."
            ) from exc

        response = ScoreResponse(
            score=result.score,
            transcript=result.transcript,
            words=[WordResult(word=w.word, heard=w.heard, score=w.score) for w in result.words],
        )
        # Nothing heard is a microphone problem, not a score worth keeping.
        if payload.drill_id and payload.text and result.transcript:
            self._db.add(
                PronunciationAttempt(
                    user_id=self._user_id,
                    drill_id=payload.drill_id,
                    sentence=payload.text,
                    score=result.score,
                )
            )
            await self._db.commit()
            response.best = await self._db.scalar(
                select(func.max(PronunciationAttempt.score)).where(
                    PronunciationAttempt.user_id == self._user_id,
                    PronunciationAttempt.drill_id == payload.drill_id,
                    PronunciationAttempt.sentence == payload.text,
                )
            )
        return response

    async def progress(self) -> ProgressResponse:
        attempts = await self._db.scalars(
            select(PronunciationAttempt)
            .where(PronunciationAttempt.user_id == self._user_id)
            .order_by(PronunciationAttempt.created_at)
        )
        stats: dict[tuple[str, str], SentenceProgress] = {}
        for a in attempts:
            key = (a.drill_id, a.sentence)
            if key in stats:
                s = stats[key]
                s.best, s.last, s.attempts = max(s.best, a.score), a.score, s.attempts + 1
            else:
                stats[key] = SentenceProgress(
                    drill_id=a.drill_id, sentence=a.sentence, best=a.score, last=a.score, attempts=1
                )
        return ProgressResponse(sentences=list(stats.values()))
