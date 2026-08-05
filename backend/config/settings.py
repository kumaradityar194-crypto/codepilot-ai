"""
Global configuration for CodePilot AI.
"""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


# Project Root Directory
BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """
    Application Settings
    """

    # ----------------------------
    # Project
    # ----------------------------
    PROJECT_NAME: str = "CodePilot AI"
    VERSION: str = "1.0.0"
    DEBUG: bool = True

    # ----------------------------
    # Database
    # ----------------------------
    DATABASE_URL: str = f"sqlite:///{BASE_DIR}/codepilot.db"

    # ----------------------------
    # Directories
    # ----------------------------
    REPOSITORIES_DIR: Path = BASE_DIR / "repositories"
    LOGS_DIR: Path = BASE_DIR / "logs"
    EMBEDDINGS_DIR: Path = BASE_DIR / "embeddings"
    
    HF_EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"
    HF_TOKEN: str
    XAI_API_KEY: str

    GOOGLE_API_KEY: str

    # ----------------------------
    # GitHub
    # ----------------------------
    GITHUB_CLONE_TIMEOUT: int = 300

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
    )


settings = Settings()