from datetime import datetime, timezone, timedelta

def create_image_usage_document(user_id: str):
    now = datetime.now(timezone.utc)

    return {
        "_id": f"{user_id}_{now.date().isoformat()}",
        "user_id": user_id,
        "date" : now.date().isoformat(),
        "count": 0,
        "updated_at": now
    }