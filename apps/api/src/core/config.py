from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    environment: str = "development"

    database_url: str
    redis_url: str = "redis://localhost:6379/0"

    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 30

    cors_origins: str = "http://localhost:5173"

    # AI providers — all optional. A provider is only wired into the orchestrator
    # if its API key is set, so local dev works with zero, one, or all of them.
    groq_api_key: str | None = None
    groq_model: str = "openai/gpt-oss-120b"
    # Second Groq model for the grammar and vocabulary checks. Groq's daily limit
    # is per model, so this roughly doubles practice turns a day. Empty = off.
    groq_light_model: str = "openai/gpt-oss-20b"
    # How long a coach-check answer is reused for the same sentence; 0 turns caching off.
    ai_cache_ttl_hours: int = 720

    gemini_api_key: str | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_tts_model: str = "gemini-2.5-flash-preview-tts"

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.1"

    # Speech (STT/TTS) — reuses groq_api_key/gemini_api_key above, just different models.
    groq_stt_model: str = "whisper-large-v3"
    groq_tts_model: str = "canopylabs/orpheus-v1-english"

    # Piper — local/offline TTS, no key needed. Voice model must be downloaded
    # separately (see services/ai README); if missing, synthesis just fails like
    # any other provider failure and the next provider in tts_providers speaks.
    piper_voice: str = "en_US-lessac-medium"

    # Which voices read replies aloud, first choice first. Piper leads so the voice
    # stays the same all session: each provider has its own voice, and the cloud
    # ones run out within a day on the free tiers (Groq ~3,600 characters, Gemini
    # 10 replies), which made the voice switch mid-conversation.
    tts_providers: str = "piper,groq,gemini"

    # Local speech-to-text with faster-whisper on the CPU, no key or quota. The model
    # folder must be downloaded separately (see services/ai README); if it's missing,
    # Whisper just fails like any other provider. small.en keeps learners' mistakes
    # as spoken; base.en is about 3x faster but sometimes corrects them.
    whisper_model: str = "small.en"

    # Which providers turn speech into text, first choice first. The cloud ones are
    # the most accurate; Whisper last keeps speaking working when they run out.
    stt_providers: str = "groq,gemini,whisper"

    @property
    def tts_provider_list(self) -> list[str]:
        return [name.strip() for name in self.tts_providers.split(",") if name.strip()]

    @property
    def stt_provider_list(self) -> list[str]:
        return [name.strip() for name in self.stt_providers.split(",") if name.strip()]

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
