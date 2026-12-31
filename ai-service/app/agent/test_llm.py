from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from app.agent.llm import llm

response = llm.invoke("What is an AI agent? Explain in two sentences.")

print(response.content)