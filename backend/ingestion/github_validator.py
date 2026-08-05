"""
GitHub Repository URL Validator
"""

import re


class GitHubValidator:
    """
    Validate GitHub repository URLs.
    """

    GITHUB_URL_PATTERN = re.compile(
        r"^https://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?/?$"
    )

    @classmethod
    def validate(cls, url: str) -> bool:
        """
        Validate a GitHub repository URL.

        Args:
            url: GitHub repository URL

        Returns:
            bool: True if valid, False otherwise.
        """

        if not url:
            return False

        url = url.strip()

        return bool(cls.GITHUB_URL_PATTERN.match(url))

    @classmethod
    def extract_repo_info(cls, url: str):
        """
        Extract owner and repository name.

        Args:
            url: GitHub repository URL

        Returns:
            tuple[str, str] | None
        """

        if not url:
            return None

        url = url.strip()

        match = cls.GITHUB_URL_PATTERN.match(url)

        if not match:
            return None

        owner = match.group(1)
        repo = match.group(2).replace(".git", "")

        return owner, repo