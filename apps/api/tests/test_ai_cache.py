from fluentpilot_ai import AIMessage, AIRequest, AIResponse, TokenUsage
from redis.exceptions import ConnectionError as RedisConnectionError

from src.core.ai_cache import CachingAIOrchestrator, cache_key
from src.core.json_items import is_clean_json
from src.core.usage import RedisUsageRecorder
from tests.test_usage import FakeRedis as FakeUsageRedis

GOOD = '[{"original": "She go", "corrected": "She went", "explanation": "Past tense."}]'


class FakeRedis(FakeUsageRedis):
    """Adds the plain get/set the cache uses."""

    def __init__(self, *, down: bool = False) -> None:
        super().__init__(down=down)
        self.strings: dict[str, str] = {}
        self.ttls: dict[str, int] = {}

    async def get(self, key: str) -> str | None:
        if self.down:
            raise RedisConnectionError("redis is down")
        return self.strings.get(key)

    async def set(self, key: str, value: str, ex: int | None = None) -> None:
        if self.down:
            raise RedisConnectionError("redis is down")
        self.strings[key] = value
        self.ttls[key] = ex


class CountingOrchestrator:
    def __init__(self, content: str = GOOD) -> None:
        self.content = content
        self.calls = 0

    async def complete(self, request: AIRequest) -> AIResponse:
        self.calls += 1
        return AIResponse(
            content=self.content,
            usage=TokenUsage("groq-light", "gpt-oss-20b", 10, 5, 15),
            latency_ms=1.0,
        )

    def get_rate_limits(self) -> dict:
        return {"groq": None}


def _request(task: str = "grammar", text: str = "She go to school yesterday.") -> AIRequest:
    return AIRequest(
        messages=[AIMessage("system", "Check grammar."), AIMessage("user", text)], task=task
    )


async def test_repeated_check_is_answered_from_the_cache():
    inner, redis = CountingOrchestrator(), FakeRedis()
    recorder = RedisUsageRecorder(redis)
    ai = CachingAIOrchestrator(inner, redis, ttl_seconds=3600, recorder=recorder)

    first = await ai.complete(_request())
    second = await ai.complete(_request(text="  She go to school yesterday. "))
    await recorder.wait_for_pending()

    assert inner.calls == 1
    assert second.content == first.content == GOOD
    assert second.usage.provider == "cache"
    assert second.usage.model == "gpt-oss-20b"
    assert redis.ttls[cache_key(_request())] == 3600
    hits = [
        v for bucket in redis.data.values() for k, v in bucket.items() if k.startswith("cache|")
    ]
    assert hits == [1]


async def test_different_text_or_task_is_not_shared():
    inner, redis = CountingOrchestrator(), FakeRedis()
    ai = CachingAIOrchestrator(inner, redis, ttl_seconds=3600)

    await ai.complete(_request())
    await ai.complete(_request(text="She goes to school."))
    await ai.complete(_request(task="vocabulary"))

    assert inner.calls == 3


async def test_conversation_replies_are_never_cached():
    inner, redis = CountingOrchestrator(), FakeRedis()
    ai = CachingAIOrchestrator(inner, redis, ttl_seconds=3600)

    await ai.complete(_request(task="conversation"))
    await ai.complete(_request(task="conversation"))

    assert inner.calls == 2
    assert redis.strings == {}


async def test_garbled_answers_are_not_cached_so_a_retry_asks_again():
    inner, redis = CountingOrchestrator(content="Sorry, I can't help with that."), FakeRedis()
    ai = CachingAIOrchestrator(inner, redis, ttl_seconds=3600)

    await ai.complete(_request())
    await ai.complete(_request())

    assert inner.calls == 2


async def test_zero_ttl_turns_caching_off():
    inner, redis = CountingOrchestrator(), FakeRedis()
    ai = CachingAIOrchestrator(inner, redis, ttl_seconds=0)

    await ai.complete(_request())
    await ai.complete(_request())

    assert inner.calls == 2


async def test_checks_still_work_when_redis_is_down():
    inner = CountingOrchestrator()
    ai = CachingAIOrchestrator(inner, FakeRedis(down=True), ttl_seconds=3600)

    reply = await ai.complete(_request())

    assert reply.content == GOOD
    assert inner.calls == 1


def test_other_methods_pass_through():
    ai = CachingAIOrchestrator(CountingOrchestrator(), FakeRedis(), ttl_seconds=3600)
    assert ai.get_rate_limits() == {"groq": None}


def test_is_clean_json():
    assert is_clean_json(GOOD)
    assert is_clean_json("```json\n" + GOOD + "\n```")
    assert not is_clean_json("Looks fine to me!")
    assert not is_clean_json('[{"original": "a", "corrected": ')
