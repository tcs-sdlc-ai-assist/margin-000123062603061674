"""Highlight / quote CRUD service."""

import logging

from app.repositories import highlight_repository, library_repository
from app.schemas.common import PaginatedResponse
from app.schemas.highlight import (
    AddHighlightRequest,
    EditHighlightRequest,
    HighlightResponse,
)
from app.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)


async def _verify_entry_ownership(entry_id: str, user_id: str) -> None:
    """Raise NotFoundError if the entry does not belong to the user."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")


async def create_highlight(
    entry_id: str,
    user_id: str,
    request: AddHighlightRequest,
) -> HighlightResponse:
    """Create a new highlight for a library entry."""
    await _verify_entry_ownership(entry_id, user_id)

    highlight = await highlight_repository.create(
        entry_id=entry_id,
        text=request.text,
        page=request.page,
    )
    return HighlightResponse.model_validate(highlight)


async def list_highlights(
    entry_id: str,
    user_id: str,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[HighlightResponse]:
    """Return paginated highlights for a library entry."""
    await _verify_entry_ownership(entry_id, user_id)

    items, total = await highlight_repository.list_for_entry(
        entry_id=entry_id,
        page=page,
        page_size=page_size,
    )

    return PaginatedResponse[HighlightResponse](
        items=[HighlightResponse.model_validate(h) for h in items],
        total=total,
        page=page,
        page_size=page_size,
    )


async def update_highlight(
    highlight_id: str,
    entry_id: str,
    user_id: str,
    request: EditHighlightRequest,
) -> HighlightResponse:
    """Update a highlight after verifying entry ownership."""
    await _verify_entry_ownership(entry_id, user_id)

    update_data: dict = {}
    if request.text is not None:
        update_data["text"] = request.text
    if request.page is not None:
        update_data["page"] = request.page

    if not update_data:
        # Nothing to update — fetch and return current state
        items, _ = await highlight_repository.list_for_entry(entry_id, 1, 1)
        for h in items:
            if str(h.id) == highlight_id:
                return HighlightResponse.model_validate(h)
        raise NotFoundError(message="Highlight not found")

    highlight = await highlight_repository.update(highlight_id, **update_data)
    if highlight is None:
        raise NotFoundError(message="Highlight not found")

    return HighlightResponse.model_validate(highlight)


async def delete_highlight(
    highlight_id: str,
    entry_id: str,
    user_id: str,
) -> None:
    """Delete a highlight after verifying entry ownership."""
    await _verify_entry_ownership(entry_id, user_id)
    await highlight_repository.delete(highlight_id)
