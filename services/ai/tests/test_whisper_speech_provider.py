import io
import wave
from types import SimpleNamespace

import numpy as np
import pytest

from fluentpilot_ai.exceptions import ProviderAPIError
from fluentpilot_ai.speech.providers.whisper_speech_provider import (
    SAMPLE_RATE,
    WhisperSpeechProvider,
    decode_audio,
)
from fluentpilot_ai.speech.router import SpeechOrchestrator
from tests.conftest import FakeSpeechProvider


def _wav(seconds: float, rate: int = 48_000) -> bytes:
    """A stereo 440 Hz tone, so decoding has to downmix and resample."""
    t = np.arange(int(seconds * rate)) / rate
    tone = (np.sin(2 * np.pi * 440 * t) * 8000).astype(np.int16)
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(rate)
        wav.writeframes(np.repeat(tone, 2).tobytes())
    return buffer.getvalue()


class FakeWhisperModel:
    def __init__(self, texts: list[str]) -> None:
        self.texts = texts
        self.calls: list[dict] = []

    def transcribe(self, samples, **options):
        self.calls.append({"samples": samples, **options})
        return (SimpleNamespace(text=t) for t in self.texts), None


def _provider(tmp_path, model: FakeWhisperModel) -> WhisperSpeechProvider:
    (tmp_path / "small.en").mkdir()
    (tmp_path / "small.en" / "model.bin").write_bytes(b"x")
    return WhisperSpeechProvider("small.en", tmp_path, loader=lambda folder: model)


def test_decode_audio_gives_16khz_mono_floats():
    samples = decode_audio(_wav(1.0))
    assert samples.dtype == np.float32
    assert abs(samples.size - SAMPLE_RATE) < SAMPLE_RATE * 0.02
    assert 0.1 < np.abs(samples).max() <= 1.0


async def test_transcribe_joins_segments_with_english_and_silence_filter(tmp_path):
    model = FakeWhisperModel([" Yesterday I go", " to the office. "])
    provider = _provider(tmp_path, model)

    text = await provider.transcribe(_wav(0.5), "audio/wav")

    assert text == "Yesterday I go to the office."
    assert model.calls[0]["language"] == "en"
    assert model.calls[0]["vad_filter"] is True


async def test_model_is_loaded_once(tmp_path):
    loads = []
    model = FakeWhisperModel(["hi"])
    (tmp_path / "small.en").mkdir()
    (tmp_path / "small.en" / "model.bin").write_bytes(b"x")
    provider = WhisperSpeechProvider(
        "small.en", tmp_path, loader=lambda folder: loads.append(folder) or model
    )

    await provider.transcribe(_wav(0.2), "audio/wav")
    await provider.transcribe(_wav(0.2), "audio/wav")

    assert len(loads) == 1


async def test_missing_model_raises_provider_error_with_download_hint(tmp_path):
    provider = WhisperSpeechProvider("small.en", tmp_path, loader=lambda folder: None)

    with pytest.raises(ProviderAPIError, match="download_model"):
        await provider.transcribe(_wav(0.2), "audio/wav")


async def test_unreadable_audio_raises_provider_error(tmp_path):
    provider = _provider(tmp_path, FakeWhisperModel(["never"]))

    with pytest.raises(ProviderAPIError, match="could not read"):
        await provider.transcribe(b"not audio at all", "audio/webm")


async def test_orchestrator_falls_back_to_whisper_when_cloud_fails(tmp_path):
    whisper = _provider(tmp_path, FakeWhisperModel(["from whisper"]))
    orchestrator = SpeechOrchestrator(
        {
            "groq": FakeSpeechProvider("groq", fails=True),
            "gemini": FakeSpeechProvider("gemini", fails=True),
            "whisper": whisper,
        },
        stt_chain=["groq", "gemini", "whisper"],
    )

    assert await orchestrator.transcribe(_wav(0.3), "audio/wav") == "from whisper"
