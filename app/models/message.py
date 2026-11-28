from datetime import datetime, timezone
from uuid import uuid4


def create_message_document(
    conversation_id: str,
    role: str,
    content: str
):

    return {
        "_id": str(uuid4()),
        "conversation_id": conversation_id,
        "role": role,
        "content": content,
        "created_at": datetime.now(timezone.utc)
    }