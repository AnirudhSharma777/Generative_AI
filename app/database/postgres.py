
import os
import asyncpg

from dotenv import load_dotenv
from pgvector.asyncpg import register_vector

load_dotenv()

POSTGRES_DB = os.getenv("POSTGRES_DB")
POSTGRES_USER = os.getenv("POSTGRES_USER")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD")
POSTGRES_HOST = os.getenv("POSTGRES_HOST")
POSTGRES_PORT = os.getenv("POSTGRES_PORT")
DATABASE_URL = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}"f"@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"

async def get_postgres_connection():
    try:
        connection = await asyncpg.connect(DATABASE_URL)
        await register_vector(connection)
        print("Successfully connected to PostgreSQL")
        return connection
    except Exception as e:
        print(f"Error connecting to PostgreSQL: {e}")
        raise


async def initialize_database():
    connection = await get_postgres_connection()

    try:
        await connection.execute("""
            CREATE EXTENSION IF NOT EXISTS vector;
        """)

        # 1. Create documents first
        await connection.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id UUID PRIMARY KEY,
                user_id VARCHAR(24) NOT NULL,
                filename TEXT NOT NULL,
                file_hash VARCHAR(64) NOT NULL,
                total_chunks INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT unique_user_document
                    UNIQUE (user_id, file_hash)
            );
        """)

        # 2. Create document_chunks if it doesn't exist
        await connection.execute("""
            CREATE TABLE IF NOT EXISTS document_chunks (
                id BIGSERIAL PRIMARY KEY,
                content TEXT NOT NULL,
                embedding VECTOR(3072) NOT NULL,
                metadata JSONB DEFAULT '{}'::JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)

        # 3. Add document_id to existing table
        await connection.execute("""
            ALTER TABLE document_chunks
            ADD COLUMN IF NOT EXISTS document_id UUID;
        """)

        await connection.execute("""
            ALTER TABLE documents ALTER COLUMN user_id TYPE VARCHAR(255);
        """)

        # 4. Add foreign key only if it doesn't already exist
        await connection.execute("""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'fk_document_chunks_document'
                ) THEN
                    ALTER TABLE document_chunks
                    ADD CONSTRAINT fk_document_chunks_document
                    FOREIGN KEY (document_id)
                    REFERENCES documents(id)
                    ON DELETE CASCADE;
                END IF;
            END $$;
        """)

        # 5. Add index
        await connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id
            ON document_chunks(document_id);
        """)

        print("Database initialized successfully.")

    except Exception as e:
        print(f"Error initializing database: {e}")
        raise

    finally:
        await connection.close()