from pydantic import BaseModel, EmailStr, Field, StringConstraints
from typing import Annotated

class CurrentUser(BaseModel):
    id: str
    email: str


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: Annotated[str, StringConstraints(min_length=3, max_length=80, strip_whitespace=True)] = Field(...)
    
    password: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str


class LoginResponse(BaseModel):
    user: UserResponse
    access_token: str
    token_type: str = "bearer"
