import unittest

from pydantic import ValidationError
from app.models.todo_model import TodoCreate, TodoUpdate


class TestTodoPriority(unittest.TestCase):

    def test_default_priority_is_medium(self):
        todo = TodoCreate(title="Learn Python")
        self.assertEqual(todo.priority, "medium")

    def test_high_priority_is_valid(self):
        todo = TodoCreate(
            title="Complete project",
            priority="high"
        )
        self.assertEqual(todo.priority, "high")

    def test_low_priority_is_valid(self):
        todo = TodoCreate(
            title="Read documentation",
            priority="low"
        )
        self.assertEqual(todo.priority, "low")

    def test_invalid_priority_is_rejected(self):
        with self.assertRaises(ValidationError):
            TodoCreate(
                title="Invalid task",
                priority="urgent"
            )

    def test_priority_can_be_updated(self):
        update = TodoUpdate(priority="high")
        self.assertEqual(update.priority, "high")


if __name__ == "__main__":
    unittest.main()
