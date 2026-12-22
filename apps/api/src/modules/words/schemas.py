import uuid
from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from src.modules.words.schedule import Grade

# Letters, spaces, hyphens and apostrophes: "look after", "well-known", "o'clock".
WORD_PATTERN = r"^[A-Za-z][A-Za-z '\-]*$"
Word = Annotated[str, StringConstraints(strip_whitespace=True, max_length=40, pattern=WORD_PATTERN)]


class AddWordRequest(BaseModel):
    word: Word
    meaning: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)]
    example: Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] = ""
    source: str = Field(default="own", max_length=40, pattern=r"^[a-z0-9_-]+$")


class ReviewRequest(BaseModel):
    grade: Grade


class WordResponse(BaseModel):
    id: uuid.UUID
    word: str
    meaning: str
    example: str
    source: str
    stage: int
    due_at: datetime
    reviews: int
    lapses: int
    learned: bool


class WordListResponse(BaseModel):
    words: list[WordResponse]
    due: int
    learned: int
