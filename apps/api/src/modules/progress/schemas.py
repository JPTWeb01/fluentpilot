from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class ActivityItem(BaseModel):
    kind: Literal["speaking", "review", "reading", "listening", "writing"]
    at: datetime
    # Readings only: the pronunciation score and which drill it was for.
    score: int | None = None
    drill_id: str | None = None


class ActivityResponse(BaseModel):
    since: datetime
    items: list[ActivityItem]


class PracticeRequest(BaseModel):
    # Only practice the browser checks by itself; the rest is recorded by the server.
    kind: Literal["listening"]
