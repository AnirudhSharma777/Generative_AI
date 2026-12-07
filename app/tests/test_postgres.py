import asyncio
from app.database.postgres import get_postgres_connection

async def test_postgres_connection():
    try:
        connection = await get_postgres_connection()

        version = await connection.fetchval("SELECT version();")
        print(f"Test: PostgreSQL version: {version}")
        print("Test: Successfully connected to PostgreSQL")

        await connection.close()
    except Exception as e:
        print(f"Test: Error connecting to PostgreSQL: {e}")

if __name__ == "__main__":
    asyncio.run(test_postgres_connection())