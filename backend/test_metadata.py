from pathlib import Path

from backend.services.metadata_service import MetadataService

repo_path = Path("repositories/langchain")

metadata = MetadataService.extract(repo_path)

print("\nRepository Metadata\n")

for key, value in metadata.items():
    print(f"{key} : {value}")