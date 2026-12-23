from types import SimpleNamespace

import pytest

from fluentpilot_ai import AllProvidersFailedError, HeardWord, SpeechOrchestrator
from fluentpilot_ai.speech.scoring import score_pronunciation
from tests.test_whisper_speech_provider import _provider, _wav


def _heard(text: str, probability: float = 0.95) -> list[HeardWord]:
    return [HeardWord(w, probability) for w in text.split()]


def test_clear_reading_scores_full_marks_ignoring_case_and_punctuation():
    result = score_pronunciation("I think, so.", _heard("i Think so"))
    assert result.score == 100
    assert [w.word for w in result.words] == ["I", "think,", "so."]


def test_first_word_is_allowed_lower_confidence():
    heard = [HeardWord("She", 0.5), HeardWord("sells", 0.5)]
    assert [w.score for w in score_pronunciation("She sells", heard).words] == [100, 76]


def test_unsure_word_scores_lower_but_not_zero():
    heard = [HeardWord("I", 0.95), HeardWord("think", 0.3), HeardWord("so", 0.95)]
    think = score_pronunciation("I think so", heard).words[1]
    assert 35 < think.score < 80


def test_wrong_word_is_shown_with_what_was_heard():
    result = score_pronunciation("I think so", _heard("I sink so"))
    think = result.words[1]
    assert think.heard == "sink" and think.score <= 30
    assert result.score < 80


def test_missed_and_extra_words_lower_the_score():
    missed = score_pronunciation("She likes green tea", _heard("She likes tea"))
    assert [w.heard for w in missed.words] == ["she", "likes", None, "tea"]
    assert missed.score == 60
    extra = score_pronunciation("She likes tea", _heard("She she likes tea"))
    assert extra.score == 95


def test_words_heard_joined_or_split_are_not_mistakes():
    assert score_pronunciation("She sells sea shells", _heard("She sells seashells")).score == 100
    assert score_pronunciation("I like football", _heard("I like foot ball")).score == 100


def test_one_wrong_word_keeps_the_sentence_out_of_the_good_band():
    assert score_pronunciation("I need a new fan.", _heard("I need a new pan")).score < 80


def test_numbers_written_as_digits_match_the_word():
    assert score_pronunciation("We leave at six.", _heard("We leave at 6.")).score == 100


def test_free_speech_scores_how_clearly_each_word_came_through():
    heard = [HeardWord(" I", 0.9), HeardWord(" went", 0.95), HeardWord(" shopping", 0.4)]
    result = score_pronunciation(None, heard)
    assert result.transcript == "I went shopping"
    assert [(w.word, w.heard) for w in result.words] == [
        ("I", "i"),
        ("went", "went"),
        ("shopping", "shopping"),
    ]
    assert [w.score for w in result.words][:2] == [100, 100]
    assert result.words[2].score < 80
    assert score_pronunciation(None, []).score == 0


def test_silence_scores_zero():
    result = score_pronunciation("Hello there", [])
    assert result.score == 0 and result.transcript == ""


class WordModel:
    def __init__(self, words):
        self.words = words
        self.options = {}

    def transcribe(self, samples, **options):
        self.options = options
        words = [SimpleNamespace(word=f" {w}", probability=p) for w, p in self.words]
        return iter([SimpleNamespace(text="", words=words)]), None


async def test_orchestrator_scores_with_local_whisper_word_confidence(tmp_path):
    model = WordModel([("Three", 0.9), ("trees", 0.5)])
    orchestrator = SpeechOrchestrator({"whisper": _provider(tmp_path, model)})
    result = await orchestrator.score_pronunciation(_wav(0.3), "Three trees.")
    assert model.options["word_timestamps"] is True
    assert result.transcript == "Three trees"
    assert result.words[0].score == 100 and result.words[1].score < 100


async def test_scoring_without_whisper_fails_cleanly():
    with pytest.raises(AllProvidersFailedError):
        await SpeechOrchestrator({}).score_pronunciation(b"", "Hi")
