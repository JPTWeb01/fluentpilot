"""Per-request rate limits (slowapi), counted per account where possible.

Since the web container forwards every /api request, the API sees the same
address (the proxy's) for everyone. So a signed-in request is counted against
its account, and only signed-out ones (login, register) fall back to the
client address: the first X-Forwarded-For entry when behind the proxy.
That header can be set by the client, which is acceptable here because the API
is only reachable through the private tailnet and this PC.
"""

from jwt import PyJWTError
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request

from src.core.security import decode_token


def client_address(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    first = forwarded.split(",")[0].strip()
    return first or get_remote_address(request)


def rate_limit_key(request: Request) -> str:
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    if scheme.lower() == "bearer" and token:
        try:
            payload = decode_token(token)
        except PyJWTError:
            payload = {}
        if payload.get("type") == "access" and payload.get("sub"):
            return f"user:{payload['sub']}"
    return f"ip:{client_address(request)}"


limiter = Limiter(key_func=rate_limit_key)
