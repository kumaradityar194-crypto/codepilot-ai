from fastapi import APIRouter

from backend.config.settings import settings
from backend.config.logging_config import app_logger

router = APIRouter(
    tags=["Health"],
)


@router.get("/")
def home():

    app_logger.info("Health endpoint called")

    return {
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "running",
    }