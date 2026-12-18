from pydantic import BaseModel

from src.core.json_items import parse_json_items


class Tip(BaseModel):
    word: str
    tip: str


def test_clean_array():
    items = parse_json_items('[{"word": "Wednesday", "tip": "Say WENZ-day."}]', Tip)
    assert items == [Tip(word="Wednesday", tip="Say WENZ-day.")]


def test_empty_array():
    assert parse_json_items("[]", Tip) == []


def test_markdown_fence():
    content = '```json\n[{"word": "a", "tip": "b"}]\n```'
    assert parse_json_items(content, Tip) == [Tip(word="a", tip="b")]


def test_text_around_the_array_and_a_stray_bracket():
    # Seen live: the model put junk before the array and an extra "]" after it.
    content = '"" — [{"word": "comfortable", "tip": "Say KUMF-ter-bul."}]]'
    assert parse_json_items(content, Tip) == [Tip(word="comfortable", tip="Say KUMF-ter-bul.")]


def test_object_wrapping_the_array():
    content = '{"tips": [{"word": "a", "tip": "b"}]}'
    assert parse_json_items(content, Tip) == [Tip(word="a", tip="b")]


def test_single_object_instead_of_array():
    assert parse_json_items('{"word": "a", "tip": "b"}', Tip) == [Tip(word="a", tip="b")]


def test_broken_item_is_dropped_and_good_items_kept():
    # The second item has an unquoted value, which breaks the whole array.
    content = (
        '[{"word": "a", "tip": "b"}, '
        '{"word": "c", "tip": Say it "slowly".}, '
        '{"word": "d", "tip": "e"}]'
    )
    assert parse_json_items(content, Tip) == [Tip(word="a", tip="b"), Tip(word="d", tip="e")]


def test_item_with_wrong_keys_is_dropped():
    content = '[{"word": "a", "tip": "b"}, {"phrase": "c"}, "loose string"]'
    assert parse_json_items(content, Tip) == [Tip(word="a", tip="b")]


def test_unusable_json_gives_empty_list_not_raw_text():
    assert parse_json_items('[{"word": "a", "tip": ', Tip) == []


def test_plain_prose_returns_none():
    assert parse_json_items("Sorry, I can't help with that.", Tip) is None


def test_prose_with_a_stray_bracket_returns_none():
    assert parse_json_items("Nothing to fix [all good].", Tip) is None
