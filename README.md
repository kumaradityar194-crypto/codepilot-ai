<div align="center">

<img src="https://img.shields.io/badge/CodePilot-AI-4493f8?style=for-the-badge&logo=github&logoColor=white" alt="CodePilot AI"/>

# CodePilot AI 🚀

### AI-Powered Code Intelligence Assistant

[![Python](https://img.shields.io/badge/Python-3.10+-3776ab?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.x-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Features](#features) • [Demo](#demo) • [Installation](#installation) • [API Reference](#api-reference) • [Architecture](#architecture)

</div>

---

## What is CodePilot AI?

CodePilot AI is a full-stack AI-powered code assistant that lets you **chat with any GitHub repository**. Built on a RAG (Retrieval-Augmented Generation) pipeline with a local Qwen LLM and FAISS vector store — no external API keys needed.

> Built and runs entirely on **RTX 2050 4GB GPU** — optimized for low-VRAM environments.

---

## Features

| Feature | Description |
|---------|-------------|
| 🔍 **Semantic Search** | Search codebase by meaning, not keywords |
| 🤖 **Ask AI** | ChatGPT-style chat about your codebase |
| 📄 **Explain File** | AI explanation of any file |
| ⚙️ **Explain Function** | Line-by-line function walkthrough |
| 📚 **Repository Summary** | Full repo overview in seconds |
| 🛡️ **AI Code Review** | Bug and security issue detection |
| 🧪 **Test Generator** | Auto-generate pytest cases |
| 📦 **Index Any Repo** | Clone and embed any public GitHub repo |
| 💬 **Chat History** | Per-repo conversation persistence |

---

## Demo

### Dashboard
![Dashboard](assets/dashboard.png)

### Ask AI — Chat Interface
![Ask AI](assets/ask.png)

### Semantic Search
![Search](assets/search.png)

---

## Architecture

┌─────────────────────────────────────────┐
│ React Frontend │
│ (Vite + Tailwind + React Router) │
└──────────────┬──────────────────────────┘
│ HTTP (Axios)
▼
┌─────────────────────────────────────────┐
│ FastAPI Backend │
│ 9 REST Endpoints │
└──────┬──────────────┬───────────────────┘
│ │
▼ ▼
┌──────────┐ ┌──────────────────────┐
│ FAISS │ │ Qwen LLM │
│ Vector │ │ (Local Inference) │
│ Store │ │ RTX 2050 4GB GPU │
└──────────┘ └──────────────────────┘
│
▼
┌──────────────────────────────────────┐
│ HuggingFace Embedding Model │
│ (Sentence Transformers) │
└──────────────────────────────────────┘


### RAG Pipeline Flow

GitHub URL
│
▼
Clone Repository
│
▼
Split into Chunks (500 tokens, 50 overlap)
│
▼
Generate Embeddings (HuggingFace)
│
▼
Store in FAISS Vector Store
│
▼
User Query → Embed Query → Similarity Search
│
▼
Top-K Chunks + Query → Qwen LLM → Answer


---

## Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| FastAPI | REST API framework |
| LangChain | RAG pipeline orchestration |
| FAISS | Vector similarity search |
| Qwen LLM | Local language model |
| HuggingFace | Embedding model |
| PyTorch | ML inference (CUDA) |

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 19 | UI framework |
| Vite 8 | Build tool |
| Tailwind CSS 4 | Styling |
| React Router 7 | Navigation |
| Axios | API calls |
| React Markdown | Markdown rendering |
| Lucide React | Icons |

---

## Installation

### Prerequisites

```bash
Python 3.10+
Node.js 18+
CUDA-compatible GPU (4GB+ VRAM recommended)
Git
```

### 1. Clone the repository

```bash
git clone https://github.com/kumaradityar194-crypto/codepilot-ai.git
cd codepilot-ai
```

### 2. Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Run the application

```bash
# Terminal 1 — Backend
uvicorn backend.main:app --reload

# Terminal 2 — Frontend
cd frontend
npm run dev
```

### 5. Open in browser

Frontend: http://localhost:5173
Backend: http://127.0.0.1:8000
API Docs: http://127.0.0.1:8000/docs


---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/repositories` | List all indexed repos |
| POST | `/index` | Index a GitHub repository |
| POST | `/ask` | Ask AI about codebase |
| POST | `/search` | Semantic code search |
| POST | `/explain-file` | Explain a file |
| POST | `/explain-function` | Explain a function |
| POST | `/repository-summary` | Generate repo summary |
| POST | `/review` | AI code review |
| POST | `/generate-tests` | Generate pytest cases |

### Example

```bash
# Index a repository
curl -X POST http://127.0.0.1:8000/index \
  -H "Content-Type: application/json" \
  -d '{"github_url": "https://github.com/pallets/click"}'

# Ask a question
curl -X POST http://127.0.0.1:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"repository": "click", "question": "How does click handle commands?"}'
```

---

## Project Structure

codepilot-ai/
├── backend/
│ ├── api/ # FastAPI route handlers
│ ├── services/ # Business logic
│ ├── config/ # Settings
│ └── main.py # FastAPI app entry point
├── frontend/
│ ├── src/
│ │ ├── pages/ # 9 page components
│ │ ├── components/ # Shared components
│ │ └── services/ # API layer (Axios)
│ └── package.json
├── requirements.txt
└── README.md


---

## GPU Optimization

> Optimized for RTX 2050 4GB VRAM

| Optimization | Value |
|-------------|-------|
| Chunk size | 500 tokens |
| Chunk overlap | 50 tokens |
| Max new tokens | 512 |
| Cache clearing | After each request |

---

## Roadmap

- [x] Repository indexing pipeline
- [x] Semantic search
- [x] Ask AI chat interface
- [x] File and function explanation
- [x] Repository summary
- [x] AI code review
- [x] Test generation
- [x] Chat history persistence
- [ ] User authentication
- [ ] Cloud deployment
- [ ] Multi-model support
- [ ] Streaming responses

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ by Kumar Aditya Raj | IIT Patna

⭐ Star this repo if you find it useful!

[![GitHub stars](https://img.shields.io/github/stars/kumaradityar194-crypto/codepilot-ai?style=social)](https://github.com/kumaradityar194-crypto/codepilot-ai)

</div>
