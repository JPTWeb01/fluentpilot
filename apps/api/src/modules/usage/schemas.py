from datetime import date

from pydantic import BaseModel

from src.modules.voice.schemas import ProviderUsage


class UsageRowOut(BaseModel):
    kind: str  # "chat", "stt" (speech-to-text) or "tts" (text-to-speech)
    provider: str
    model: str
    task: str  # e.g. "grammar"; empty for speech
    requests: int
    tokens: int


class DayUsageOut(BaseModel):
    date: date
    rows: list[UsageRowOut]


class UsageReport(BaseModel):
    days: list[DayUsageOut]  # newest first; days[0] is today in the viewer's time zone
    limits: dict[str, ProviderUsage]  # each provider's rate-limit state as of its last call
