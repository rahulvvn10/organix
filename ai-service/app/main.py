from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

from fastapi import FastAPI

from app.routes.document_routes import router as document_router
from app.routes.agent_routes import router as agent_router

app = FastAPI(
    title="Organix AI Service",
    description="AI and RAG services for Organix",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "message": "Organix AI Service is running",
        "status": "success"
    }

@app.get("/health")
def health():
    return {
        "service": "AI Service",
        "status": "healthy"
    }

app.include_router(
    document_router,
    prefix="/documents",
    tags=["Documents"]
)

app.include_router(
    agent_router,
    prefix="/agent",
    tags=["AI Agent"]
)