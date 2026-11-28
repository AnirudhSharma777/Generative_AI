
from datetime import datetime, timezone
from uuid import uuid4


def create_image_document(
    user_id: str,
    prompt: str,
    image_url: str,
    public_id: str,
    image_format: str = None,
    width: int = None,
    height: int = None,
    model: str = None,
    conversation_id: str = None
):
    return {
        "_id": str(uuid4()),
        "user_id": user_id,
        "prompt": prompt,
        "image_url": image_url,
        "public_id": public_id,
        "format": image_format,
        "width": width,
        "height": height,
        "model": model,
        "conversation_id": conversation_id,
        "created_at": datetime.now(timezone.utc)
    }
