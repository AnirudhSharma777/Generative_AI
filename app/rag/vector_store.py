import json
import uuid

from pgvector import Vector
from app.rag.embedding_service import generate_query_embedding
from app.database.postgres import get_postgres_connection

async def store_chunks(chunks,embeddings,document_id:str, connection=None):

    if len(chunks) != len(embeddings):
        raise ValueError("The number of chunks and embeddings must be the same.")

    # Reuse the caller's connection so the document row and its chunks commit in one transaction.
    owns_connection = connection is None
    if owns_connection:
        connection = await get_postgres_connection()

    try:
        record_values = []
        document_uuid = uuid.UUID(str(document_id))

        for chunk, embedding in zip(chunks, embeddings):
            record_values.append((chunk.page_content, embedding, json.dumps(chunk.metadata), document_uuid))

        async with connection.transaction():
            await connection.executemany("""
                INSERT INTO document_chunks (content, embedding, metadata, document_id)
                VALUES ($1, $2, $3, $4)
            """, record_values)

        print(f"Successfully stored {len(chunks)} chunks and embeddings in PostgreSQL.")
        return len(record_values)
    except Exception as e:
        print(f"Error storing chunks and embeddings in PostgreSQL: {e}")
        raise
    finally:
        if owns_connection:
            await connection.close()


async def search_similar_chunks(query: str, user_id: str, top_k: int = 5, max_distance: float = 0.30, document_id: str | None = None):

    if top_k <= 0:
        raise ValueError("top_k must be greater than 0.")

    # Fail closed: retrieval is always scoped to one user's documents, never across all users.
    if not user_id:
        raise ValueError("user_id is required for document search.")

    document_uuid = uuid.UUID(str(document_id)) if document_id else None

    embedding = await generate_query_embedding(query)

    connection = await get_postgres_connection()

    try:

        result = await connection.fetch("""
            SELECT chunks.id, chunks.content, chunks.metadata,
                   chunks.embedding <=> $1 AS distance
            FROM document_chunks AS chunks
            INNER JOIN documents AS documents
                ON documents.id = chunks.document_id
            WHERE documents.user_id = $4
              AND ($5::uuid IS NULL OR chunks.document_id = $5::uuid)
              AND chunks.embedding <=> $1 < $3
            ORDER BY distance
            LIMIT $2
        """, Vector(embedding), top_k, max_distance, user_id, document_uuid)

        return [dict(row) for row in result]

    except Exception as e:
        print(f"Error searching similar chunks in PostgreSQL: {e}")
        raise
    finally:
        await connection.close()
