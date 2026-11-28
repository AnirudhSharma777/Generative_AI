
import json
import uuid

from pathlib import Path
from google.genai import types


CONVERSATIONS_DIR = Path("conversations")
CONVERSATIONS_DIR.mkdir(exist_ok=True)

def create_conversation():

    conversation_id = str(uuid.uuid4())

    file_path = CONVERSATIONS_DIR /f"{conversation_id}.json"

    with open(file_path, "w", encoding = "utf-8") as file:
        json.dump([],file)


    return conversation_id,[]



def load_conversation(conversation_id):

    file_path = CONVERSATIONS_DIR / f"{conversation_id}.json"

    if not file_path.exists():
        raise FileNotFoundError("Conversation not found!")

    with open(file_path, "r", encoding="utf-8") as file:
        saved_history = json.load(file)


    history = [
        types.Content.model_validate(message)
        for message in saved_history
    ]

    return history


def save_conversation(chat, conversation_id):

    file_path = CONVERSATIONS_DIR / f"{conversation_id}.json"

    history = chat.get_history()

    history_data = [
        message.model_dump(
            mode="json",
            exclude_none=True
        )
        for message in history 
    ]

    with open(file_path, "w", encoding="utf-8") as file:
        json.dump(history_data, file, indent=4)
