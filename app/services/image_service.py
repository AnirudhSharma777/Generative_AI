import os
import base64
import httpx
from dotenv import load_dotenv


from app.services.cloudinary_service import upload_image

load_dotenv()

API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")
MODEL_NAME = os.getenv("CLOUDFLARE_IMAGE_MODEL")
ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")

if not API_TOKEN:
    raise ValueError("API_TOKEN for cloudflare is missing from .env")

if not ACCOUNT_ID:
    raise ValueError("Cloudflare_account_id is missing from .env")


CLOUDFLARE_URL = (
    f"https://api.cloudflare.com/client/v4/accounts/"
    f"{ACCOUNT_ID}/ai/run/{MODEL_NAME}"
)

async def generate_and_upload_image(prompt:str):

    if not prompt or not prompt.strip():
        raise ValueError("Image prompt cannot be empty")

    headers = {
        "Authorization" : f"Bearer {API_TOKEN}",
        "Content-Type": "application/json"
    }

    payload =  {
        "prompt" : prompt,
        "steps" : 4
    }

    async with httpx.AsyncClient(timeout=120.0) as client:

        response = await client.post(
            CLOUDFLARE_URL,
            headers=headers,
            json = payload
        )

        response.raise_for_status()

        data = response.json()

    if not data.get("success"):
        raise RuntimeError(
            f"Cloudflare image generation failed: {data.get('errors')}"
        )

    image_base64 = data.get("result",{}).get("image")

    if not image_base64:
        raise RuntimeError("Cloudflare returned an empty image")

    try:
        image_bytes = base64.b64decode(
            image_base64,
            validate=True
        )
    except Exception as exc:
        raise RuntimeError("Failed to decode generated image") from exc


    upload_result = await upload_image(image_bytes)

    return {
        "prompt": prompt,
        "image_url": upload_result["image_url"],
        "public_id": upload_result["public_id"],
        "format": upload_result.get("format"),
        "width": upload_result.get("width"),
        "height": upload_result.get("height"),
        "model": MODEL_NAME
    }