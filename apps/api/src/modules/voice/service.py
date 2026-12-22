import base64
import re

from fastapi import HTTPException, status
from fluentpilot_ai import (
    AIMessage,
    AIOrchestrator,
    AIRequest,
    RateLimitSnapshot,
    SpeechOrchestrator,
)
from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.prompts import load_prompt

from src.modules.voice.schemas import (
    LessonOptionsResponse,
    LevelInfo,
    OpeningResponse,
    ProviderUsage,
    RateLimitInfo,
    ScenarioInfo,
    SpeakResponse,
    UsageResponse,
    VoiceTurnRequest,
    VoiceTurnResponse,
)
from src.modules.voice.teaching import LEVELS, OPENING_INSTRUCTION, SCENARIOS, teacher_prompt

INTERVIEW_PROMPT = load_prompt("interview")
MODE_TASKS: dict[str, str] = {
    "conversation": "conversation",
    "interview": "interview_prep",
}


def _plain_speech(text: str) -> str:
    """Drop markdown emphasis, which models add despite the prompt: replies are spoken."""
    return re.sub(r"\*+|`+", "", text).strip()


class VoiceService:
    def __init__(
        self,
        ai_orchestrator: AIOrchestrator,
        speech_orchestrator: SpeechOrchestrator,
        level: str | None = None,
    ) -> None:
        self._ai = ai_orchestrator
        self._speech = speech_orchestrator
        self._level = level

    def _system_prompt(self, mode: str, scenario: str, focus_words: list[str] = ()) -> str:
        if mode == "interview":
            return INTERVIEW_PROMPT
        if scenario not in SCENARIOS:
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Unknown scenario.")
        return teacher_prompt(self._level, scenario, focus_words)

    @staticmethod
    def lesson_options() -> LessonOptionsResponse:
        return LessonOptionsResponse(
            levels=[
                LevelInfo(code=lvl.code, name=lvl.name, description=lvl.description)
                for lvl in LEVELS.values()
            ],
            scenarios=[
                ScenarioInfo(id=sc.id, title=sc.title, description=sc.description)
                for sc in SCENARIOS.values()
            ],
        )

    async def open_lesson(self, scenario: str, focus_words: list[str] = ()) -> OpeningResponse:
        """The teacher's first line, so the lesson starts without the learner speaking."""
        system_prompt = self._system_prompt("conversation", scenario, focus_words)
        try:
            reply = await self._ai.complete(
                AIRequest(
                    messages=[
                        AIMessage(role="system", content=system_prompt),
                        AIMessage(role="user", content=OPENING_INSTRUCTION),
                    ],
                    task="conversation",
                )
            )
            reply_text = _plain_speech(reply.content)
            reply_audio = await self._speech.synthesize(reply_text)
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Voice service is temporarily unavailable."
            ) from exc
        return OpeningResponse(
            reply_text=reply_text,
            reply_audio_base64=base64.b64encode(reply_audio.audio_bytes).decode("ascii"),
        )

    async def speak(self, text: str) -> SpeakResponse:
        """Read ``text`` aloud in the teacher's voice (no chat model involved)."""
        try:
            audio = await self._speech.synthesize(text)
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Voice service is temporarily unavailable."
            ) from exc
        return SpeakResponse(audio_base64=base64.b64encode(audio.audio_bytes).decode("ascii"))

    async def handle_turn(self, payload: VoiceTurnRequest) -> VoiceTurnResponse:
        system_prompt = self._system_prompt(payload.mode, payload.scenario, payload.focus_words)
        try:
            audio_bytes = base64.b64decode(payload.audio_base64, validate=True)
        except Exception as exc:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_ENTITY, "audio_base64 is not valid base64."
            ) from exc

        try:
            transcript = await self._speech.transcribe(audio_bytes, payload.mime_type)

            messages = [AIMessage(role="system", content=system_prompt)]
            messages.extend(
                AIMessage(role=turn.role, content=turn.content) for turn in payload.history
            )
            messages.append(AIMessage(role="user", content=transcript))

            reply = await self._ai.complete(
                AIRequest(messages=messages, task=MODE_TASKS[payload.mode])
            )
            reply_text = _plain_speech(reply.content)
            reply_audio = await self._speech.synthesize(reply_text)
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Voice service is temporarily unavailable."
            ) from exc

        return VoiceTurnResponse(
            transcript=transcript,
            reply_text=reply_text,
            reply_audio_base64=base64.b64encode(reply_audio.audio_bytes).decode("ascii"),
        )

    def get_usage(self) -> UsageResponse:
        chat_limits = self._ai.get_rate_limits()
        speech_limits = self._speech.get_rate_limits()

        providers = set(chat_limits) | set(speech_limits)
        return UsageResponse(
            providers={
                name: ProviderUsage(
                    chat=_to_schema(chat_limits.get(name)),
                    stt=_to_schema(speech_limits.get(name, {}).get("stt")),
                    tts=_to_schema(speech_limits.get(name, {}).get("tts")),
                )
                for name in providers
            }
        )


def _to_schema(snapshot: RateLimitSnapshot | None) -> RateLimitInfo | None:
    if snapshot is None:
        return None
    return RateLimitInfo(
        limit_requests=snapshot.limit_requests,
        remaining_requests=snapshot.remaining_requests,
        reset_requests=snapshot.reset_requests,
        limit_tokens=snapshot.limit_tokens,
        remaining_tokens=snapshot.remaining_tokens,
        reset_tokens=snapshot.reset_tokens,
    )
