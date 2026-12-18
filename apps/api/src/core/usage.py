"""Counts every AI and speech request in Redis, for the Usage page.

Counts go into one Redis hash per UTC hour (``fp:usage:YYYYMMDDHH``), so a
"day" can be summed in the viewer's own time zone. For time zones that aren't
a whole number of hours from UTC, a day boundary is rounded to the hour.
Each hash field is ``kind|provider|model|task|r`` (requests) or ``...|t``
(tokens); kind is "chat", "stt" or "tts".
"""

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from functools import lru_cache
from typing import Any

from fluentpilot_ai import TokenUsage
from fluentpilot_ai.usage import LoggingUsageRecorder
from redis.asyncio import Redis

from src.core.config import get_settings

logger = logging.getLogger("fluentpilot.usage")

KEY_PREFIX = "fp:usage:"
KEEP_DAYS = 35
SEP = "|"


def hour_key(moment: datetime) -> str:
    return KEY_PREFIX + moment.astimezone(UTC).strftime("%Y%m%d%H")


class RedisUsageRecorder:
    """Logs each request (as before) and adds it to Redis in the background.

    The orchestrators call ``record``/``record_speech`` synchronously, so the
    Redis write is scheduled as a task: a slow or stopped Redis never delays or
    fails a practice turn, it only leaves a gap in the counts (and a log line).
    """

    def __init__(
        self, redis: Redis, *, clock: Callable[[], datetime] = lambda: datetime.now(UTC)
    ) -> None:
        self._redis = redis
        self._clock = clock
        self._log = LoggingUsageRecorder()
        self._pending: set[asyncio.Task[None]] = set()

    def record(self, *, task: str, usage: TokenUsage, latency_ms: float) -> None:
        self._log.record(task=task, usage=usage, latency_ms=latency_ms)
        self._spawn(self._add("chat", usage.provider, usage.model, task, usage.total_tokens))

    def record_speech(self, *, operation: str, provider: str, latency_ms: float) -> None:
        self._log.record_speech(operation=operation, provider=provider, latency_ms=latency_ms)
        self._spawn(self._add(operation, provider, "", "", 0))

    def record_cache_hit(self, *, task: str) -> None:
        """A check answered from the cache: no provider request was spent."""
        logger.info("ai_cache_hit task=%s", task)
        self._spawn(self._add("cache", "cache", "", task, 0))

    async def wait_for_pending(self) -> None:
        """Lets tests (and shutdown) wait for the background writes."""
        if self._pending:
            await asyncio.gather(*self._pending, return_exceptions=True)

    def _spawn(self, write: Awaitable[None]) -> None:
        task = asyncio.ensure_future(write)
        self._pending.add(task)
        task.add_done_callback(self._done)

    def _done(self, task: asyncio.Task[None]) -> None:
        self._pending.discard(task)
        if not task.cancelled() and task.exception() is not None:
            logger.warning("usage_record_failed error=%s", task.exception())

    async def _add(self, kind: str, provider: str, model: str, task: str, tokens: int) -> None:
        key = hour_key(self._clock())
        base = SEP.join((kind, provider, model, task))
        pipe = self._redis.pipeline()
        pipe.hincrby(key, f"{base}{SEP}r", 1)
        if tokens:
            pipe.hincrby(key, f"{base}{SEP}t", tokens)
        pipe.expire(key, KEEP_DAYS * 24 * 3600)
        await pipe.execute()


@dataclass
class UsageRow:
    kind: str
    provider: str
    model: str
    task: str
    requests: int = 0
    tokens: int = 0


@dataclass
class DayUsage:
    date: date
    rows: list[UsageRow] = field(default_factory=list)


async def read_usage(
    redis: Redis, *, days: int, tz_offset_minutes: int, now: datetime | None = None
) -> list[DayUsage]:
    """The last ``days`` local days, newest first, each summed from its 24 hours."""
    now = (now or datetime.now(UTC)).astimezone(UTC)
    offset = timedelta(minutes=tz_offset_minutes)
    today = (now + offset).date()

    day_keys: list[tuple[date, list[str]]] = []
    for back in range(days):
        local_day = today - timedelta(days=back)
        start_utc = datetime.combine(local_day, datetime.min.time(), UTC) - offset
        day_keys.append((local_day, [hour_key(start_utc + timedelta(hours=h)) for h in range(24)]))

    pipe = redis.pipeline()
    for _, keys in day_keys:
        for key in keys:
            pipe.hgetall(key)
    hashes: list[dict[Any, Any]] = await pipe.execute()

    result: list[DayUsage] = []
    for index, (local_day, _) in enumerate(day_keys):
        totals: dict[tuple[str, str, str, str], UsageRow] = {}
        for fields in hashes[index * 24 : (index + 1) * 24]:
            for raw_field, raw_value in fields.items():
                name = raw_field.decode() if isinstance(raw_field, bytes) else raw_field
                parts = name.split(SEP)
                if len(parts) != 5:
                    continue
                kind, provider, model, task, measure = parts
                ident = (kind, provider, model, task)
                row = totals.setdefault(ident, UsageRow(kind, provider, model, task))
                value = int(raw_value)
                if measure == "r":
                    row.requests += value
                elif measure == "t":
                    row.tokens += value
        rows = sorted(totals.values(), key=lambda r: (r.kind, r.provider, r.model, r.task))
        result.append(DayUsage(local_day, rows))
    return result


@lru_cache
def get_redis() -> Redis:
    # Short timeouts: a stopped Redis must not stall a practice turn.
    return Redis.from_url(
        get_settings().redis_url,
        decode_responses=True,
        socket_connect_timeout=1,
        socket_timeout=1,
    )


@lru_cache
def get_usage_recorder() -> RedisUsageRecorder:
    return RedisUsageRecorder(get_redis())
