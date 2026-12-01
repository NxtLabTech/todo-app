from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

TodoPriority = Literal["high", "medium", "low"]


def _normalize_priority(value: object) -> object:
    if isinstance(value, str):
        return value.strip().lower()
    return value


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    priority: TodoPriority = "medium"

    @field_validator("priority", mode="before")
    @classmethod
    def validate_priority(cls, v: object) -> object:
        if v is None or v == "":
            return "medium"
        return _normalize_priority(v)


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None
    priority: Optional[TodoPriority] = None

    @field_validator("priority", mode="before")
    @classmethod
    def validate_priority(cls, v: object) -> object:
        if v is None:
            return None
        return _normalize_priority(v)


class TodoResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    is_completed: bool
    priority: TodoPriority = "medium"
    created_at: datetime
    updated_at: datetime

    @field_validator("priority", mode="before")
    @classmethod
    def default_missing_priority(cls, v: object) -> object:
        if v is None or v == "":
            return "medium"
        return _normalize_priority(v)


class SummarizeResponse(BaseModel):
    summary: str
