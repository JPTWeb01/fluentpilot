from typing import Literal

from pydantic import BaseModel, Field

Level = Literal["A1", "A2", "B1", "B2", "C1", "C2"]


class WritingCheckRequest(BaseModel):
    task: str = Field(min_length=3, max_length=300)
    text: str = Field(min_length=10, max_length=2000)


class WritingCorrection(BaseModel):
    original: str
    corrected: str
    explanation: str


class WritingFeedback(BaseModel):
    # None when the teacher's reply couldn't be read as marks; summary then holds it.
    score: int | None = Field(default=None, ge=0, le=100)
    level: Level | None = None
    summary: str
    corrections: list[WritingCorrection] = []
    improved: str = ""
    tip: str = ""
