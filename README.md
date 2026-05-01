# AVOIA CRM — AI-First HCP Interaction Module

> **Round 1 Assignment** | AI-First CRM for Healthcare Professional (HCP) interaction logging

A full-stack CRM application for Life Sciences field sales representatives to log and manage HCP interactions — powered by **LangGraph**, **Groq (gemma2-9b-it)**, **FastAPI**, and **React + Redux**.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Redux Toolkit + Vite |
| Styling | Vanilla CSS (Google Inter font) |
| Backend | Python + FastAPI |
| AI Agent | LangGraph (ReAct agent) |
| LLM | Groq — `gemma2-9b-it` |
| Database | SQLite via SQLAlchemy ORM |
| State Management | Redux Toolkit (RTK) |

---

## 🤖 LangGraph Agent & 5 Tools

The LangGraph **ReAct agent** manages HCP interactions through a reasoning loop — it receives a natural language message, decides which tool to invoke, uses the result, and responds intelligently.

| # | Tool | Description |
|---|------|-------------|
| 1 | `log_interaction` | Saves a new HCP interaction to the DB. Uses Groq LLM to auto-generate a 2-3 sentence AI summary |
| 2 | `edit_interaction` | Updates a specific field of an existing interaction record by ID |
| 3 | `get_interaction_history` | Queries the DB for all past interactions with a given HCP, sorted newest first |
| 4 | `suggest_followup` | Uses Groq LLM to generate 3 actionable follow-up suggestions for the sales rep |
| 5 | `analyze_sentiment` | Uses Groq LLM to classify HCP interaction notes as Positive / Neutral / Negative with confidence and reasoning |

---

## 📁 Project Structure

```
AVOIA Project/
├── main.py            # FastAPI app — all REST endpoints
├── agent.py           # LangGraph ReAct agent setup
├── tools.py           # 5 LangGraph tool definitions
├── models.py          # SQLAlchemy ORM model (Interaction table)
├── schemas.py         # Pydantic request/response schemas
├── database.py        # DB engine, session factory, get_db dependency
├── .env               # GROQ_API_KEY + DATABASE_URL
├── backend/
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   ├── LogInteractionForm.jsx
    │   │   ├── AIChat.jsx
    │   │   └── InteractionList.jsx
    │   └── store/
    │       ├── store.js
    │       └── slices/
    │           ├── interactionSlice.js
    │           └── chatSlice.js
    └── package.json
```

---

## 🚀 Running Locally

### 1. Backend

```bash
# From project root
pip3 install -r backend/requirements.txt

# Create .env (copy from backend/.env.example)
cp backend/.env.example .env
# Edit .env and add your GROQ_API_KEY

# Start FastAPI server
python3 -m uvicorn main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at: **http://localhost:5173**

---

## 🖥️ Features

### Log Interaction Screen (Structured Form)
- HCP Name, Interaction Type, Date/Time, Attendees
- Topics Discussed, Samples Distributed
- Sentiment selection (Positive / Neutral / Negative)
- Outcome and Follow-up Actions
- AI-generated summary on submission (via Groq)

### AI Chat Interface
- Natural language interaction with the LangGraph agent
- Quick-action chips for common tasks
- Typing indicator and auto-scroll
- Agent can log, edit, retrieve, analyze, and suggest — all via chat

### Interaction List
- Real-time list of all logged interactions
- Expand for full details
- Inline edit any field
- Delete with confirmation

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/interactions` | Log new interaction (with AI summary) |
| GET | `/interactions` | List all interactions |
| GET | `/interactions/{id}` | Get single interaction |
| PUT | `/interactions/{id}` | Update interaction fields |
| DELETE | `/interactions/{id}` | Delete interaction |
| POST | `/agent/chat` | Chat with LangGraph agent |

---

## 🧠 Architecture

```
React (Redux) ←──→ FastAPI ←──→ LangGraph Agent
                      ↓              ↓
                   SQLite DB    Groq LLM (gemma2-9b-it)
                                 ↕ tools ↕
                        log / edit / history / suggest / sentiment
```

---

*Built for Round 1 Interview Assignment — Life Sciences AI CRM*
