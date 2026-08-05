from typing import List

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from backend.config.logging_config import app_logger


class TextSplitterService:

    CHUNK_SIZE = 1000
    CHUNK_OVERLAP = 200

    @classmethod
    def split_documents(
        cls,
        documents: List[Document],
    ) -> List[Document]:

        app_logger.info("Splitting documents into chunks...")

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=cls.CHUNK_SIZE,
            chunk_overlap=cls.CHUNK_OVERLAP,
            separators=[
                "\n\n",
                "\n",
                " ",
                "",
            ],
        )

        chunks = splitter.split_documents(documents)

        app_logger.success(
            f"{len(chunks)} chunks created."
        )

        return chunks