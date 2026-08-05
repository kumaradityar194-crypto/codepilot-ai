from pathlib import Path

from backend.services.repository_loader import RepositoryLoader


repo = Path("repositories/langchain")

documents = RepositoryLoader.load_repository(repo)

print(f"\nLoaded {len(documents)} documents\n")

for doc in documents[:10]:
    print("=" * 70)
    print(doc.path)
    print(doc.extension)
    print(doc.content[:200])