import express from 'express';
import { generateCampaignContent, generateMonsterStats, generateNPCDialog } from '../services/llm.js';

const router = express.Router();

// Generate full campaign
router.post('/generate', async (req, res) => {
  try {
    const { theme, type = 'full' } = req.body;

    if (!theme) {
      return res.status(400).json({ error: 'Theme is required' });
    }

    const content = await generateCampaignContent(theme, type);
    res.json(content);
  } catch (error) {
    console.error('Campaign generation error:', error);
    res.status(500).json({ error: 'Failed to generate campaign content' });
  }
});

// Generate monster stats
router.post('/monster-stats', async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ error: 'Monster description is required' });
    }

    const stats = await generateMonsterStats(description);
    res.json(stats);
  } catch (error) {
    console.error('Monster stats generation error:', error);
    res.status(500).json({ error: 'Failed to generate monster stats' });
  }
});

// Generate NPC dialog
router.post('/npc-dialog', async (req, res) => {
  try {
    const { npcName, context, playerMessage } = req.body;

    if (!npcName || !context || !playerMessage) {
      return res.status(400).json({ error: 'NPC name, context, and player message are required' });
    }

    const dialog = await generateNPCDialog(npcName, context, playerMessage);
    res.json({ dialog });
  } catch (error) {
    console.error('NPC dialog generation error:', error);
    res.status(500).json({ error: 'Failed to generate NPC dialog' });
  }
});

export default router;
