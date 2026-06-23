"""Book search router."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request

from app.core.security import get_current_user
from app.schemas.book import BookSearchResponse
from app.services import book_service
from app.utils.rate_limiter import check_rate_limit, search_limiter

logger = logging.getLogger(__name__)

router = APIRouter(tags=["books"])


@router.get("/search", response_model=BookSearchResponse)
async def search_books(
    request: Request,
    user_id: Annotated[str, Depends(get_current_user)],
    q: str = Query(..., min_length=1),
    source: str = Query(default="openlibrary"),
) -> BookSearchResponse:
    """Search for books via external APIs."""
    client_ip = request.client.host if request.client else "unknown"
    await check_rate_limit(search_limiter, client_ip)

    results = await book_service.search_books(query=q, source=source)
    return BookSearchResponse(items=results)
