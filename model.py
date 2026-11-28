
from google.genai import types
from genai import client

def model(history):
    chat = client.chats.create(
        model="gemini-3.5-flash-lite",
        config=types.GenerateContentConfig(
            system_instruction="You are a helpful assistant.",
            temperature=0.2,
            max_output_tokens=500
        ),
        history=history
    )

    return chat


