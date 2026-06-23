"""Authentication request / response schemas."""

import re

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.common import MongoResponse


class RegisterRequest(BaseModel):
    """POST /api/auth/register body."""

    email: EmailStr
    password: str = Field(..., min_length=8)

    @field_validator("password")
    @classmethod
    def password_complexity(cls, v: str) -> str:
        """Require at least one letter and one digit."""
        if not re.search(r"[A-Za-z]", v):
            raise ValueError("Password must contain at least one letter")
        if not re.search(r"[0-9]", v):
            raise ValueError("Password must contain at least one number")
        return v


class RegisterResponse(MongoResponse):
    """201 response after successful registration."""

    email: str


class LoginRequest(BaseModel):
    """POST /api/auth/login body."""

    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    """200 response after successful login."""

    access_token: str
    token_type: str = "bearer"
