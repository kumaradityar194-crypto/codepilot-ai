from fastapi import APIRouter
from pydantic import BaseModel

from backend.config.logging_config import app_logger
from backend.services.repository_summary_service import (
    RepositorySummaryService,
)

router = APIRouter(
    tags=["Repository Summary"],
)

summary = RepositorySummaryService()


class RepositorySummaryRequest(BaseModel):
    repository: str


@router.post("/repository-summary")
def repository_summary_api(
    request: RepositorySummaryRequest,
):

    app_logger.info(
        f"Generating Summary: {request.repository}"
    )

    return summary.summarize(
        repository=request.repository,
    )