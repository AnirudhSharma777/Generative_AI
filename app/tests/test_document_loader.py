from app.rag.document_loader import load_documents_from_directory

documents = load_documents_from_directory("app/sample_documents/restaurant_policy.txt")

for doc in documents:
    print("CONTENT:")
    print(doc.page_content)

    print("\nMETADATA:")
    print(doc.metadata)