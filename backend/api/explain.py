from fastapi import APIRouter
from pydantic import BaseModel

from backend.config.logging_config import app_logger
from backend.services.explain_service import ExplainService
from backend.services.explain_function_service import (
    ExplainFunctionService,
)

router = APIRouter(
    tags=["Explain"],
)

explain = ExplainService()
explain_function = ExplainFunctionService()


class ExplainRequest(BaseModel):
    repository: str
    file: str


class ExplainFunctionRequest(BaseModel):
    repository: str
    file: str
    function: str


@router.post("/explain-file")
def explain_file(request: ExplainRequest):

    app_logger.info(
        f"Explaining file: {request.file}"
    )

    return explain.explain_file(
        repository=request.repository,
        file=request.file,
    )


@router.post("/explain-function")
def explain_function_api(
    request: ExplainFunctionRequest,
):

    app_logger.info(
        f"Explaining Function: {request.function}"
    )

    return explain_function.explain_function(
        repository=request.repository,
        file=request.file,
        function=request.function,
    )