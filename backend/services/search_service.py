from pathlib import Path

from backend.services.vector_store import VectorStoreService
from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)


class SearchService:

    def __init__(self):

        self.embedding_model = EmbeddingService.load(
            EmbeddingProvider.HUGGINGFACE
        )

        self.vector_store = None
        self.current_repository = None

    def load_repository(self, repository: str):

        if self.current_repository == repository:
            return

        self.vector_store = VectorStoreService.load(
            Path("embeddings") / repository,
            self.embedding_model,
        )

        self.current_repository = repository

    def search(
        self,
        repository: str,
        query: str,
        k: int = 5,
    ):

        self.load_repository(repository)

        docs = self.vector_store.similarity_search_with_score(
            query,
            k=k,
        )

        results = []

        for doc, score in docs:

            snippet = doc.page_content[:300].replace("\n", " ")

            results.append(
                {
                    "file": doc.metadata.get("source", "Unknown"),
                    "score": round(float(score), 4),
                    "snippet": snippet,
                }
            )

        return results