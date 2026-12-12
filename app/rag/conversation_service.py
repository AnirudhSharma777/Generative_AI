
from datetime import datetime, timezone

async def get_conversation_history(db,conversation_id: str, limit: int = 10):
    messages = await db.message.find(
        {"conversation_id": conversation_id}
    ).sort("created_at", -1).limit(limit).to_list(length=limit)


    #reverse the result so the LLM receives the conversation in chronological order.
    messages.reverse()

    return messages

async def get_rag_conversation(
    db,
    conversation_id: str,
    user_id: str
):
    conversations_collection = db["conversations"]

    conversation = await conversations_collection.find_one({
        "_id": conversation_id,
        "user_id": user_id,
        "conversation_type": "rag"
    })

    return conversation
