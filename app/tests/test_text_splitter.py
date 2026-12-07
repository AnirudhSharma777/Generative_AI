from app.rag.text_splitter import split_text_into_chunks
from app.rag.document_loader import load_documents_from_directory

documents = load_documents_from_directory("app/sample_documents/restaurant_policy.txt")

chunks = split_text_into_chunks(documents, chunk_size=300, chunk_overlap=50)

print(f"Total chunks created: {len(chunks)}\n")

for index, chunk in enumerate(chunks):
    print(f"CHUNK {index + 1}:")
    print(chunk.page_content)
    print("\nMETADATA:")
    print(chunk.metadata)
    print("\n" + "-"*50 + "\n")