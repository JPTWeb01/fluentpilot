import pytest

from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.speech.router import SpeechOrchestrator
from tests.conftest import FakeSpeechProvider, FakeTTSOnlySpeechProvider


async def test_transcribe_uses_first_provider_in_chain():
    groq = FakeSpeechProvider("groq", transcript="from groq")
    gemini = FakeSpeechProvider("gemini", transcript="from gemini")
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    transcript = await orchestrator.transcribe(b"audio", "audio/webm")

    assert transcript == "from groq"
    assert len(groq.transcribe_calls) == 1
    assert len(gemini.transcribe_calls) == 0


async def test_transcribe_falls_back_when_primary_fails():
    groq = FakeSpeechProvider("groq", fails=True)
    gemini = FakeSpeechProvider("gemini", transcript="from gemini")
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    transcript = await orchestrator.transcribe(b"audio", "audio/webm")

    assert transcript == "from gemini"


async def test_transcribe_skips_unconfigured_providers():
    gemini = FakeSpeechProvider("gemini", transcript="from gemini")
    orchestrator = SpeechOrchestrator({"gemini": gemini})

    transcript = await orchestrator.transcribe(b"audio", "audio/webm")

    assert transcript == "from gemini"


async def test_transcribe_raises_when_all_providers_fail():
    groq = FakeSpeechProvider("groq", fails=True)
    gemini = FakeSpeechProvider("gemini", fails=True)
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    with pytest.raises(AllProvidersFailedError) as exc_info:
        await orchestrator.transcribe(b"audio", "audio/webm")

    assert set(exc_info.value.errors) == {"groq", "gemini"}


async def test_synthesize_uses_first_provider_in_chain():
    groq = FakeSpeechProvider("groq", audio_bytes=b"groq-audio")
    gemini = FakeSpeechProvider("gemini", audio_bytes=b"gemini-audio")
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    audio = await orchestrator.synthesize("hello")

    assert audio.audio_bytes == b"groq-audio"
    assert audio.mime_type == "audio/wav"
    assert len(groq.synthesize_calls) == 1
    assert len(gemini.synthesize_calls) == 0


async def test_synthesize_falls_back_when_primary_fails():
    groq = FakeSpeechProvider("groq", fails=True)
    gemini = FakeSpeechProvider("gemini", audio_bytes=b"gemini-audio")
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    audio = await orchestrator.synthesize("hello")

    assert audio.audio_bytes == b"gemini-audio"


async def test_synthesize_raises_when_all_providers_fail():
    groq = FakeSpeechProvider("groq", fails=True)
    gemini = FakeSpeechProvider("gemini", fails=True)
    orchestrator = SpeechOrchestrator({"groq": groq, "gemini": gemini})

    with pytest.raises(AllProvidersFailedError) as exc_info:
        await orchestrator.synthesize("hello")

    assert set(exc_info.value.errors) == {"groq", "gemini"}


async def test_synthesize_falls_back_to_tts_only_third_provider():
    groq = FakeSpeechProvider("groq", fails=True)
    gemini = FakeSpeechProvider("gemini", fails=True)
    piper = FakeTTSOnlySpeechProvider("piper", audio_bytes=b"piper-audio")
    orchestrator = SpeechOrchestrator(
        {"groq": groq, "gemini": gemini, "piper": piper},
        tts_chain=["groq", "gemini", "piper"],
    )

    audio = await orchestrator.synthesize("hello")

    assert audio.audio_bytes == b"piper-audio"
    assert len(piper.synthesize_calls) == 1



async def test_synthesize_piper_first_keeps_one_voice_and_spares_cloud_quota():
    groq = FakeSpeechProvider("groq", audio_bytes=b"groq-audio")
    piper = FakeTTSOnlySpeechProvider("piper", audio_bytes=b"piper-audio")
    orchestrator = SpeechOrchestrator(
        {"groq": groq, "piper": piper}, tts_chain=["piper", "groq", "gemini"]
    )

    audio = await orchestrator.synthesize("hello")

    assert audio.audio_bytes == b"piper-audio"
    assert len(groq.synthesize_calls) == 0


async def test_synthesize_piper_first_falls_back_to_cloud_when_piper_fails():
    groq = FakeSpeechProvider("groq", audio_bytes=b"groq-audio")
    piper = FakeTTSOnlySpeechProvider("piper", fails=True)
    orchestrator = SpeechOrchestrator(
        {"groq": groq, "piper": piper}, tts_chain=["piper", "groq", "gemini"]
    )

    audio = await orchestrator.synthesize("hello")

    assert audio.audio_bytes == b"groq-audio"

def test_get_rate_limits_handles_tts_only_provider():
    groq = FakeSpeechProvider("groq")
    piper = FakeTTSOnlySpeechProvider("piper")
    orchestrator = SpeechOrchestrator({"groq": groq, "piper": piper})

    rate_limits = orchestrator.get_rate_limits()

    assert rate_limits["piper"] == {"stt": None, "tts": None}


class _RecordingSpeechUsage:
    def __init__(self) -> None:
        self.calls: list[tuple[str, str]] = []

    def record_speech(self, *, operation: str, provider: str, latency_ms: float) -> None:
        assert latency_ms >= 0
        self.calls.append((operation, provider))


async def test_successful_speech_calls_are_recorded_against_the_provider_that_answered():
    recorder = _RecordingSpeechUsage()
    orchestrator = SpeechOrchestrator(
        {
            "groq": FakeSpeechProvider("groq", fails=True),
            "gemini": FakeSpeechProvider("gemini", transcript="hi"),
        },
        stt_chain=["groq", "gemini"],
        tts_chain=["gemini"],
        usage_recorder=recorder,
    )

    await orchestrator.transcribe(b"audio", "audio/webm")
    await orchestrator.synthesize("hello")

    assert recorder.calls == [("stt", "gemini"), ("tts", "gemini")]
