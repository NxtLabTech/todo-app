
import pytest
from pydantic import ValidationError

from app.models.user_model import RegisterRequest


def test_valid_full_name():
    user = RegisterRequest(
        email="john@example.com",
        full_name="John Doe",
        password="password123"
    )

    assert user.full_name == "John Doe"


def test_full_name_with_leading_trailing_spaces():
    user = RegisterRequest(
        email="john@example.com",
        full_name="  John Doe  ",
        password="password123"
    )

    assert user.full_name == "John Doe"


def test_full_name_less_than_three_characters():
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="john@example.com",
            full_name="Jo",
            password="password123"
        )


def test_full_name_with_only_whitespace():
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="john@example.com",
            full_name="   ",
            password="password123"
        )


def test_full_name_exceeding_80_characters():
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="john@example.com",
            full_name="A" * 81,
            password="password123"
        )
