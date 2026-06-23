"""Library entries router — CRUD for the user's book collection."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response

from app.core.security import get_current_user
from app.schemas.common import PaginatedResponse
from app.schemas.library import (
    AddBookRequest,
    LibraryEntryResponse,
    UpdateEntryRequest,
)
from app.services import library_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["library"])


@router.post("/", status_code=201, response_model=LibraryEntryResponse)
async def add_book(
    body: AddBookRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> LibraryEntryResponse:
    """Add a book to the user's library."""
    return await library_service.add_book_to_library(user_id=user_id, request=body)


@router.get("/", response_model=PaginatedResponse[LibraryEntryResponse])
async def list_library(
    user_id: Annotated[str, Depends(get_current_user)],
    shelf: str | None = Query(default=None),
    tag: str | None = Query(default=None),
    q: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=50),
) -> PaginatedResponse[LibraryEntryResponse]:
    """List the user's library entries (paginated, filterable)."""
    return await library_service.get_library(
        user_id=user_id,
        shelf=shelf,
        tag=tag,
        query=q,
        page=page,
        page_size=page_size,
    )


@router.patch("/{entry_id}", response_model=LibraryEntryResponse)
async def update_entry(
    entry_id: str,
    body: UpdateEntryRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> LibraryEntryResponse:
    """Update a library entry (shelf, rating, note, tags, current_page)."""
    return await library_service.update_entry(
        entry_id=entry_id,
        user_id=user_id,
        updates=body,
    )


@router.delete("/{entry_id}", status_code=204)
async def delete_entry(
    entry_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
) -> Response:
    """Remove a book from the library (cascades to sessions and highlights)."""
    await library_service.remove_entry(entry_id=entry_id, user_id=user_id)
    return Response(status_code=204)
