import asyncio
import os
import threading
from io import BytesIO
from pathlib import Path
from typing import Any

import numpy as np

from fluentpilot_ai.exceptions import ProviderAPIError
from fluentpilot_ai.speech.provider_interface import SpeechToTextProvider
from fluentpilot_ai.speech.scoring import HeardWord

# small.en, not base.en: in testing base.en "corrected" a learner's mistake
# ("are cancel" -> "are cancelled"), which would hide it from the grammar check.
DEFAULT_MODEL = "small.en"
# services/ai/models/whisper/<model> — model files are downloaded locally, not
# committed (see README for where to get them), so this must exist on disk to work.
DEFAULT_MODELS_DIR = Path(__file__).resolve().parents[4] / "models" / "whisper"
SAMPLE_RATE = 16_000


def decode_audio(audio_bytes: bytes) -> np.ndarray:
    """Decode any browser recording (WAV, WebM/Opus, MP4) to 16 kHz mono float32.

    Done here rather than by faster-whisper, whose own decoder passes an option
    that newer PyAV releases no longer accept.
    """
    import av

    resampler = av.AudioResampler(format="s16", layout="mono", rate=SAMPLE_RATE)
    chunks: list[np.ndarray] = []
    with av.open(BytesIO(audio_bytes), mode="r") as container:
        stream = container.streams.audio[0]
        for frame in container.decode(stream):
            for resampled in resampler.resample(frame):
                chunks.append(resampled.to_ndarray().reshape(-1))
        for resampled in resampler.resample(None):  # flush what the resampler holds
            chunks.append(resampled.to_ndarray().reshape(-1))
    if not chunks:
        return np.zeros(0, dtype=np.float32)
    return np.concatenate(chunks).astype(np.float32) / 32768.0


def _load_whisper(folder: Path) -> Any:
    # Imported here so the package still imports when faster-whisper isn't installed.
    from faster_whisper import WhisperModel

    threads = min(8, max(1, (os.cpu_count() or 2) // 2))
    return WhisperModel(
        str(folder),
        device="cpu",
        compute_type="int8",
        cpu_threads=threads,
        local_files_only=True,
    )


class WhisperSpeechProvider(SpeechToTextProvider):
    """Local speech-to-text with faster-whisper on the CPU.

    It has no API quota and needs no network, so spoken turns keep working when
    Groq and Gemini are out of free requests or have no key. It runs on the CPU
    (not the GPU) so it doesn't compete with Ollama or games for video memory.
    Settings follow Syrion's voice module: int8, English only, silence filtered.
    """

    name = "whisper"

    def __init__(
        self,
        model: str = DEFAULT_MODEL,
        models_dir: Path | str = DEFAULT_MODELS_DIR,
        *,
        loader: Any = _load_whisper,
    ) -> None:
        self._model_name = model
        self._folder = Path(models_dir) / model
        self._loader = loader
        self._model: Any = None
        self._lock = threading.Lock()

    def _load(self) -> Any:
        with self._lock:
            if self._model is None:
                if not (self._folder / "model.bin").exists():
                    raise ProviderAPIError(
                        f"Whisper model not found at {self._folder}. Download it with: "
                        f'python -c "from faster_whisper import download_model; '
                        f"download_model('{self._model_name}', output_dir='{self._folder}')\""
                    )
                try:
                    self._model = self._loader(self._folder)
                except Exception as exc:
                    raise ProviderAPIError(f"Could not load Whisper: {exc}") from exc
            return self._model

    async def transcribe(self, audio_bytes: bytes, mime_type: str) -> str:
        return await asyncio.to_thread(self._transcribe_sync, audio_bytes)

    async def transcribe_words(self, audio_bytes: bytes) -> list[HeardWord]:
        """Each word heard, with how sure Whisper was of it (0-1), for scoring."""
        return await asyncio.to_thread(self._transcribe_words_sync, audio_bytes)

    def _samples(self, audio_bytes: bytes) -> np.ndarray:
        try:
            return decode_audio(audio_bytes)
        except Exception as exc:
            raise ProviderAPIError(f"Whisper could not read the audio: {exc}") from exc

    def _transcribe_words_sync(self, audio_bytes: bytes) -> list[HeardWord]:
        model = self._load()
        samples = self._samples(audio_bytes)
        if samples.size == 0:
            return []
        try:
            segments, _ = model.transcribe(
                samples,
                language="en",
                vad_filter=True,
                condition_on_previous_text=False,
                word_timestamps=True,
                # Greedy, no fallback: retries at higher temperature can "fix" a word.
                beam_size=1,
                temperature=0.0,
            )
            return [
                HeardWord(word.word.strip(), float(word.probability))
                for segment in segments
                for word in (segment.words or [])
            ]
        except Exception as exc:
            raise ProviderAPIError(f"Whisper could not transcribe the audio: {exc}") from exc

    def _transcribe_sync(self, audio_bytes: bytes) -> str:
        model = self._load()
        samples = self._samples(audio_bytes)
        if samples.size == 0:
            return ""
        try:
            segments, _ = model.transcribe(
                samples,
                language="en",
                vad_filter=True,
                condition_on_previous_text=False,
            )
            # Segments are produced lazily: decoding errors surface while joining.
            return " ".join(segment.text.strip() for segment in segments).strip()
        except Exception as exc:
            raise ProviderAPIError(f"Whisper could not transcribe the audio: {exc}") from exc
