import os
import jwt

from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv

load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM","HS256")

JWT_ACCESS_TOKEN_EXPIRE_HOURS = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_HOURS"))

if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY is missing from .env")

if not JWT_ACCESS_TOKEN_EXPIRE_HOURS:
    raise ValueError("JWT_ACCESS_TOKEN_EXPIRE_HOURS is missing from .env")


def create_access_token(user_id:str) -> str:

    now = datetime.now(timezone.utc)

    expire = now + timedelta(
        hours=JWT_ACCESS_TOKEN_EXPIRE_HOURS
    )

    payload = {
        "sub": user_id,
        "type": "access",
        "iat": now,
        "exp": expire
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return token

def decode_access_token(token: str) -> dict:

    payload = jwt.decode(
        token,
        JWT_SECRET_KEY,
        algorithms=[JWT_ALGORITHM]
    )

    if payload.get("type") != "access":
        raise jwt.InvalidTokenError("Invalid token type")

    return payload