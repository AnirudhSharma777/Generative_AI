from datetime import datetime, timezone, timedelta
from uuid import uuid4

TEMPARARY_CHAT_TTL_HOURS = 24

def create_conversation_document(
        title:str,
        user_id:str | None = None,
        conversation_type: str = "chat",
        session_id:str | None = None
    ):

    now = datetime.now(timezone.utc)

    is_temporary = user_id is None

    expires_at =  (
        now + timedelta(hours=TEMPARARY_CHAT_TTL_HOURS)
        if is_temporary else None
    )

    return {
        "_id": str(uuid4()),
        "user_id": user_id,
        "session_id": session_id,
        "title": title,
        "conversation_type": conversation_type,
        "is_temporary": is_temporary,
        "expires_at": expires_at,
        "created_at": now,
        "updated_at": now
    }