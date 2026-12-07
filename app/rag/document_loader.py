from pathlib import Path
from langchain_community.document_loaders import TextLoader, PyPDFLoader

def load_documents_from_directory(directory_path: str):
    path = Path(directory_path)
    if not path.exists():
        raise FileNotFoundError(f"The directory {directory_path} does not exist.")

    extension = path.suffix.lower()
    if extension in [".txt", ".md"]:
        loader = TextLoader(str(path), encoding='utf-8')
    elif extension == ".pdf":
        loader = PyPDFLoader(str(path))
    else:
        raise ValueError(f"Unsupported file type: {extension}. Only .txt and .pdf files are supported.")

    documents = loader.load()

    return documents