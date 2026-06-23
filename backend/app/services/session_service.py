"""Reading session service."""

import logging
from datetime import datetime, timezone

from app.repositories import book_repository, library_repository, session_repository
from app.schemas.common import PaginatedResponse
from app.schemas.session import LogSessionRequest, SessionResponse
from app.utils.exceptions import NotFoundError, ValidationError

logger = logging.getLogger(__name__)


async def log_session(
    entry_id: str,
    user_id: str,
    request: LogSessionRequest,
) -> SessionResponse:
    """Log a reading session, validating ownership and page constraints."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")

    # Validate pages_read against book page_count when available
    book = await book_repository.find_by_book_id(entry.book_id)
    if book and book.page_count is not None:
        if request.current_page > book.page_count:
            raise ValidationError(
                code="PAGE_EXCEEDS_TOTAL",
                message=(
                    f"Current page ({request.current_page}) exceeds "
                    f"book page count ({book.page_count})"
                ),
            )

    session_date = request.date or datetime.now(tz=timezone.utc)

    session = await session_repository.create_session(
        entry_id=entry_id,
        date=session_date,
        pages_read=request.pages_read,
        minutes=request.minutes,
        current_page=request.current_page,
    )

    # Update the entry's current_page
    await library_repository.update_entry(entry_id, current_page=request.current_page)

    return SessionResponse.model_validate(session)


async def get_sessions(
    entry_id: str,
    user_id: str,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[SessionResponse]:
    """Return paginated sessions for a library entry after verifying ownership."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")

    items, total = await session_repository.get_sessions_for_entry(
        entry_id=entry_id,
        page=page,
        page_size=page_size,
    )

    return PaginatedResponse[SessionResponse](
        items=[SessionResponse.model_validate(s) for s in items],
        total=total,
        page=page,
        page_size=page_size,
    )
