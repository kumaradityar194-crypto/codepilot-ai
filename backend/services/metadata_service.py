from pathlib import Path
from collections import Counter
from typing import Dict

from backend.config.logging_config import app_logger


class MetadataService:
    """
    Extract metadata from a cloned Git repository.
    """

    README_FILES = {
        "README.md",
        "README.rst",
        "README.txt",
    }

    LICENSE_FILES = {
        "LICENSE",
        "LICENSE.md",
        "LICENSE.txt",
    }

    @staticmethod
    def extract(repo_path: Path) -> Dict:
        """
        Extract repository metadata.

        Args:
            repo_path (Path): Local repository path

        Returns:
            dict: Repository metadata
        """

        if not repo_path.exists():
            raise FileNotFoundError(
                f"Repository not found: {repo_path}"
            )

        app_logger.info(
            f"Extracting metadata from {repo_path}"
        )

        total_files = 0
        total_directories = 0

        extension_counter = Counter()

        folder_structure = []

        for item in repo_path.rglob("*"):

            if ".git" in item.parts:
                continue

            if item.is_dir():

                total_directories += 1

                folder_structure.append(
                    str(item.relative_to(repo_path))
                )

                continue

            total_files += 1

            extension = item.suffix.lower()

            if extension == "":
                extension = "NO_EXTENSION"

            extension_counter[extension] += 1

        top_level_dirs = sorted(
            [
                item.name
                for item in repo_path.iterdir()
                if item.is_dir()
                and item.name != ".git"
            ]
        )

        metadata = {

            # Repository Info
            "repository_name": repo_path.name,
            "repository_path": str(repo_path.resolve()),

            # Important Files
            "readme_present":
                MetadataService._contains_readme(repo_path),

            "license_present":
                MetadataService._contains_license(repo_path),

            # Statistics
            "total_files": total_files,
            "total_directories": total_directories,

            # Language Statistics
            "python_files":
                extension_counter.get(".py", 0),

            "javascript_files":
                extension_counter.get(".js", 0),

            "typescript_files":
                extension_counter.get(".ts", 0)
                + extension_counter.get(".tsx", 0),

            "markdown_files":
                extension_counter.get(".md", 0),

            "json_files":
                extension_counter.get(".json", 0),

            "yaml_files":
                extension_counter.get(".yaml", 0)
                + extension_counter.get(".yml", 0),

            "html_files":
                extension_counter.get(".html", 0),

            "css_files":
                extension_counter.get(".css", 0),

            # Directory Info
            "top_level_directories":
                top_level_dirs,

            "folder_structure":
                sorted(folder_structure),

            # File Types
            "file_extensions":
                dict(extension_counter),
        }

        app_logger.success(
            "Metadata extraction completed."
        )

        return metadata

    @staticmethod
    def _contains_readme(repo_path: Path) -> bool:

        for file in repo_path.iterdir():

            if file.name in MetadataService.README_FILES:
                return True

        return False

    @staticmethod
    def _contains_license(repo_path: Path) -> bool:

        for file in repo_path.iterdir():

            if file.name in MetadataService.LICENSE_FILES:
                return True

        return False