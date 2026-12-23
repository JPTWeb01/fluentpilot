import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.drills.models import PronunciationAttempt
from src.modules.progress.models import PracticeEvent
from src.modules.progress.schemas import ActivityItem, ActivityResponse

# Enough for months of daily practice; the page only charts recent weeks.
MAX_ITEMS = 10_000


def _aware(moment: datetime) -> datetime:
    # SQLite (tests) hands back naive datetimes; they are stored as UTC.
    return moment if moment.tzinfo else moment.replace(tzinfo=UTC)


async def record_practice(db: AsyncSession, user_id: uuid.UUID, kind: str) -> None:
    db.add(PracticeEvent(user_id=user_id, kind=kind))
    await db.commit()


async def activity(db: AsyncSession, user_id: uuid.UUID, days: int) -> ActivityResponse:
    """Everything the learner practised in the last ``days`` days, oldest first.

    Times are UTC; the browser groups them into days in the learner's own time zone.
    """
    since = datetime.now(UTC) - timedelta(days=days)
    events = await db.execute(
        select(PracticeEvent.kind, PracticeEvent.created_at)
        .where(PracticeEvent.user_id == user_id, PracticeEvent.created_at >= since)
        .order_by(PracticeEvent.created_at.desc())
        .limit(MAX_ITEMS)
    )
    readings = await db.execute(
        select(
            PronunciationAttempt.score,
            PronunciationAttempt.drill_id,
            PronunciationAttempt.created_at,
        )
        .where(PronunciationAttempt.user_id == user_id, PronunciationAttempt.created_at >= since)
        .order_by(PronunciationAttempt.created_at.desc())
        .limit(MAX_ITEMS)
    )
    items = [ActivityItem(kind=kind, at=_aware(at)) for kind, at in events] + [
        ActivityItem(kind="reading", at=_aware(at), score=score, drill_id=drill_id)
        for score, drill_id, at in readings
    ]
    items.sort(key=lambda item: item.at)
    return ActivityResponse(since=since, items=items)
