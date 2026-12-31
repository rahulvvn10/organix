
from io import BytesIO
from pypdf import PdfReader


def extract_text_from_pdf(file_bytes):
    reader = PdfReader(BytesIO(file_bytes))

    pages = []

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""

        if text.strip():
            pages.append({
                "page": page_number,
                "text": text.strip()
            })

    return pages


def chunk_text(pages, chunk_size=1000, overlap=150):
    chunks = []

    for page in pages:
        text = page["text"]
        start = 0

        while start < len(text):
            end = min(start + chunk_size, len(text))

            chunk = text[start:end].strip()

            if chunk:
                chunks.append({
                    "chunk_id": len(chunks),
                    "page": page["page"],
                    "text": chunk
                })

            if end == len(text):
                break

            start = end - overlap

    return chunks


def process_pdf(file_bytes):
    pages = extract_text_from_pdf(file_bytes)
    chunks = chunk_text(pages)

    return {
        "total_pages": len(pages),
        "total_chunks": len(chunks),
        "chunks": chunks
    }
