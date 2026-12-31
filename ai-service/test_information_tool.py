from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from app.tools.information_tools import extract_document_information

print("Tool name:", extract_document_information.name)
print("Tool description:", extract_document_information.description)
print("Tool schema:", extract_document_information.args_schema.model_json_schema())