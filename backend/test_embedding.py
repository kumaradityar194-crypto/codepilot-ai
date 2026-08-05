from backend.services.embedding_service import (
    EmbeddingService,
    EmbeddingProvider,
)

model = EmbeddingService.load(
    EmbeddingProvider.HUGGINGFACE
)

vector = model.embed_query("What is LangChain?")

print(len(vector))
print(vector[:10])