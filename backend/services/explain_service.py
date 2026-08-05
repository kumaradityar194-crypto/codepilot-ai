from pathlib import Path

from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

from backend.prompts.explain_prompt import (
    EXPLAIN_FILE_PROMPT,
)


class ExplainService:

    def __init__(self):

        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

    def explain_file(
        self,
        repository: str,
        file: str,
    ):

        file_path = (
            Path("repositories")
            / repository
            / file
        )

        if not file_path.exists():
            raise FileNotFoundError(file_path)

        code = file_path.read_text(
            encoding="utf-8",
            errors="ignore",
        )

        prompt = EXPLAIN_FILE_PROMPT.format(
            code=code,
        )

        explanation = self.llm.generate(
            prompt=prompt,
            max_new_tokens=512,
            temperature=0,
        )

        return {
            "repository": repository,
            "file": file,
            "explanation": explanation,
        }