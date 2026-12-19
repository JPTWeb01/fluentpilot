from uuid import uuid4

from starlette.requests import Request

from src.core.ai import get_ai_orchestrator
from src.core.rate_limit import rate_limit_key
from src.core.security import create_access_token, create_refresh_token
from src.main import app
from tests.test_voice import FakeAIOrchestrator


async def _register(client, email: str) -> dict[str, str]:
    resp = await client.post(
        "/api/v1/auth/register", json={"email": email, "password": "correct-horse-battery"}
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def _request(headers: dict[str, str], client: str = "172.18.0.5") -> Request:
    return Request(
        {
            "type": "http",
            "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
            "client": (client, 12345),
        }
    )


def test_signed_in_requests_are_counted_per_account():
    user_id = uuid4()
    token = create_access_token(user_id)
    key = rate_limit_key(_request({"Authorization": f"Bearer {token}"}))
    assert key == f"user:{user_id}"


def test_signed_out_requests_use_the_forwarded_client_address():
    headers = {"X-Forwarded-For": "100.101.102.103, 172.18.0.1"}
    assert rate_limit_key(_request(headers)) == "ip:100.101.102.103"
    assert rate_limit_key(_request({})) == "ip:172.18.0.5"


def test_bad_or_refresh_tokens_fall_back_to_the_address():
    refresh = create_refresh_token(uuid4())
    for value in ("Bearer not-a-jwt", f"Bearer {refresh}", "Basic abc"):
        assert rate_limit_key(_request({"Authorization": value})) == "ip:172.18.0.5"


async def test_one_account_hitting_its_limit_does_not_block_another(client):
    app.dependency_overrides[get_ai_orchestrator] = lambda: FakeAIOrchestrator()
    alice = await _register(client, "alice@example.com")
    bob = await _register(client, "bob@example.com")  # same client address as alice
    body = {"text": "She go to school."}

    statuses = [
        (await client.post("/api/v1/grammar/check", json=body, headers=alice)).status_code
        for _ in range(11)
    ]
    bob_status = (await client.post("/api/v1/grammar/check", json=body, headers=bob)).status_code

    del app.dependency_overrides[get_ai_orchestrator]
    assert statuses[:10] == [200] * 10
    assert statuses[10] == 429
    assert bob_status == 200
