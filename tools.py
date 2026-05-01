from langchain_core.tools import tool
from database import SessionLocal
import models
import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def get_db_session():
    return SessionLocal()


# ── Tool 1 ────────────────────────────────────────────────────────────────────
@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    date: str,
    topics_discussed: str,
    outcome: str,
    time: str = "",
    attendees: str = "",
    samples_distributed: str = "",
    follow_up_actions: str = "",
) -> str:
    """
    Log a new HCP (Healthcare Professional) interaction into the CRM database.
    Uses the Groq LLM to auto-generate a concise AI summary of the interaction.
    Returns the interaction ID and the generated summary.
    """
    db = get_db_session()
    try:
        prompt = f"""Summarize this HCP sales interaction in 2-3 sentences for a field rep's CRM record:
HCP Name: {hcp_name}
Interaction Type: {interaction_type}
Topics Discussed: {topics_discussed}
Outcome: {outcome}
Follow-up Actions: {follow_up_actions}"""

        summary_response = groq_client.chat.completions.create(
            model="gemma2-9b-it",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150,
        )
        ai_summary = summary_response.choices[0].message.content.strip()

        interaction = models.Interaction(
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            date=date,
            time=time,
            attendees=attendees,
            topics_discussed=topics_discussed,
            samples_distributed=samples_distributed,
            outcome=outcome,
            follow_up_actions=follow_up_actions,
            ai_summary=ai_summary,
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return (
            f"✅ Interaction logged! ID: {interaction.id}\n"
            f"AI Summary: {ai_summary}"
        )
    except Exception as e:
        db.rollback()
        return f"❌ Error logging interaction: {str(e)}"
    finally:
        db.close()


# ── Tool 2 ────────────────────────────────────────────────────────────────────
@tool
def edit_interaction(interaction_id: int, field: str, new_value: str) -> str:
    """
    Edit a specific field of an existing HCP interaction record by its numeric ID.
    Provide the interaction_id, the exact field name to change, and the new value.
    Valid fields: hcp_name, interaction_type, date, time, attendees,
    topics_discussed, samples_distributed, sentiment, outcome, follow_up_actions.
    """
    db = get_db_session()
    try:
        interaction = (
            db.query(models.Interaction)
            .filter(models.Interaction.id == interaction_id)
            .first()
        )
        if not interaction:
            return f"❌ No interaction found with ID {interaction_id}."

        allowed_fields = {
            "hcp_name", "interaction_type", "date", "time", "attendees",
            "topics_discussed", "samples_distributed", "sentiment",
            "outcome", "follow_up_actions",
        }
        if field not in allowed_fields:
            return f"❌ '{field}' is not an editable field. Allowed: {allowed_fields}"

        setattr(interaction, field, new_value)
        db.commit()
        db.refresh(interaction)
        return f"✅ Interaction {interaction_id} updated — {field} set to '{new_value}'"
    except Exception as e:
        db.rollback()
        return f"❌ Error editing interaction: {str(e)}"
    finally:
        db.close()


# ── Tool 3 ────────────────────────────────────────────────────────────────────
@tool
def get_interaction_history(hcp_name: str) -> str:
    """
    Retrieve the full interaction history for a given HCP from the CRM database.
    Returns the 10 most recent interactions, sorted newest first.
    """
    db = get_db_session()
    try:
        interactions = (
            db.query(models.Interaction)
            .filter(models.Interaction.hcp_name.ilike(f"%{hcp_name}%"))
            .order_by(models.Interaction.created_at.desc())
            .limit(10)
            .all()
        )
        if not interactions:
            return f"No interactions found for HCP: '{hcp_name}'"

        result = f"Found {len(interactions)} interaction(s) for '{hcp_name}':\n\n"
        for i in interactions:
            result += f"  [ID: {i.id}] {i.date} — {i.interaction_type}\n"
            result += f"  Topics: {i.topics_discussed}\n"
            result += f"  Outcome: {i.outcome}\n"
            result += f"  Sentiment: {i.sentiment or 'Not yet analyzed'}\n\n"
        return result
    except Exception as e:
        return f"❌ Error retrieving history: {str(e)}"
    finally:
        db.close()


# ── Tool 4 ────────────────────────────────────────────────────────────────────
@tool
def suggest_followup(hcp_name: str, topics_discussed: str, outcome: str) -> str:
    """
    Generate 3 AI-powered, actionable follow-up suggestions for a field sales rep
    based on the HCP interaction outcome and topics discussed.
    """
    try:
        prompt = f"""You are an AI assistant for a life sciences field sales representative.
Based on the interaction below, suggest exactly 3 specific and actionable follow-up steps.

HCP Name: {hcp_name}
Topics Discussed: {topics_discussed}
Outcome: {outcome}

Format your response as a numbered list (1. 2. 3.)."""

        response = groq_client.chat.completions.create(
            model="gemma2-9b-it",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=250,
        )
        suggestions = response.choices[0].message.content.strip()
        return f"📋 Follow-up Suggestions for {hcp_name}:\n{suggestions}"
    except Exception as e:
        return f"❌ Error generating suggestions: {str(e)}"


# ── Tool 5 ────────────────────────────────────────────────────────────────────
@tool
def analyze_sentiment(interaction_notes: str) -> str:
    """
    Analyze the sentiment of HCP interaction notes using the Groq LLM.
    Classifies the sentiment as Positive, Neutral, or Negative and provides
    a confidence level and a brief reasoning.
    """
    try:
        prompt = f"""Analyze the sentiment of these HCP interaction notes.
Classify as exactly one of: Positive, Neutral, or Negative.

Notes: "{interaction_notes}"

Respond in this exact format:
Sentiment: [Positive/Neutral/Negative]
Confidence: [High/Medium/Low]
Reasoning: [1-2 sentence explanation]"""

        response = groq_client.chat.completions.create(
            model="gemma2-9b-it",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150,
        )
        result = response.choices[0].message.content.strip()
        return f"🎯 Sentiment Analysis Result:\n{result}"
    except Exception as e:
        return f"❌ Error analyzing sentiment: {str(e)}"
