import asyncio
import os
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient

os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_KEY", "test-service-key")
os.environ.setdefault("SUPABASE_ANON_KEY", "test-anon-key")

from app.main import app  # noqa: E402
from app.middleware.auth_middleware import get_current_user  # noqa: E402
from app.models.user_model import CurrentUser  # noqa: E402
from app.services.todo_service import TodoService  # noqa: E402

client = TestClient(app)


def _override_user() -> CurrentUser:
    return CurrentUser(id="user-123", email="test@example.com")


def test_create_todo_defaults_priority_to_medium():
    app.dependency_overrides[get_current_user] = _override_user
    expected = {
        "id": "todo-1",
        "user_id": "user-123",
        "title": "Write tests",
        "description": None,
        "is_completed": False,
        "priority": "medium",
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    try:
        with patch(
            "app.routes.todos.todo_service.create_todo",
            new=AsyncMock(return_value=expected),
        ) as mock_create:
            resp = client.post("/todos/", json={"title": "Write tests"})
        assert resp.status_code == 201
        assert resp.json()["priority"] == "medium"
        assert mock_create.call_args.args[1].priority == "medium"
    finally:
        app.dependency_overrides.clear()


def test_create_todo_accepts_high_and_low_priority():
    app.dependency_overrides[get_current_user] = _override_user
    expected = {
        "id": "todo-2",
        "user_id": "user-123",
        "title": "Urgent fix",
        "description": "Production bug",
        "is_completed": False,
        "priority": "high",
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
                json={"title": "Urgent fix", "description": "Production bug", "priority": "HIGH"},
            )
        assert resp.status_code == 201
        assert resp.json()["priority"] == "high"
        assert mock_create.call_args.args[1].priority == "high"
    finally:
        app.dependency_overrides.clear()


def test_create_todo_rejects_invalid_priority():
    app.dependency_overrides[get_current_user] = _override_user
    try:
        resp = client.post(
            "/todos/",
            json={"title": "Bad priority", "priority": "urgent"},
        )
        assert resp.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_update_todo_priority_and_reject_invalid():
    app.dependency_overrides[get_current_user] = _override_user
    existing = {
        "id": "todo-3",
        "user_id": "user-123",
        "title": "Task",
        "description": None,
        "is_completed": False,
        "priority": "medium",
        "created_at": "2026-07-01T10:00:00+00:00",
        "updated_at": "2026-07-01T10:00:00+00:00",
    }
    updated = {**existing, "priority": "low"}
    try:
        with (
            patch("app.routes.todos.todo_service.get_todo", new=AsyncMock(return_value=existing)),
            patch("app.routes.todos.todo_service.update_todo", new=AsyncMock(return_value=updated)) as mock_update,
        ):
            resp = client.patch("/todos/todo-3", json={"priority": "low"})
        assert resp.status_code == 200
        assert resp.json()["priority"] == "low"
        assert mock_update.call_args.args[1].priority == "low"

        bad_resp = client.patch("/todos/todo-3", json={"priority": "critical"})
        assert bad_resp.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_list_user_todos_sorts_high_priority_first():
    rows = [
        {"id": "1", "priority": "low", "created_at": "2026-07-03T00:00:00Z"},
        {"id": "2", "priority": "medium", "created_at": "2026-07-02T00:00:00Z"},
        {"id": "3", "priority": "high", "created_at": "2026-07-01T00:00:00Z"},
        {"id": "4", "priority": None, "created_at": "2026-07-01T12:00:00Z"},
    ]
    fake_result = MagicMock(data=rows)
    fake_query = MagicMock()
    fake_query.select.return_value.eq.return_value.order.return_value.execute.return_value = fake_result

    service = TodoService()
    with patch("app.services.todo_service.supabase_service") as mock_supa:
        mock_supa.client.table.return_value = fake_query
        todos = asyncio.run(service.list_user_todos("user-123"))

    assert [t["id"] for t in todos] == ["3", "2", "4", "1"]
