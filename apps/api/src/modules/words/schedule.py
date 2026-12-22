"""Spaced repetition: each word comes back just before it would be forgotten.

A word moves up a stage each time it is remembered, and each stage waits longer
before the next review (1 day, 3 days, a week, ...). Forgetting a word sends it
back to the start, and it comes back in 10 minutes.
"""

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Literal

Grade = Literal["again", "hard", "good", "easy"]

# Days to wait after reaching each stage. Stage 0 is a new or forgotten word.
INTERVAL_DAYS = (0, 1, 3, 7, 16, 35, 80, 180)
MAX_STAGE = len(INTERVAL_DAYS) - 1
# From this stage on, the word is remembered for two weeks or more.
LEARNED_STAGE = 4
AGAIN_DELAY = timedelta(minutes=10)


@dataclass(frozen=True)
class Review:
    stage: int
    due_at: datetime
    forgotten: bool


def next_review(stage: int, grade: Grade, now: datetime) -> Review:
    """The new stage and due time after a review with ``grade``."""
    if grade == "again":
        return Review(0, now + AGAIN_DELAY, forgotten=True)
    if grade == "hard":
        # Stay at this stage (a new word moves to stage 1), with half the wait.
        new = max(1, stage)
        days = max(1, -(-INTERVAL_DAYS[new] // 2))
        return Review(new, now + timedelta(days=days), forgotten=False)
    new = min(MAX_STAGE, stage + (1 if grade == "good" else 2))
    return Review(new, now + timedelta(days=INTERVAL_DAYS[new]), forgotten=False)
