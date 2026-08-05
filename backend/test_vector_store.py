from pathlib import Path

from backend.services.repository_loader import RepositoryLoader
from backend.services.document_converter import DocumentConverter
from backend.services.text_splitter import TextSplitterService
from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)
from backend.services.vector_store import VectorStoreService


repo_path = Path("repositories/langchain")

documents = RepositoryLoader.load_repository(repo_path)

documents = DocumentConverter.convert(documents)

chunks = TextSplitterService.split_documents(documents)

embedding_model = EmbeddingService.load(
    EmbeddingProvider.HUGGINGFACE
)

vector_store = VectorStoreService.create(
    chunks,
    embedding_model,
)

save_path = Path("embeddings/langchain")

VectorStoreService.save(
    vector_store,
    save_path,
)

vector_store = VectorStoreService.load(
    save_path,
    embedding_model,
)

results = VectorStoreService.search(
    vector_store,
    "How does LangChain memory work?",
    k=5,
)

print("\n==================== RESULTS ====================\n")

for i, doc in enumerate(results, start=1):
    print(f"Result {i}")
    print(doc.metadata)
    print(doc.page_content[:500])
    print("-" * 80)