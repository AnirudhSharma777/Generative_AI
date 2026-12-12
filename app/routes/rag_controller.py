import asyncio
import uuid
import tempfile

import asyncpg

from pathlib import Path
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends
from pydantic import BaseModel, Field
from app.routes.image_generate_controller import get_current_user
from app.rag.document_loader import load_documents_from_directory
from app.rag.text_splitter import split_text_into_chunks
from app.rag.embedding_service import generate_embeddings
from app.rag.vector_store import store_chunks, search_similar_chunks
from app.rag.rag_chain import ask_rag
from app.rag.document_utils import calculate_sha256_hash
from app.rag.document_service import check_duplicate_document, save_document
from app.database.postgres import get_postgres_connection



router = APIRouter(
    prefix="/api/v1/rag",
    tags=["RAG"]
)

logger = logging.getLogger(__name__)


class AskQuestionRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)



@router.post("/upload")
async def upload_file(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):

    original_filename = file.filename

    if not original_filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file uploaded.")

    safe_filename = Path(original_filename.replace("\\","/")).name


    extension = Path(safe_filename).suffix.lower()

    if extension not in [".txt", ".md", ".pdf"]:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported file type. Only .txt, .md, and .pdf files are supported.")

    file_content = await file.read()

    if not file_content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    if len(file_content) > 10 * 1024 * 1024:  # 10 MB limit
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file exceeds the size limit of 10 MB.")

    user_id = str(current_user['_id'])

    file_hash = calculate_sha256_hash(file_content)

    existing_document = await check_duplicate_document(user_id, file_hash)

    if existing_document:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This document has already been uploaded.")
    
    try:
        with tempfile.NamedTemporaryFile(suffix=extension, delete=False) as temp_file:
            temp_file.write(file_content)
            temp_file_path = temp_file.name

        # PDF parsing is synchronous; run it in a worker thread so it doesn't block other requests.
        documents = await asyncio.to_thread(load_documents_from_directory, str(temp_file_path))

        if not documents:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No valid documents found in the uploaded file.")

        document_id = uuid.uuid4()

        for document in documents:
            document.metadata["document_id"] = str(document_id)
            document.metadata["filename"] = safe_filename

            document.metadata["source"] = safe_filename

        
        chunks = await asyncio.to_thread(split_text_into_chunks, documents, chunk_size=300, chunk_overlap=50)

        if not chunks:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to split the document into chunks.")

        embeddings = await generate_embeddings(chunks)

        # Save the document and its chunks atomically: if storing chunks fails, the document row is
        # rolled back too, so a failed upload never blocks re-uploading the same file.
        connection = await get_postgres_connection()
        try:
            async with connection.transaction():
                await save_document(
                    document_id=document_id,
                    user_id=user_id,
                    filename=safe_filename,
                    file_hash=file_hash,
                    total_chunks=len(chunks),
                    connection=connection
                )

                stored_count = await store_chunks(chunks, embeddings, document_id=document_id, connection=connection)
        finally:
            await connection.close()

        return{
            "message": "Document processed successfully.",
            "document_id": str(document_id),
            "filename": safe_filename,
            "total_chunks": stored_count
        }

    except HTTPException:
        raise
    except asyncpg.UniqueViolationError:
        # The same file was uploaded concurrently and the other request saved it first.
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This document has already been uploaded.")
    except Exception as error:
        logger.exception("RAG document upload failed for user_id=%s", current_user.get("_id"))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Document processing failed. Please try again.") from error

    finally:
        if 'temp_file_path' in locals() and Path(temp_file_path).exists():
            try:
                Path(temp_file_path).unlink()
                print("Temporary document deleted successfully.")
            except OSError as e:
                print(f"Temporary file cleanup failed: {e}")

        await file.close()


@router.post("/ask")
async def ask_question(data: AskQuestionRequest, current_user: dict = Depends(get_current_user)):
    question = data.question.strip()
    if not question:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Question cannot be empty.")

    try:
        answer = await ask_rag(question, top_k=3, user_id=str(current_user["_id"]))

        return {"answer": answer}

    except HTTPException:
        raise
    except Exception as error:
        logger.exception("RAG question failed for user_id=%s", current_user.get("_id"))
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Unable to answer from your documents. Please try again.") from error
