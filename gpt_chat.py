import uuid

from model import model
from genai import client
from multiChat import create_conversation, load_conversation, save_conversation


try:

    print("\n===== Gemini Chat Application =====")

    print("1. Create New Conversation")
    print("2. Continue Existing Conversation")

    choice = input("\nChoose an option: ")

    if choice == "1":

        conversation_id, history = create_conversation()

        print("\nNew conversation created!")

    elif choice == "2":

        conversation_id = input("\nEnter Conversation ID: ").strip()

        # Validate ID format
        conversation_id = str(uuid.UUID(conversation_id))

        history = load_conversation(conversation_id)

        print("\nPrevious conversation restored!")

    else:
        raise ValueError("Invalid option selected")

    print("\nConversation ID:", conversation_id)

    # Create Gemini chat session
    chat = model(history)

    # Chat loop
    while True:

        user_input = input("\nYou: ")

        if user_input.lower() == "exit":

            save_conversation(chat, conversation_id)

            print("\nConversation saved!")
            print("Your Conversation ID:", conversation_id)

            break

        response = chat.send_message(user_input)

        print("\nGemini:", response.text)

        # Save after every response
        save_conversation(chat, conversation_id)

finally:
    client.close()
