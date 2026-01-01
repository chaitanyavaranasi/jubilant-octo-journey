# D&D Campaign Manager - Python Backend

**Powered by:** FastAPI + PostgreSQL + Socket.IO + Claude AI

This is the Python backend for the D&D Campaign Manager, featuring:
- ✅ FastAPI for high-performance async API
- ✅ PostgreSQL with SQLAlchemy ORM
- ✅ python-socketio for real-time multiplayer
- ✅ Anthropic Claude AI for campaign generation
- ✅ **NEW**: Dynamic campaign adaptation based on player actions

## Quick Start

###  1. Install Python Dependencies

```bash
cd server-python
pip install -r requirements.txt
```

Or use a virtual environment (recommended):

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Set Up Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/dnd_campaign_manager
ANTHROPIC_API_KEY=your_claude_api_key_here
```

### 3. Run Database Migrations

```bash
python migrate.py
```

### 4. Start the Server

```bash
python run.py
```

The server will run on `http://localhost:3001`

## Features

### 🎲 Real-Time Campaign Management
- WebSocket connections via python-socketio
- Instant synchronization across all clients
- Campaign state, characters, monsters, initiative tracking

### 🤖 Claude AI Integration
- Campaign generation from themes
- NPC creation with personalities and secrets
- Encounter and location generation
- **NEW**: Dynamic campaign adaptation

### ✨ Dynamic Campaign Adaptation (THE MAGIC!)

This is the standout feature - the AI responds to player actions in real-time!

**How it works:**
1. Player submits an action (e.g., "I knock politely on the door instead of breaking it down")
2. AI analyzes the action in context of the campaign
3. AI generates:
   - Immediate consequences
   - Story impact and changes
   - New opportunities
   - Potential complications
   - NPC reactions
   - Suggested DM narration
4. DM and players see the adaptation instantly!

**Example:**
```
Player action: "I try to befriend the goblin chief instead of attacking"

AI Response:
{
  "immediate": "The goblin chief lowers his weapon, surprised by your diplomatic approach",
  "story_impact": "This creates a potential ally and changes the dungeon dynamic",
  "opportunities": [
    "Goblin chief might provide intel on the dungeon",
    "Could gain goblin allies for final boss fight"
  ],
  "complications": [
    "Other goblins might see this as weakness",
    "The chief might be testing you for betrayal"
  ],
  "npc_reactions": [
    {
      "npc": "Goblin Chief Grax",
      "reaction": "Eyes you suspiciously but orders his guards to stand down"
    }
  ]
}
```

## API Endpoints

### Health Check
```
GET /health
```

### Campaign Generator
```
POST /api/campaign-generator/generate
Body: { "theme": "dark fantasy", "type": "full" }
```

Types: `full`, `npcs`, `encounters`, `locations`, `monsters`

### Monster Stats
```
POST /api/campaign-generator/monster-stats
Body: { "description": "shadow demon that feeds on fear" }
```

### NPC Dialog
```
POST /api/campaign-generator/npc-dialog
Body: {
  "npcName": "Eldrin the Wise",
  "context": "wizard in magic shop",
  "playerMessage": "Do you have healing potions?"
}
```

### Campaign Events
```
GET /api/campaigns/{campaign_id}/events?limit=50
```

## Socket.IO Events

### Client → Server
- `join_campaign` - Join a campaign
- `add_character` - Create a character
- `send_message` - Send chat message
- `player_action` - **NEW** - Submit player action for AI adaptation

### Server → Client
- `campaign_state` - Full campaign data
- `character_added` - Character created
- `message_received` - New chat message
- `campaign_adapted` - **NEW** - AI campaign adaptation

## Database Models

- **campaigns** - Campaign metadata
- **players** - Players in campaigns
- **characters** - Player characters
- **monsters** - Monster stat blocks
- **initiative_entries** - Combat initiative
- **notes** - Campaign notes
- **chat_messages** - In-game chat
- **campaign_events** - **NEW** - Player actions and AI adaptations

## Architecture

```
server-python/
├── app/
│   ├── config.py          # Settings and environment
│   ├── database.py        # SQLAlchemy setup
│   ├── models.py          # Database models
│   ├── llm_service.py     # Claude AI integration
│   ├── socketio_manager.py # Socket.IO event handlers
│   └── main.py            # FastAPI app
├── tests/                 # Pytest tests
├── migrate.py             # Database migration script
├── run.py                 # Server entry point
└── requirements.txt       # Python dependencies
```

## Running Tests

```bash
pytest tests/ -v
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |
| HOST | 0.0.0.0 | Server host |
| DATABASE_URL | - | PostgreSQL connection string |
| ANTHROPIC_API_KEY | - | Claude API key |
| CORS_ORIGINS | http://localhost:5173 | Allowed CORS origins |

## Development

### Hot Reload
FastAPI automatically reloads on code changes when running with `python run.py`

### Database Migrations
To add/modify tables:
1. Update `app/models.py`
2. Run `python migrate.py`

### Testing Claude AI
Test AI features without the full app:

```python
import asyncio
from app.llm_service import generate_campaign_content

async def test():
    result = await generate_campaign_content("pirate adventure", "full")
    print(result)

asyncio.run(test())
```

## Production Deployment

### Option 1: Uvicorn + Gunicorn

```bash
gunicorn app.main:app_with_sockets -w 4 -k uvicorn.workers.UvicornWorker
```

### Option 2: Docker

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "run.py"]
```

## Troubleshooting

### "ModuleNotFoundError: No module named 'app'"
Make sure you're running from the `server-python` directory

### "Connection refused" from database
Check PostgreSQL is running:
```bash
# macOS
brew services list

# Linux
sudo systemctl status postgresql
```

### Claude API errors
1. Check your API key in `.env`
2. Verify you have credits at console.anthropic.com
3. Check rate limits

## Performance Tips

1. **Database Connection Pooling**: SQLAlchemy automatically pools connections
2. **Async Operations**: FastAPI handles async naturally
3. **WebSocket Scaling**: Use Redis adapter for multiple server instances
4. **AI Caching**: Consider caching frequent campaign themes

## What's New in Python Version

✅ Async/await throughout for better performance
✅ FastAPI automatic API documentation (/docs)
✅ SQLAlchemy ORM with type hints
✅ python-socketio for WebSockets
✅ **Anthropic Claude instead of OpenAI**
✅ **Dynamic campaign adaptation system**
✅ Better error handling and validation
✅ Pydantic models for request/response validation

## Next Steps

- Add Redis for session management
- Implement user authentication with FastAPI dependencies
- Add comprehensive pytest test suite
- Deploy to cloud (Fly.io, Railway, Heroku)
- Add WebSocket authentication
- Implement campaign history and undo/redo

---

**Built with ❤️ using FastAPI, PostgreSQL, and Claude AI**
