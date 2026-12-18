# services/ai — `fluentpilot-ai`

AI orchestrator and provider adapters. Installed by `apps/api` as an editable local
package (`-e ../../services/ai`) so it can later be extracted into its own service
without changing its internal API.

## Architecture

`AIOrchestrator.complete(request)` never talks to a provider SDK directly — it routes
through the `AIProvider` interface and a per-task fallback chain:

- **Simple/quick tasks** (conversation, grammar, vocabulary, pronunciation):
  Groq → Gemini → Ollama
- **Complex tasks** (interview_prep, lesson_generation, progress_analysis):
  Gemini → Groq → Ollama

A provider raises `ProviderError` (or a subclass — `ProviderTimeoutError`,
`ProviderRateLimitError`, `ProviderAPIError`) on failure; the orchestrator catches
only that hierarchy and moves to the next provider in the chain. Anything else is a
real bug and propagates normally. If every provider in the chain fails (or none are
configured), `AllProvidersFailedError` is raised with the per-provider errors attached.

Providers are only added to the orchestrator if configured (e.g. an API key is set) —
see `apps/api/src/core/ai.py` for how `apps/api` composes this from `Settings`.

`SpeechOrchestrator` (`speech/router.py`) follows the same shape for speech:
`transcribe()` tries Groq (Whisper STT) → Gemini (multimodal transcription) → local
Whisper (faster-whisper on the CPU, fully offline, no API key or quota — see "Whisper
setup" below); the order comes from `STT_PROVIDERS`. Never Ollama or Piper (neither
has STT). `synthesize()` tries Groq
(Orpheus TTS) → Gemini (native TTS) → Piper (local ONNX model, fully offline, no
API key or quota — see "Piper setup" below). `synthesize()` always returns
`SpeechAudio` with `mime_type="audio/wav"` regardless of provider — Gemini's native
audio output is raw PCM and Piper's is raw int16 PCM chunks, so both adapters wrap
their output in a WAV header before returning, keeping the format uniform for callers.

### Rate-limit reporting

Groq's REST responses carry `x-ratelimit-*` headers, parsed by
`parse_rate_limit_headers()` into a `RateLimitSnapshot` after every call — this is a
real read of the provider's own quota state. Gemini's API reports none of this, on
success or on a 429 (confirmed by inspecting a live 429 response's headers — nothing
resembling a rate-limit field is present). For Gemini TTS specifically, `rate_limit.py`
also has `DailyRequestCounter`: a self-tracked, in-process count against Gemini's
empirically-observed (not documented) 10-requests/day free-tier cap on
`gemini-2.5-flash-preview-tts`, reset at UTC midnight. It's an approximation — it
undercounts after a process restart and can drift from Google's actual reset time,
which isn't published. Gemini chat/STT have no similarly-confirmed limit, so they're
left unreported (`None`) rather than guessing a number.

### Piper setup

Piper is TTS-only and runs fully in-process (no daemon, no network) — but its ONNX
voice model isn't committed to the repo (~60MB binary) and must be downloaded once:

```
python -m piper.download_voices en_US-lessac-medium --download-dir services/ai/models/piper
```

If the model file is missing, `PiperSpeechProvider.synthesize()` raises
`ProviderAPIError` (with the download command in the message) — same fail-soft
behavior as any other provider being unconfigured, so the app still runs, it just
has one fewer TTS fallback. Voice is configurable via `PIPER_VOICE` (see
`apps/api/src/core/config.py`), and must match a filename already downloaded into
`services/ai/models/piper/`.

### Whisper setup

Local speech-to-text uses [faster-whisper](https://github.com/SYSTRAN/faster-whisper)
on the CPU (int8, English only, silence filtered — the same settings as Syrion's
voice module). It runs on the CPU on purpose, so it doesn't compete with Ollama or
games for GPU memory. The model isn't committed (~460MB for `small.en`) and must be
downloaded once, from the repo root:

```
python -c "from faster_whisper import download_model; download_model('small.en', output_dir='services/ai/models/whisper/small.en')"
```

Use `base.en` instead (~140MB, about 3x faster) by downloading it the same way and
setting `WHISPER_MODEL=base.en`. In testing `base.en` sometimes "corrects" a
learner's mistake ("are cancel" became "are cancelled"), which hides it from the
grammar check, so `small.en` is the default. If the model folder is missing,
`WhisperSpeechProvider.transcribe()` raises `ProviderAPIError` with the download
command, and the orchestrator moves on like any other provider failure.

Audio is decoded with PyAV directly (WAV, WebM/Opus and MP4 all work) instead of by
faster-whisper, whose own decoder passes an option newer PyAV releases removed.

## Layout

```
services/ai/
├── pyproject.toml
├── src/fluentpilot_ai/
│   ├── types.py               # AIMessage, AIRequest, AIResponse, TokenUsage
│   ├── exceptions.py          # ProviderError hierarchy, AllProvidersFailedError
│   ├── provider_interface.py  # AIProvider abstract base
│   ├── usage.py                # UsageRecorder protocol + LoggingUsageRecorder
│   ├── router.py               # AIOrchestrator + task fallback chains
│   ├── providers/
│   │   ├── groq_provider.py
│   │   ├── gemini_provider.py
│   │   └── ollama_provider.py
│   ├── speech/                  # SpeechOrchestrator + STT/TTS provider adapters
│   │   ├── types.py              # SpeechAudio
│   │   ├── provider_interface.py # SpeechToTextProvider, TextToSpeechProvider
│   │   ├── router.py             # SpeechOrchestrator + STT/TTS fallback chains
│   │   └── providers/
│   │       ├── groq_speech_provider.py
│   │       ├── gemini_speech_provider.py
│   │       └── piper_speech_provider.py
│   └── prompts/                # packaged system-prompt templates + loader
│       ├── conversation.txt
│       ├── grammar.txt
│       ├── pronunciation.txt
│       ├── accent.txt
│       └── interview.txt
├── tests/                      # fallback logic, tested against fake providers
└── scripts/smoke_test.py       # manual, hits real provider APIs — needs API keys
```

## Testing

```
pip install -e .[dev]
pytest
```

The automated suite uses fake providers only — no API key or network access required.
To verify against real provider APIs:

```
GROQ_API_KEY=... GEMINI_API_KEY=... python scripts/smoke_test.py
```
