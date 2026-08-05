"""
Repository Clone Service
"""

from pathlib import Path

from git import Repo, GitCommandError

from backend.config.logging_config import app_logger
from backend.ingestion.github_validator import GitHubValidator


class CloneService:
    """
    Service responsible for cloning GitHub repositories.
    """

    # Project Root -> repositories/
    BASE_REPO_PATH = Path("repositories")

    @classmethod
    def clone_repository(cls, github_url: str) -> Path:
        """
        Clone a GitHub repository.

        Args:
            github_url: GitHub repository URL

        Returns:
            Path: Local repository path
        """

        # Validate URL
        if not GitHubValidator.validate(github_url):
            raise ValueError("Invalid GitHub repository URL.")

        owner, repo_name = GitHubValidator.extract_repo_info(github_url)

        repo_path = cls.BASE_REPO_PATH / repo_name

        # Create repositories folder if it doesn't exist
        cls.BASE_REPO_PATH.mkdir(parents=True, exist_ok=True)

        # Repository already exists
        if (repo_path / ".git").exists():
          app_logger.info(f"Repository already exists: {repo_path}")
          return repo_path
        
        try:
            app_logger.info(f"Cloning repository: {github_url}")

            Repo.clone_from(
    github_url,
    repo_path,
    depth=1,
    single_branch=True
)

            app_logger.success(f"Repository cloned successfully.")

            return repo_path

        except GitCommandError as e:
            app_logger.error(f"Git Clone Failed: {e}")
            raise RuntimeError("Failed to clone repository.") from e

    @classmethod
    def repository_exists(cls, repo_name: str) -> bool:
        """
        Check if repository already exists.
        """

        return (cls.BASE_REPO_PATH / repo_name).exists()

    @classmethod
    def delete_repository(cls, repo_name: str):
        """
        Placeholder for future implementation.
        """

        raise NotImplementedError("Delete repository is not implemented yet.")