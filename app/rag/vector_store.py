import json
import uuid

from pgvector import Vector
from app.rag.embedding_service import generate_query_embedding
from app.database.postgres import get_postgres_connection

async def store_chunks(chunks,embeddings,document_id:str):

    if len(chunks) != len(embeddings):
        raise ValueError("The number of chunks and embeddings must be the same.")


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
        await connection.close()


async def search_similar_chunks(query: str, top_k: int = 3, max_distance: float = 0.30, user_id: str | None = None):

    if top_k <= 0:
        raise ValueError("top_k must be greater than 0.")

    embedding = await generate_query_embedding(query)

    connection = await get_postgres_connection()

    try:

        if user_id:
            result = await connection.fetch("""
                SELECT chunks.id, chunks.content, chunks.metadata,
                       chunks.embedding <=> $1 AS distance
                FROM document_chunks AS chunks
                INNER JOIN documents AS documents
                    ON documents.id = chunks.document_id
                WHERE documents.user_id = $4
                  AND chunks.embedding <=> $1 < $3
                ORDER BY distance
                LIMIT $2
            """, Vector(embedding), top_k, max_distance, user_id)
        else:
            result = await connection.fetch("""
                SELECT id, content, metadata, embedding <=> $1 AS distance
                FROM document_chunks
                WHERE embedding <=> $1 < $3
                ORDER BY distance
                LIMIT $2
            """, Vector(embedding), top_k, max_distance)

        return [dict(row) for row in result]

    except Exception as e:
        print(f"Error searching similar chunks in PostgreSQL: {e}")
        raise
    finally:
        await connection.close()
