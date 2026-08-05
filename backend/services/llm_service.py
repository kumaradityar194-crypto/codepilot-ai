from enum import Enum
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

from backend.config.logging_config import app_logger


class LLMProvider(str, Enum):
    LOCAL_QWEN = "local_qwen"


class LLMService:

    _tokenizer = None
    _model = None
    _device = None

    @classmethod
    def load(cls, provider: LLMProvider = LLMProvider.LOCAL_QWEN):

        if provider != LLMProvider.LOCAL_QWEN:
            raise ValueError("Unsupported Provider")

        if cls._model is not None:
            app_logger.info("Local Qwen already loaded.")
            return cls

        app_logger.info("Loading Local Qwen Model...")

        
        model_path = r"D:\Qwen2.5-1.5B"
        

        cls._tokenizer = AutoTokenizer.from_pretrained(
            model_path,
            trust_remote_code=True,
        )

        cls._model = AutoModelForCausalLM.from_pretrained(
            model_path,
            dtype=torch.float16,
            device_map="auto",
            low_cpu_mem_usage=True,
            trust_remote_code=True,
        )

        cls._model.eval()

        # Model ka primary device save karo
        cls._device = next(cls._model.parameters()).device

        app_logger.success(f"Local Qwen Loaded Successfully! ({cls._device})")

        return cls

    @classmethod
    def generate(
        cls,
        prompt: str,
        max_new_tokens: int = 300,
        temperature: float = 0.2,
    ):

        if cls._model is None:
            cls.load()

        messages = [
            {
                "role": "user",
                "content": prompt,
            }
        ]

        text = cls._tokenizer.apply_chat_template(
            messages,
            tokenize=False,
            add_generation_prompt=True,
        )

        inputs = cls._tokenizer(
            text,
            return_tensors="pt",
        )

        # Inputs ko model ke device par bhejo
        inputs = {
            key: value.to(cls._device)
            for key, value in inputs.items()
        }

        with torch.inference_mode():

            outputs = cls._model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                do_sample=(temperature > 0),
                temperature=temperature,
                top_p=0.9,
                repetition_penalty=1.1,
                pad_token_id=cls._tokenizer.eos_token_id,
                eos_token_id=cls._tokenizer.eos_token_id,
            )

        generated_tokens = outputs[0][inputs["input_ids"].shape[-1]:]

        answer = cls._tokenizer.decode(
            generated_tokens,
            skip_special_tokens=True,
        )

        return answer.strip()