from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.mongodb import (
    connect_to_mongodb,
    close_mongodb_connection
)
from app.database.indexes import create_conversation_indexes, create_message_indexes , create_otp_indexes
from app.database.postgres import initialize_database

from app.routes.conversation import router as conversation_router
# from app.routes.message import router as message_router
from app.routes.auth_controller import router as auth_controller
from app.routes.image_generate_controller import router as image_generated_controller
from app.routes.rag_controller import router as rag_router


@asynccontextmanager
async def lifespan(app: FastAPI):

    client = await connect_to_mongodb()

    app.state.mongodb_client = client
    app.state.db = client["chatbot"]

    await create_otp_indexes(app.state.db)
    await create_conversation_indexes(app.state.db)
    await create_message_indexes(app.state.db)

    await initialize_database()

    print("All Database connections established and initialized successfully.")

    yield

    await close_mongodb_connection(client)

app = FastAPI(
    title="AI Chatbot API",
    description="Chatbot API using FastAPI and MongoDB",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(conversation_router)
# app.include_router(message_router)
app.include_router(auth_controller)
app.include_router(image_generated_controller)
app.include_router(rag_router)

@app.get("/")
async def home():

    return {
        "message": "AI Chatbot API is running!"
    }


@app.get("/health")
async def health():

    return {
        "status": "healthy",
        "database": "connected"
    }
