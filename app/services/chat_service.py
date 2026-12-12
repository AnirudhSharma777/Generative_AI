from datetime import datetime, timezone, timedelta
from google.genai import types


from app.models.message import create_message_document
from app.services.gemini_service import generate_response

async def chat_with_gemini(db,conversation_id,user_message):

    conversation = await db.conversation.find_one({
        "_id" : conversation_id
    })

    if not conversation:
        raise ValueError("Conversation not found")

    expires_at = conversation.get("expires_at")

    if conversation.get("is_temporary"):
        expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
    
        await db.conversation.update_one(
            {"_id":conversation_id},
            {
                "$set":{
                    "expires_at":expires_at,
                    "updated_at": datetime.now(timezone.utc)
                    }
                }
        )
    else:
        expires_at = None
    
    history = await db.message.find({
        "conversation_id" : conversation_id
    }).sort("created_at",1).to_list(length=100)

    content = []

    for message in history:

        role = "model" if message["role"] == "assistant" else "user"

        content.append(
            types.Content(
                role = role,
                parts = [
                    types.Part.from_text(
                        text = message["content"]
                    )
                ]
            )
        )


    content.append(
        types.Content(
            role="user",
            parts=[
                types.Part.from_text(
                    text=user_message
                )
            ]
        )
    )

    user_document = create_message_document(
        conversation_id,
        "user",
        user_message,
        expires_at = expires_at
    )

    try:
        await db.message.insert_one(user_document)

        ai_response = await generate_response(content)

        assistant_document = create_message_document(
            conversation_id,
            "assistant",
            ai_response,
            expires_at=expires_at
        )

        await db.message.insert_one(assistant_document)

        await db.conversation.update_one(
            {"_id":conversation_id},
            {
                "$set":{
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

        return {
            "conversation_id": conversation_id,
            "user_message" : user_message,
            "assistant_response": ai_response
        }

    except Exception:

        raise
