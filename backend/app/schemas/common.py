"""Shared schema primitives used across all schema modules."""

from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, field_validator

T = TypeVar("T")


class ErrorDetail(BaseModel):
    """Machine-readable error detail."""

    code: str
    message: str


class ErrorResponse(BaseModel):
    """Standard error envelope returned by all error responses."""

    error: ErrorDetail


class MongoResponse(BaseModel):
    """Base response for any Beanie document — coerces ObjectId → str."""

    id: str

    model_config = ConfigDict(from_attributes=True)

    @field_validator("id", mode="before")
    @classmethod
    def coerce_objectid(cls, v: object) -> str:
        """Accept both ObjectId and str, always return str."""
        return str(v)


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated list envelope matching the API contract."""

    items: list[T]
    total: int
    page: int
    page_size: int
