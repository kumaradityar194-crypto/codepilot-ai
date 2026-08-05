from pathlib import Path

from langchain_core.documents import Document

from backend.services.repository_loader import RepositoryLoader
from backend.services.github_service import GitHubService
from backend.services.text_splitter import TextSplitterService
from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)
from backend.services.vector_store import VectorStoreService
from backend.config.logging_config import app_logger


class IndexingService:

    VECTOR_STORE_DIR = Path("embeddings")

    @classmethod
    def index_repository(cls, github_url: str):

        app_logger.info("Starting Repository Indexing...")

        # 1. Clone Repository
        repo_path = GitHubService.clone_repository(github_url)

        # 2. Load Repository Files
        repo_documents = RepositoryLoader.load_repository(repo_path)

        if not repo_documents:
            app_logger.warning("No supported repository files found.")

            return {
                "status": "failed",
                "message": "No supported files found in repository.",
                "repository": repo_path.name,
            }

        # 3. Convert to LangChain Documents
        documents = [
            Document(
                page_content=doc.content,
                metadata={
                    "source": str(doc.path),
                    "extension": doc.extension,
                },
            )
            for doc in repo_documents
        ]

        # 4. Split Documents
        chunks = TextSplitterService.split_documents(documents)

        if not chunks:
            app_logger.warning("No chunks created after splitting.")

            return {
                "status": "failed",
                "message": "No chunks could be created.",
                "repository": repo_path.name,
                "documents": len(documents),
            }

        # 5. Load Embedding Model
        embedding_model = EmbeddingService.load(
            EmbeddingProvider.HUGGINGFACE
        )

        # 6. Create Vector Store
        vector_store = VectorStoreService.create(
            chunks,
            embedding_model,
        )

        # 7. Save Vector Store
        save_path = cls.VECTOR_STORE_DIR / repo_path.name
        save_path.mkdir(parents=True, exist_ok=True)

        VectorStoreService.save(
            vector_store,
            save_path,
        )

        app_logger.success("Repository Indexed Successfully!")

        return {
            "status": "success",
            "repository": repo_path.name,
            "documents": len(documents),
            "chunks": len(chunks),
            "vector_store": str(save_path),
        }