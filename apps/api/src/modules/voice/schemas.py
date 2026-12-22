from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

# Base64 of raw audio; ~15MB of decoded audio is a generous cap for a single
# push-to-talk utterance, this just guards against wildly oversized payloads.
MAX_AUDIO_BASE64_LENGTH = 20_000_000


# A study word: letters, spaces, hyphens and apostrophes ("look after", "well-known").
FocusWord = Annotated[str, StringConstraints(max_length=40, pattern=r"^[A-Za-z][A-Za-z '\-]*$")]
FocusWords = Annotated[list[FocusWord], Field(max_length=12)]


class VoiceMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class VoiceTurnRequest(BaseModel):
    audio_base64: str = Field(max_length=MAX_AUDIO_BASE64_LENGTH)
    mime_type: str
    history: list[VoiceMessage] = Field(default_factory=list)
    mode: Literal["conversation", "interview"] = "conversation"
    # Only used in conversation mode; unknown ids are rejected with 422.
    scenario: str = Field(default="free_talk", max_length=40)
    focus_words: FocusWords = Field(default_factory=list)


class VoiceTurnResponse(BaseModel):
    transcript: str
    reply_text: str
    reply_audio_base64: str


class OpeningRequest(BaseModel):
    scenario: str = Field(default="free_talk", max_length=40)
    focus_words: FocusWords = Field(default_factory=list)


class OpeningResponse(BaseModel):
    reply_text: str
    reply_audio_base64: str


class SpeakRequest(BaseModel):
    text: str = Field(min_length=1, max_length=300)


class SpeakResponse(BaseModel):
    audio_base64: str


class ScenarioInfo(BaseModel):
    id: str
    title: str
    description: str


class LevelInfo(BaseModel):
    code: str
    name: str
    description: str


class LessonOptionsResponse(BaseModel):
    levels: list[LevelInfo]
    scenarios: list[ScenarioInfo]


class RateLimitInfo(BaseModel):
    limit_requests: int | None = None
    remaining_requests: int | None = None
    reset_requests: str | None = None
    limit_tokens: int | None = None
    remaining_tokens: int | None = None
    reset_tokens: str | None = None


class ProviderUsage(BaseModel):
    chat: RateLimitInfo | None = None
    stt: RateLimitInfo | None = None
    tts: RateLimitInfo | None = None


class UsageResponse(BaseModel):
    providers: dict[str, ProviderUsage]
