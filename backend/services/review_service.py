from pathlib import Path

from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

from backend.prompts.review_prompt import (
    REVIEW_PROMPT,
)


class ReviewService:

    MAX_FILES = 8
    MAX_CHARS = 800

    SUPPORTED_EXTENSIONS = {
        ".py",
        ".js",
        ".ts",
        ".java",
        ".cpp",
        ".c",
        ".go",
        ".rs",
        ".md",
    }

    def __init__(self):

        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

    def review(
        self,
        repository: str,
    ):

        repo_path = Path("repositories") / repository

        if not repo_path.exists():
            raise FileNotFoundError(repo_path)

        content = []

        files = 0

        for file in sorted(repo_path.rglob("*")):

            if not file.is_file():
                continue

            if ".git" in file.parts:
                continue

            if file.suffix.lower() not in self.SUPPORTED_EXTENSIONS:
                continue

            try:

                text = file.read_text(
                    encoding="utf-8",
                    errors="ignore",
                )

            except Exception:
                continue

            if not text.strip():
                continue

            content.append(
                f"""
====================
FILE : {file.relative_to(repo_path)}
====================

{text[:self.MAX_CHARS]}
"""
            )

            files += 1

            if files >= self.MAX_FILES:
                break

        if not content:

            return {
                "repository": repository,
                "review": "No supported source files found."
            }

        prompt = REVIEW_PROMPT.format(
            repository="\n".join(content)
        )

        answer = self.llm.generate(
            prompt=prompt,
            max_new_tokens=300,
            temperature=0,
        )

        return {
            "repository": repository,
            "files_reviewed": files,
            "review": answer.strip(),
        }