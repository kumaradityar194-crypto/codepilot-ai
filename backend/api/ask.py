from fastapi import APIRouter
from pydantic import BaseModel

from backend.services.rag_service import RAGService
from backend.config.logging_config import app_logger

router = APIRouter(
    prefix="/ask",
    tags=["RAG"],
)

rag = RAGService()


class QuestionRequest(BaseModel):
    repository: str
    question: str


@router.post("")
def ask(request: QuestionRequest):

    app_logger.info(
        f"Repository: {request.repository}"
    )

    app_logger.info(
        f"Question: {request.question}"
    )

    answer = rag.ask(
        repository=request.repository,
        question=request.question,
    )

    return {
        "repository": request.repository,
        "question": request.question,
        "answer": answer,
    }