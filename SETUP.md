# Setup Guide - D&D Campaign Manager with PostgreSQL & AI

This guide covers setting up the complete D&D Campaign Manager with PostgreSQL database persistence and AI campaign generation features.

## Prerequisites

- Node.js v18+ and npm
- PostgreSQL 12+ installed and running
- OpenAI API key (for AI campaign generation)

## Database Setup

### 1. Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download and install from [postgresql.org](https://www.postgresql.org/download/windows/)

### 2. Create Database

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE dnd_campaign_manager;

# Create user (optional)
CREATE USER dnd_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE dnd_campaign_manager TO dnd_user;

# Exit
\q
```

### 3. Configure Environment Variables

Create a `.env` file in the `server/` directory:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server
PORT=3001

# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dnd_campaign_manager
DB_USER=postgres
DB_PASSWORD=your_password

# OpenAI API (for AI features)
OPENAI_API_KEY=sk-your-openai-api-key-here
LLM_PROVIDER=openai
```

### 4. Run Database Migrations

```bash
cd server
npm install
npm run migrate
```

You should see:
```
✅ Database connected successfully
✅ Database tables created successfully
Database migration completed
```

## Installation

### Install All Dependencies

From the root directory:

```bash
npm run install:all
```

This installs dependencies for:
- Root workspace
- Client (React frontend)
- Server (Node.js backend)

Or install manually:

```bash
# Root dependencies
npm install

# Client dependencies
cd client
npm install

# Server dependencies
cd ../server
npm install
```

## Running the Application

### Development Mode

**Option 1: Run everything together (recommended)**

From the root directory:
```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:3001`
- Frontend client on `http://localhost:5173`

**Option 2: Run separately**

Terminal 1 - Server:
```bash
cd server
npm run dev
```

Terminal 2 - Client:
```bash
cd client
npm run dev
```

### Production Mode

```bash
# Build client
cd client
npm run build

# Start server
cd ../server
NODE_ENV=production npm start
```

## Running Tests

### Backend Tests

```bash
cd server
npm test
```

This runs tests for:
- Database models (campaigns, characters, monsters, etc.)
- CRUD operations
- Data integrity

### Frontend Tests

```bash
cd client
npm test                # Run tests
npm run test:ui         # Run with UI
npm run test:coverage   # Run with coverage report
```

This tests:
- Utility functions (dice rolling, modifiers)
- Component rendering
- User interactions

## Using the Application

### 1. Join or Create a Campaign

1. Open `http://localhost:5173`
2. Enter your name
3. Select role (DM or Player)
4. Generate a new Campaign ID or enter existing one
5. Click "Join Campaign"

### 2. DM Features

**Campaign Management Tab:**
- Initiative tracker
- Monster manager
- Dice roller
- Notes
- Chat

**AI Campaign Generator Tab:**
- Generate full campaigns from themes
- Generate NPCs, encounters, locations, monsters
- Use quick theme ideas or write custom themes
- Copy generated content to your campaign

### 3. Using AI Campaign Generation

1. Switch to "AI Campaign Generator" tab (DM only)
2. Enter a campaign theme (e.g., "Dark fantasy in cursed woods")
3. Select generation type:
   - **Full Campaign**: Complete campaign with NPCs, encounters, locations
   - **NPCs**: 5 detailed NPCs with personalities and secrets
   - **Encounters**: 5 combat encounters with monsters and twists
   - **Locations**: 5 interesting locations with hooks
   - **Monsters**: 3 custom monsters with stats and abilities
4. Click "✨ Generate Content"
5. Review generated content
6. Use the content in your campaign!

**Quick Theme Examples:**
- Dark fantasy in a cursed forest
- High seas pirate adventure
- Political intrigue in a royal court
- Steampunk city mystery
- Feywild fairy tale

### 4. Database Persistence

All data is now saved to PostgreSQL:
- ✅ Campaigns persist across server restarts
- ✅ Characters saved permanently
- ✅ Monsters and encounters saved
- ✅ Campaign notes and chat history
- ✅ Initiative tracker state

## API Endpoints

### Campaign Generator API

```bash
# Generate campaign content
POST http://localhost:3001/api/campaign-generator/generate
Content-Type: application/json

{
  "theme": "Dark fantasy with dragons",
  "type": "full"  // or "npcs", "encounters", "locations", "monsters"
}

# Generate monster stats from description
POST http://localhost:3001/api/campaign-generator/monster-stats
Content-Type: application/json

{
  "description": "A shadow demon that feeds on fear"
}

# Generate NPC dialog
POST http://localhost:3001/api/campaign-generator/npc-dialog
Content-Type: application/json

{
  "npcName": "Eldrin the Wise",
  "context": "wise old wizard in magic shop",
  "playerMessage": "Do you have any healing potions?"
}
```

## Troubleshooting

### Database Connection Issues

**Error: "Connection refused"**
```bash
# Check if PostgreSQL is running
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Start if not running
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql
```

**Error: "database does not exist"**
```bash
psql postgres
CREATE DATABASE dnd_campaign_manager;
\q
```

### Migration Issues

If migrations fail:
```bash
# Drop and recreate database
psql postgres
DROP DATABASE dnd_campaign_manager;
CREATE DATABASE dnd_campaign_manager;
\q

# Run migrations again
cd server
npm run migrate
```

### AI Generation Not Working

**Error: "Failed to generate campaign content"**

1. Check your `.env` file has valid `OPENAI_API_KEY`
2. Verify API key has credits: [platform.openai.com](https://platform.openai.com/usage)
3. Check server logs for detailed error messages

**Slow generation:**
- AI generation takes 5-15 seconds
- Full campaigns take longer than single categories
- This is normal for LLM API calls

### Port Already in Use

```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

## Environment Variables Reference

### Server Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3001 | Server port |
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_PORT` | 5432 | PostgreSQL port |
| `DB_NAME` | dnd_campaign_manager | Database name |
| `DB_USER` | postgres | Database user |
| `DB_PASSWORD` | - | Database password |
| `DB_POOL_MIN` | 2 | Min pool connections |
| `DB_POOL_MAX` | 10 | Max pool connections |
| `OPENAI_API_KEY` | - | OpenAI API key |
| `LLM_PROVIDER` | openai | LLM provider (openai/anthropic) |
| `CORS_ORIGIN` | http://localhost:5173 | Allowed CORS origin |

## Database Schema

The application uses the following tables:

- **campaigns** - Campaign metadata
- **players** - Players in campaigns
- **characters** - Player characters
- **monsters** - Monster stat blocks
- **initiative_entries** - Combat initiative tracker
- **notes** - Campaign notes
- **chat_messages** - In-game chat

All tables use cascade delete, so deleting a campaign removes all related data.

## Performance Tips

1. **Database Indexing**: Already configured on campaign_id foreign keys
2. **Connection Pooling**: Configured with min 2, max 10 connections
3. **Real-time Updates**: Socket.io provides instant sync across all clients
4. **AI Caching**: Consider caching frequently used campaign themes

## Security Best Practices

1. **Never commit `.env` files** - Already in `.gitignore`
2. **Use strong database passwords**
3. **Keep API keys secure**
4. **Use environment-specific configs for production**
5. **Enable SSL for PostgreSQL in production**

## Next Steps

- Configure production database (use managed PostgreSQL like AWS RDS, Heroku Postgres)
- Set up user authentication
- Deploy to production (Vercel, Heroku, DigitalOcean)
- Add more AI features (NPC dialog, quest generation)
- Implement spell and item lookups using D&D 5e API

## Support

For issues:
1. Check server logs: `cd server && npm run dev`
2. Check browser console for frontend errors
3. Verify database connection: `psql dnd_campaign_manager -c "SELECT NOW();"`
4. Run tests to verify setup: `npm test`

---

**Happy adventuring!** 🎲✨
