from app.services.retrieval_service import retrieve_documents
from app.services.generation_service import generate_answer


def ask_documents(question, top_k=3):

    retrieved_chunks = retrieve_documents(
        question=question,
        top_k=top_k
    )

    result = generate_answer(
        question=question,
        retrieved_chunks=retrieved_chunks
    )

    return {
        "question": question,
        "answer": result["answer"],
        "sources": result["sources"],
        "retrieved_chunks": len(retrieved_chunks)
    }