import os
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_KEY", "test-service-key")
os.environ.setdefault("SUPABASE_ANON_KEY", "test-anon-key")

from app.main import app  # noqa: E402
from app.middleware.auth_middleware import get_current_user  # noqa: E402
from app.models.user_model import CurrentUser  # noqa: E402

client = TestClient(app)


def _override_user() -> CurrentUser:
    return CurrentUser(id="user-123", email="test@example.com")


def test_create_todo_strips_html_tags_before_saving():
    app.dependency_overrides[get_current_user] = _override_user
    expected = {
        "id": "todo-1",
        "user_id": "user-123",
        "title": "Buy milk",
        "description": "Urgent task",
        "is_completed": False,
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    try:
        with patch(
            "app.routes.todos.todo_service.create_todo",
            new=AsyncMock(return_value=expected),
        ) as mock_create:
            resp = client.post(
                "/todos/",
                json={
                    "title": "<script>alert('xss')</script><b>Buy milk</b>",
                    "description": "<p onclick='evil()'>Urgent task</p>",
                },
            )
        assert resp.status_code == 201
        passed_data = mock_create.call_args.args[1]
        assert "<script>" not in passed_data.title
        assert "<b>" not in passed_data.title
        assert "Buy milk" in passed_data.title
        assert passed_data.description == "Urgent task"
    finally:
        app.dependency_overrides.clear()


def test_create_todo_rejects_title_with_only_html_tags():
    app.dependency_overrides[get_current_user] = _override_user
    try:
        resp = client.post(
            "/todos/",
            json={"title": "<img src=x onerror=alert(1)>", "description": "test"},
        )
        assert resp.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_list_todos_sanitizes_existing_stored_html():
    app.dependency_overrides[get_current_user] = _override_user
    legacy_rows = [
        {
            "id": "todo-legacy",
            "user_id": "user-123",
            "title": "<script>alert('hacked')</script>Legacy todo",
            "description": "<iframe src='evil.com'></iframe>Check notes",
            "is_completed": False,
            "created_at": "2026-07-01T10:00:00+00:00",
            "updated_at": "2026-07-01T10:00:00+00:00",
        }
    ]
    try:
        with patch(
            "app.routes.todos.todo_service.list_user_todos",
            new=AsyncMock(return_value=legacy_rows),
        ):
            resp = client.get("/todos/")
        assert resp.status_code == 200
        item = resp.json()[0]
        assert "<script>" not in item["title"]
        assert "<iframe" not in item["description"]
        assert "Legacy todo" in item["title"]
        assert item["description"] == "Check notes"
    finally:
        app.dependency_overrides.clear()


def test_update_todo_strips_html_and_rejects_empty_after_sanitization():
    app.dependency_overrides[get_current_user] = _override_user
    existing = {
        "id": "todo-2",
        "user_id": "user-123",
        "title": "Existing",
        "description": None,
        "is_completed": False,
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    updated = {**existing, "title": "Updated title", "description": "Safe desc"}
    try:
        with (
            patch("app.routes.todos.todo_service.get_todo", new=AsyncMock(return_value=existing)),
            patch("app.routes.todos.todo_service.update_todo", new=AsyncMock(return_value=updated)) as mock_update,
        ):
            resp = client.patch(
                "/todos/todo-2",
                json={"title": "<b>Updated title</b>", "description": "<i>Safe desc</i>"},
            )
        assert resp.status_code == 200
        assert mock_update.call_args.args[1].title == "Updated title"
        assert mock_update.call_args.args[1].description == "Safe desc"

        bad_resp = client.patch("/todos/todo-2", json={"title": "<br><hr>"})
        assert bad_resp.status_code == 422
    finally:
        app.dependency_overrides.clear()
