from pathlib import Path

from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

from backend.prompts.repository_summary_prompt import (
    REPOSITORY_SUMMARY_PROMPT,
)


class RepositorySummaryService:

    # -------- CONFIG --------
    MAX_FILES = 8          # 30 -> 8
    MAX_CHARS = 800        # 2000 -> 800
    MAX_NEW_TOKENS = 250   # 600 -> 250

    SUPPORTED_EXTENSIONS = {
        ".py",
        ".md",
        ".txt",
        ".json",
        ".yaml",
        ".yml",
    }

    def __init__(self):

        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

    def summarize(
        self,
        repository: str,
    ):

        repo_path = Path("repositories") / repository

        if not repo_path.exists():
            raise FileNotFoundError(repo_path)

        content = []

        file_count = 0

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

            # Empty file skip
            if not text.strip():
                continue

            content.append(
                f"""
==============================
FILE : {file.relative_to(repo_path)}
==============================

{text[:self.MAX_CHARS]}
"""
            )

            file_count += 1

            if file_count >= self.MAX_FILES:
                break

        if not content:

            return {
                "repository": repository,
                "summary": "No supported source files found."
            }

        prompt = REPOSITORY_SUMMARY_PROMPT.format(
            repository="\n".join(content)
        )

        answer = self.llm.generate(
            prompt=prompt,
            max_new_tokens=self.MAX_NEW_TOKENS,
            temperature=0,
        )

        return {
            "repository": repository,
            "files_analyzed": file_count,
            "summary": answer.strip(),
        }