from fastapi import APIRouter, HTTPException, Request, status, Depends, Header
from datetime import datetime, timezone, timedelta
import logging
from uuid import UUID
from pydantic import BaseModel, Field

from app.utils.session import generate_session_id
from app.routes.auth_controller import get_optional_current_user
from app.models.conversation import create_conversation_document, TEMPARARY_CHAT_TTL_HOURS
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
    session_id: str | None = None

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


async def get_accessible_conversation(db,conversation_id:str, current_user: dict | None, session_id: UUID | None) :

    if current_user:
        query  = {
            "_id": conversation_id,
            "user_id": current_user["_id"],
            "is_temporary": False
        }

    else:
        if not session_id:
            raise HTTPException(
                status_code = 401,
                detail="Anonymous session ID is required"
            )

        query =  {
            "_id": conversation_id,
            "user_id": None,
            "session_id": str(session_id),
            "is_temporary": True
        }

    conversation = await db.conversation.find_one(query)

    if not conversation:
        raise HTTPException(
            status_code = 404,
            detail = "Conversation not found"
        )

    return conversation
    

@router.post("/",status_code = status.HTTP_201_CREATED)
async def create_conversation(
    data: ConversationCreate,
    request:Request,
    current_user: dict | None = Depends(get_optional_current_user)
):

    db = request.app.state.db

    if current_user:
        user_id = current_user['_id']
        session_id = None
    else:
        user_id = None

        session_id = data.session_id

        if not session_id:
            session_id = generate_session_id()


    conversation = create_conversation_document(
        data.title,
        user_id = user_id,
        conversation_type= "chat",
        session_id = session_id
    )

    await db.conversation.insert_one(conversation)

    return {
        "message": "converstation Created Successfully",
        "conversation": conversation,
        "session_id": session_id
    }



@router.get("/")
async def get_conversations(
    request:Request,
    current_user: dict | None = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    if current_user:
        query = {
            "user_id": current_user["_id"],
            "is_temporary": False
        }

    else:
        if not session_id:
            raise HTTPException(
                status_code = 401,
                detail="Anonymous session ID is required"
            )

        query = {
            "user_id": None,
            "session_id": str(session_id),
            "is_temporary": True
        }


    cursor = db.conversation.find(query).sort(
        "updated_at",-1
    )

    conversations = await cursor.to_list(length=100)

    return {
        "total": len(conversations),
        "conversations":conversations
    }


@router.get("/{conversation_id}")
async def get_conversation(
    conversation_id:str,
    request:Request, 
    current_user: dict | None = Depends(get_optional_current_user), 
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    await get_accessible_conversation(
        db,
        conversation_id,
        current_user,
        session_id
    )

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
async def rename_conversation(
    conversation_id:str,
    data:ConversationRename,
    request:Request,
    current_user: dict | None = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    await get_accessible_conversation(
        db,
        conversation_id,
        current_user,
        session_id
    )

    result = await db.conversation.update_one(
        {"_id":conversation_id},
        {
            "$set" :{
                "title": data.title,
                "updated_at":datetime.now(timezone.utc)
            }
        })

    if result.matched_count == 0:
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
async def deleteConversation(
    conversation_id:str,
    request:Request,
    current_user: dict | None = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    await get_accessible_conversation(
        db,
        conversation_id,
        current_user,
        session_id
    )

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
async def add_message(
    conversation_id: str,
    data: MessageCreate,
    request: Request,
    current_user: dict | None = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    if data.role not in ["user", "assistant"]:
        raise HTTPException(
            status_code=400,
            detail="Role must be user or assistant"
        )

    conversation = await get_accessible_conversation(
        db,
        conversation_id,
        current_user,
        session_id
    )

    now = datetime.now(timezone.utc)

    if conversation.get("is_temporary"):
        expires_at = now + timedelta(
            hours = TEMPARARY_CHAT_TTL_HOURS
        )
    else:
        expires_at = None

    # conversation = await db.conversation.find_one({
    #     "_id": conversation_id
    # })

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="conversation is not found"
        )

    message = create_message_document(
        conversation_id = conversation_id,
        role = data.role,
        content = data.content,
        expires_at=expires_at
    )

    await db.message.insert_one(message)

    await db.conversation.update_one(
        {"_id":conversation_id},
        {
            "$set":{
                "updated_at": datetime.now(timezone.utc),
                "expires_at": expires_at
            }
        }
    )

    return {
        "message" : f"Created Message for conversation_id={conversation_id} successfully!!"
    }


@router.post("/{conversation_id}/chat")
async def send_chat_message(
    conversation_id: str,
    data: ChatRequest,
    request: Request,
    current_user: dict | None = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )):

    db = request.app.state.db

    await get_accessible_conversation(
        db,
        conversation_id,
        current_user,
        session_id
    )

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


@router.post("/claim-anonymous")
async def claim_anonymous_conversations(
    request: Request,
    current_user: dict = Depends(get_optional_current_user),
    session_id: UUID | None = Header(
        default=None,
        alias="X-Session-ID"
    )
):
    if not current_user:
        raise HTTPException(
            status_code=401,
            detail="Authentication is required"
        )

    if not session_id:
        raise HTTPException(
            status_code=400,
            detail="Anonymous session ID is required"
        )

    db = request.app.state.db
    now = datetime.now(timezone.utc)

    query = {
        "user_id": None,
        "session_id": str(session_id),
        "is_temporary": True
    }

    conversations = await db.conversation.find(
        query,
        {"_id": 1}
    ).to_list(length=None)

    conversation_ids = [
        conversation["_id"]
        for conversation in conversations
    ]

    if not conversation_ids:
        return {
            "message": "No anonymous conversations found",
            "claimed_count": 0
        }

    # Make the messages permanent.
    await db.message.update_many(
        {
            "conversation_id": {
                "$in": conversation_ids
            }
        },
        {
            "$set": {
                "expires_at": None
            }
        }
    )

    # Transfer conversations to the authenticated user.
    result = await db.conversation.update_many(
        query,
        {
            "$set": {
                "user_id": current_user["_id"],
                "session_id": None,
                "is_temporary": False,
                "expires_at": None,
                "updated_at": now
            }
        }
    )

    return {
        "message": "Anonymous conversations claimed successfully",
        "claimed_count": result.modified_count
    }
