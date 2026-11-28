import os
import hmac
import hashlib
import secrets

from dotenv import load_dotenv
from app.models.otp_verification import create_otp_document
from uuid import uuid4

load_dotenv()

OTP_SECRET = os.getenv("OTP_SECRET")

if not OTP_SECRET:
    raise ValueError("OTP_SECRET is missing from .env")

def generate_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"

def hash_otp(otp:str) -> str:
    return hmac.new(
        OTP_SECRET.encode("utf-8"),
        otp.encode("utf-8"),
        hashlib.sha256
    ).hexdigest()


def verify_otp(otp: str, otp_hash:str) -> bool:
    generated_hash = hash_otp(otp)

    return hmac.compare_digest(generated_hash,otp_hash)


async def store_otp(db,user_id:str, otp_hash:str):

    otp_document = create_otp_document(
        user_id=user_id,
        otp_hash=otp_hash
    )

    await db.otp_verifications.update_one(
        {"user_id":user_id},
        {
            "$set": {
                "otp_hash": otp_document["otp_hash"],
                "expires_at": otp_document["expires_at"],
                "attempts": 0,
                "verified": False,
                "created_at": otp_document["created_at"]
            },
            "$setOnInsert": {
                "_id": otp_document["_id"],
                "user_id": user_id
            }
        },
        upsert = True
    )

    return otp_document
