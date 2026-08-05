from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config.settings import settings
from backend.config.logging_config import app_logger

from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)

# ==========================
# Routers
# ==========================

from backend.api.health import router as health_router
from backend.api.index import router as index_router
from backend.api.repositories import router as repositories_router
from backend.api.ask import router as ask_router
from backend.api.search import router as search_router
from backend.api.explain import router as explain_router
from backend.api.summary import router as summary_router
from backend.api.review import router as review_router
from backend.api.tests import router as tests_router


# ==========================
# FastAPI App
# ==========================

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
)


# ==========================
# CORS
# ==========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================
# Startup
# ==========================

@app.on_event("startup")
def startup():

    app_logger.info("Initializing Services...")

    EmbeddingService.load(
        EmbeddingProvider.HUGGINGFACE
    )

    app_logger.success("Application Ready.")


# ==========================
# Register Routers
# ==========================

app.include_router(health_router)
app.include_router(index_router)
app.include_router(repositories_router)
app.include_router(ask_router)
app.include_router(search_router)
app.include_router(explain_router)
app.include_router(summary_router)
app.include_router(review_router)
app.include_router(tests_router)