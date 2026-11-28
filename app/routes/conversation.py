from fastapi import APIRouter, HTTPException, Request, status
from datetime import datetime, timezone
import logging
from pydantic import BaseModel, Field


from app.models.conversation import create_conversation_document
from app.models.message import create_message_document
from app.services.chat_service import chat_with_gemini

logger = logging.getLogger(__name__)

class MessageCreate(BaseModel):
    role: str
    content: str = Field(min_length=1)


class ConversationCreate(BaseModel):
    title: str = Field(
        default="New Chat",
        min_length=1,
        max_length=100
    )

class ConversationRename(BaseModel):
    title: str = Field(min_length=1,max_length=100)


class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=10000
    )



router = APIRouter(
    prefix="/api/v1/conversations",
    tags=["conversations"]
)

@router.post("/",status_code = status.HTTP_201_CREATED)
async def create_conversation(data: ConversationCreate,request:Request):

    db = request.app.state.db

    conversation = create_conversation_document(data.title)

    await db.conversation.insert_one(conversation)

    return {
        "message": "converstation Created Successfully",
        "conversation": conversation
    }



@router.get("/")
async def get_conversations(request:Request):

    db = request.app.state.db

    cursor = db.conversation.find().sort(
        "updated_at",-1
    )

    conversations = await cursor.to_list(length=100)

    return {
        "total": len(conversations),
        "conversations":conversations
    }


@router.get("/{conversation_id}")
async def get_conversation(conversation_id:str,request:Request):

    db = request.app.state.db

    conversation = await db.conversation.find_one({
        "_id": conversation_id
    })

    if not conversation:
        raise HTTPException(
            status_code = 404,
            detail = "Conversation not found"
        )

    message = await db.message.find({
        "conversation_id":conversation_id
    }).sort("created_at",1).to_list(length=100)


    return {
        "conversation":conversation,
        "messages":message
    }


@router.patch("/{conversation_id}")
async def rename_conversation(conversation_id:str,data:ConversationRename,request:Request):

    db = request.app.state.db

    result = await db.conversation.update_one(
        {"_id":conversation_id},
        {
            "$set" :{
                "title": data.title,
                "updated_at":datetime.now(timezone.utc)
            }
        })

    if result.match_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Conversation is not found"
        )

    return {
        "message":"Renaming the Conversation is successfully",
        "conversation_id": conversation_id,
        "title": data.title
    }



@router.delete("/{conversation_id}")
async def deleteConversation(conversation_id:str,request:Request):

    db = request.app.state.db

    result = await db.conversation.delete_one({
        "_id":conversation_id
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    await db.message.delete_many({
        "conversation_id" : conversation_id
    })

    return {
        "message": "Conversation deleted successfully"
    }



@router.post("/{conversation_id}/messages")
async def add_message(conversation_id: str, data: MessageCreate, request: Request):

    db = request.app.state.db

    if data.role not in ["user", "assistant"]:
        raise HTTPException(
            status_code=400,
            detail="Role must be user or assistant"
        )

    conversation = await db.conversation.find_one({
        "_id": conversation_id
    })

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="conversation is not found"
        )

    message = create_message_document(
        conversation_id = conversation_id,
        role = data.role,
        content = data.content
    )

    await db.message.insert_one(message)

    await db.conversation.update_one(
        {"_id":conversation_id},
        {
            "$set":{
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    return {
        "message" : f"Created Message for conversation_id={conversation_id} successfully!!"
    }


@router.post("/{conversation_id}/chat")
async def send_chat_message(conversation_id: str,data: ChatRequest,request: Request):

    db = request.app.state.db

    try:

        result = await chat_with_gemini(
            db,
            conversation_id,
            data.message
        )

        return {
            "success": True,
            "data": result
        }

    except ValueError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except Exception:
        logger.exception("Gemini chat failed for conversation_id=%s", conversation_id)

        raise HTTPException(
            status_code=502,
            detail="Unable to generate response from AI"
        )
