from pydantic import BaseModel, Field

from src.modules.voice.schemas import MAX_AUDIO_BASE64_LENGTH


class ScoreRequest(BaseModel):
    audio_base64: str = Field(max_length=MAX_AUDIO_BASE64_LENGTH)
    mime_type: str
    text: str = Field(min_length=1, max_length=200)
    # Set for drill sentences so the score is saved; left out for free practice.
    drill_id: str | None = Field(default=None, max_length=40, pattern=r"^[a-z0-9_-]+$")


class WordResult(BaseModel):
    word: str
    heard: str | None
    score: int


class ScoreResponse(BaseModel):
    score: int
    transcript: str
    words: list[WordResult]
    best: int | None = None


class SentenceProgress(BaseModel):
    drill_id: str
    sentence: str
    best: int
    last: int
    attempts: int


class ProgressResponse(BaseModel):
    sentences: list[SentenceProgress]
