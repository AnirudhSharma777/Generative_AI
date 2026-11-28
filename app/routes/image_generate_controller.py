
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from datetime import datetime, timezone
import jwt

from app.services.jwt_service import decode_access_token
from app.services.image_service import generate_and_upload_image
from app.services.image_usage_service import (
    reserve_image_slot,
    release_image_slot
)
from app.models.generated_image import create_image_document



class ImageGenerateRequest(BaseModel):
    prompt: str = Field(
        min_length=3,
        max_length=1000
    )


class ImageGenerateResponse(BaseModel):
    message: str
    image_id: str
    prompt: str
    image_url: str
    model: str

class GeneratedImageResponse(BaseModel):
    image_id: str
    prompt: str
    image_url: str
    model: str | None = None
    created_at: datetime


class GeneratedImageListResponse(BaseModel):
    total: int
    images: list[GeneratedImageResponse]


class ImageUsageResponse(BaseModel):
    used: int
    limit: int
    remaining: int
    date: str


router = APIRouter(
    prefix="/api/v1/images",
    tags=["Images"]
)

DAILY_IMAGE_LIMIT = 5

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    request: Request = None
):
    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = await request.app.state.db.user.find_one({
        "_id": user_id
    })

    if not user or not user.get("is_active"):
        raise HTTPException(
            status_code=401,
            detail="User account is inactive or does not exist"
        )

    if not user.get("is_email_verified"):
        raise HTTPException(
            status_code=403,
            detail="Please verify your email first"
        )

    return user


@router.get(
    "/usage",
    response_model=ImageUsageResponse
)
async def get_image_usage(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    today = datetime.now(timezone.utc).date().isoformat()
    document_id = f"{current_user['_id']}_{today}"
    usage = await request.app.state.db.image_usage.find_one({"_id": document_id})
    used = int(usage.get("count", 0)) if usage else 0

    return ImageUsageResponse(
        used=used,
        limit=DAILY_IMAGE_LIMIT,
        remaining=max(DAILY_IMAGE_LIMIT - used, 0),
        date=today,
    )


@router.post(
    "/generate",
    response_model=ImageGenerateResponse
)
async def generate_image(
    image_data: ImageGenerateRequest,
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    db = request.app.state.db
    user_id = current_user["_id"]

    # 1. Reserve one of the user's five daily image slots.
    usage = await reserve_image_slot(db, user_id)

    if usage is None:
        raise HTTPException(
            status_code=429,
            detail="Daily image limit reached. You can generate 5 images per day. Try again after midnight UTC."
        )

    try:
        # 2. Generate image and upload it to Cloudinary.
        generated_image = await generate_and_upload_image(
            image_data.prompt
        )

        # 3. Create MongoDB document.
        image_document = create_image_document(
            user_id=user_id,
            prompt=image_data.prompt,
            image_url=generated_image["image_url"],
            public_id=generated_image["public_id"],
            image_format=generated_image.get("format"),
            width=generated_image.get("width"),
            height=generated_image.get("height"),
            model=generated_image.get("model")
        )

        # 4. Save image metadata.
        await db.generated_images.insert_one(image_document)

        # 5. Return image details.
        return ImageGenerateResponse(
            message="Image generated successfully",
            image_id=image_document["_id"],
            prompt=image_document["prompt"],
            image_url=image_document["image_url"],
            model=image_document["model"]
        )

    except Exception as error:
        # Release the reserved slot if generation or saving fails.
        await release_image_slot(db, user_id)

        if isinstance(error, HTTPException):
            raise error

        raise HTTPException(
            status_code=500,
            detail="Image generation failed. Please try again."
        ) from error




@router.get(
    "/",
    response_model=GeneratedImageListResponse
)
async def get_all_generated_images(
    request: Request,
    current_user: dict = Depends(get_current_user)
):
    db = request.app.state.db
    user_id = current_user["_id"]

    cursor = db.generated_images.find(
        {"user_id": user_id},
        {
            "_id": 1,
            "prompt": 1,
            "image_url": 1,
            "model": 1,
            "created_at": 1
        }
    ).sort("created_at", -1)

    images = []

    async for image in cursor:
        images.append(
            GeneratedImageResponse(
                image_id=image["_id"],
                prompt=image["prompt"],
                image_url=image["image_url"],
                model=image.get("model"),
                created_at=image["created_at"]
            )
        )

    return GeneratedImageListResponse(
        total=len(images),
        images=images
    )
