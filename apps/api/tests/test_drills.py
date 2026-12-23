import base64

from fluentpilot_ai import HeardWord
from fluentpilot_ai.exceptions import AllProvidersFailedError
from fluentpilot_ai.speech.scoring import score_pronunciation

from src.core.ai import get_speech_orchestrator
from src.main import app

AUDIO = base64.b64encode(b"recording").decode("ascii")


class FakeScorer:
    def __init__(self, heard: str = "", probability: float = 0.95, fails: bool = False):
        self.heard = [HeardWord(w, probability) for w in heard.split()]
        self.fails = fails
        self.calls: list[tuple[bytes, str]] = []

    async def score_pronunciation(self, audio: bytes, target: str | None):
        self.calls.append((audio, target))
        if self.fails:
            raise AllProvidersFailedError("score_pronunciation", {})
        return score_pronunciation(target, self.heard)


async def _headers(client, email="reader@example.com"):
    resp = await client.post(
        "/api/v1/auth/register", json={"email": email, "password": "correct-horse-battery"}
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


async def _score(client, headers, scorer, text, drill_id=None):
    app.dependency_overrides[get_speech_orchestrator] = lambda: scorer
    try:
        body = {"audio_base64": AUDIO, "mime_type": "audio/webm"}
        if text is not None:
            body["text"] = text
        if drill_id:
            body["drill_id"] = drill_id
        return await client.post("/api/v1/drills/score", json=body, headers=headers)
    finally:
        del app.dependency_overrides[get_speech_orchestrator]


async def test_score_returns_each_word_and_keeps_the_best(client):
    headers = await _headers(client)
    first = await _score(client, headers, FakeScorer("I have a pan"), "I have a fan.", "f-p")
    assert first.status_code == 200
    body = first.json()
    assert body["words"][3] == {"word": "fan.", "heard": "pan", "score": 20}
    assert body["score"] == 65 and body["best"] == body["score"]

    second = await _score(client, headers, FakeScorer("I have a fan"), "I have a fan.", "f-p")
    assert second.json()["score"] == 100 and second.json()["best"] == 100
    worse = await _score(client, headers, FakeScorer("I have a pan"), "I have a fan.", "f-p")
    assert worse.json()["best"] == 100

    progress = (await client.get("/api/v1/drills/progress", headers=headers)).json()
    assert progress["sentences"] == [
        {
            "drill_id": "f-p",
            "sentence": "I have a fan.",
            "best": 100,
            "last": worse.json()["score"],
            "attempts": 3,
        }
    ]


async def test_free_practice_and_silence_are_not_saved(client):
    headers = await _headers(client)
    free = await _score(client, headers, FakeScorer("hello there"), "Hello there.")
    assert free.json()["score"] == 100 and free.json()["best"] is None
    silent = await _score(client, headers, FakeScorer(""), "Hello there.", "th")
    assert silent.json()["score"] == 0 and silent.json()["best"] is None
    assert (await client.get("/api/v1/drills/progress", headers=headers)).json() == {
        "sentences": []
    }


async def test_free_speech_is_scored_but_not_saved(client):
    headers = await _headers(client)
    scorer = FakeScorer("I went to the market", probability=0.5)
    resp = await _score(client, headers, scorer, None)
    assert resp.status_code == 200
    body = resp.json()
    assert body["transcript"] == "I went to the market"
    assert [w["word"] for w in body["words"]] == ["I", "went", "to", "the", "market"]
    assert 50 < body["score"] < 100 and body["best"] is None
    assert scorer.calls[0][1] is None
    # A drill score needs its sentence.
    assert (await _score(client, headers, FakeScorer("hi"), None, "th")).status_code == 422
    assert (await client.get("/api/v1/drills/progress", headers=headers)).json() == {
        "sentences": []
    }


async def test_progress_is_per_user(client):
    mine = await _headers(client)
    await _score(client, mine, FakeScorer("Hello"), "Hello", "th")
    theirs = await _headers(client, "other@example.com")
    resp = await client.get("/api/v1/drills/progress", headers=theirs)
    assert resp.json() == {"sentences": []}


async def test_scoring_unavailable_is_503(client):
    headers = await _headers(client)
    resp = await _score(client, headers, FakeScorer(fails=True), "Hello", "th")
    assert resp.status_code == 503


async def test_bad_input_is_rejected(client):
    headers = await _headers(client)
    assert (await _score(client, headers, FakeScorer(), "x" * 201)).status_code == 422
    assert (await _score(client, headers, FakeScorer(), "Hi", "Bad Id!")).status_code == 422
    app.dependency_overrides[get_speech_orchestrator] = lambda: FakeScorer()
    resp = await client.post(
        "/api/v1/drills/score",
        json={"audio_base64": "%%%", "mime_type": "audio/webm", "text": "Hi"},
        headers=headers,
    )
    del app.dependency_overrides[get_speech_orchestrator]
    assert resp.status_code == 422
    assert (await client.get("/api/v1/drills/progress")).status_code in (401, 403)
