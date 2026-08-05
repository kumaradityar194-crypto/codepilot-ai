from pathlib import Path
from git import Repo
from loguru import logger


class GitHubService:

    REPOSITORIES_DIR = Path("repositories")

    @classmethod
    def clone_repository(cls, github_url: str) -> Path:

        cls.REPOSITORIES_DIR.mkdir(exist_ok=True)

        repo_name = github_url.rstrip("/").split("/")[-1]

        repo_path = cls.REPOSITORIES_DIR / repo_name

        if repo_path.exists():
            logger.info(f"Repository already exists: {repo_name}")
            return repo_path

        logger.info(f"Cloning {github_url}")

        Repo.clone_from(
            github_url,
            str(repo_path),
        )

        logger.success("Repository cloned successfully.")

        return repo_path