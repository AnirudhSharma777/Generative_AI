import os

from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_APIKEY")

if not api_key:
    raise ValueError("GEMINI_APIKEY environment variable is not set.")

client = genai.Client(api_key=api_key)

# for model in client.models.list():
#     print(f"Model: {model.name}")
prompt = """
        You are an experienced Python developer and teacher.

        I am a begineer learning Python.

        Explain Python decorators.

        Follow These Instructions:
        1. Use simple language.
        2. Explain why decorators are useful.
        3. Provide a simple code example.
        4. Explain the code line by line.
        5. Show the expected output.


        Keep the explanation beginner-friendly.
"""

_searchcontent = """"
    Explain Python decorators.
"""


response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=_searchcontent,
    config=types.GenerateContentConfig(
        system_instruction= prompt,
        temperature=0.2,
        max_output_tokens=500
    )
)

print(response.text)
