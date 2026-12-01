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


def test_create_todo_with_date_only_due_date():
    app.dependency_overrides[get_current_user] = _override_user
    expected = {
        "id": "todo-1",
        "user_id": "user-123",
        "title": "Submit report",
        "description": "Quarterly metrics",
        "is_completed": False,
        "due_date": "2026-07-15T00:00:00+00:00",
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    try:
        with patch("app.routes.todos.todo_service.create_todo", new=AsyncMock(return_value=expected)) as mock_create:
            resp = client.post(
                "/todos/",
                json={"title": "Submit report", "description": "Quarterly metrics", "due_date": "2026-07-15"},
            )
        assert resp.status_code == 201
        body = resp.json()
        assert body["due_date"] == "2026-07-15T00:00:00Z"
        passed_data = mock_create.call_args.args[1]
        assert passed_data.due_date.isoformat() == "2026-07-15T00:00:00+00:00"
    finally:
        app.dependency_overrides.clear()


def test_create_todo_without_due_date_defaults_to_none():
    app.dependency_overrides[get_current_user] = _override_user
    expected = {
        "id": "todo-2",
        "user_id": "user-123",
        "title": "No deadline task",
        "description": None,
        "is_completed": False,
        "due_date": None,
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    try:
        with patch("app.routes.todos.todo_service.create_todo", new=AsyncMock(return_value=expected)):
            resp = client.post("/todos/", json={"title": "No deadline task", "due_date": ""})
        assert resp.status_code == 201
        assert resp.json()["due_date"] is None
    finally:
        app.dependency_overrides.clear()


def test_create_todo_rejects_invalid_due_date():
    app.dependency_overrides[get_current_user] = _override_user
    try:
        resp = client.post("/todos/", json={"title": "Bad date", "due_date": "not-a-date"})
        assert resp.status_code == 422
    finally:
        app.dependency_overrides.clear()
