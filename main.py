from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import models
import schemas
from database import engine, get_db
from agent import run_agent
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

# Create all DB tables on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-First CRM HCP Module",
    description="Log Interaction Screen — powered by LangGraph + Groq",
    version="1.0.0",
)

# Allow Vite dev server (port 5173) and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


# ── Health Check ───────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "ok", "message": "AI CRM HCP Module API is running 🚀"}


# ── Interactions CRUD ──────────────────────────────────────────────────────────
@app.post("/interactions", response_model=schemas.InteractionResponse, status_code=201)
def create_interaction(
    interaction: schemas.InteractionCreate,
    db: Session = Depends(get_db),
):
    """Log a new HCP interaction via the structured form. Auto-generates an AI summary."""
    ai_summary = None
    try:
        prompt = f"""Summarize this HCP interaction in 2-3 sentences for a CRM record:
HCP: {interaction.hcp_name} | Type: {interaction.interaction_type}
Topics: {interaction.topics_discussed}
Outcome: {interaction.outcome}"""
        resp = groq_client.chat.completions.create(
            model="gemma2-9b-it",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150,
        )
        ai_summary = resp.choices[0].message.content.strip()
    except Exception:
        pass  # summary is optional — don't fail the whole request

    db_interaction = models.Interaction(
        **interaction.model_dump(), ai_summary=ai_summary
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction


@app.get("/interactions", response_model=List[schemas.InteractionResponse])
def list_interactions(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    """Return all logged interactions, most recent first."""
    return (
        db.query(models.Interaction)
        .order_by(models.Interaction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@app.get("/interactions/{interaction_id}", response_model=schemas.InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Get a single interaction by ID."""
    interaction = (
        db.query(models.Interaction)
        .filter(models.Interaction.id == interaction_id)
        .first()
    )
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@app.put("/interactions/{interaction_id}", response_model=schemas.InteractionResponse)
def update_interaction(
    interaction_id: int,
    updates: schemas.InteractionUpdate,
    db: Session = Depends(get_db),
):
    """Update fields of an existing interaction."""
    interaction = (
        db.query(models.Interaction)
        .filter(models.Interaction.id == interaction_id)
        .first()
    )
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    for field, value in updates.model_dump(exclude_unset=True).items():
        setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)
    return interaction


@app.delete("/interactions/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Delete an interaction by ID."""
    interaction = (
        db.query(models.Interaction)
        .filter(models.Interaction.id == interaction_id)
        .first()
    )
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
    return {"message": f"Interaction {interaction_id} deleted successfully"}


# ── LangGraph Agent Chat ───────────────────────────────────────────────────────
@app.post("/agent/chat", response_model=schemas.ChatResponse)
def chat_with_agent(message: schemas.ChatMessage):
    """
    Send a natural language message to the LangGraph ReAct agent.
    The agent will choose the appropriate tool(s) to fulfil the request.
    """
    response = run_agent(message.message)
    return {"response": response}
