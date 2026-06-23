"""Authentication router — register, login, logout."""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.repositories import user_repository
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
)
from app.utils.exceptions import AuthenticationError
from app.utils.rate_limiter import check_rate_limit, login_limiter

logger = logging.getLogger(__name__)

router = APIRouter(tags=["auth"])


@router.post("/register", status_code=201, response_model=RegisterResponse)
async def register(body: RegisterRequest) -> RegisterResponse:
    """Register a new user account."""
    hashed = hash_password(body.password)
    user = await user_repository.create_user(email=body.email, password_hash=hashed)
    return RegisterResponse(id=str(user.id), email=user.email)


@router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest, request: Request) -> LoginResponse:
    """Authenticate and return an access token.

    Accepts ``{"email": "...", "password": "..."}`` as JSON.
    """
    client_ip = request.client.host if request.client else "unknown"
    await check_rate_limit(login_limiter, client_ip)

    email: str = body.email
    password: str = body.password

    user = await user_repository.find_by_email(email)
    if user is None or not verify_password(password, user.password_hash):
        raise AuthenticationError(
            code="INVALID_CREDENTIALS",
            message="Invalid email or password",
        )

    token = create_access_token(user_id=str(user.id))
    await user_repository.update_last_login(str(user.id))
    return LoginResponse(access_token=token)


@router.post("/logout")
async def logout(
    user_id: Annotated[str, Depends(get_current_user)],
) -> dict:
    """Log out (stateless JWT — just acknowledge)."""
    return {"message": "Logged out successfully"}
