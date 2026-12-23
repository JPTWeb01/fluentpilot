"""Grade how clearly a learner said a target sentence, word by word.

Uses what local Whisper heard and how sure it was of each word. This is a
practice signal, not a lab measurement: Whisper's language model can still
"hear" a common word that was said unclearly, so a mispronounced word usually
lowers its confidence rather than changing the word.
"""

import re
from dataclasses import dataclass
from difflib import SequenceMatcher

# Whisper is rarely above this even for a native speaker, so it counts as full marks.
CONFIDENT = 0.8
# Whisper is always less sure of the first word (measured 0.45-0.9 on clear speech).
CONFIDENT_FIRST = 0.5
# A word Whisper heard but was unsure of never scores below this.
UNSURE_FLOOR = 35
# A different word was heard: at most this, more when it was close ("like"/"likes").
WRONG_WORD_MAX = 30
EXTRA_WORD_PENALTY = 5
# Each wrong or missed word costs this much more, so a sentence with a wrong word
# is never "good" overall just because the other words were clear.
WRONG_WORD_PENALTY = 15
MAX_EXTRA_PENALTY = 20


@dataclass(frozen=True, slots=True)
class HeardWord:
    word: str
    probability: float


@dataclass(frozen=True, slots=True)
class WordScore:
    word: str
    """The word as written in the target sentence."""
    heard: str | None
    """What Whisper heard there: the same word, another word, or None if missed."""
    score: int


@dataclass(frozen=True, slots=True)
class PronunciationScore:
    score: int
    transcript: str
    words: list[WordScore]


_NUMBERS = (
    "zero one two three four five six seven eight nine ten eleven twelve thirteen "
    "fourteen fifteen sixteen seventeen eighteen nineteen twenty"
).split()
_NUMBER_WORDS = {str(n): word for n, word in enumerate(_NUMBERS)} | {
    "30": "thirty",
    "40": "forty",
    "50": "fifty",
    "60": "sixty",
    "70": "seventy",
    "80": "eighty",
    "90": "ninety",
    "100": "hundred",
}


def _normalize(word: str) -> str:
    cleaned = re.sub(r"[^a-z0-9']", "", word.lower().replace("\u2019", "'"))
    # Whisper writes "six" as "6"; the learner said the word right.
    return _NUMBER_WORDS.get(cleaned, cleaned)


def _confidence_score(probability: float, *, first: bool = False) -> int:
    confident = CONFIDENT_FIRST if first else CONFIDENT
    if probability >= confident:
        return 100
    scaled = UNSURE_FLOOR + (100 - UNSURE_FLOOR) * max(probability, 0.0) / confident
    return round(scaled)


def _wrong_word_score(target: str, heard: str) -> int:
    return round(WRONG_WORD_MAX * SequenceMatcher(None, target, heard).ratio())


def score_pronunciation(target: str | None, heard: list[HeardWord]) -> PronunciationScore:
    """Score ``heard`` against ``target``. With no target (free speech) what was
    heard is the target, so the score is how clearly each word came through."""
    if target is None:
        target = " ".join(h.word.strip() for h in heard)
    target_words = [w for w in target.split() if _normalize(w)]
    heard_words = [h for h in heard if _normalize(h.word)]
    transcript = " ".join(h.word.strip() for h in heard_words)
    a = [_normalize(w) for w in target_words]
    b = [_normalize(h.word) for h in heard_words]

    scores: list[WordScore] = []
    extra = 0
    for op, i1, i2, j1, j2 in SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            for i, j in zip(range(i1, i2), range(j1, j2), strict=True):
                score = _confidence_score(heard_words[j].probability, first=j == 0)
                scores.append(WordScore(target_words[i], b[j], score))
        elif op == "insert":
            extra += j2 - j1
        elif "".join(a[i1:i2]) == "".join(b[j1:j2]):
            # Only the spacing differs ("sea shells" heard as "seashells"): not a mistake.
            score = round(
                sum(_confidence_score(h.probability) for h in heard_words[j1:j2]) / (j2 - j1)
            )
            scores.extend(WordScore(target_words[i], a[i], score) for i in range(i1, i2))
        else:  # replace or delete: pair what lines up, the rest was missed or extra
            for k, i in enumerate(range(i1, i2)):
                j = j1 + k
                if j < j2:
                    scores.append(WordScore(target_words[i], b[j], _wrong_word_score(a[i], b[j])))
                else:
                    scores.append(WordScore(target_words[i], None, 0))
            extra += max(0, (j2 - j1) - (i2 - i1))

    if not scores:
        return PronunciationScore(0, transcript, [])
    average = sum(s.score for s in scores) / len(scores)
    wrong = sum(1 for s in scores if s.heard != _normalize(s.word))
    penalty = min(MAX_EXTRA_PENALTY, EXTRA_WORD_PENALTY * extra) + WRONG_WORD_PENALTY * wrong
    return PronunciationScore(max(0, round(average - penalty)), transcript, scores)
