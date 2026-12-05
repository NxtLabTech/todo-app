from datetime import datetime
from typing import Any, Optional

import bleach
from pydantic import BaseModel, Field, field_validator


def sanitize_text(value: Any) -> Any:
    if not isinstance(value, str):
        return value
    return bleach.clean(value, tags=[], attributes={}, protocols=[], strip=True)


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None

    @field_validator("title", "description", mode="before")
    @classmethod
    def strip_html(cls, value: Any) -> Any:
        return sanitize_text(value)


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None

    @field_validator("title", "description", mode="before")
    @classmethod
    def strip_html(cls, value: Any) -> Any:
        return sanitize_text(value)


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
    def strip_html(cls, value: Any) -> Any:
        return sanitize_text(value)


class SummarizeResponse(BaseModel):
    summary: str
