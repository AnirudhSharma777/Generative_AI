from datetime import datetime, timezone
from pymongo import ReturnDocument

DAILY_IMAGE_LIMIT = 5

async def reserve_image_slot(db, user_id: str):
    now = datetime.now(timezone.utc)
    today = now.date().isoformat()

    document_id = f"{user_id}_{today}"

    # Atomically increment the count only if it is below the limit.
    usage = await db.image_usage.find_one_and_update(
        {
            "_id": document_id,
            "count": {"$lt": DAILY_IMAGE_LIMIT}
        },
        {
            "$inc": {"count": 1},
            "$set": {"updated_at": now}
        },
        return_document=ReturnDocument.AFTER
    )

    if usage is not None:
        return usage

    # Create today's usage document if it does not exist.
    try:
        await db.image_usage.insert_one({
            "_id": document_id,
            "user_id": user_id,
            "date": today,
            "count": 1,
            "updated_at": now
        })

        return {
            "_id": document_id,
            "user_id": user_id,
            "date": today,
            "count": 1,
            "updated_at": now
        }

    except Exception:
        # Another simultaneous request may have created the document.
        usage = await db.image_usage.find_one_and_update(
            {
                "_id": document_id,
                "count": {"$lt": DAILY_IMAGE_LIMIT}
            },
            {
                "$inc": {"count": 1},
                "$set": {"updated_at": now}
            },
            return_document=ReturnDocument.AFTER
        )

        if usage is not None:
            return usage

        return None



async def release_image_slot(db, user_id: str):
    now = datetime.now(timezone.utc)
    today = now.date().isoformat()
    document_id = f"{user_id}_{today}"

    await db.image_usage.update_one(
        {
            "_id": document_id,
            "count": {"$gt": 0}
        },
        {
            "$inc": {"count": -1},
            "$set": {"updated_at": now}
        }
    )
