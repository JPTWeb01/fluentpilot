from fastapi import HTTPException, status
from fluentpilot_ai import AIMessage, AIOrchestrator, AIRequest
from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.prompts import load_prompt

from src.core.json_items import parse_json_items
from src.modules.vocabulary.schemas import (
    VocabularyCheckRequest,
    VocabularyCheckResponse,
    VocabularySuggestion,
)

SYSTEM_PROMPT = load_prompt("vocabulary")


class VocabularyService:
    def __init__(self, ai_orchestrator: AIOrchestrator) -> None:
        self._ai = ai_orchestrator

    async def check(self, payload: VocabularyCheckRequest) -> VocabularyCheckResponse:
        messages = [
            AIMessage(role="system", content=SYSTEM_PROMPT),
            AIMessage(role="user", content=payload.text),
        ]
        try:
            reply = await self._ai.complete(AIRequest(messages=messages, task="vocabulary"))
        except AllProvidersFailedError as exc:
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE, "Vocabulary check is temporarily unavailable."
            ) from exc

        return VocabularyCheckResponse(suggestions=_parse_suggestions(reply.content))


def _parse_suggestions(content: str) -> list[VocabularySuggestion]:
    items = parse_json_items(content, VocabularySuggestion)
    if items is None:
        # Plain prose instead of JSON: show it as a single note.
        return [VocabularySuggestion(original="", suggestion="", explanation=content.strip())]
    return items
