import uuid
from app.database.postgres import get_postgres_connection


async def check_duplicate_document(user_id: str, file_hash: str):
    connection = await get_postgres_connection()

    try:
        existing_document = await connection.fetchrow(
            """
            SELECT id, filename
            FROM documents
            WHERE user_id = $1 AND file_hash = $2
            """,
            user_id,
            file_hash
        )

        return existing_document

    finally:
        await connection.close()


async def save_document(
    document_id: uuid.UUID,
    user_id: str,
    filename: str,
    file_hash: str,
    total_chunks: int,
    connection=None
):
    owns_connection = connection is None
    if owns_connection:
        connection = await get_postgres_connection()

    try:
        await connection.execute(
            """
            INSERT INTO documents (
                id,
                user_id,
                filename,
                file_hash,
                total_chunks
            )
            VALUES ($1, $2, $3, $4, $5)
            """,
            document_id,
            user_id,
            filename,
            file_hash,
            total_chunks
        )

    finally:
        if owns_connection:
            await connection.close()