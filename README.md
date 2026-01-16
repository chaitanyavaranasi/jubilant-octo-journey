# 🎲 D&D Campaign Manager

A real-time, multiplayer D&D campaign manager built with React, TypeScript, Node.js, PostgreSQL, and Socket.io. Features persistent data storage and AI-powered campaign generation. Perfect for running live D&D sessions with separate interfaces for Dungeon Masters and Players.

## 🆕 New Features

- **PostgreSQL Database**: Persistent storage for all campaign data
- **AI Campaign Generator**: Generate campaigns, NPCs, encounters, and more using AI
- **Unit Tests**: Comprehensive test coverage for backend and frontend
- **Database Migrations**: Easy database setup and version control

## ✨ Features

### For Dungeon Masters (DM)
- **Initiative Tracker**: Manage turn order during combat with real-time updates
- **Monster Manager**: Create, edit, and track monsters with HP, AC, CR, and more
- **Combat Management**: Start/end combat, track turns, and manage initiative
- **Quick Add**: Easily add characters and monsters to initiative from your lists
- **Real-time Dice Rolling**: See all player rolls instantly
- **Campaign Notes**: Organize notes with categories
- **Party Chat**: Communicate with all players in real-time
- **🆕 AI Campaign Generator**:
  - Generate full campaigns from a theme or description
  - Create detailed NPCs with personalities, motivations, and secrets
  - Generate balanced encounters with unique twists
  - Create interesting locations and story hooks
  - Design custom monsters with abilities and lore
  - Quick theme ideas to get started instantly

### For Players
- **Character Sheets**: Create and manage multiple characters
- **Full Character Stats**: Track HP, AC, ability scores, level, class, and race
- **HP Management**: Easy increment/decrement with visual HP bars
- **Dice Roller**: Roll any dice combination (d4, d6, d8, d10, d12, d20, d100)
- **Custom Rolls**: Support for modifiers (e.g., "2d20+5", "1d8-2")
- **Campaign Notes**: Share and view campaign notes
- **Party Chat**: Communicate with DM and other players
- **Combat Awareness**: See when combat is active and whose turn it is

### Shared Features
- **Real-time Synchronization**: All changes sync instantly across all connected users
- **Persistent Sessions**: Your session is saved locally and persists across page refreshes
- **Campaign Sharing**: Simple campaign ID system for easy multiplayer setup
- **Responsive Design**: Clean, modern dark-themed interface
- **🆕 Database Persistence**: All campaigns, characters, monsters, and notes saved to PostgreSQL
- **🆕 Full Test Coverage**: Unit tests for all major features

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- **PostgreSQL 12+** (for database persistence)
- **OpenAI API Key** (optional, for AI campaign generation)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jubilant-octo-journey
   ```

2. **Set up PostgreSQL**
   ```bash
   # Create database
   psql postgres
   CREATE DATABASE dnd_campaign_manager;
   \q
   ```

3. **Configure environment**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env with your database credentials and API keys
   ```

4. **Install dependencies**
   ```bash
   npm run install:all
   ```

5. **Run database migrations**
   ```bash
   cd server
   npm run migrate
   ```

For detailed setup instructions including AI features and troubleshooting, see [SETUP.md](SETUP.md).

### Running the Application

#### Development Mode (Recommended)

Run both client and server concurrently:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend client on `http://localhost:5173`

#### Run Separately

**Terminal 1 - Server:**
```bash
npm run server
```

**Terminal 2 - Client:**
```bash
npm run client
```

### Running Tests

**Backend tests:**
```bash
cd server
npm test
```

**Frontend tests:**
```bash
cd client
npm test                # Run tests
npm run test:ui         # Interactive UI
npm run test:coverage   # With coverage report
```

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `client/dist` folder.

## 🎮 How to Use

### Starting a New Campaign

1. **As a Dungeon Master:**
   - Enter your name
   - Select "Dungeon Master" role
   - Click "Generate" to create a new Campaign ID
   - Share the Campaign ID with your players
   - Click "Join Campaign"

2. **As a Player:**
   - Enter your name
   - Select "Player" role
   - Enter the Campaign ID provided by your DM
   - Click "Join Campaign"

### DM Interface

#### Initiative Tracker
- Manually add combatants with name, initiative, HP, and max HP
- Quick add characters and monsters from your lists
- Start combat to begin tracking turns
- Use "Next Turn" to advance the turn order
- Adjust HP with +/- buttons during combat
- End combat to clear the initiative tracker

#### Monster Manager
- Click "Add Monster" to create a new monster
- Fill in monster details: name, HP, AC, initiative, CR, type
- Edit or delete monsters as needed
- Track monster HP with visual HP bars
- Quick add monsters to initiative tracker

### Player Interface

#### Character Management
- Click "New Character" to create a character
- Fill in character details:
  - Name, race, class, level
  - Max HP, AC, initiative bonus
  - All six ability scores (STR, DEX, CON, INT, WIS, CHA)
- View ability modifiers automatically calculated
- Track character HP with visual HP bars
- Edit or delete characters as needed

### Dice Rolling

Both DM and Players can roll dice:
- **Quick Roll**: Click any standard die (d4, d6, d8, d10, d12, d20, d100)
- **Custom Roll**: Enter dice notation in the format:
  - `1d20` - Roll one 20-sided die
  - `2d6+3` - Roll two 6-sided dice and add 3
  - `3d8-2` - Roll three 8-sided dice and subtract 2

All rolls are broadcast to everyone in the campaign.

### Notes System

- Create notes with title, content, and optional category
- Filter notes by category
- Edit or delete notes
- All notes are shared with the entire party

### Chat

- Send messages to all campaign members
- Messages display username and content
- Auto-scrolls to show latest messages

## 🏗️ Architecture

### Backend (Server)
- **Framework**: Express.js
- **Real-time**: Socket.io
- **Database**: PostgreSQL with pg driver
- **AI Integration**: OpenAI GPT-4
- **Testing**: Jest

### Frontend (Client)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router
- **State Management**: React Context API
- **Styling**: Inline styles (easily customizable)
- **Testing**: Vitest + React Testing Library

### Real-time Events

The application uses Socket.io for real-time synchronization:
- Character CRUD operations
- Monster CRUD operations
- Initiative tracking
- Combat state
- Dice rolls
- Chat messages
- Campaign notes
- Player join/leave events

## 📁 Project Structure

```
jubilant-octo-journey/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── dm/        # DM-specific (InitiativeTracker, MonsterManager, CampaignGenerator)
│   │   │   ├── player/    # Player-specific (CharacterSheet)
│   │   │   └── shared/    # Shared (DiceRoller, Chat, Notes)
│   │   ├── contexts/      # React contexts (CampaignContext)
│   │   ├── pages/         # Pages (DMView, PlayerView)
│   │   ├── tests/         # Frontend tests
│   │   ├── types/         # TypeScript definitions
│   │   ├── utils/         # Utilities (dice rolling, etc.)
│   │   └── App.tsx        # Main app
│   └── package.json
├── server/                # Node.js backend
│   ├── db/                # Database layer
│   │   ├── connection.js  # PostgreSQL connection
│   │   ├── models.js      # Database models
│   │   └── migrate.js     # Migration script
│   ├── routes/            # API routes
│   │   └── campaign-generator.js
│   ├── services/          # Business logic
│   │   └── llm.js         # AI/LLM integration
│   ├── tests/             # Backend tests
│   ├── index-db.js        # Server with database
│   └── package.json
├── SETUP.md               # Detailed setup guide
└── README.md
```

## 🔧 Configuration

### Server Port
Default: `3001`

To change, set the `PORT` environment variable:
```bash
PORT=4000 npm run server
```

### Client Port
Default: `5173`

To change, edit `client/vite.config.ts`:
```typescript
server: {
  port: 3000  // Change to your desired port
}
```

## 🚧 Future Enhancements

Potential features to add:
- Database integration (MongoDB, PostgreSQL)
- User authentication
- Multiple campaigns per user
- Spell and item lookups (D&D 5e API)
- Battle grid/map support
- Condition tracking
- Character import/export
- Campaign history and logs
- Voice/video integration
- Mobile responsive design improvements

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🐛 Issues

If you encounter any issues or have suggestions, please create an issue on GitHub.

---

**Happy adventuring!** 🗡️✨
