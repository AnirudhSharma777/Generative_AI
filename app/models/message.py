from datetime import datetime, timezone
from uuid import uuid4


def create_message_document(
    conversation_id: str,
    role: str,
    content: str,
    metadata: dict | None = None,
    expires_at: datetime | None = None
):

    return {
        "_id": str(uuid4()),
        "conversation_id": conversation_id,
        "role": role,
        "content": content,
        "metadata": {} if metadata is None else metadata,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc)
    }