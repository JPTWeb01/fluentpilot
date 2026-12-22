import uuid
from datetime import UTC, datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from src.db.base import Base


def _utcnow() -> datetime:
    return datetime.now(UTC)


class StudyWord(Base):
    """A word the learner is studying, with its spaced-repetition schedule."""

    __tablename__ = "study_words"
    __table_args__ = (UniqueConstraint("user_id", "word", name="uq_study_words_user_word"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    # Stored lower-case, so "Schedule" and "schedule" are one word.
    word: Mapped[str] = mapped_column(String(40), nullable=False)
    meaning: Mapped[str] = mapped_column(String(300), nullable=False)
    example: Mapped[str] = mapped_column(String(300), nullable=False, default="")
    # Where it came from: a word set id, "practice" or "own".
    source: Mapped[str] = mapped_column(String(40), nullable=False)
    # 0 = new; each step up means a longer gap before the next review.
    stage: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    reviews: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    lapses: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, nullable=False
    )
