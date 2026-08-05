from pathlib import Path

from backend.services.repository_loader import RepositoryLoader
from backend.services.document_converter import DocumentConverter


repo = Path("repositories/langchain")

documents = RepositoryLoader.load_repository(repo)

lc_docs = DocumentConverter.convert(documents)

print()

print("Total LangChain Documents:", len(lc_docs))

print()

print(lc_docs[0])