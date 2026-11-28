import os
import json

# from google import genai
from google.genai import types
from genai import client


history_file = "chat_history.json"

if os.path.exists(history_file):
    with open(history_file,"r",encoding="utf-8") as file:
        saved_history = json.load(file)

    history = [
        types.Content.model_validate(message)
        for message in saved_history
    ]

    print("Previous conversation restored!")

else:
    history = []
    print("Starting a new conversation")

chat = client.chats.create(
    model = "gemini-3.5-flash-lite",
    config = types.GenerateContentConfig(
        system_instruction="You are a helpful Python teacher. Explain concepts in simple langauge.",
        temperature=0.2,
        max_output_tokens=500
    ),
    history=history
)


try:
    while True:
        user_input = input("You: ")

        if user_input.lower() == "exit":
            break

        response = chat.send_message(user_input)

        print("Gemini: ",response.text)

        current_history = chat.get_history()

        history_data = [
            message.model_dump(
                mode="json",
                exclude_none = True
            )

            for message in current_history
        ]

        with open(history_file, "w", encoding="utf-8") as file:
            json.dump(history_data, file, indent=4)

finally:
    client.close()