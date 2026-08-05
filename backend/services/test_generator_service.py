from pathlib import Path

from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

from backend.prompts.test_generator_prompt import (
    TEST_GENERATOR_PROMPT,
)


class TestGeneratorService:

    MAX_CHARS = 2500

    def __init__(self):

        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

    def generate_tests(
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

        prompt = TEST_GENERATOR_PROMPT.format(
            code=code[:self.MAX_CHARS]
        )

        answer = self.llm.generate(
            prompt=prompt,
            max_new_tokens=500,
            temperature=0,
        )

        return {
            "repository": repository,
            "file": file,
            "tests": answer.strip(),
        }