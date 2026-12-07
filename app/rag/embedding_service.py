
import os

from dotenv import load_dotenv
from langchain_google_genai import GoogleGenerativeAIEmbeddings


load_dotenv()

GEMINI_APIKEY = os.getenv("GEMINI_APIKEY")

if not GEMINI_APIKEY:
    raise ValueError("GEMINI_APIKEY environment variable is not set. Please set it in your .env file.")

def get_generative_ai_embeddings(model_name: str = "gemini-embedding-001") -> GoogleGenerativeAIEmbeddings:
    return GoogleGenerativeAIEmbeddings(
        google_api_key=GEMINI_APIKEY,
        model=model_name
    )

async def generate_embeddings(chunks):
    texts = [chunk.page_content for chunk in chunks]

    vector = await get_generative_ai_embeddings().aembed_documents(texts)

    return vector


async def generate_query_embedding(query: str):
    embedding = await get_generative_ai_embeddings().aembed_query(query)

    return embedding
