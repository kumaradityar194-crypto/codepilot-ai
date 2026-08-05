from fastapi import APIRouter

from pydantic import BaseModel

from backend.services.indexing_service import IndexingService

from backend.config.logging_config import app_logger

router = APIRouter(
    prefix="/index",
    tags=["Repository"],
)

indexing = IndexingService()


class IndexRequest(BaseModel):
    github_url: str


@router.post("")
def index_repository(
    request: IndexRequest,
):

    app_logger.info(
        f"Indexing: {request.github_url}"
    )

    return indexing.index_repository(
        request.github_url,
    )