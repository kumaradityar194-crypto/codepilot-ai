from backend.ingestion.clone_service import CloneService

url = "https://github.com/langchain-ai/langchain"
#url = "https://github.com/octocat/Hello-World"

path = CloneService.clone_repository(url)

print("Repository cloned to:")
print(path)