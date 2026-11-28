import os

from dotenv import load_dotenv

load_dotenv()

PRIMARY_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
fallback_models = os.getenv("GEMINI_FALLBACK_MODELS", "gemini-3.1-flash-lite").split(",")

# Keep model configuration static at import time. Listing models through Gemini
# here would make application startup depend on a network request and creates a
# circular import if the client is constructed in gemini_service.py.
AVAILABLE_MODELS = list(dict.fromkeys([
    PRIMARY_MODEL,
    *(model.strip() for model in fallback_models if model.strip()),
]))
