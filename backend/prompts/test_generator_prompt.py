TEST_GENERATOR_PROMPT = """
You are an expert Python Test Engineer.

Generate pytest unit tests ONLY using the code provided.

Rules:

- Never invent functions.
- Never invent imports.
- Never invent classes.
- Use only identifiers present in the source code.
- If some dependency is missing, mention it in comments.
- Generate executable pytest code.
- Do not explain anything.
- Output only Python code.

Source Code:

{code}
"""