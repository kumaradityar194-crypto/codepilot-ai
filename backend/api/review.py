from fastapi import APIRouter
from pydantic import BaseModel

from backend.config.logging_config import app_logger
from backend.services.review_service import (
    ReviewService,
)

router = APIRouter(
    tags=["Review"],
)

review = ReviewService()


class ReviewRequest(BaseModel):
    repository: str


@router.post("/review")
def review_repository(
    request: ReviewRequest,
):

    app_logger.info(
        f"Reviewing Repository: {request.repository}"
    )

    return review.review(
        repository=request.repository,
    )