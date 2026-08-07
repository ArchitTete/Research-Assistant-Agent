# Production-Grade Multi-Step AI Research Assistant Agent

[![CI/CD Pipeline](https://github.com/your-username/research-assistant-agent/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/your-username/research-assistant-agent/actions)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![LangGraph](https://img.shields.io/badge/LangGraph-State_Machine-blue)](https://langchain-ai.github.io/langgraph/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwindcss)](https://tailwindcss.com)

A production-grade, state-of-the-art **Multi-Step AI Research Assistant Agent** repository designed for comprehensive web research, synthesis, and quality evaluation. The system integrates **LangGraph** multi-agent state graph orchestration, fast **Tavily Search API** execution, **OpenAI GPT-4o / GPT-4o-mini** models, a high-performance **FastAPI** backend with real-time WebSocket state streaming, **MLOps telemetry** (LangSmith + MLflow + Structlog), a modern **React 18 + Tailwind CSS** frontend, a single-command **Streamlit** deployment wrapper, and Docker containerization.

---

## 🌟 System Architecture

```text
┌───────────────────────────┐      ┌───────────────────────────┐      ┌───────────────────────────┐
│     User Research Topic   │ ───► │  Planner Node (GPT-4o)    │ ───► │ Search Query Gen (4o-mini)│
└───────────────────────────┘      └───────────────────────────┘      └───────────────────────────┘
                                                                                    │
┌───────────────────────────┐      ┌───────────────────────────┐                    ▼
│ Synthesized Markdown Paper│ ◄─── │ Synthesizer Node (GPT-4o) │ ◄─── ┌───────────────────────────┐
└───────────────────────────┘      └───────────────────────────┘      │  Tavily Search Executor   │
              │                                  ▲                    └───────────────────────────┘
              ▼                                  │                                  │
┌───────────────────────────┐      ┌───────────────────────────┐                    ▼
│ Quality Evaluator Node    │ ───► │ Source Distiller Node     │ ◄──────────────────┘
└───────────────────────────┘      └───────────────────────────┘
```

---

## 🛠️ Tech Stack

- **Agent Orchestration**: LangGraph, LangChain (`langchain-openai`, `langchain-community`)
- **Web Search Engine**: Tavily Search API
- **LLM Engine**: OpenAI API (`gpt-4o` for Planner, Synthesizer & Evaluator; `gpt-4o-mini` for Search Queries & Distillation)
- **Backend API**: FastAPI, Uvicorn, WebSockets, AsyncIO, Pydantic v2
- **Frontend App**: React 18, Vite, Tailwind CSS, Lucide Icons, Marked
- **Deployment & Demo**: Streamlit Wrapper (`streamlit_app/app.py`)
- **MLOps & Observability**: LangSmith tracing, Structlog JSON logging, MLflow metric tracking, Prometheus counters
- **CI/CD & Containers**: Docker, Docker Compose, GitHub Actions workflow

---

## 🚀 Quick Start Guide

### Option A: Docker Compose Deployment (Recommended)

Run the entire microservice stack (Backend, React Frontend, Streamlit App, MLflow server) with a single command:

```bash
# 1. Clone & enter repository
git clone https://github.com/your-username/research-assistant-agent.git
cd research-assistant-agent

# 2. Configure environment variables
cp .env.example .env
# Edit .env and supply your OPENAI_API_KEY and TAVILY_API_KEY

# 3. Launch with Docker Compose
docker compose up --build
```

Access the interfaces:
- **React Frontend**: [http://localhost:5173](http://localhost:5173)
- **FastAPI Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Streamlit Dashboard**: [http://localhost:8501](http://localhost:8501)
- **MLflow Server**: [http://localhost:5000](http://localhost:5000)

---

### Option B: Local Python & React Setup

#### 1. Backend Setup (FastAPI & LangGraph)
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt

# Run FastAPI server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### Option C: Instant Streamlit Demo

To run the Streamlit interactive dashboard directly:
```bash
cd research-assistant-agent
pip install -r backend/requirements.txt streamlit requests
streamlit run streamlit_app/app.py
```

---

## 🧪 Running Tests

Execute backend unit and integration tests with pytest:
```bash
cd backend
pytest tests/ -v
```

---

## 🛰️ API Endpoint Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health status and API configuration checks |
| `POST` | `/api/v1/research` | Submit a research task (`topic`, `depth`) |
| `GET` | `/api/v1/research/{task_id}` | Retrieve complete task state, report, and sources |
| `WS` | `/api/v1/ws/research` | Real-time WebSocket streaming of graph execution state |

---

## 📈 MLOps & Telemetry Tracking

The system tracks telemetry metrics for every execution step:
1. **LangSmith Tracing**: Set `LANGCHAIN_TRACING_V2=true` and `LANGCHAIN_API_KEY` in `.env` to record full prompt-completion traces.
2. **MLflow Experiments**: Automatically records total token counts, prompt vs completion breakdown, estimated cost in USD, and quality evaluation scores.
3. **Structlog**: Formats logs as JSON structured records in production.

---

## 📄 License

MIT License. Designed and engineered for production-grade agentic AI solutions.
