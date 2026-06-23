"""Reminders router — CRUD for the user's daily reading reminder."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from app.core.security import get_current_user
from app.schemas.reminder import (
    CreateReminderRequest,
    ReminderResponse,
    UpdateReminderRequest,
)
from app.services import reminder_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["reminders"])


@router.get("/", response_model=ReminderResponse | None)
async def get_reminder(
    user_id: Annotated[str, Depends(get_current_user)],
) -> ReminderResponse | None:
    """Get the user's current reminder settings (or null if none exists)."""
    return await reminder_service.get_reminder_or_none(user_id=user_id)


@router.post("/", status_code=201, response_model=ReminderResponse)
async def create_reminder(
    body: CreateReminderRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ReminderResponse:
    """Create a daily reading reminder."""
    return await reminder_service.create_reminder(user_id=user_id, request=body)


@router.patch("/", response_model=ReminderResponse)
async def update_reminder(
    body: UpdateReminderRequest,
    user_id: Annotated[str, Depends(get_current_user)],
) -> ReminderResponse:
    """Update the user's reminder settings."""
    return await reminder_service.update_reminder(user_id=user_id, request=body)


@router.delete("/", status_code=204)
async def delete_reminder(
    user_id: Annotated[str, Depends(get_current_user)],
) -> Response:
    """Delete the user's reminder."""
    await reminder_service.delete_reminder(user_id=user_id)
    return Response(status_code=204)
