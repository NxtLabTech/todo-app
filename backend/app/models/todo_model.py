from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator

from app.utils.sanitizer import sanitize_text


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None

    @field_validator("title")
    @classmethod
    def sanitize_title(cls, v: str) -> str:
        cleaned = sanitize_text(v) or ""
        if not cleaned:
            raise ValueError("Title cannot be empty")
        return cleaned

    @field_validator("description")
    @classmethod
    def sanitize_description(cls, v: Optional[str]) -> Optional[str]:
        return sanitize_text(v)


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def sanitize_title(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = sanitize_text(v) or ""
        if not cleaned:
            raise ValueError("Title cannot be empty")
        return cleaned

    @field_validator("description")
    @classmethod
    def sanitize_description(cls, v: Optional[str]) -> Optional[str]:
        return sanitize_text(v)


class TodoResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    @field_validator("title")
    @classmethod
    def sanitize_response_title(cls, v: str) -> str:
        return sanitize_text(v) or ""

    @field_validator("description")
    @classmethod
    def sanitize_response_description(cls, v: Optional[str]) -> Optional[str]:
        return sanitize_text(v)


class SummarizeResponse(BaseModel):
    summary: str
