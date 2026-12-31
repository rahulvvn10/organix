
import chromadb

client = chromadb.PersistentClient(
    path="./chroma_db"
)

collection = client.get_or_create_collection(
    name="organix_documents",
    metadata={"hnsw:space": "cosine"}
)


def store_chunks(chunks, embeddings, filename, document_id):

    ids = [
        f"{document_id}_{chunk['chunk_id']}"
        for chunk in chunks
    ]

    documents = [
        chunk["text"]
        for chunk in chunks
    ]

    metadatas = [
        {
            "document_id": str(document_id),
            "filename": filename,
            "page": chunk["page"],
            "chunk_id": chunk["chunk_id"]
        }
        for chunk in chunks
    ]

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=documents,
        metadatas=metadatas
    )

    return len(ids)


def delete_document_vectors(document_id):

    collection.delete(
        where={"document_id": str(document_id)}
    )

    
def delete_legacy_vectors():

    results = collection.get(
        include=["metadatas"]
    )

    legacy_ids = [
        results["ids"][i]
        for i, metadata in enumerate(results["metadatas"])
        if "document_id" not in metadata
    ]

    if legacy_ids:
        collection.delete(ids=legacy_ids)

    return len(legacy_ids)