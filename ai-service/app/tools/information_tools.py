from langchain_core.tools import tool
from app.services.rag_service import ask_documents


@tool
def extract_document_information(
    document_type: str,
    fields: list[str]
) -> str:
    """
    Extract specific information from the user's uploaded documents.

    Args:
        document_type: Type of document, such as insurance, bill or warranty.
        fields: List of information fields to extract.
    """

    requested_fields = ", ".join(fields)

    question = f"""
    Find the user's {document_type} document and extract these fields:

    {requested_fields}

    Return the result in JSON format.

    Rules:
    - Use only information explicitly available in the document.
    - Do not guess or invent missing values.
    - Return null for fields that cannot be found.
    - Include the document name and page number when available.
    """

    result = ask_documents(question, top_k=5)

    return result["answer"]