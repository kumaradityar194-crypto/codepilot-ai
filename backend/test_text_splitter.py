from pathlib import Path

from backend.services.repository_loader import RepositoryLoader
from backend.services.document_converter import DocumentConverter
from backend.services.text_splitter import TextSplitterService

repo = Path("repositories/langchain")

documents = RepositoryLoader.load_repository(repo)

lc_documents = DocumentConverter.convert(documents)

chunks = TextSplitterService.split_documents(lc_documents)

print()

print("Chunks:", len(chunks))

print()

print(chunks[0])

print()

print(chunks[1])