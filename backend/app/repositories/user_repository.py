"""Repository layer for User documents."""

import logging
from datetime import datetime, timezone

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.models.user import User
from app.utils.exceptions import ConflictError

logger = logging.getLogger(__name__)


async def create_user(email: str, password_hash: str) -> User:
    """Create a new user. Raises ConflictError on duplicate email."""
    user = User(email=email, password_hash=password_hash)
    try:
        await user.insert()
    except DuplicateKeyError:
        logger.warning("Duplicate email registration attempt: %s", email)
        raise ConflictError(message=f"User with email '{email}' already exists")
    return user


async def find_by_email(email: str) -> User | None:
    """Return the user with the given email, or None."""
    return await User.find_one(User.email == email)


async def find_by_id(user_id: str) -> User | None:
    """Return the user with the given id, or None."""
    return await User.get(PydanticObjectId(user_id))


async def update_last_login(user_id: str) -> None:
    """Set last_login to now for the given user."""
    user = await User.get(PydanticObjectId(user_id))
    if user is not None:
        user.last_login = datetime.now(tz=timezone.utc)
        await user.save()
