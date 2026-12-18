from fastapi import HTTPException, status
from fluentpilot_ai import AIMessage, AIOrchestrator, AIRequest
from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.prompts import load_prompt

from src.core.json_items import parse_json_items
from src.modules.grammar.schemas import GrammarCheckRequest, GrammarCheckResponse, GrammarCorrection

SYSTEM_PROMPT = load_prompt("grammar")


class GrammarService:
    def __init__(self, ai_orchestrator: AIOrchestrator) -> None:
        self._ai = ai_orchestrator

    async def check(self, payload: GrammarCheckRequest) -> GrammarCheckResponse:
        messages = [
            AIMessage(role="system", content=SYSTEM_PROMPT),
            AIMessage(role="user", content=payload.text),
        ]
        try:
            reply = await self._ai.complete(AIRequest(messages=messages, task="grammar"))
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Grammar check is temporarily unavailable."
            ) from exc

        return GrammarCheckResponse(corrections=_parse_corrections(reply.content))


def _parse_corrections(content: str) -> list[GrammarCorrection]:
    items = parse_json_items(content, GrammarCorrection)
    if items is None:
        # Plain prose instead of JSON: show it as a single note.
        return [GrammarCorrection(original="", corrected="", explanation=content.strip())]
    return items
