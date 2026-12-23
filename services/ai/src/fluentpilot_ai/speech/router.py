import logging
import time

from fluentpilot_ai.exceptions import AllProvidersFailedError, ProviderError
from fluentpilot_ai.rate_limit import RateLimitSnapshot
from fluentpilot_ai.speech.provider_interface import SpeechToTextProvider, TextToSpeechProvider
from fluentpilot_ai.speech.scoring import PronunciationScore, score_pronunciation
from fluentpilot_ai.speech.types import SpeechAudio
from fluentpilot_ai.usage import LoggingUsageRecorder, SpeechUsageRecorder

logger = logging.getLogger("fluentpilot_ai.speech.router")

# Default when no stt_chain is given. The API passes its own (settings.stt_providers),
# which adds local Whisper last so speaking still works when the cloud quotas run out.
STT_CHAIN = ["groq", "gemini"]
# Default when no tts_chain is given. The API passes its own (settings.tts_providers),
# which puts Piper first so the voice doesn't change when a cloud quota runs out.
TTS_CHAIN = ["groq", "gemini", "piper"]


class SpeechOrchestrator:
    """Routes transcription/synthesis to the first healthy provider in its chain.

    Parallel to `AIOrchestrator`, kept separate since speech requests/responses
    (raw audio bytes) share no shape with text `AIRequest`/`AIResponse`.
    """

    def __init__(
        self,
        providers: dict[str, SpeechToTextProvider | TextToSpeechProvider],
        *,
        stt_chain: list[str] | None = None,
        tts_chain: list[str] | None = None,
        usage_recorder: SpeechUsageRecorder | None = None,
    ) -> None:
        self._providers = providers
        self._stt_chain = stt_chain or STT_CHAIN
        self._tts_chain = tts_chain or TTS_CHAIN
        self._usage_recorder = usage_recorder or LoggingUsageRecorder()

    def _record(self, operation: str, provider_name: str, started: float) -> None:
        self._usage_recorder.record_speech(
            operation=operation,
            provider=provider_name,
            latency_ms=(time.perf_counter() - started) * 1000,
        )

    async def transcribe(self, audio_bytes: bytes, mime_type: str) -> str:
        errors: dict[str, Exception] = {}

        for provider_name in self._stt_chain:
            provider = self._providers.get(provider_name)
            if provider is None:
                continue  # not configured in this environment — skip, don't fail

            started = time.perf_counter()
            try:
                transcript = await provider.transcribe(audio_bytes, mime_type)
            except ProviderError as exc:
                errors[provider_name] = exc
                logger.warning(
                    "speech_provider_failed op=transcribe provider=%s error=%s",
                    provider_name,
                    exc,
                )
                continue
            self._record("stt", provider_name, started)
            return transcript

        raise AllProvidersFailedError("transcribe", errors)

    async def score_pronunciation(
        self, audio_bytes: bytes, target: str | None
    ) -> PronunciationScore:
        """Grade a reading of ``target``, or with no target how clearly free speech
        came through. Only local Whisper reports per-word confidence, so this
        never uses the cloud providers (and no quota)."""
        provider = self._providers.get("whisper")
        if provider is None or not hasattr(provider, "transcribe_words"):
            raise AllProvidersFailedError("score_pronunciation", {})
        started = time.perf_counter()
        try:
            heard = await provider.transcribe_words(audio_bytes)
        except ProviderError as exc:
            raise AllProvidersFailedError("score_pronunciation", {"whisper": exc}) from exc
        self._record("stt", "whisper", started)
        return score_pronunciation(target, heard)

    async def synthesize(self, text: str) -> SpeechAudio:
        errors: dict[str, Exception] = {}

        for provider_name in self._tts_chain:
            provider = self._providers.get(provider_name)
            if provider is None:
                continue  # not configured in this environment — skip, don't fail

            started = time.perf_counter()
            try:
                audio = await provider.synthesize(text)
            except ProviderError as exc:
                errors[provider_name] = exc
                logger.warning(
                    "speech_provider_failed op=synthesize provider=%s error=%s",
                    provider_name,
                    exc,
                )
                continue
            self._record("tts", provider_name, started)
            return audio

        raise AllProvidersFailedError("synthesize", errors)

    def get_rate_limits(self) -> dict[str, dict[str, RateLimitSnapshot | None]]:
        """Each configured provider's STT/TTS rate-limit state as of its most
        recent call. None for an operation that hasn't been called yet, or that
        the provider doesn't report rate-limit headers for.
        """
        return {
            name: {
                "stt": getattr(provider, "stt_rate_limit", None),
                "tts": getattr(provider, "tts_rate_limit", None),
            }
            for name, provider in self._providers.items()
        }
