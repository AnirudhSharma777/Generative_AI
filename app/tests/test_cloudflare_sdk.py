
import os
import asyncio
import base64

import httpx
from dotenv import load_dotenv

load_dotenv()

API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")
ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")
MODEL = os.getenv(
    "CLOUDFLARE_IMAGE_MODEL",
    "@cf/black-forest-labs/flux-1-schnell"
)

async def main():
    url = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/run/{MODEL}"
    headers = {
        "Authorization": f"Bearer {API_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "prompt": "A beautiful cute small panda, highly detailed",
        "steps": 4,
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(url, headers=headers, json=payload)

    data = response.json()
    if response.status_code >= 400 or not data.get("success"):
        raise RuntimeError(
            f"Cloudflare API error ({response.status_code}): "
            f"{data.get('errors', response.text)}"
        )

    image_base64 = data.get("result", {}).get("image")

    if not image_base64:
        print("Image was not found in the response.")
        print("Response:", data)
        return

    image_bytes = base64.b64decode(image_base64)

    with open("cloudflare_sdk_test.png", "wb") as file:
        file.write(image_bytes)

    print("Image generated successfully!")
    print("Saved as cloudflare_sdk_test.png")


if __name__ == "__main__":
    asyncio.run(main())
