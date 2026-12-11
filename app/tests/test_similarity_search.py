import asyncio
import sys

from app.rag.vector_store import search_similar_chunks

async def main():

    query = "What is the restaurant's policy on reservations?"

    top_k = 3
    user_id = sys.argv[1]  # the documents' owner: python -m app.tests.test_similarity_search <user_id>

    similar_chunks = await search_similar_chunks(query, user_id=user_id, top_k=top_k)

    print(f"Top {top_k} similar chunks for the query '{query}':\n")

    for index, chunk in enumerate(similar_chunks):
        print(f"Chunk {index + 1}:")
        print(f"ID: {chunk['id']}")
        print(f"Content: {chunk['content']}")
        print(f"Metadata: {chunk['metadata']}")
        print(f"Distance: {chunk['distance']}\n")


if __name__ == "__main__":
    asyncio.run(main())