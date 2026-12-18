from datetime import UTC, date, datetime

from fluentpilot_ai import TokenUsage
from redis.exceptions import ConnectionError as RedisConnectionError

from src.core.ai import get_ai_orchestrator, get_speech_orchestrator
from src.core.usage import RedisUsageRecorder, get_redis, hour_key, read_usage
from src.main import app
from tests.test_voice import FakeAIOrchestrator, FakeSpeechOrchestrator, _authed_headers


class FakePipeline:
    def __init__(self, redis: "FakeRedis") -> None:
        self._redis = redis
        self._ops: list[tuple] = []

    def hincrby(self, key: str, field: str, amount: int) -> None:
        self._ops.append(("hincrby", key, field, amount))

    def expire(self, key: str, seconds: int) -> None:
        self._ops.append(("expire", key, seconds))

    def hgetall(self, key: str) -> None:
        self._ops.append(("hgetall", key))

    async def execute(self) -> list:
        if self._redis.down:
            raise RedisConnectionError("redis is down")
        results = []
        for op in self._ops:
            if op[0] == "hincrby":
                bucket = self._redis.data.setdefault(op[1], {})
                bucket[op[2]] = bucket.get(op[2], 0) + op[3]
                results.append(bucket[op[2]])
            elif op[0] == "expire":
                self._redis.expiry[op[1]] = op[2]
                results.append(True)
            else:
                results.append({k: str(v) for k, v in self._redis.data.get(op[1], {}).items()})
        return results


class FakeRedis:
    """Just the pipeline commands the usage code uses."""

    def __init__(self, *, down: bool = False) -> None:
        self.data: dict[str, dict[str, int]] = {}
        self.expiry: dict[str, int] = {}
        self.down = down

    def pipeline(self) -> FakePipeline:
        return FakePipeline(self)


def _usage(provider: str, model: str, tokens: int) -> TokenUsage:
    return TokenUsage(
        provider=provider,
        model=model,
        prompt_tokens=0,
        completion_tokens=tokens,
        total_tokens=tokens,
    )


async def test_recorder_counts_chat_and_speech_requests_in_the_current_hour():
    redis = FakeRedis()
    now = datetime(2026, 12, 18, 19, 30, tzinfo=UTC)
    recorder = RedisUsageRecorder(redis, clock=lambda: now)

    recorder.record(task="grammar", usage=_usage("groq-light", "gpt-oss-20b", 100), latency_ms=5)
    recorder.record(task="grammar", usage=_usage("groq-light", "gpt-oss-20b", 50), latency_ms=5)
    recorder.record_speech(operation="stt", provider="whisper", latency_ms=5)
    await recorder.wait_for_pending()

    bucket = redis.data["fp:usage:2026121819"]
    assert bucket["chat|groq-light|gpt-oss-20b|grammar|r"] == 2
    assert bucket["chat|groq-light|gpt-oss-20b|grammar|t"] == 150
    assert bucket["stt|whisper|||r"] == 1
    assert redis.expiry["fp:usage:2026121819"] == 35 * 24 * 3600


async def test_recorder_never_raises_when_redis_is_down():
    recorder = RedisUsageRecorder(FakeRedis(down=True))

    recorder.record(task="conversation", usage=_usage("groq", "m", 1), latency_ms=1)
    await recorder.wait_for_pending()  # the failure is only logged


async def test_read_usage_sums_each_local_day_in_the_viewers_time_zone():
    redis = FakeRedis()
    # 03:00 UTC on Dec 19 is still Dec 18 (22:00) at UTC-5.
    late_evening = datetime(2026, 12, 19, 3, 0, tzinfo=UTC)
    morning = datetime(2026, 12, 18, 14, 0, tzinfo=UTC)  # 09:00 on Dec 18 at UTC-5
    two_days_ago = datetime(2026, 12, 17, 12, 0, tzinfo=UTC)
    for moment, count in ((late_evening, 2), (morning, 3), (two_days_ago, 7)):
        redis.data[hour_key(moment)] = {"chat|groq|gpt-oss-120b|conversation|r": count}

    days = await read_usage(
        redis, days=3, tz_offset_minutes=-300, now=datetime(2026, 12, 19, 4, 0, tzinfo=UTC)
    )

    assert [d.date for d in days] == [date(2026, 12, 18), date(2026, 12, 17), date(2026, 12, 16)]
    assert [sum(r.requests for r in d.rows) for d in days] == [5, 7, 0]
    assert days[0].rows[0].provider == "groq"
    assert days[0].rows[0].task == "conversation"


async def test_usage_report_endpoint(client):
    headers = await _authed_headers(client)
    redis = FakeRedis()
    recorder = RedisUsageRecorder(redis)
    recorder.record(task="grammar", usage=_usage("groq-light", "gpt-oss-20b", 10), latency_ms=1)
    await recorder.wait_for_pending()
    app.dependency_overrides[get_redis] = lambda: redis
    app.dependency_overrides[get_ai_orchestrator] = lambda: FakeAIOrchestrator()
    app.dependency_overrides[get_speech_orchestrator] = lambda: FakeSpeechOrchestrator()

    resp = await client.get("/api/v1/usage?days=2&tz_offset_minutes=0", headers=headers)

    for dep in (get_redis, get_ai_orchestrator, get_speech_orchestrator):
        del app.dependency_overrides[dep]
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["days"]) == 2
    assert body["days"][0]["rows"] == [
        {
            "kind": "chat",
            "provider": "groq-light",
            "model": "gpt-oss-20b",
            "task": "grammar",
            "requests": 1,
            "tokens": 10,
        }
    ]
    assert body["limits"]["groq"]["chat"]["remaining_requests"] == 999


async def test_usage_report_says_when_redis_is_unreachable(client):
    headers = await _authed_headers(client)
    app.dependency_overrides[get_redis] = lambda: FakeRedis(down=True)
    app.dependency_overrides[get_ai_orchestrator] = lambda: FakeAIOrchestrator()
    app.dependency_overrides[get_speech_orchestrator] = lambda: FakeSpeechOrchestrator()

    resp = await client.get("/api/v1/usage", headers=headers)

    for dep in (get_redis, get_ai_orchestrator, get_speech_orchestrator):
        del app.dependency_overrides[dep]
    assert resp.status_code == 503


async def test_usage_report_requires_auth(client):
    resp = await client.get("/api/v1/usage")
    assert resp.status_code in (401, 403)
