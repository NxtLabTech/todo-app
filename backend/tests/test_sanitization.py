import pytest
from pydantic import ValidationError

from app.models.todo_model import TodoCreate, TodoResponse, TodoUpdate
from app.utils.sanitizer import sanitize_text

PAYLOADS = [
    "<script>alert(1)</script>Buy milk",
    "<img src=x onerror=alert(1)>Buy milk",
    "<scr<script>ipt>alert(1)</scr</script>ipt>Buy milk",
    "&lt;script&gt;alert(1)&lt;/script&gt;Buy milk",
    '<a href="javascript:alert(1)">Buy milk</a>',
    "<b onmouseover=alert(1)>Buy milk</b>",
]


@pytest.mark.parametrize("payload", PAYLOADS)
def test_sanitize_text_removes_markup(payload):
    cleaned = sanitize_text(payload)
    assert "<" not in cleaned


def test_sanitize_text_keeps_plain_text():
    assert sanitize_text("Buy milk") == "Buy milk"
    assert sanitize_text("Tom & Jerry") == "Tom & Jerry"


def test_sanitize_text_none_passes_through():
    assert sanitize_text(None) is None


@pytest.mark.parametrize("payload", PAYLOADS)
def test_create_cleans_title_and_description(payload):
    todo = TodoCreate(title=payload, description=payload)
    assert "<" not in todo.title
    assert "<" not in todo.description


@pytest.mark.parametrize("payload", PAYLOADS)
def test_update_cleans_title_and_description(payload):
    todo = TodoUpdate(title=payload, description=payload)
    assert "<" not in todo.title
    assert "<" not in todo.description


def test_create_rejects_title_that_is_only_tags():
    with pytest.raises(ValidationError):
        TodoCreate(title="<b></b>")


def test_update_rejects_title_that_is_only_tags():
    with pytest.raises(ValidationError):
        TodoUpdate(title="<script></script>")


def test_update_allows_missing_fields():
    todo = TodoUpdate(is_completed=True)
    assert todo.title is None
    assert todo.description is None


def test_create_keeps_missing_description_as_none():
    assert TodoCreate(title="Buy milk").description is None


def test_response_cleans_legacy_rows():
    row = {
        "id": "1",
        "user_id": "u1",
        "title": "<img src=x onerror=alert(1)>Old todo",
        "description": "<script>alert(1)</script>Old note",
        "is_completed": False,
        "created_at": "2026-01-01T00:00:00+00:00",
        "updated_at": "2026-01-01T00:00:00+00:00",
    }
    todo = TodoResponse.model_validate(row)
    assert "<" not in todo.title
    assert "<" not in todo.description
