from enum import Enum

from langchain_huggingface import HuggingFaceEmbeddings

from backend.config.logging_config import app_logger


class EmbeddingProvider(str, Enum):
    HUGGINGFACE = "huggingface"


class EmbeddingService:

    _embedding_model = None

    @classmethod
    def load(cls, provider: EmbeddingProvider):

        # Already loaded
        if cls._embedding_model is not None:
            app_logger.info("Using Cached Embedding Model.")
            return cls._embedding_model

        if provider == EmbeddingProvider.HUGGINGFACE:

            app_logger.info("Loading HuggingFace Embedding Model...")

            cls._embedding_model = HuggingFaceEmbeddings(
                model_name="BAAI/bge-small-en-v1.5",
                model_kwargs={"device": "cpu"},
                encode_kwargs={
                    "normalize_embeddings": True,
                },
            )

            app_logger.success("HuggingFace model loaded.")

            return cls._embedding_model

        raise ValueError(f"Unsupported Provider : {provider}")