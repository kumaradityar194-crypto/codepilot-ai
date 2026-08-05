from fastapi import APIRouter, HTTPException

from backend.models.index_request import IndexRequest
from backend.services.indexing_service import IndexingService

router = APIRouter(tags=["Index"])


@router.post("/index")
def index_repository(request: IndexRequest):

    try:
        return IndexingService.index_repository(
            request.github_url
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )