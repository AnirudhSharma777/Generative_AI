import asyncio

from app.rag.document_loader import load_documents_from_directory
from app.rag.text_splitter import split_text_into_chunks
from app.rag.embedding_service import generate_embeddings
from app.rag.vector_store import store_chunks


async def main():
    documents = load_documents_from_directory("app/sample_documents/restaurant_policy.txt")

    chunks = split_text_into_chunks(documents,chunk_size=300, chunk_overlap=50)

    embeddings = await generate_embeddings(chunks)

    total_stored = await store_chunks(chunks, embeddings)

    print(f"Total chunks created: {len(chunks)}\n")
    print(f"Total embeddings generated: {len(embeddings)}\n")
    print(f"Total chunks and embeddings stored in PostgreSQL: {total_stored}\n")


if __name__ == "__main__":
    asyncio.run(main())