import os
import asyncio
import cloudinary
import cloudinary.uploader

from dotenv import load_dotenv

load_dotenv()

CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
API_KEY = os.getenv("CLOUDINARY_API_KEY")
API_SECRET = os.getenv("CLOUDINARY_API_SECRET")

if not all([CLOUD_NAME, API_KEY, API_SECRET]):
    raise ValueError("Cloudinary credentials are missing from .env")


cloudinary.config(
    cloud_name=CLOUD_NAME,
    api_key=API_KEY,
    api_secret=API_SECRET,
    secure=True
)

async def upload_image(image_bytes: bytes):
    """
    Upload generated image bytes to Cloudinary.
    Returns the image URL and public ID.
    """

    result = await asyncio.to_thread(
        cloudinary.uploader.upload,
        image_bytes,
        # folder=folder,
        resource_type="image"
    )

    return {
        "image_url": result["secure_url"],
        "public_id": result["public_id"],
        "format": result.get("format"),
        "width": result.get("width"),
        "height": result.get("height")
    }
