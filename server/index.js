import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// In-memory storage (replace with database in production)
const campaigns = new Map();
const activeSessions = new Map();

// Campaign state structure
const createCampaign = (dmId, name) => ({
  id: uuidv4(),
  name,
  dmId,
  players: [],
  characters: [],
  initiative: [],
  monsters: [],
  notes: [],
  combatActive: false,
  currentTurn: 0,
  chatMessages: [],
  createdAt: new Date()
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join campaign
  socket.on('join_campaign', ({ campaignId, userId, username, role }) => {
    socket.join(campaignId);

    let campaign = campaigns.get(campaignId);

    // Create campaign if it doesn't exist (DM creating new campaign)
    if (!campaign && role === 'dm') {
      campaign = createCampaign(userId, `Campaign ${campaignId}`);
      campaigns.set(campaignId, campaign);
    }

    if (campaign) {
      // Add player to campaign
      const existingPlayer = campaign.players.find(p => p.userId === userId);
      if (!existingPlayer) {
        campaign.players.push({ userId, username, role, socketId: socket.id });
      } else {
        existingPlayer.socketId = socket.id;
      }

      activeSessions.set(socket.id, { campaignId, userId, role });

      // Send current campaign state to the joining user
      socket.emit('campaign_state', campaign);

      // Notify others in the campaign
      socket.to(campaignId).emit('player_joined', { username, role });

      console.log(`${username} (${role}) joined campaign ${campaignId}`);
    }
  });

  // Update campaign name
  socket.on('update_campaign_name', ({ campaignId, name }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.name = name;
      io.to(campaignId).emit('campaign_updated', campaign);
    }
  });

  // Character management
  socket.on('add_character', ({ campaignId, character }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const newCharacter = { ...character, id: uuidv4() };
      campaign.characters.push(newCharacter);
      io.to(campaignId).emit('character_added', newCharacter);
    }
  });

  socket.on('update_character', ({ campaignId, characterId, updates }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const character = campaign.characters.find(c => c.id === characterId);
      if (character) {
        Object.assign(character, updates);
        io.to(campaignId).emit('character_updated', character);
      }
    }
  });

  socket.on('delete_character', ({ campaignId, characterId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.characters = campaign.characters.filter(c => c.id !== characterId);
      io.to(campaignId).emit('character_deleted', characterId);
    }
  });

  // Initiative tracker
  socket.on('add_to_initiative', ({ campaignId, entity }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const initiativeEntry = { ...entity, id: uuidv4(), initiative: entity.initiative || 0 };
      campaign.initiative.push(initiativeEntry);
      campaign.initiative.sort((a, b) => b.initiative - a.initiative);
      io.to(campaignId).emit('initiative_updated', campaign.initiative);
    }
  });

  socket.on('update_initiative', ({ campaignId, initiative }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.initiative = initiative;
      io.to(campaignId).emit('initiative_updated', initiative);
    }
  });

  socket.on('remove_from_initiative', ({ campaignId, entityId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.initiative = campaign.initiative.filter(e => e.id !== entityId);
      io.to(campaignId).emit('initiative_updated', campaign.initiative);
    }
  });

  socket.on('start_combat', ({ campaignId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.combatActive = true;
      campaign.currentTurn = 0;
      io.to(campaignId).emit('combat_started', { initiative: campaign.initiative, currentTurn: 0 });
    }
  });

  socket.on('end_combat', ({ campaignId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.combatActive = false;
      campaign.initiative = [];
      campaign.currentTurn = 0;
      io.to(campaignId).emit('combat_ended');
    }
  });

  socket.on('next_turn', ({ campaignId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign && campaign.combatActive) {
      campaign.currentTurn = (campaign.currentTurn + 1) % campaign.initiative.length;
      io.to(campaignId).emit('turn_changed', campaign.currentTurn);
    }
  });

  // Monster management
  socket.on('add_monster', ({ campaignId, monster }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const newMonster = { ...monster, id: uuidv4() };
      campaign.monsters.push(newMonster);
      io.to(campaignId).emit('monster_added', newMonster);
    }
  });

  socket.on('update_monster', ({ campaignId, monsterId, updates }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const monster = campaign.monsters.find(m => m.id === monsterId);
      if (monster) {
        Object.assign(monster, updates);
        io.to(campaignId).emit('monster_updated', monster);
      }
    }
  });

  socket.on('delete_monster', ({ campaignId, monsterId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.monsters = campaign.monsters.filter(m => m.id !== monsterId);
      io.to(campaignId).emit('monster_deleted', monsterId);
    }
  });

  // Dice rolling
  socket.on('roll_dice', ({ campaignId, roll, username }) => {
    io.to(campaignId).emit('dice_rolled', { roll, username, timestamp: new Date() });
  });

  // Chat messages
  socket.on('send_message', ({ campaignId, message, username, userId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const chatMessage = {
        id: uuidv4(),
        userId,
        username,
        message,
        timestamp: new Date()
      };
      campaign.chatMessages.push(chatMessage);
      io.to(campaignId).emit('message_received', chatMessage);
    }
  });

  // Notes
  socket.on('add_note', ({ campaignId, note }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const newNote = { ...note, id: uuidv4(), createdAt: new Date() };
      campaign.notes.push(newNote);
      io.to(campaignId).emit('note_added', newNote);
    }
  });

  socket.on('update_note', ({ campaignId, noteId, updates }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      const note = campaign.notes.find(n => n.id === noteId);
      if (note) {
        Object.assign(note, updates);
        io.to(campaignId).emit('note_updated', note);
      }
    }
  });

  socket.on('delete_note', ({ campaignId, noteId }) => {
    const campaign = campaigns.get(campaignId);
    if (campaign) {
      campaign.notes = campaign.notes.filter(n => n.id !== noteId);
      io.to(campaignId).emit('note_deleted', noteId);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    const session = activeSessions.get(socket.id);
    if (session) {
      const campaign = campaigns.get(session.campaignId);
      if (campaign) {
        const player = campaign.players.find(p => p.socketId === socket.id);
        if (player) {
          io.to(session.campaignId).emit('player_left', { username: player.username });
        }
      }
      activeSessions.delete(socket.id);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🎲 D&D Campaign Manager server running on port ${PORT}`);
});
