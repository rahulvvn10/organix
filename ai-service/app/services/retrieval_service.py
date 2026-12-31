
from app.services.embedding_service import generate_query_embedding
from app.services.vector_store import collection


def retrieve_documents(question, top_k=3):
    query_embedding = generate_query_embedding(question)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"]
    )

    retrieved_chunks = []

    if not results["documents"]:
        return retrieved_chunks

    for i, document in enumerate(results["documents"][0]):
        metadata = results["metadatas"][0][i]

        retrieved_chunks.append({
            "text": document,
            "filename": metadata["filename"],
            "page": metadata["page"],
            "chunk_id": metadata["chunk_id"],
            "document_id": metadata.get("document_id"),
            "distance": results["distances"][0][i]
        })

    return retrieved_chunks
