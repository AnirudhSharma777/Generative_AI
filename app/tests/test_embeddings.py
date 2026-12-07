import asyncio

from app.rag.document_loader import load_documents_from_directory
from app.rag.text_splitter import split_text_into_chunks
from app.rag.embedding_service import generate_embeddings


async def main():

    documents = load_documents_from_directory("app/sample_documents/restaurant_policy.txt")

    chunks = split_text_into_chunks(documents, chunk_size=300, chunk_overlap=50)

    vectors = await generate_embeddings(chunks)

    print(f"Total chunks created: {len(chunks)}\n")
    print(f"Total embeddings generated: {len(vectors)}\n")

    for index, vector in enumerate(vectors):
        print(f"\nEmbedding for CHUNK {index + 1}:")
        print("Vector dimensions:", len(vector))
        print("First 10 dimensions of the vector:", vector[:10])



if __name__ == "__main__":
    asyncio.run(main())