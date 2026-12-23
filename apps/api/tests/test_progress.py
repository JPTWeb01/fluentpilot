import base64

from fluentpilot_ai import HeardWord
from fluentpilot_ai.speech.scoring import score_pronunciation

from src.core.ai import get_speech_orchestrator
from src.main import app


class FakeScorer:
    def __init__(self, heard: str):
        self.heard = [HeardWord(w, 0.95) for w in heard.split()]

    async def score_pronunciation(self, audio: bytes, target: str):
        return score_pronunciation(target, self.heard)


WORD = {"word": "deadline", "meaning": "The time work must be done."}


async def _headers(client, email="progress@example.com"):
    resp = await client.post(
        "/api/v1/auth/register", json={"email": email, "password": "correct-horse-battery"}
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


async def test_activity_lists_reviews_and_readings(client):
    headers = await _headers(client)
    word_id = (await client.post("/api/v1/words", json=WORD, headers=headers)).json()["id"]
    await client.post(f"/api/v1/words/{word_id}/review", json={"grade": "good"}, headers=headers)

    app.dependency_overrides[get_speech_orchestrator] = lambda: FakeScorer("I have a fan")
    try:
        body = {
            "audio_base64": base64.b64encode(b"x").decode(),
            "mime_type": "audio/webm",
            "text": "I have a fan.",
            "drill_id": "f-p",
        }
        await client.post("/api/v1/drills/score", json=body, headers=headers)
    finally:
        del app.dependency_overrides[get_speech_orchestrator]

    resp = await client.get("/api/v1/progress/activity?days=30", headers=headers)
    assert resp.status_code == 200
    items = resp.json()["items"]
    assert [i["kind"] for i in items] == ["review", "reading"]
    assert items[1]["score"] == 100 and items[1]["drill_id"] == "f-p"
    assert items[0]["score"] is None


async def test_activity_is_per_user_and_checked(client):
    mine = await _headers(client)
    theirs = await _headers(client, "someone@example.com")
    word_id = (await client.post("/api/v1/words", json=WORD, headers=mine)).json()["id"]
    await client.post(f"/api/v1/words/{word_id}/review", json={"grade": "easy"}, headers=mine)

    assert (await client.get("/api/v1/progress/activity", headers=theirs)).json()["items"] == []
    too_long = await client.get("/api/v1/progress/activity?days=1000", headers=mine)
    assert too_long.status_code == 422
    assert (await client.get("/api/v1/progress/activity")).status_code in (401, 403)


async def test_browser_checked_practice_is_recorded(client):
    headers = await _headers(client)
    resp = await client.post(
        "/api/v1/progress/practice", json={"kind": "listening"}, headers=headers
    )
    assert resp.status_code == 204

    items = (await client.get("/api/v1/progress/activity", headers=headers)).json()["items"]
    assert [i["kind"] for i in items] == ["listening"]

    # Speaking and readings are only recorded by the server, never reported.
    fake = await client.post(
        "/api/v1/progress/practice", json={"kind": "speaking"}, headers=headers
    )
    assert fake.status_code == 422
    anonymous = await client.post("/api/v1/progress/practice", json={"kind": "listening"})
    assert anonymous.status_code == 403
