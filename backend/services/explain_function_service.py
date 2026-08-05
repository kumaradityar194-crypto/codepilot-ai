from pathlib import Path
import re

from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

from backend.prompts.explain_function_prompt import (
    EXPLAIN_FUNCTION_PROMPT,
)


class ExplainFunctionService:

    def __init__(self):

        self.llm = LLMService.load(
            LLMProvider.LOCAL_QWEN
        )

    def _extract_function(
        self,
        code: str,
        function_name: str,
    ):

        lines = code.splitlines()

        start = None

        pattern = re.compile(
            rf"^\s*(def|class)\s+{re.escape(function_name.split('.')[-1])}\b"
        )

        for i, line in enumerate(lines):

            if pattern.search(line):
                start = i
                break

        if start is None:
            return None

        indent = len(lines[start]) - len(lines[start].lstrip())

        collected = []

        for line in lines[start:]:

            if (
                len(collected) > 0
                and line.strip()
                and (
                    len(line) - len(line.lstrip())
                ) <= indent
                and not line.lstrip().startswith("@")
            ):
                break

            collected.append(line)

        return "\n".join(collected)

    def explain_function(
        self,
        repository: str,
        file: str,
        function: str,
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

        extracted = self._extract_function(
            code,
            function,
        )

        if extracted is None:

            return {
                "error": "Function not found."
            }

        prompt = EXPLAIN_FUNCTION_PROMPT.format(
            function_name=function,
            code=extracted,
        )

        answer = self.llm.generate(
            prompt=prompt,
            max_new_tokens=400,
            temperature=0,
        )

        return {
            "repository": repository,
            "file": file,
            "function": function,
            "explanation": answer,
            
        }