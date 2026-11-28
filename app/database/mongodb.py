import os

from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB = os.getenv("MONGODB_DB")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI  is missing from .env")

if not MONGODB_DB:
    raise ValueError("MONGODB_DB is missing from .env")

async def connect_to_mongodb():

    client = AsyncMongoClient(MONGODB_URI)

    await client.admin.command("ping")

    print("Mongodb connected successfully!")

    return client

async def close_mongodb_connection(client):
    await client.close()
    print("Mongodb connection closed!!!")