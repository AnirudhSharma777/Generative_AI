# from fastapi import APIRouter, HTTPException, Request, status
# from datetime import datetime, timezone
# from pydantic import BaseModel, Field

# from app.models.message import create_message_document

# class MessageCreate(BaseModel):
#     role: str
#     content: str = Field(min_length=1)

# router = APIRouter(
#     prefix="/message",
#     tags=["message"]
# )

# @router.post("/{conversation_id}/messages")
# async def add_message(conversation_id: str, data: MessageCreate, request: Request):

#     db = request.app.state.db

#     if data.role not in ["user", "assistent"]:
#         raise HTTPException(
#             status_code=400,
#             detail="Role must be user or assistant"
#         )

#     conversation = await db.conversation.find_one({
#         "_id": conversation_id
#     })

#     if not conversation:
#         raise HTTPException(
#             status_code=404,
#             detail="conversation is not found"
#         )

#     message = create_message_document(
#         conversation_id = conversation_id,
#         role = data.role,
#         content = data.content
#     )

#     await db.message.insert_one(message)

#     await db.conversation.update_one(
#         {"_id":conversation_id},
#         {
#             "$set":{
#                 "updated_at": datetime.now(timezone.utc)
#             }
#         }
#     )

#     return {
#         "message" : f"Created Message for conversation_id={conversation_id} successfully!!"
#     }


