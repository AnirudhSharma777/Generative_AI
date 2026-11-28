
import os
import base64
from pathlib import Path

import httpx
from dotenv import load_dotenv
# from google import genai
# from google.genai import types

load_dotenv()

API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")
MODEL_NAME = os.getenv("CLOUDFLARE_IMAGE_MODEL")
ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")

if not API_TOKEN or not ACCOUNT_ID:
    raise ValueError("Cloudflare credentials are missing from .env")

url = (f"https://api.cloudflare.com/client/v4/accounts/"f"{ACCOUNT_ID}/ai/run/{MODEL_NAME}")

headers ={
    "Authorization": f"Bearer {API_TOKEN}",
    "Content-Type": "application/json",
}

payload = {
    "prompt": "A beautiful futuristic city at sunset, "
              "cinematic lighting, highly detailed, digital art",
    "steps": 4
}

response = httpx.post(
    url,
    headers=headers,
    json=payload,
    timeout=120.0
)


if response.status_code != 200:
    print("Cloudflare API error:", response.status_code)
    print(response.text)
    raise SystemExit(1)

result = response.json()

if not result.get("success"):
    print("Image generation failed:", result.get("errors"))
    raise SystemExit(1)

image_data = result["result"]["image"]
image_bytes = base64.b64decode(image_data)

output_dir = Path("generated_images")
output_dir.mkdir(exist_ok=True)

output_path = output_dir / "test_image.png"
output_path.write_bytes(image_bytes)

print(f"Image generated successfully: {output_path}")


# if not MODEL_NAME:
#     raise ValueError("IMAGE_MODEL is missing")

# client = genai.Client(api_key=API_KEY)

# prompt = """
# Generate a beautiful futuristic city at sunset.
# Include flying cars, modern skyscrapers,
# warm orange lighting and cinematic details.
# Create a high-quality digital artwork.
# """

# response = client.models.generate_content(
#     model=MODEL_NAME,
#     contents=prompt,
#     config=types.GenerateContentConfig(
#         response_modalities=["IMAGE"],
#         image_config=types.ImageConfig(
#             aspect_ratio="1:1"
#         )
#     )
# )

# output_dir = Path("generated_images")
# output_dir.mkdir(exist_ok=True)

# image_found = False

# for part in response.parts:
#     if part.inline_data:
#         image = part.as_image()
#         output_path = output_dir / "test_image.png"
#         image.save(output_path)

#         print(f"Image saved successfully: {output_path}")
#         image_found = True

#     elif part.text:
#         print(part.text)

# if not image_found:
#     print("No image was returned by the model.")
