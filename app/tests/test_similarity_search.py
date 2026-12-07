import asyncio

from app.rag.vector_store import search_similar_chunks

async def main():

    query = "What is the restaurant's policy on reservations?"

    top_k = 3

    similar_chunks = await search_similar_chunks(query, top_k)

    print(f"Top {top_k} similar chunks for the query '{query}':\n")

    for index, chunk in enumerate(similar_chunks):
        print(f"Chunk {index + 1}:")
        print(f"ID: {chunk['id']}")
        print(f"Content: {chunk['content']}")
        print(f"Metadata: {chunk['metadata']}")
        print(f"Distance: {chunk['distance']}\n")


if __name__ == "__main__":
    asyncio.run(main())