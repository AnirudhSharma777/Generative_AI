import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from app.config.model_config import AVAILABLE_MODELS
from app.rag.vector_store import search_similar_chunks

load_dotenv()

GEMINI_APIKEY = os.getenv("GEMINI_APIKEY")

if not GEMINI_APIKEY:
    raise ValueError("GEMINI_APIKEY environment variable is not set. Please set it in your .env file.")

rag_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
        You are a helpful assistant that answers questions about the user's documents.

        Answer the user's question using only the
        information provided in the context.

        If the context does not contain the answer,
        say that the information is not available
        in the provided documents.

        Do not invent information.

        Context:
        {context}
        """
    ),
    (
        "human",
        "{question}"
    )
])

async def geminiUsingLangChain(context:str, question:str):

    output_parser = StrOutputParser()

    for model in AVAILABLE_MODELS:

        try:
            llm = ChatGoogleGenerativeAI(
                        model=model,
                        api_key=GEMINI_APIKEY
                    )

            chain = rag_prompt | llm | output_parser
            response = await chain.ainvoke({
                "context": context,
                "question": question
            })

            return response
                        
        except Exception as e:
            print(f"{model} failed: {type(e).__name__}: {e}")

    raise RuntimeError("All Gemini models failed")


async def ask_rag(question: str, top_k: int = 3, max_distance: float = 0.30, user_id: str | None = None):
    similar_chunks = await search_similar_chunks(question, user_id=user_id, top_k=top_k, max_distance=max_distance)

    if not similar_chunks:
        return "The information is not available in the provided documents."

    context = "\n\n".join([chunk['content'] for chunk in similar_chunks])

    response = await geminiUsingLangChain(context=context, question=question)

    return response
