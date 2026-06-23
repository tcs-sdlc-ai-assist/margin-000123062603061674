"""Library entry management service."""

import logging

from app.models.book import Book
from app.repositories import book_repository, library_repository
from app.schemas.book import BookResponse
from app.schemas.common import PaginatedResponse
from app.schemas.library import (
    AddBookRequest,
    LibraryEntryResponse,
    UpdateEntryRequest,
)
from app.services.book_service import get_or_create_book
from app.services.tag_service import validate_tags
from app.utils.exceptions import NotFoundError

logger = logging.getLogger(__name__)


def _enrich_entry(entry: object, book: Book | None) -> LibraryEntryResponse:
    """Build a LibraryEntryResponse with embedded book data."""
    book_resp = BookResponse.model_validate(book) if book else None
    resp = LibraryEntryResponse.model_validate(entry)
    resp.book = book_resp
    return resp


async def add_book_to_library(
    user_id: str,
    request: AddBookRequest,
) -> LibraryEntryResponse:
    """Add a book to the user's library, creating the book record if needed."""
    book_data = {
        "book_id": request.book_id or f"manual:{request.title[:40]}",
        "title": request.title,
        "author": request.author,
        "page_count": request.page_count,
        "cover_url": request.cover_url,
        "source": request.source,
        "genres": request.genres,
    }
    book = await get_or_create_book(book_data)
    entry = await library_repository.add_entry(
        user_id=user_id,
        book_id=book.book_id,
        shelf=request.shelf,
    )
    return _enrich_entry(entry, book)


async def get_library(
    user_id: str,
    shelf: str | None = None,
    tag: str | None = None,
    query: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> PaginatedResponse[LibraryEntryResponse]:
    """Return a paginated, optionally filtered library for the user."""
    entries, total = await library_repository.get_entries(
        user_id=user_id,
        shelf=shelf,
        tag=tag,
        query=query,
        page=page,
        page_size=page_size,
    )

    items: list[LibraryEntryResponse] = []
    for entry in entries:
        book = await book_repository.find_by_book_id(entry.book_id)
        items.append(_enrich_entry(entry, book))

    return PaginatedResponse[LibraryEntryResponse](
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


async def get_entry(
    entry_id: str,
    user_id: str,
) -> LibraryEntryResponse:
    """Return a single library entry, verifying ownership."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")

    book = await book_repository.find_by_book_id(entry.book_id)
    return _enrich_entry(entry, book)


async def update_entry(
    entry_id: str,
    user_id: str,
    updates: UpdateEntryRequest,
) -> LibraryEntryResponse:
    """Update a library entry after verifying ownership."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")

    update_data: dict = {}
    if updates.shelf is not None:
        update_data["shelf"] = updates.shelf
    if updates.rating is not None:
        update_data["rating"] = updates.rating
    if updates.note is not None:
        update_data["note"] = updates.note
    if updates.current_page is not None:
        update_data["current_page"] = updates.current_page
    if updates.tags is not None:
        update_data["tags"] = validate_tags(updates.tags)

    if update_data:
        entry = await library_repository.update_entry(entry_id, **update_data)
        if entry is None:
            raise NotFoundError(message="Library entry not found")

    book = await book_repository.find_by_book_id(entry.book_id)
    return _enrich_entry(entry, book)


async def remove_entry(entry_id: str, user_id: str) -> None:
    """Delete a library entry (with cascade) after verifying ownership."""
    entry = await library_repository.get_entry_for_user(entry_id, user_id)
    if entry is None:
        raise NotFoundError(message="Library entry not found")

    await library_repository.delete_entry(entry_id)
