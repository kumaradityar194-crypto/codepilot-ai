from pathlib import Path

from langchain_community.vectorstores import FAISS

from backend.config.logging_config import app_logger


class VectorStoreService:

    @staticmethod
    def create(documents, embedding_model):

        app_logger.info("Creating FAISS Vector Store...")

        vector_store = FAISS.from_documents(
            documents,
            embedding_model,
        )

        app_logger.success("FAISS Vector Store Created.")

        return vector_store

    @staticmethod
    def save(vector_store, save_path: Path):

        save_path.mkdir(parents=True, exist_ok=True)

        app_logger.info(f"Saving Vector Store to {save_path}")

        vector_store.save_local(str(save_path))

        app_logger.success("Vector Store Saved.")

    @staticmethod
    def load(save_path: Path, embedding_model):

        app_logger.info(f"Loading Vector Store from {save_path}")

        vector_store = FAISS.load_local(
            folder_path=str(save_path),
            embeddings=embedding_model,
            allow_dangerous_deserialization=True,
        )

        app_logger.success("Vector Store Loaded.")

        return vector_store

    @staticmethod
    def search(vector_store, query: str, k: int = 5):

        app_logger.info(f"Searching: {query}")

        results = vector_store.similarity_search(
            query=query,
            k=k,
        )

        app_logger.success(f"{len(results)} Results Found.")

        return results