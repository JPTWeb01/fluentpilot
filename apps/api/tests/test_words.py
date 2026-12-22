from datetime import UTC, datetime, timedelta

from src.modules.words.schedule import AGAIN_DELAY, next_review

NOW = datetime(2026, 12, 20, 9, 0, tzinfo=UTC)


def test_remembering_a_word_waits_longer_each_time():
    stage, gaps = 0, []
    for _ in range(5):
        review = next_review(stage, "good", NOW)
        gaps.append((review.due_at - NOW).days)
        stage = review.stage
    assert gaps == [1, 3, 7, 16, 35]


def test_forgetting_starts_again_soon():
    review = next_review(5, "again", NOW)
    assert review.stage == 0 and review.due_at == NOW + AGAIN_DELAY and review.forgotten


def test_hard_keeps_the_stage_with_a_shorter_wait():
    assert next_review(0, "hard", NOW).stage == 1
    review = next_review(3, "hard", NOW)
    assert review.stage == 3 and review.due_at == NOW + timedelta(days=4)


def test_easy_skips_a_stage_and_stops_at_the_top():
    assert next_review(1, "easy", NOW).stage == 3
    assert next_review(7, "easy", NOW).stage == 7


async def _headers(client, email="words@example.com"):
    resp = await client.post(
        "/api/v1/auth/register", json={"email": email, "password": "correct-horse-battery"}
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


WORD = {"word": "Schedule", "meaning": "A plan of times.", "example": "Check the schedule."}


async def test_add_review_and_list_words(client):
    headers = await _headers(client)
    added = await client.post("/api/v1/words", json=WORD, headers=headers)
    assert added.status_code == 201
    body = added.json()
    assert body["word"] == "schedule" and body["stage"] == 0 and body["source"] == "own"

    # The same word again (any case) keeps its progress.
    again = await client.post("/api/v1/words", json={**WORD, "word": " SCHEDULE "}, headers=headers)
    assert again.status_code == 200 and again.json()["id"] == body["id"]

    listed = (await client.get("/api/v1/words", headers=headers)).json()
    assert listed["due"] == 1 and listed["learned"] == 0 and len(listed["words"]) == 1

    reviewed = await client.post(
        f"/api/v1/words/{body['id']}/review", json={"grade": "good"}, headers=headers
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["stage"] == 1 and reviewed.json()["reviews"] == 1
    assert (await client.get("/api/v1/words", headers=headers)).json()["due"] == 0

    forgot = await client.post(
        f"/api/v1/words/{body['id']}/review", json={"grade": "again"}, headers=headers
    )
    assert forgot.json()["stage"] == 0 and forgot.json()["lapses"] == 1


async def test_words_are_private_and_can_be_deleted(client):
    mine = await _headers(client)
    theirs = await _headers(client, "other@example.com")
    word_id = (await client.post("/api/v1/words", json=WORD, headers=mine)).json()["id"]

    assert (await client.get("/api/v1/words", headers=theirs)).json()["words"] == []
    review = await client.post(
        f"/api/v1/words/{word_id}/review", json={"grade": "good"}, headers=theirs
    )
    assert review.status_code == 404
    assert (await client.delete(f"/api/v1/words/{word_id}", headers=theirs)).status_code == 404

    assert (await client.delete(f"/api/v1/words/{word_id}", headers=mine)).status_code == 204
    assert (await client.get("/api/v1/words", headers=mine)).json()["words"] == []


async def test_bad_words_are_rejected(client):
    headers = await _headers(client)
    for bad in (
        {**WORD, "word": "<script>"},
        {**WORD, "word": "x" * 41},
        {**WORD, "meaning": ""},
        {**WORD, "source": "Bad Source"},
    ):
        assert (await client.post("/api/v1/words", json=bad, headers=headers)).status_code == 422
    word_id = (await client.post("/api/v1/words", json=WORD, headers=headers)).json()["id"]
    bad_grade = await client.post(
        f"/api/v1/words/{word_id}/review", json={"grade": "perfect"}, headers=headers
    )
    assert bad_grade.status_code == 422
    assert (await client.get("/api/v1/words")).status_code in (401, 403)
