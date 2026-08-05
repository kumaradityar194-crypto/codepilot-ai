from fastapi import APIRouter
from pydantic import BaseModel

from backend.services.search_service import SearchService
from backend.config.logging_config import app_logger

router = APIRouter(
    prefix="/search",
    tags=["Search"],
)

search = SearchService()


class SearchRequest(BaseModel):
    repository: str
    query: str


@router.post("")
def search_code(request: SearchRequest):

    app_logger.info(
        f"Searching '{request.query}'"
    )

    results = search.search(
        repository=request.repository,
        query=request.query,
        k=5,
    )

    return {
        "repository": request.repository,
        "query": request.query,
        "results": results,
    }