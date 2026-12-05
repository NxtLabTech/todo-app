import unittest
from datetime import datetime, timezone

from app.models.todo_model import TodoCreate, TodoResponse, TodoUpdate


class TodoSanitizationTests(unittest.TestCase):
    def test_create_strips_html_from_title_and_description(self) -> None:
        todo = TodoCreate(
            title="<b>Buy milk</b>",
            description="<script>alert('hacked')</script>Remember eggs",
        )

        self.assertEqual(todo.title, "Buy milk")
        self.assertEqual(todo.description, "alert('hacked')Remember eggs")

    def test_update_strips_html_and_preserves_unset_fields(self) -> None:
        update = TodoUpdate(title="<i>Updated</i>")

        self.assertEqual(update.title, "Updated")
        self.assertIsNone(update.description)
        self.assertEqual(update.model_dump(exclude_none=True), {"title": "Updated"})

    def test_response_sanitizes_existing_todo_content(self) -> None:
        now = datetime.now(timezone.utc)
        todo = TodoResponse.model_validate(
            {
                "id": "todo-1",
                "user_id": "user-1",
                "title": "<img src=x onerror=alert(1)>Legacy title",
                "description": "<b>Legacy description</b>",
                "is_completed": False,
                "created_at": now,
                "updated_at": now,
            }
        )

        self.assertEqual(todo.title, "Legacy title")
        self.assertEqual(todo.description, "Legacy description")


if __name__ == "__main__":
    unittest.main()
