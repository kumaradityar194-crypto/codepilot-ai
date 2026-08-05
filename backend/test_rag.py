from backend.services.rag_service import RAGService

rag = RAGService()

question = "How does LangChain memory work?"

answer = rag.ask(question)

print("\nQuestion:")
print(question)

print("\nAnswer:")
print(answer)
