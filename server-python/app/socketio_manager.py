import socketio
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import Campaign, Player, Character, Monster, InitiativeEntry, Note, ChatMessage, CampaignEvent
from app.llm_service import adapt_campaign_to_action
import uuid
import json
from datetime import datetime

# Create Socket.IO server
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',
    logger=True,
    engineio_logger=True
)

# Active sessions
active_sessions = {}

def get_campaign_data(db: Session, campaign_id: str):
    """Get full campaign data"""
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        return None

    return {
        "id": campaign.id,
        "name": campaign.name,
        "dmId": campaign.dm_id,
        "combatActive": campaign.combat_active,
        "currentTurn": campaign.current_turn,
        "createdAt": campaign.created_at.isoformat() if campaign.created_at else None,
        "players": [
            {
                "userId": p.user_id,
                "username": p.username,
                "role": p.role,
                "socketId": p.socket_id
            }
            for p in campaign.players
        ],
        "characters": [
            {
                "id": c.id,
                "playerId": c.player_id,
                "name": c.name,
                "race": c.race,
                "class": c.class_,
                "level": c.level,
                "hp": c.hp,
                "maxHp": c.max_hp,
                "ac": c.ac,
                "initiative": c.initiative,
                "stats": {
                    "str": c.str,
                    "dex": c.dex,
                    "con": c.con,
                    "int": c.int,
                    "wis": c.wis,
                    "cha": c.cha
                }
            }
            for c in campaign.characters
        ],
        "monsters": [
            {
                "id": m.id,
                "name": m.name,
                "hp": m.hp,
                "maxHp": m.max_hp,
                "ac": m.ac,
                "initiative": m.initiative,
                "cr": m.cr,
                "type": m.type
            }
            for m in campaign.monsters
        ],
        "initiative": [
            {
                "id": i.id,
                "name": i.name,
                "initiative": i.initiative,
                "hp": i.hp,
                "maxHp": i.max_hp,
                "type": i.type
            }
            for i in sorted(campaign.initiative_entries, key=lambda x: x.initiative, reverse=True)
        ],
        "notes": [
            {
                "id": n.id,
                "title": n.title,
                "content": n.content,
                "category": n.category,
                "createdAt": n.created_at.isoformat() if n.created_at else None
            }
            for n in campaign.notes
        ],
        "chatMessages": [
            {
                "id": c.id,
                "userId": c.user_id,
                "username": c.username,
                "message": c.message,
                "timestamp": c.created_at.isoformat() if c.created_at else None
            }
            for c in campaign.chat_messages
        ]
    }

@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")
    if sid in active_sessions:
        session = active_sessions[sid]
        db = SessionLocal()
        try:
            # Notify others
            await sio.emit('player_left', {
                'username': session.get('username', 'Unknown')
            }, room=session['campaignId'], skip_sid=sid)
        finally:
            db.close()
            del active_sessions[sid]

@sio.event
async def join_campaign(sid, data):
    campaign_id = data.get('campaignId')
    user_id = data.get('userId')
    username = data.get('username')
    role = data.get('role')

    db = SessionLocal()
    try:
        # Enter room
        await sio.enter_room(sid, campaign_id)

        # Get or create campaign
        campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
        if not campaign and role == 'dm':
            campaign = Campaign(
                id=campaign_id,
                name=f"Campaign {campaign_id}",
                dm_id=user_id
            )
            db.add(campaign)
            db.commit()

        if campaign:
            # Add/update player
            player = db.query(Player).filter(
                Player.campaign_id == campaign_id,
                Player.user_id == user_id
            ).first()

            if player:
                player.socket_id = sid
                player.username = username
            else:
                player = Player(
                    campaign_id=campaign_id,
                    user_id=user_id,
                    username=username,
                    role=role,
                    socket_id=sid
                )
                db.add(player)

            db.commit()

            # Store session
            active_sessions[sid] = {
                'campaignId': campaign_id,
                'userId': user_id,
                'username': username,
                'role': role
            }

            # Send campaign state
            campaign_data = get_campaign_data(db, campaign_id)
            await sio.emit('campaign_state', campaign_data, to=sid)

            # Notify others
            await sio.emit('player_joined', {
                'username': username,
                'role': role
            }, room=campaign_id, skip_sid=sid)

    finally:
        db.close()

@sio.event
async def add_character(sid, data):
    campaign_id = data.get('campaignId')
    character_data = data.get('character')

    db = SessionLocal()
    try:
        character = Character(
            id=character_data.get('id') or str(uuid.uuid4()),
            campaign_id=campaign_id,
            player_id=character_data['playerId'],
            name=character_data['name'],
            race=character_data.get('race'),
            class_=character_data.get('class'),
            level=character_data.get('level', 1),
            hp=character_data.get('hp', 0),
            max_hp=character_data.get('maxHp', 0),
            ac=character_data.get('ac', 10),
            initiative=character_data.get('initiative', 0),
            str=character_data['stats']['str'],
            dex=character_data['stats']['dex'],
            con=character_data['stats']['con'],
            int=character_data['stats']['int'],
            wis=character_data['stats']['wis'],
            cha=character_data['stats']['cha']
        )
        db.add(character)
        db.commit()

        # Format response
        char_response = {
            "id": character.id,
            "playerId": character.player_id,
            "name": character.name,
            "race": character.race,
            "class": character.class_,
            "level": character.level,
            "hp": character.hp,
            "maxHp": character.max_hp,
            "ac": character.ac,
            "initiative": character.initiative,
            "stats": {
                "str": character.str,
                "dex": character.dex,
                "con": character.con,
                "int": character.int,
                "wis": character.wis,
                "cha": character.cha
            }
        }

        await sio.emit('character_added', char_response, room=campaign_id)
    finally:
        db.close()

@sio.event
async def send_message(sid, data):
    campaign_id = data.get('campaignId')
    message_text = data.get('message')
    username = data.get('username')
    user_id = data.get('userId')

    db = SessionLocal()
    try:
        message = ChatMessage(
            id=str(uuid.uuid4()),
            campaign_id=campaign_id,
            user_id=user_id,
            username=username,
            message=message_text
        )
        db.add(message)
        db.commit()

        message_response = {
            "id": message.id,
            "userId": message.user_id,
            "username": message.username,
            "message": message.message,
            "timestamp": message.created_at.isoformat()
        }

        await sio.emit('message_received', message_response, room=campaign_id)
    finally:
        db.close()

@sio.event
async def player_action(sid, data):
    """
    NEW FEATURE: Handle player actions and trigger AI adaptation

    When a player does something significant, the AI analyzes it
    and generates consequences, story changes, and new possibilities.
    """
    campaign_id = data.get('campaignId')
    action = data.get('action')
    actor = data.get('actor', 'Unknown')

    db = SessionLocal()
    try:
        # Log the event
        event = CampaignEvent(
            id=str(uuid.uuid4()),
            campaign_id=campaign_id,
            event_type='player_action',
            actor=actor,
            description=action
        )
        db.add(event)

        # Get campaign context
        campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
        campaign_context = {
            "name": campaign.name,
            "npcs": [],  # Could expand this
            "current_location": "Unknown"  # Could track this
        }

        # Get recent events for context
        recent_events = db.query(CampaignEvent).filter(
            CampaignEvent.campaign_id == campaign_id
        ).order_by(CampaignEvent.created_at.desc()).limit(10).all()

        events_list = [
            {
                "actor": e.actor,
                "description": e.description
            }
            for e in reversed(recent_events)
        ]

        # Get AI adaptation
        ai_response = await adapt_campaign_to_action(
            campaign_context=campaign_context,
            player_action=action,
            actor=actor,
            recent_events=events_list
        )

        # Store AI response
        event.ai_response = json.dumps(ai_response)
        event.context = json.dumps({"campaign_context": campaign_context})
        db.commit()

        # Broadcast AI adaptation to DM and players
        await sio.emit('campaign_adapted', {
            "event_id": event.id,
            "actor": actor,
            "action": action,
            "ai_adaptation": ai_response,
            "timestamp": event.created_at.isoformat()
        }, room=campaign_id)

    finally:
        db.close()

# Export the socket.io app
def get_socket_app():
    from fastapi import FastAPI
    socket_app = socketio.ASGIApp(sio)
    return socket_app
