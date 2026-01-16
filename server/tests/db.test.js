import { describe, test, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import {
  campaignModel,
  playerModel,
  characterModel,
  monsterModel,
  initiativeModel,
  noteModel,
  chatModel
} from '../db/models.js';
import pool from '../db/connection.js';

// Test data
const testCampaignId = 'test-campaign-123';
const testUserId = 'test-user-123';

beforeAll(async () => {
  // Clean up any existing test data
  await cleanupTestData();
});

afterAll(async () => {
  // Clean up test data
  await cleanupTestData();
  // Close database connection
  await pool.end();
});

beforeEach(async () => {
  // Clean data before each test
  await cleanupTestData();
});

async function cleanupTestData() {
  try {
    await pool.query('DELETE FROM chat_messages WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM notes WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM initiative_entries WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM monsters WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM characters WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM players WHERE campaign_id LIKE $1', ['test-%']);
    await pool.query('DELETE FROM campaigns WHERE id LIKE $1', ['test-%']);
  } catch (error) {
    console.error('Cleanup error:', error);
  }
}

describe('Campaign Model', () => {
  test('should create a new campaign', async () => {
    const campaign = await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);

    expect(campaign).toBeDefined();
    expect(campaign.id).toBe(testCampaignId);
    expect(campaign.name).toBe('Test Campaign');
    expect(campaign.dm_id).toBe(testUserId);
  });

  test('should find campaign by ID', async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
    const campaign = await campaignModel.findById(testCampaignId);

    expect(campaign).toBeDefined();
    expect(campaign.id).toBe(testCampaignId);
  });

  test('should update campaign', async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
    const updated = await campaignModel.update(testCampaignId, {
      name: 'Updated Campaign',
      combatActive: true,
      currentTurn: 2
    });

    expect(updated.name).toBe('Updated Campaign');
    expect(updated.combat_active).toBe(true);
    expect(updated.current_turn).toBe(2);
  });

  test('should delete campaign', async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
    await campaignModel.delete(testCampaignId);
    const campaign = await campaignModel.findById(testCampaignId);

    expect(campaign).toBeUndefined();
  });
});

describe('Character Model', () => {
  beforeEach(async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
  });

  test('should create a character', async () => {
    const characterData = {
      playerId: testUserId,
      name: 'Test Hero',
      race: 'Human',
      class: 'Fighter',
      level: 5,
      hp: 45,
      maxHp: 50,
      ac: 16,
      initiative: 2,
      stats: {
        str: 16,
        dex: 14,
        con: 15,
        int: 10,
        wis: 12,
        cha: 8
      }
    };

    const character = await characterModel.create(testCampaignId, characterData);

    expect(character).toBeDefined();
    expect(character.name).toBe('Test Hero');
    expect(character.stats.str).toBe(16);
    expect(character.level).toBe(5);
  });

  test('should find characters by campaign', async () => {
    const characterData = {
      playerId: testUserId,
      name: 'Test Hero',
      race: 'Human',
      class: 'Fighter',
      level: 1,
      hp: 10,
      maxHp: 10,
      ac: 15,
      initiative: 1,
      stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
    };

    await characterModel.create(testCampaignId, characterData);
    const characters = await characterModel.findByCampaign(testCampaignId);

    expect(characters).toHaveLength(1);
    expect(characters[0].name).toBe('Test Hero');
  });

  test('should update character', async () => {
    const characterData = {
      playerId: testUserId,
      name: 'Test Hero',
      race: 'Human',
      class: 'Fighter',
      level: 1,
      hp: 10,
      maxHp: 10,
      ac: 15,
      initiative: 1,
      stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
    };

    const character = await characterModel.create(testCampaignId, characterData);
    const updated = await characterModel.update(character.id, { hp: 5, level: 2 });

    expect(updated.hp).toBe(5);
    expect(updated.level).toBe(2);
  });
});

describe('Monster Model', () => {
  beforeEach(async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
  });

  test('should create a monster', async () => {
    const monsterData = {
      name: 'Goblin',
      hp: 7,
      maxHp: 7,
      ac: 15,
      initiative: 2,
      cr: '1/4',
      type: 'Humanoid'
    };

    const monster = await monsterModel.create(testCampaignId, monsterData);

    expect(monster).toBeDefined();
    expect(monster.name).toBe('Goblin');
    expect(monster.cr).toBe('1/4');
  });

  test('should find monsters by campaign', async () => {
    const monsterData = {
      name: 'Goblin',
      hp: 7,
      maxHp: 7,
      ac: 15,
      initiative: 2,
      cr: '1/4',
      type: 'Humanoid'
    };

    await monsterModel.create(testCampaignId, monsterData);
    const monsters = await monsterModel.findByCampaign(testCampaignId);

    expect(monsters).toHaveLength(1);
    expect(monsters[0].name).toBe('Goblin');
  });
});

describe('Initiative Model', () => {
  beforeEach(async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
  });

  test('should create initiative entry', async () => {
    const entryData = {
      name: 'Fighter',
      initiative: 18,
      hp: 45,
      maxHp: 50,
      type: 'character'
    };

    const entry = await initiativeModel.create(testCampaignId, entryData);

    expect(entry).toBeDefined();
    expect(entry.name).toBe('Fighter');
    expect(entry.initiative).toBe(18);
  });

  test('should find initiative entries sorted by initiative', async () => {
    await initiativeModel.create(testCampaignId, {
      name: 'Slow',
      initiative: 5,
      hp: 10,
      maxHp: 10,
      type: 'character'
    });

    await initiativeModel.create(testCampaignId, {
      name: 'Fast',
      initiative: 20,
      hp: 10,
      maxHp: 10,
      type: 'character'
    });

    const entries = await initiativeModel.findByCampaign(testCampaignId);

    expect(entries).toHaveLength(2);
    expect(entries[0].name).toBe('Fast'); // Should be sorted DESC
    expect(entries[1].name).toBe('Slow');
  });

  test('should clear initiative by campaign', async () => {
    await initiativeModel.create(testCampaignId, {
      name: 'Test',
      initiative: 10,
      hp: 10,
      maxHp: 10,
      type: 'character'
    });

    await initiativeModel.clearByCampaign(testCampaignId);
    const entries = await initiativeModel.findByCampaign(testCampaignId);

    expect(entries).toHaveLength(0);
  });
});

describe('Note Model', () => {
  beforeEach(async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
  });

  test('should create a note', async () => {
    const noteData = {
      title: 'Session 1 Notes',
      content: 'The party met in a tavern...',
      category: 'Session Notes'
    };

    const note = await noteModel.create(testCampaignId, noteData);

    expect(note).toBeDefined();
    expect(note.title).toBe('Session 1 Notes');
    expect(note.category).toBe('Session Notes');
  });

  test('should find notes by campaign', async () => {
    await noteModel.create(testCampaignId, {
      title: 'Note 1',
      content: 'Content 1',
      category: 'Test'
    });

    const notes = await noteModel.findByCampaign(testCampaignId);

    expect(notes).toHaveLength(1);
    expect(notes[0].title).toBe('Note 1');
  });
});

describe('Chat Model', () => {
  beforeEach(async () => {
    await campaignModel.create(testCampaignId, 'Test Campaign', testUserId);
  });

  test('should create a chat message', async () => {
    const messageData = {
      userId: testUserId,
      username: 'TestUser',
      message: 'Hello, world!'
    };

    const chatMessage = await chatModel.create(testCampaignId, messageData);

    expect(chatMessage).toBeDefined();
    expect(chatMessage.message).toBe('Hello, world!');
    expect(chatMessage.username).toBe('TestUser');
  });

  test('should find chat messages by campaign', async () => {
    await chatModel.create(testCampaignId, {
      userId: testUserId,
      username: 'TestUser',
      message: 'Message 1'
    });

    await chatModel.create(testCampaignId, {
      userId: testUserId,
      username: 'TestUser',
      message: 'Message 2'
    });

    const messages = await chatModel.findByCampaign(testCampaignId);

    expect(messages).toHaveLength(2);
    expect(messages[0].message).toBe('Message 1');
    expect(messages[1].message).toBe('Message 2');
  });
});
