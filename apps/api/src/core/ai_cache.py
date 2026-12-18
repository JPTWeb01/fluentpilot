"""Reuses coach-check answers for text that was already checked.

Grammar, vocabulary, pronunciation and accent checks answer the same way for
the same sentence, so a repeat is served from Redis instead of spending one
of the provider's daily requests. Conversation replies are never cached: they
depend on the whole conversation and should feel fresh.

The key is a hash of the task, temperature and every message (system prompt
included), so editing a prompt starts a fresh cache. Only replies that are
clean JSON are stored, so a garbled answer is retried rather than repeated.
Redis trouble never fails a check: it just goes to the AI as before.
"""

import hashlib
import json
import logging
import time

from fluentpilot_ai import AIOrchestrator, AIRequest, AIResponse, TokenUsage
from redis.asyncio import Redis
from redis.exceptions import RedisError

from src.core.json_items import is_clean_json
from src.core.usage import RedisUsageRecorder

logger = logging.getLogger("fluentpilot.ai_cache")

CACHEABLE_TASKS = frozenset({"grammar", "vocabulary", "pronunciation", "accent"})
KEY_PREFIX = "fp:aicache:"
CACHE_PROVIDER = "cache"


def cache_key(request: AIRequest) -> str:
    payload = json.dumps(
        {
            "task": request.task,
            "temperature": request.temperature,
            "max_tokens": request.max_tokens,
            "messages": [[m.role, m.content.strip()] for m in request.messages],
        },
        ensure_ascii=False,
    )
    digest = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    return f"{KEY_PREFIX}{request.task}:{digest}"


class CachingAIOrchestrator:
    """Wraps AIOrchestrator; anything it doesn't override passes straight through."""

    def __init__(
        self,
        inner: AIOrchestrator,
        redis: Redis,
        *,
        ttl_seconds: int,
        recorder: RedisUsageRecorder | None = None,
    ) -> None:
        self._inner = inner
        self._redis = redis
        self._ttl = ttl_seconds
        self._recorder = recorder

    def __getattr__(self, name: str):
        return getattr(self._inner, name)

    async def complete(self, request: AIRequest) -> AIResponse:
        if self._ttl <= 0 or request.task not in CACHEABLE_TASKS:
            return await self._inner.complete(request)

        started = time.perf_counter()
        key = cache_key(request)
        cached = await self._get(key)
        if cached is not None:
            if self._recorder is not None:
                self._recorder.record_cache_hit(task=request.task)
            return AIResponse(
                content=cached["content"],
                usage=TokenUsage(
                    provider=CACHE_PROVIDER,
                    model=cached.get("model", ""),
                    prompt_tokens=0,
                    completion_tokens=0,
                    total_tokens=0,
                ),
                latency_ms=(time.perf_counter() - started) * 1000,
            )

        response = await self._inner.complete(request)
        if is_clean_json(response.content):
            await self._set(key, response)
        return response

    async def _get(self, key: str) -> dict | None:
        try:
            raw = await self._redis.get(key)
        except RedisError as exc:
            logger.warning("ai_cache_read_failed error=%s", exc)
            return None
        if raw is None:
            return None
        try:
            value = json.loads(raw)
        except json.JSONDecodeError:
            return None
        return value if isinstance(value, dict) and "content" in value else None

    async def _set(self, key: str, response: AIResponse) -> None:
        value = json.dumps(
            {
                "content": response.content,
                "provider": response.usage.provider,
                "model": response.usage.model,
            },
            ensure_ascii=False,
        )
        try:
            await self._redis.set(key, value, ex=self._ttl)
        except RedisError as exc:
            logger.warning("ai_cache_write_failed error=%s", exc)
