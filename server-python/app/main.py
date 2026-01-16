from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import socketio

from app.config import settings
from app.database import get_db, engine, Base
from app.models import Campaign, CampaignEvent
from app.llm_service import generate_campaign_content, generate_monster_stats, generate_npc_dialog
from app.socketio_manager import sio

# Create database tables
Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(title="D&D Campaign Manager API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for API requests
class CampaignGenerateRequest(BaseModel):
    theme: str
    type: str = "full"

class MonsterStatsRequest(BaseModel):
    description: str

class NPCDialogRequest(BaseModel):
    npcName: str
    context: str
    playerMessage: str

class PlayerActionRequest(BaseModel):
    campaignId: str
    action: str
    actor: str

# Health check
@app.get("/")
async def root():
    return {
        "status": "running",
        "message": "D&D Campaign Manager API",
        "version": "2.0.0 (Python)",
        "features": ["PostgreSQL", "Claude AI", "Dynamic Campaign Adaptation"]
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

# Campaign Generator Routes
@app.post("/api/campaign-generator/generate")
async def generate_campaign(request: CampaignGenerateRequest):
    """Generate campaign content using Claude AI"""
    try:
        content = await generate_campaign_content(request.theme, request.type)
        return content
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/campaign-generator/monster-stats")
async def get_monster_stats(request: MonsterStatsRequest):
    """Generate monster stats from description"""
    try:
        stats = await generate_monster_stats(request.description)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/campaign-generator/npc-dialog")
async def get_npc_dialog(request: NPCDialogRequest):
    """Generate NPC dialog"""
    try:
        dialog = await generate_npc_dialog(
            request.npcName,
            request.context,
            request.playerMessage
        )
        return {"dialog": dialog}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Campaign Events Route
@app.get("/api/campaigns/{campaign_id}/events")
async def get_campaign_events(campaign_id: str, limit: int = 50, db: Session = Depends(get_db)):
    """Get recent campaign events with AI adaptations"""
    events = db.query(CampaignEvent).filter(
        CampaignEvent.campaign_id == campaign_id
    ).order_by(CampaignEvent.created_at.desc()).limit(limit).all()

    return [
        {
            "id": event.id,
            "type": event.event_type,
            "actor": event.actor,
            "description": event.description,
            "ai_response": event.ai_response,
            "created_at": event.created_at.isoformat()
        }
        for event in events
    ]

# Mount Socket.IO
socket_app = socketio.ASGIApp(
    sio,
    other_asgi_app=app,
    socketio_path='/socket.io'
)

# This is what we'll actually run
app_with_sockets = socket_app
