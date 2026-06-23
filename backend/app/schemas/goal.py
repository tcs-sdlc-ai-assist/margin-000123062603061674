"""Reading goal request / response schemas."""

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import MongoResponse


class CreateGoalRequest(BaseModel):
    """POST /api/goals/{year} body."""

    goal_books: int | None = Field(default=None, gt=0)
    goal_pages: int | None = Field(default=None, gt=0)


class UpdateGoalRequest(BaseModel):
    """PATCH /api/goals/{year} body (partial update)."""

    goal_books: int | None = Field(default=None, gt=0)
    goal_pages: int | None = Field(default=None, gt=0)


class GoalResponse(MongoResponse):
    """Goal record returned to the client."""

    user_id: str
    year: int
    goal_books: int | None = None
    goal_pages: int | None = None
    books_completed: int = 0
    pages_read: int = 0
    created_at: datetime
    updated_at: datetime
