"""Highlights & quotes router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response

from app.core.security import get_current_user
from app.schemas.common import PaginatedResponse
from app.schemas.highlight import (
    AddHighlightRequest,
    EditHighlightRequest,
    HighlightResponse,
)
from app.services import highlight_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["highlights"])


@router.post(
    "/{entry_id}/highlights",
    status_code=201,
    response_model=HighlightResponse,
)
async def add_highlight(
    entry_id: str,
    body: AddHighlightRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> HighlightResponse:
    """Add a highlight or quote to a library entry."""
    return await highlight_service.create_highlight(
        entry_id=entry_id,
        user_id=user_id,
        request=body,
    )


@router.get(
    "/{entry_id}/highlights",
    response_model=PaginatedResponse[HighlightResponse],
)
async def list_highlights(
    entry_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=50),
) -> PaginatedResponse[HighlightResponse]:
    """List highlights for a library entry (paginated)."""
    return await highlight_service.list_highlights(
        entry_id=entry_id,
        user_id=user_id,
        page=page,
        page_size=page_size,
    )


@router.patch(
    "/{entry_id}/highlights/{highlight_id}",
    response_model=HighlightResponse,
)
async def update_highlight(
    entry_id: str,
    highlight_id: str,
    body: EditHighlightRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> HighlightResponse:
    """Edit a highlight."""
    return await highlight_service.update_highlight(
        highlight_id=highlight_id,
        entry_id=entry_id,
        user_id=user_id,
        request=body,
    )


@router.delete("/{entry_id}/highlights/{highlight_id}", status_code=204)
async def delete_highlight(
    entry_id: str,
    highlight_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
) -> Response:
    """Delete a highlight."""
    await highlight_service.delete_highlight(
        highlight_id=highlight_id,
        entry_id=entry_id,
        user_id=user_id,
    )
    return Response(status_code=204)
