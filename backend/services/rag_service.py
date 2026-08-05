from pathlib import Path

from backend.services.vector_store import VectorStoreService
from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)
from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)
from backend.services.prompt_service import RAG_PROMPT


class RAGService:

    def __init__(self):

        # Load shared embedding model (cached)
        self.embedding_model = EmbeddingService.load(
            EmbeddingProvider.HUGGINGFACE
        )

        # Load Local Qwen only once
        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

        self.vector_store = None
        self.current_repository = None

        # Default repository
        self.load_repository("langchain")

    def load_repository(self, repository: str):

        # Already loaded
        if self.current_repository == repository:
            return

        save_path = Path("embeddings") / repository

        if not save_path.exists():
            raise FileNotFoundError(
                f"Repository '{repository}' is not indexed."
            )

        self.vector_store = VectorStoreService.load(
            save_path=save_path,
            embedding_model=self.embedding_model,
        )

        self.current_repository = repository

    def ask(
        self,
        repository: str,
        question: str,
        k: int = 5,
    ):

        # Load selected repository if needed
        self.load_repository(repository)

        docs = VectorStoreService.search(
            vector_store=self.vector_store,
            query=question,
            k=k,
        )

        if not docs:
            return (
                "I couldn't find any relevant information "
                "in this repository."
            )

        context = "\n\n".join(
            doc.page_content for doc in docs
        )

        prompt = RAG_PROMPT.invoke(
            {
                "context": context,
                "question": question,
            }
        )

        answer = self.llm.generate(
            prompt=prompt.to_string(),
            max_new_tokens=128,
            temperature=0,
        )

        return answer.strip()