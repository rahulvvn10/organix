from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

from app.tools.document_tools import search_documents

print("Tool name:", search_documents.name)
print("Tool description:", search_documents.description)
print("Tool schema:", search_documents.args_schema.model_json_schema())