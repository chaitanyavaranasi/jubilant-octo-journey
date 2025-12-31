import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import campaignGeneratorRoutes from './routes/campaign-generator.js';
import {
  campaignModel,
  playerModel,
  characterModel,
  monsterModel,
  initiativeModel,
  noteModel,
  chatModel
} from './db/models.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/campaign-generator', campaignGeneratorRoutes);

// Active sessions (socket connections)
const activeSessions = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join campaign
  socket.on('join_campaign', async ({ campaignId, userId, username, role }) => {
    try {
      socket.join(campaignId);

      let campaign = await campaignModel.findById(campaignId);

      // Create campaign if it doesn't exist (DM creating new campaign)
      if (!campaign && role === 'dm') {
        campaign = await campaignModel.create(campaignId, `Campaign ${campaignId}`, userId);
      }

      if (campaign) {
        // Add/update player in campaign
        await playerModel.create(campaignId, userId, username, role, socket.id);

        activeSessions.set(socket.id, { campaignId, userId, role });

        // Send current campaign state to the joining user
        const fullCampaign = await campaignModel.getFullCampaign(campaignId);
        socket.emit('campaign_state', fullCampaign);

        // Notify others in the campaign
        socket.to(campaignId).emit('player_joined', { username, role });

        console.log(`${username} (${role}) joined campaign ${campaignId}`);
      }
    } catch (error) {
      console.error('Error joining campaign:', error);
      socket.emit('error', { message: 'Failed to join campaign' });
    }
  });

  // Update campaign name
  socket.on('update_campaign_name', async ({ campaignId, name }) => {
    try {
      const campaign = await campaignModel.update(campaignId, { name });
      if (campaign) {
        const fullCampaign = await campaignModel.getFullCampaign(campaignId);
        io.to(campaignId).emit('campaign_updated', fullCampaign);
      }
    } catch (error) {
      console.error('Error updating campaign name:', error);
    }
  });

  // Character management
  socket.on('add_character', async ({ campaignId, character }) => {
    try {
      const newCharacter = await characterModel.create(campaignId, character);
      io.to(campaignId).emit('character_added', newCharacter);
    } catch (error) {
      console.error('Error adding character:', error);
    }
  });

  socket.on('update_character', async ({ campaignId, characterId, updates }) => {
    try {
      const character = await characterModel.update(characterId, updates);
      if (character) {
        io.to(campaignId).emit('character_updated', character);
      }
    } catch (error) {
      console.error('Error updating character:', error);
    }
  });

  socket.on('delete_character', async ({ campaignId, characterId }) => {
    try {
      await characterModel.delete(characterId);
      io.to(campaignId).emit('character_deleted', characterId);
    } catch (error) {
      console.error('Error deleting character:', error);
    }
  });

  // Initiative tracker
  socket.on('add_to_initiative', async ({ campaignId, entity }) => {
    try {
      await initiativeModel.create(campaignId, entity);
      const initiative = await initiativeModel.findByCampaign(campaignId);
      io.to(campaignId).emit('initiative_updated', initiative);
    } catch (error) {
      console.error('Error adding to initiative:', error);
    }
  });

  socket.on('update_initiative', async ({ campaignId, initiative }) => {
    try {
      // Clear existing and recreate
      await initiativeModel.clearByCampaign(campaignId);
      for (const entry of initiative) {
        await initiativeModel.create(campaignId, entry);
      }
      const updatedInitiative = await initiativeModel.findByCampaign(campaignId);
      io.to(campaignId).emit('initiative_updated', updatedInitiative);
    } catch (error) {
      console.error('Error updating initiative:', error);
    }
  });

  socket.on('remove_from_initiative', async ({ campaignId, entityId }) => {
    try {
      await initiativeModel.delete(entityId);
      const initiative = await initiativeModel.findByCampaign(campaignId);
      io.to(campaignId).emit('initiative_updated', initiative);
    } catch (error) {
      console.error('Error removing from initiative:', error);
    }
  });

  socket.on('start_combat', async ({ campaignId }) => {
    try {
      await campaignModel.update(campaignId, { combatActive: true, currentTurn: 0 });
      const initiative = await initiativeModel.findByCampaign(campaignId);
      io.to(campaignId).emit('combat_started', { initiative, currentTurn: 0 });
    } catch (error) {
      console.error('Error starting combat:', error);
    }
  });

  socket.on('end_combat', async ({ campaignId }) => {
    try {
      await campaignModel.update(campaignId, { combatActive: false, currentTurn: 0 });
      await initiativeModel.clearByCampaign(campaignId);
      io.to(campaignId).emit('combat_ended');
    } catch (error) {
      console.error('Error ending combat:', error);
    }
  });

  socket.on('next_turn', async ({ campaignId }) => {
    try {
      const campaign = await campaignModel.findById(campaignId);
      const initiative = await initiativeModel.findByCampaign(campaignId);

      if (campaign && campaign.combat_active && initiative.length > 0) {
        const currentTurn = (campaign.current_turn + 1) % initiative.length;
        await campaignModel.update(campaignId, { currentTurn });
        io.to(campaignId).emit('turn_changed', currentTurn);
      }
    } catch (error) {
      console.error('Error advancing turn:', error);
    }
  });

  // Monster management
  socket.on('add_monster', async ({ campaignId, monster }) => {
    try {
      const newMonster = await monsterModel.create(campaignId, monster);
      io.to(campaignId).emit('monster_added', newMonster);
    } catch (error) {
      console.error('Error adding monster:', error);
    }
  });

  socket.on('update_monster', async ({ campaignId, monsterId, updates }) => {
    try {
      const monster = await monsterModel.update(monsterId, updates);
      if (monster) {
        io.to(campaignId).emit('monster_updated', monster);
      }
    } catch (error) {
      console.error('Error updating monster:', error);
    }
  });

  socket.on('delete_monster', async ({ campaignId, monsterId }) => {
    try {
      await monsterModel.delete(monsterId);
      io.to(campaignId).emit('monster_deleted', monsterId);
    } catch (error) {
      console.error('Error deleting monster:', error);
    }
  });

  // Dice rolling
  socket.on('roll_dice', ({ campaignId, roll, username }) => {
    io.to(campaignId).emit('dice_rolled', { roll, username, timestamp: new Date() });
  });

  // Chat messages
  socket.on('send_message', async ({ campaignId, message, username, userId }) => {
    try {
      const chatMessage = await chatModel.create(campaignId, {
        userId,
        username,
        message
      });
      io.to(campaignId).emit('message_received', chatMessage);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  });

  // Notes
  socket.on('add_note', async ({ campaignId, note }) => {
    try {
      const newNote = await noteModel.create(campaignId, note);
      io.to(campaignId).emit('note_added', newNote);
    } catch (error) {
      console.error('Error adding note:', error);
    }
  });

  socket.on('update_note', async ({ campaignId, noteId, updates }) => {
    try {
      const note = await noteModel.update(noteId, updates);
      if (note) {
        io.to(campaignId).emit('note_updated', note);
      }
    } catch (error) {
      console.error('Error updating note:', error);
    }
  });

  socket.on('delete_note', async ({ campaignId, noteId }) => {
    try {
      await noteModel.delete(noteId);
      io.to(campaignId).emit('note_deleted', noteId);
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  });

  // Disconnect
  socket.on('disconnect', async () => {
    const session = activeSessions.get(socket.id);
    if (session) {
      try {
        const players = await playerModel.findByCampaign(session.campaignId);
        const player = players.find(p => p.socketId === socket.id);
        if (player) {
          io.to(session.campaignId).emit('player_left', { username: player.username });
        }
      } catch (error) {
        console.error('Error handling disconnect:', error);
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
