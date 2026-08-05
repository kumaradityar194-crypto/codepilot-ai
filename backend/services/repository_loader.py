from pathlib import Path
from typing import List

from backend.config.logging_config import app_logger
from backend.models.document import RepositoryDocument


class RepositoryLoader:

    # AI ke liye useful extensions
    SUPPORTED_EXTENSIONS = {
        ".py",
        ".md",
        ".js",
        ".ts",
        ".tsx",
        ".json",
        ".yaml",
        ".yml",
        ".toml",
        ".sh",
        ".dockerfile",
    }

    # Ignore folders
    IGNORED_DIRECTORIES = {
        ".git",
        "__pycache__",
        "node_modules",
        "venv",
        ".venv",
        "dist",
        "build",
        ".idea",
        ".vscode",

        # NEW
        "docs",
        "documentation",
        "examples",
        "example",
        "tests",
        "test",
        ".github",
    }

    # Skip very large files
    MAX_FILE_SIZE = 1024 * 1024   # 1 MB

    # Development ke liye limit
    MAX_FILES = 300

    @classmethod
    def load_repository(cls, repo_path: Path) -> List[RepositoryDocument]:

        if not repo_path.exists():
            raise FileNotFoundError(repo_path)

        app_logger.info(f"Loading repository: {repo_path}")

        documents = []

        for file in repo_path.rglob("*"):

            if len(documents) >= cls.MAX_FILES:
                app_logger.warning(
                    f"Reached file limit ({cls.MAX_FILES})."
                )
                break

            if not file.is_file():
                continue

            if any(part in cls.IGNORED_DIRECTORIES for part in file.parts):
                continue

            extension = file.suffix.lower()

            if extension == "" and file.name.lower() == "dockerfile":
                extension = ".dockerfile"

            if extension not in cls.SUPPORTED_EXTENSIONS:
                continue

            if file.stat().st_size > cls.MAX_FILE_SIZE:
                continue

            try:
                content = file.read_text(
                    encoding="utf-8",
                    errors="ignore",
                )

            except Exception:
                continue

            documents.append(
                RepositoryDocument(
                    path=file,
                    extension=extension,
                    content=content,
                )
            )

        app_logger.success(
            f"{len(documents)} repository files loaded."
        )

        return documents