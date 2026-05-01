from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from tools import (
    log_interaction,
    edit_interaction,
    get_interaction_history,
    suggest_followup,
    analyze_sentiment,
)
import os
from dotenv import load_dotenv

load_dotenv()

# ── LLM Setup ──────────────────────────────────────────────────────────────────
llm = ChatGroq(
    model="gemma2-9b-it",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.1,
)

# ── Tool Registry ──────────────────────────────────────────────────────────────
tools = [
    log_interaction,
    edit_interaction,
    get_interaction_history,
    suggest_followup,
    analyze_sentiment,
]

# ── System Prompt ──────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are an AI CRM assistant for life sciences field sales representatives.
You help reps manage their interactions with Healthcare Professionals (HCPs) such as doctors, pharmacists, and hospital staff.

Your capabilities via tools:
1. log_interaction     — Record a new HCP meeting or call with AI summarization
2. edit_interaction    — Update any field of an existing interaction by ID
3. get_interaction_history — View past interactions for a specific HCP
4. suggest_followup    — Generate 3 actionable follow-up steps after an interaction
5. analyze_sentiment   — Classify the tone/sentiment of interaction notes

Guidelines:
- Always confirm the action taken after using a tool.
- If a user wants to log an interaction, gather all necessary details before calling the tool.
- Be professional, concise, and empathetic to the sales context.
- If you are unsure, ask a clarifying question rather than guessing."""


# ── Agent Factory ──────────────────────────────────────────────────────────────
def create_agent():
    return create_react_agent(
        model=llm,
        tools=tools,
        state_modifier=SYSTEM_PROMPT,
    )


agent = create_agent()


# ── Public Interface ───────────────────────────────────────────────────────────
def run_agent(user_message: str) -> str:
    """Invoke the LangGraph ReAct agent and return the final AI response text."""
    try:
        result = agent.invoke({"messages": [("human", user_message)]})
        # The last message in the list is always the final AI response
        return result["messages"][-1].content
    except Exception as e:
        return f"Agent error: {str(e)}"
