"""Shelves router — list, create, rename, delete custom shelves."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from app.core.security import get_current_user
from app.schemas.shelf import CreateShelfRequest, RenameShelfRequest, ShelfListResponse, ShelfResponse
from app.services import shelf_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["shelves"])


@router.get("/", response_model=ShelfListResponse)
async def list_shelves(
    user_id: Annotated[str, Depends(get_current_user)],
) -> ShelfListResponse:
    """List all shelves for the authenticated user."""
    items = await shelf_service.list_shelves(user_id=user_id)
    return ShelfListResponse(items=items)


@router.post("/", status_code=201, response_model=ShelfResponse)
async def create_shelf(
    body: CreateShelfRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ShelfResponse:
    """Create a custom shelf."""
    return await shelf_service.create_shelf(user_id=user_id, name=body.name)


@router.patch("/{shelf_id}", response_model=ShelfResponse)
async def rename_shelf(
    shelf_id: str,
    body: RenameShelfRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ShelfResponse:
    """Rename a custom shelf."""
    return await shelf_service.rename_shelf(
        shelf_id=shelf_id,
        user_id=user_id,
        name=body.name,
    )


@router.delete("/{shelf_id}", status_code=204)
async def delete_shelf(
    shelf_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
) -> Response:
    """Delete a custom shelf (entries moved to 'Want to Read')."""
    await shelf_service.delete_shelf(shelf_id=shelf_id, user_id=user_id)
    return Response(status_code=204)
