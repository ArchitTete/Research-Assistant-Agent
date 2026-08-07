# 🧠 Production-Grade Multi-Step AI Research Assistant Agent

[![GitHub Repository](https://img.shields.io/badge/GitHub-ArchitTete%2FResearch--Assistant--Agent-181717?logo=github)](https://github.com/ArchitTete/Research-Assistant-Agent)
[![Streamlit Cloud App](https://static.streamlit.io/badges/streamlit_badge_black_white.svg)](https://share.streamlit.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![LangGraph](https://img.shields.io/badge/LangGraph-State_Machine-blue)](https://langchain-ai.github.io/langgraph/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwindcss)](https://tailwindcss.com)

A production-grade, state-of-the-art **Multi-Step AI Research Assistant Agent** system built for autonomous web research, content synthesis, and quality evaluation. The platform integrates **LangGraph** multi-agent state graph orchestration, fast **Tavily Search API** execution, **OpenAI GPT-4o / GPT-4o-mini** models, a high-performance **FastAPI** backend with real-time WebSocket state streaming, **MLOps telemetry** (LangSmith + MLflow + Structlog), a modern **React 18 + Tailwind CSS** frontend, and a **Streamlit** dashboard wrapper ready for instant cloud deployment.

---

## 🌟 Key Features

- **🤖 LangGraph State Machine Orchestration**: Multi-agent cycle loops through Planner, Query Generator, Tavily Search Executor, Source Distiller, Synthesizer, and Evaluator nodes.
- **🌐 Real-Time Web Research**: Fetches live facts and articles using Tavily Search API with fallback support.
- **⚡ Dual Web Interfaces**:
  - **Streamlit Interactive App**: Instant deployment wrapper with sidebar controls, telemetry cards, and system architecture visualization.
  - **React 18 + Tailwind UI**: Modern dashboard styled with glassmorphism, WebSocket streaming console, and markdown report rendering.
- **📈 MLOps & Telemetry**: Integrated token tracking, cost calculations, latency metrics, LangSmith tracing, and MLflow metric logs.
- **🛡️ Built-in Offline Fallback Mode**: Graceful mock research mode when API keys are unconfigured or credit limits are reached.

---

## 🏗️ System Architecture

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
- **Search Engine**: Tavily Search API
- **LLM Models**: OpenAI API (`gpt-4o` & `gpt-4o-mini`)
- **Backend API**: FastAPI, Uvicorn, WebSockets, AsyncIO, Pydantic v2
- **Frontend App**: React 18, Vite, Tailwind CSS, Lucide Icons, Marked
- **Streamlit Dashboard**: Streamlit 1.32+ (`streamlit_app/app.py` & `streamlit_app.py`)
- **MLOps & Observability**: LangSmith tracing, Structlog JSON logging, MLflow tracking, Prometheus metrics
- **Containerization**: Docker, Docker Compose, GitHub Actions workflow

---

## 🚀 Quick Start Guide

### 1. Clone the Repository
```bash
git clone https://github.com/ArchitTete/Research-Assistant-Agent.git
cd Research-Assistant-Agent
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your API keys:
```env
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...

BACKEND_HOST=127.0.0.1
BACKEND_PORT=8888
```

---

### 3. Running Options

#### Option A: Run Streamlit Dashboard (Recommended for Quick Demo)
```bash
pip install -r requirements.txt
streamlit run streamlit_app/app.py
```
Open **[http://localhost:8501](http://localhost:8501)** in your browser.

---

#### Option B: Run FastAPI Backend + React Frontend

1. **Start Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8888 --reload
   ```

2. **Start React Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)** (or `http://localhost:5173`) in your browser.

---

#### Option C: Docker Compose Deployment
```bash
docker compose up --build
```

---

## ☁️ Deploying on Streamlit Community Cloud

1. Go to **[share.streamlit.io](https://share.streamlit.io)** and log in with your GitHub account.
2. Click **New app** and select:
   - **Repository**: `ArchitTete/Research-Assistant-Agent`
   - **Branch**: `main`
   - **Main file path**: `streamlit_app/app.py` (or `streamlit_app.py`)
3. (Optional) In **Advanced settings** -> **Secrets**, add your `OPENAI_API_KEY` and `TAVILY_API_KEY`.
4. Click **Deploy!**

---

## 🧪 Running Unit & Integration Tests

Execute backend test suite with pytest:
```bash
cd backend
python -m pytest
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

## 📄 License

MIT License. Designed and engineered for production-grade agentic AI solutions.
