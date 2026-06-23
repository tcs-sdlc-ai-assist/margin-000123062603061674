"""Pydantic v2 schemas — re-exported for convenient access."""

from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
)
from app.schemas.book import BookResponse, BookSearchResult
from app.schemas.common import (
    ErrorDetail,
    ErrorResponse,
    MongoResponse,
    PaginatedResponse,
)
from app.schemas.goal import CreateGoalRequest, GoalResponse, UpdateGoalRequest
from app.schemas.highlight import (
    AddHighlightRequest,
    EditHighlightRequest,
    HighlightResponse,
)
from app.schemas.import_job import (
    ImportProgress,
    ImportStartResponse,
    ImportStatusResponse,
)
from app.schemas.library import (
    AddBookRequest,
    LibraryEntryResponse,
    UpdateEntryRequest,
)
from app.schemas.reminder import (
    CreateReminderRequest,
    ReminderResponse,
    UpdateReminderRequest,
)
from app.schemas.session import LogSessionRequest, SessionResponse
from app.schemas.shelf import CreateShelfRequest, RenameShelfRequest, ShelfResponse
from app.schemas.stats import (
    GenreCount,
    RatingCount,
    StatsResponse,
    StreakDay,
)
from app.schemas.year_in_review import YearInReviewResponse

__all__ = [
    "AddBookRequest",
    "AddHighlightRequest",
    "BookResponse",
    "BookSearchResult",
    "CreateGoalRequest",
    "CreateReminderRequest",
    "CreateShelfRequest",
    "EditHighlightRequest",
    "ErrorDetail",
    "ErrorResponse",
    "GoalResponse",
    "HighlightResponse",
    "ImportProgress",
    "ImportStartResponse",
    "ImportStatusResponse",
    "LibraryEntryResponse",
    "LogSessionRequest",
    "LoginRequest",
    "LoginResponse",
    "MongoResponse",
    "PaginatedResponse",
    "RegisterRequest",
    "RegisterResponse",
    "ReminderResponse",
    "RenameShelfRequest",
    "SessionResponse",
    "ShelfResponse",
    "StatsResponse",
    "GenreCount",
    "RatingCount",
    "StreakDay",
    "UpdateEntryRequest",
    "UpdateGoalRequest",
    "UpdateReminderRequest",
    "YearInReviewResponse",
]
