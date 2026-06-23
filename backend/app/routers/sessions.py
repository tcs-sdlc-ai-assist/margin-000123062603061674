"""Reading sessions router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.schemas.common import PaginatedResponse
from app.schemas.session import LogSessionRequest, SessionResponse
from app.services import session_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["sessions"])


@router.post("/{entry_id}/sessions", status_code=201, response_model=SessionResponse)
async def log_session(
    entry_id: str,
    body: LogSessionRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> SessionResponse:
    """Log a reading session for a library entry."""
    return await session_service.log_session(
        entry_id=entry_id,
        user_id=user_id,
        request=body,
    )


@router.get(
    "/{entry_id}/sessions",
    response_model=PaginatedResponse[SessionResponse],
)
async def list_sessions(
    entry_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=50),
) -> PaginatedResponse[SessionResponse]:
    """List reading sessions for a library entry (paginated)."""
    return await session_service.get_sessions(
        entry_id=entry_id,
        user_id=user_id,
        page=page,
        page_size=page_size,
    )
