from typing import List

from langchain_core.documents import Document

from backend.models.document import RepositoryDocument
from backend.config.logging_config import app_logger


class DocumentConverter:
    """
    Convert RepositoryDocument objects into LangChain Documents.
    """

    @staticmethod
    def convert(
        documents: List[RepositoryDocument],
    ) -> List[Document]:

        app_logger.info("Converting documents to LangChain format...")

        converted = []

        for doc in documents:

            converted.append(
                Document(
                    page_content=doc.content,
                    metadata={
                        "repository": doc.path.parts[1],
                        "path": str(doc.path),
                        "extension": doc.extension,
                        "filename": doc.path.name,
                    },
                )
            )

        app_logger.success(
            f"{len(converted)} LangChain documents created."
        )

        return converted