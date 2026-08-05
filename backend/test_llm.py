from backend.services.llm_service import (
    LLMService,
    LLMProvider,
)

client = LLMService.load(
    LLMProvider.HUGGINGFACE
)

response = client.chat.completions.create(
    model="Qwen/Qwen3-8B",
    messages=[
        {
            "role": "user",
            "content": "Say hello."
        }
    ],
)

print(response.choices[0].message.content)