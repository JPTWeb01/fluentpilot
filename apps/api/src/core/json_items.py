"""Lenient parsing of the JSON arrays the coach-check prompts ask the AI for.

Models usually return a clean array, but sometimes add a markdown fence, a
sentence before or after it, a stray closing bracket, or one broken item. The
user should never see that raw JSON, so this recovers every item that is
still valid and drops the rest.
"""

import json
import logging
import re
from typing import TypeVar

from pydantic import BaseModel, ValidationError

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

# Models sometimes wrap JSON in a markdown fence despite instructions not to.
_JSON_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE | re.MULTILINE)

# A flat {...} object (no nested braces): enough for every coach-check item.
_FLAT_OBJECT_RE = re.compile(r"\{[^{}]*\}")

_decoder = json.JSONDecoder()


def parse_json_items(content: str, model: type[T]) -> list[T] | None:
    """Return the valid items in ``content``, or None if it holds no JSON at all.

    None means the reply was plain prose, which callers may show as-is.
    An empty list means the reply was JSON but held nothing usable.
    """
    cleaned = _JSON_FENCE_RE.sub("", content).strip()
    if "[" not in cleaned and "{" not in cleaned:
        return None

    raw_items = _decode_array(cleaned)
    salvaged = raw_items is None
    if salvaged:
        raw_items = _salvage_objects(cleaned)
        if not raw_items and "{" not in cleaned:
            # Only a stray "[" in ordinary prose.
            return None

    items = []
    for raw in raw_items:
        if not isinstance(raw, dict):
            continue
        try:
            items.append(model(**raw))
        except (ValidationError, TypeError):
            continue

    if salvaged or len(items) != len(raw_items):
        logger.warning(
            "coach_check_json_repaired kept=%d of=%d model=%s",
            len(items),
            len(raw_items),
            model.__name__,
        )
    return items


def is_clean_json(content: str) -> bool:
    """True when ``content`` is a well-formed JSON reply (fence allowed, no repairs needed)."""
    cleaned = _JSON_FENCE_RE.sub("", content).strip()
    if "[" not in cleaned and "{" not in cleaned:
        return False
    return _decode_array(cleaned) is not None


def _decode_array(text: str) -> list | None:
    """Decode the JSON that starts at the first bracket, ignoring text around it.

    Returns None when that JSON is broken, so the caller can rescue items one by one.
    """
    start = min(i for i in (text.find("["), text.find("{")) if i != -1)
    try:
        value, _ = _decoder.raw_decode(text, start)
    except json.JSONDecodeError:
        return None
    if isinstance(value, list):
        return value
    if isinstance(value, dict):
        # e.g. {"tips": [...]} instead of a bare array.
        lists = [v for v in value.values() if isinstance(v, list)]
        if len(lists) == 1:
            return lists[0]
        # A lone item object: treat it as a one-item array.
        return [value]
    return None


def _salvage_objects(text: str) -> list:
    """Decode each flat {...} object on its own, keeping the ones that parse."""
    salvaged = []
    for match in _FLAT_OBJECT_RE.finditer(text):
        try:
            salvaged.append(json.loads(match.group(0)))
        except json.JSONDecodeError:
            continue
    return salvaged
