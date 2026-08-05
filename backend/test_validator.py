from backend.ingestion.github_validator import GitHubValidator

urls = [
    " https://github.com/langchain-ai/langchain",
    "https://github.com/langchain-ai/langchain.git",
    "https://github.com/openai/openai-python",
    "https://google.com",
    "abc",
]

for url in urls:
    print(url)
    print(GitHubValidator.validate(url))
    print(GitHubValidator.extract_repo_info(url))
    print("-" * 50)