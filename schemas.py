from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class InteractionCreate(BaseModel):
    hcp_name: str
    interaction_type: str
    date: str
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcome: Optional[str] = None
    follow_up_actions: Optional[str] = None


class InteractionUpdate(BaseModel):
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    attendees: Optional[str] = None
    topics_discussed: Optional[str] = None
    samples_distributed: Optional[str] = None
    sentiment: Optional[str] = None
    outcome: Optional[str] = None
    follow_up_actions: Optional[str] = None


class InteractionResponse(BaseModel):
    id: int
    hcp_name: str
    interaction_type: str
    date: str
    time: Optional[str]
    attendees: Optional[str]
    topics_discussed: Optional[str]
    samples_distributed: Optional[str]
    sentiment: Optional[str]
    outcome: Optional[str]
    follow_up_actions: Optional[str]
    ai_summary: Optional[str]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class ChatMessage(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str
