from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator

from app.utils.sanitizer import sanitize_text


def clean_title(value):
    """Strip HTML from a title and refuse titles that end up empty."""
    if not isinstance(value, str):
        return value
    cleaned = sanitize_text(value)
    if not cleaned:
        raise ValueError("Title cannot be empty after removing HTML")
    return cleaned


def clean_text(value):
    """Strip HTML from any other text field. None passes through."""
    if not isinstance(value, str):
        return value
    return sanitize_text(value)


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None

    @field_validator("title", mode="before")
    @classmethod
    def sanitize_title(cls, value):
        return clean_title(value)

    @field_validator("description", mode="before")
    @classmethod
    def sanitize_description(cls, value):
        return clean_text(value)


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None

    @field_validator("title", mode="before")
    @classmethod
    def sanitize_title(cls, value):
        return clean_title(value)

    @field_validator("description", mode="before")
    @classmethod
    def sanitize_description(cls, value):
        return clean_text(value)


class TodoResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    @field_validator("title", "description", mode="before")
    @classmethod
    def sanitize_fields(cls, value):
        return clean_text(value)


class SummarizeResponse(BaseModel):
    summary: str