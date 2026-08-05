"""
Logging configuration using Loguru.
"""

import sys

from loguru import logger

from backend.config.settings import settings


logger.remove()

logger.add(
    sys.stdout,
    level="INFO",
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | "
           "<level>{level}</level> | "
           "{message}",
)

logger.add(
    settings.LOGS_DIR / "codepilot.log",
    rotation="10 MB",
    retention="7 days",
    level="INFO",
)

app_logger = logger