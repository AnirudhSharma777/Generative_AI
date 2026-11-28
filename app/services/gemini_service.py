
import os
import logging
from google import genai
from google.genai import types
from dotenv import load_dotenv

from app.config.model_config import AVAILABLE_MODELS

load_dotenv()

API_KEY = os.getenv("GEMINI_APIKEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise ValueError("GEMINI APIKEY is missing from .env file")

client = genai.Client(api_key=API_KEY)
logger = logging.getLogger(__name__)


SYSTEM_INSTRUCTION = """
    You are a helpful AI assistant.
    Answer questions clearly and accurately.
    If you don't know something, say so.
"""


async def generate_response(contents):
    errors=[]
    for model_name in AVAILABLE_MODELS:
        try:
            response = await client.aio.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_INSTRUCTION,
                        temperature=0.2,
                        max_output_tokens=2048
                    )
                )
            
            if not response.text:
                raise RuntimeError("Gemini returned an empty response")
            
            return response.text

        except Exception as error:
            logger.warning("Gemini model %s failed: %s", model_name, error)

    raise RuntimeError("All configured AI models failed. " + "; ".join(errors))
        

