from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from app.agent.llm import llm
from app.tools.document_tools import search_documents

tools = [search_documents]

llm_with_tools = llm.bind_tools(tools)

response = llm_with_tools.invoke(
    "Find information in my uploaded documents about cybersecurity safety tips."
)

print("AI Response:")
print(response.content)

print("\nTool Calls:")
print(response.tool_calls)