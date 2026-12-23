import json
import logging
import re

from fastapi import HTTPException, status
from fluentpilot_ai import AIMessage, AIOrchestrator, AIRequest
from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.prompts import load_prompt
from pydantic import ValidationError

from src.modules.writing.schemas import WritingCheckRequest, WritingCorrection, WritingFeedback

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = load_prompt("writing")
_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE | re.MULTILINE)
_decoder = json.JSONDecoder()


class WritingService:
    def __init__(self, ai_orchestrator: AIOrchestrator) -> None:
        self._ai = ai_orchestrator

    async def check(self, payload: WritingCheckRequest, level: str | None) -> WritingFeedback:
        # The text is wrapped in tags and stripped of them, so it can't close the block early.
        text = payload.text.replace("<text>", "").replace("</text>", "")
        prompt = (
            f"Learner level: {level or 'unknown, judge from the text'}\n"
            f"Writing task: {payload.task}\n"
            f"<text>\n{text}\n</text>"
        )
        messages = [
            AIMessage(role="system", content=SYSTEM_PROMPT),
            AIMessage(role="user", content=prompt),
        ]
        try:
            reply = await self._ai.complete(
                AIRequest(messages=messages, task="writing", temperature=0.3, max_tokens=1500)
            )
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Writing feedback is temporarily unavailable."
            ) from exc
        return parse_feedback(reply.content)


def parse_feedback(content: str) -> WritingFeedback:
    """Read the teacher's JSON marks, keeping every part that is valid."""
    cleaned = _FENCE_RE.sub("", content).strip()
    start = cleaned.find("{")
    raw = None
    if start != -1:
        try:
            raw, _ = _decoder.raw_decode(cleaned, start)
        except json.JSONDecodeError:
            raw = None
    if not isinstance(raw, dict) or not isinstance(raw.get("summary"), str):
        logger.warning("writing_feedback_unreadable")
        return WritingFeedback(
            summary=cleaned or "The teacher couldn't mark this. Please try again."
        )

    corrections = []
    for item in raw.get("corrections") or []:
        try:
            corrections.append(WritingCorrection(**item))
        except (ValidationError, TypeError):
            continue

    score = raw.get("score")
    level = raw.get("level")
    return WritingFeedback(
        score=max(0, min(100, round(score)))
        if isinstance(score, int | float) and not isinstance(score, bool)
        else None,
        level=level if level in ("A1", "A2", "B1", "B2", "C1", "C2") else None,
        summary=raw["summary"].strip(),
        corrections=corrections[:8],
        improved=str(raw.get("improved") or "").strip(),
        tip=str(raw.get("tip") or "").strip(),
    )
