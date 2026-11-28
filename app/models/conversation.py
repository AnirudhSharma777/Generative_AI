from datetime import datetime, timezone
from uuid import uuid4

def create_conversation_document(title:str):

    now = datetime.now(timezone.utc)

    return {
        "_id": str(uuid4()),
        "title": title,
        "created_at": now,
        "updated_at": now
    }