from pathlib import Path

from app.services.cloudinary_service import upload_image

image_path = Path("generated_images/test_image.png")

if not image_path.exists():
    raise FileNotFoundError(f"Image not found: {image_path}")


image_bytes = image_path.read_bytes()

result = upload_image(image_bytes)

print("Upload successful!")
print("Image URL:", result["image_url"])
print("Public ID:", result["public_id"])
