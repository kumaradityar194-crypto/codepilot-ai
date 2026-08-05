from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.config.logging_config import app_logger
from backend.services.test_generator_service import (
    TestGeneratorService,
)

router = APIRouter(
    tags=["Test Generator"],
)

generator = TestGeneratorService()


class TestGeneratorRequest(BaseModel):
    repository: str
    file: str


@router.post("/generate-tests")
def generate_tests(
    request: TestGeneratorRequest,
):

    app_logger.info(
        f"Generating Tests: {request.file}"
    )

    try:

        return generator.generate_tests(
            repository=request.repository,
            file=request.file,
        )

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e),
        )

    except Exception as e:

        app_logger.exception(e)

        raise HTTPException(
            status_code=500,
            detail="Internal Server Error",
        )