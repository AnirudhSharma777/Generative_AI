from datetime import datetime, timezone , timedelta
from uuid import uuid4

def create_otp_document(user_id: str, otp_hash:str):

    now = datetime.now(timezone.utc)

    return {
        "_id": str(uuid4()),
        "user_id": user_id,
        "otp_hash": otp_hash,
        "expires_at": now + timedelta(minutes=10),
        "attempts": 0,
        "verified": False,
        "created_at": now
    }

async def create_otp_indexes(db):
    await db.otp_verifications.create_index(
        "user_id",
        unique=True
    )

    await db.otp_verifications.create_index(
        "expires_at",
        expireAfterSeconds=0
    )