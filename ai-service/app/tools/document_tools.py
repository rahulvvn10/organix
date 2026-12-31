from langchain_core.tools import tool
from app.services.rag_service import ask_documents


@tool
def search_documents(question: str) -> str:
    """
    Search the user's uploaded documents and answer
    questions using relevant document content.

    Args:
        question: A question about the user's documents.
    """

    result = ask_documents(question, top_k=3)

    return result["answer"]