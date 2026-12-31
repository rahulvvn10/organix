
from fastapi import APIRouter, UploadFile, File, HTTPException
from pypdf import PdfReader
from app.services.embedding_service import generate_embeddings
from app.services.vector_store import store_chunks
from io import BytesIO
from pydantic import BaseModel
from app.services.retrieval_service import retrieve_documents
from app.services.pdf_service import process_pdf
from app.services.rag_service import ask_documents
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from app.services.vector_store import delete_document_vectors
from app.services.generation_service import extract_reminder_suggestions

router = APIRouter()

class SearchRequest(BaseModel):
    question: str
    top_k: int = 3

@router.post("/process")
async def process_document(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    file_bytes = await file.read()

    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB"
        )

    if not file_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    try:
        result = process_pdf(file_bytes)

        return {
            "message": "PDF processed successfully",
            "filename": file.filename,
            **result
        }

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail=f"Unable to process PDF: {str(error)}"
        )
@router.post("/index")
async def index_document(
    file: UploadFile = File(...),
    document_id: str = Form(...)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    file_bytes = await file.read()

    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB"
        )

    if not file_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    try:
        result = process_pdf(file_bytes)

        chunks = result["chunks"]

        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="No extractable text found in PDF"
            )

        texts = [chunk["text"] for chunk in chunks]

        embeddings = generate_embeddings(texts)

        stored_count = store_chunks(
    chunks,
    embeddings,
    file.filename,
    document_id
)
        reminder_suggestions = []

        try:
            reminder_suggestions = extract_reminder_suggestions(
                file.filename,
                chunks
            )
        except Exception as error:
            print("Reminder extraction error:", error)

        return {
            "message": "Document indexed successfully",
            "filename": file.filename,
            "total_chunks": len(chunks),
            "embeddings_generated": len(embeddings),
            "vectors_stored": stored_count,
            "reminder_suggestions": reminder_suggestions
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document indexing failed: {str(error)}"
        )
@router.post("/search")
def search_documents(request: SearchRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    try:
        results = retrieve_documents(
            question=request.question,
            top_k=request.top_k
        )

        return {
            "message": "Semantic search completed",
            "question": request.question,
            "results_count": len(results),
            "results": results
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
@router.post("/ask")
def ask_document_question(request: SearchRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    try:
        result = ask_documents(
            question=request.question,
            top_k=request.top_k
        )

        return {
            "message": "RAG query completed successfully",
            **result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

@router.delete("/{document_id}")
def delete_indexed_document(document_id: str):

    try:
        delete_document_vectors(document_id)

        return {
            "message": "Document vectors deleted successfully",
            "document_id": document_id
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Vector deletion failed: {str(error)}"
        )