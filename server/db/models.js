import pool from './connection.js';
import { v4 as uuidv4 } from 'uuid';

// Campaign operations
export const campaignModel = {
  async create(id, name, dmId) {
    const query = `
      INSERT INTO campaigns (id, name, dm_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await pool.query(query, [id, name, dmId]);
    return result.rows[0];
  },

  async findById(id) {
    const query = 'SELECT * FROM campaigns WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  async update(id, updates) {
    const { name, combatActive, currentTurn } = updates;
    const query = `
      UPDATE campaigns
      SET name = COALESCE($2, name),
          combat_active = COALESCE($3, combat_active),
          current_turn = COALESCE($4, current_turn),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [id, name, combatActive, currentTurn]);
    return result.rows[0];
  },

  async delete(id) {
    const query = 'DELETE FROM campaigns WHERE id = $1';
    await pool.query(query, [id]);
  },

  async getFullCampaign(campaignId) {
    const campaign = await this.findById(campaignId);
    if (!campaign) return null;

    const [players, characters, monsters, initiative, notes, chatMessages] = await Promise.all([
      playerModel.findByCampaign(campaignId),
      characterModel.findByCampaign(campaignId),
      monsterModel.findByCampaign(campaignId),
      initiativeModel.findByCampaign(campaignId),
      noteModel.findByCampaign(campaignId),
      chatModel.findByCampaign(campaignId)
    ]);

    return {
      id: campaign.id,
      name: campaign.name,
      dmId: campaign.dm_id,
      combatActive: campaign.combat_active,
      currentTurn: campaign.current_turn,
      createdAt: campaign.created_at,
      players,
      characters,
      monsters,
      initiative,
      notes,
      chatMessages
    };
  }
};

// Player operations
export const playerModel = {
  async create(campaignId, userId, username, role, socketId = null) {
    const query = `
      INSERT INTO players (campaign_id, user_id, username, role, socket_id)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (campaign_id, user_id)
      DO UPDATE SET socket_id = $5, username = $3
      RETURNING *
    `;
    const result = await pool.query(query, [campaignId, userId, username, role, socketId]);
    return result.rows[0];
  },

  async findByCampaign(campaignId) {
    const query = 'SELECT * FROM players WHERE campaign_id = $1 ORDER BY joined_at';
    const result = await pool.query(query, [campaignId]);
    return result.rows.map(row => ({
      userId: row.user_id,
      username: row.username,
      role: row.role,
      socketId: row.socket_id
    }));
  },

  async updateSocketId(campaignId, userId, socketId) {
    const query = `
      UPDATE players
      SET socket_id = $3
      WHERE campaign_id = $1 AND user_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [campaignId, userId, socketId]);
    return result.rows[0];
  }
};

// Character operations
export const characterModel = {
  async create(campaignId, character) {
    const id = character.id || uuidv4();
    const query = `
      INSERT INTO characters (
        id, campaign_id, player_id, name, race, class, level,
        hp, max_hp, ac, initiative, str, dex, con, int, wis, cha
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      RETURNING *
    `;
    const values = [
      id, campaignId, character.playerId, character.name, character.race,
      character.class, character.level, character.hp, character.maxHp,
      character.ac, character.initiative, character.stats.str,
      character.stats.dex, character.stats.con, character.stats.int,
      character.stats.wis, character.stats.cha
    ];
    const result = await pool.query(query, values);
    return this.formatCharacter(result.rows[0]);
  },

  async findByCampaign(campaignId) {
    const query = 'SELECT * FROM characters WHERE campaign_id = $1 ORDER BY created_at';
    const result = await pool.query(query, [campaignId]);
    return result.rows.map(this.formatCharacter);
  },

  async update(id, updates) {
    const fields = [];
    const values = [id];
    let paramCount = 2;

    const allowedFields = ['name', 'race', 'class', 'level', 'hp', 'max_hp', 'ac', 'initiative'];
    allowedFields.forEach(field => {
      const snakeField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
      if (updates[field] !== undefined) {
        fields.push(`${snakeField} = $${paramCount}`);
        values.push(updates[field]);
        paramCount++;
      }
    });

    if (updates.stats) {
      ['str', 'dex', 'con', 'int', 'wis', 'cha'].forEach(stat => {
        if (updates.stats[stat] !== undefined) {
          fields.push(`${stat} = $${paramCount}`);
          values.push(updates.stats[stat]);
          paramCount++;
        }
      });
    }

    if (fields.length === 0) return null;

    fields.push('updated_at = CURRENT_TIMESTAMP');

    const query = `
      UPDATE characters
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] ? this.formatCharacter(result.rows[0]) : null;
  },

  async delete(id) {
    const query = 'DELETE FROM characters WHERE id = $1';
    await pool.query(query, [id]);
  },

  formatCharacter(row) {
    return {
      id: row.id,
      playerId: row.player_id,
      name: row.name,
      race: row.race,
      class: row.class,
      level: row.level,
      hp: row.hp,
      maxHp: row.max_hp,
      ac: row.ac,
      initiative: row.initiative,
      stats: {
        str: row.str,
        dex: row.dex,
        con: row.con,
        int: row.int,
        wis: row.wis,
        cha: row.cha
      }
    };
  }
};

// Monster operations
export const monsterModel = {
  async create(campaignId, monster) {
    const id = monster.id || uuidv4();
    const query = `
      INSERT INTO monsters (id, campaign_id, name, hp, max_hp, ac, initiative, cr, type)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [
      id, campaignId, monster.name, monster.hp, monster.maxHp,
      monster.ac, monster.initiative, monster.cr, monster.type
    ];
    const result = await pool.query(query, values);
    return this.formatMonster(result.rows[0]);
  },

  async findByCampaign(campaignId) {
    const query = 'SELECT * FROM monsters WHERE campaign_id = $1 ORDER BY created_at';
    const result = await pool.query(query, [campaignId]);
    return result.rows.map(this.formatMonster);
  },

  async update(id, updates) {
    const fields = [];
    const values = [id];
    let paramCount = 2;

    ['name', 'hp', 'max_hp', 'ac', 'initiative', 'cr', 'type'].forEach(field => {
      const snakeField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
      if (updates[field] !== undefined) {
        fields.push(`${snakeField} = $${paramCount}`);
        values.push(updates[field]);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    fields.push('updated_at = CURRENT_TIMESTAMP');

    const query = `
      UPDATE monsters
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] ? this.formatMonster(result.rows[0]) : null;
  },

  async delete(id) {
    const query = 'DELETE FROM monsters WHERE id = $1';
    await pool.query(query, [id]);
  },

  formatMonster(row) {
    return {
      id: row.id,
      name: row.name,
      hp: row.hp,
      maxHp: row.max_hp,
      ac: row.ac,
      initiative: row.initiative,
      cr: row.cr,
      type: row.type
    };
  }
};

// Initiative operations
export const initiativeModel = {
  async create(campaignId, entry) {
    const id = entry.id || uuidv4();
    const query = `
      INSERT INTO initiative_entries (id, campaign_id, name, initiative, hp, max_hp, type)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [id, campaignId, entry.name, entry.initiative, entry.hp, entry.maxHp, entry.type];
    const result = await pool.query(query, values);
    return this.formatEntry(result.rows[0]);
  },

  async findByCampaign(campaignId) {
    const query = 'SELECT * FROM initiative_entries WHERE campaign_id = $1 ORDER BY initiative DESC';
    const result = await pool.query(query, [campaignId]);
    return result.rows.map(this.formatEntry);
  },

  async update(id, updates) {
    const fields = [];
    const values = [id];
    let paramCount = 2;

    ['name', 'initiative', 'hp', 'max_hp', 'type'].forEach(field => {
      const snakeField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
      if (updates[field] !== undefined) {
        fields.push(`${snakeField} = $${paramCount}`);
        values.push(updates[field]);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    const query = `
      UPDATE initiative_entries
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] ? this.formatEntry(result.rows[0]) : null;
  },

  async delete(id) {
    const query = 'DELETE FROM initiative_entries WHERE id = $1';
    await pool.query(query, [id]);
  },

  async clearByCampaign(campaignId) {
    const query = 'DELETE FROM initiative_entries WHERE campaign_id = $1';
    await pool.query(query, [campaignId]);
  },

  formatEntry(row) {
    return {
      id: row.id,
      name: row.name,
      initiative: row.initiative,
      hp: row.hp,
      maxHp: row.max_hp,
      type: row.type
    };
  }
};

// Note operations
export const noteModel = {
  async create(campaignId, note) {
    const id = note.id || uuidv4();
    const query = `
      INSERT INTO notes (id, campaign_id, title, content, category)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [id, campaignId, note.title, note.content, note.category];
    const result = await pool.query(query, values);
    return this.formatNote(result.rows[0]);
  },

  async findByCampaign(campaignId) {
    const query = 'SELECT * FROM notes WHERE campaign_id = $1 ORDER BY created_at DESC';
    const result = await pool.query(query, [campaignId]);
    return result.rows.map(this.formatNote);
  },

  async update(id, updates) {
    const fields = [];
    const values = [id];
    let paramCount = 2;

    ['title', 'content', 'category'].forEach(field => {
      if (updates[field] !== undefined) {
        fields.push(`${field} = $${paramCount}`);
        values.push(updates[field]);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    fields.push('updated_at = CURRENT_TIMESTAMP');

    const query = `
      UPDATE notes
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, values);
    return result.rows[0] ? this.formatNote(result.rows[0]) : null;
  },

  async delete(id) {
    const query = 'DELETE FROM notes WHERE id = $1';
    await pool.query(query, [id]);
  },

  formatNote(row) {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category,
      createdAt: row.created_at
    };
  }
};

// Chat operations
export const chatModel = {
  async create(campaignId, message) {
    const id = message.id || uuidv4();
    const query = `
      INSERT INTO chat_messages (id, campaign_id, user_id, username, message)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [id, campaignId, message.userId, message.username, message.message];
    const result = await pool.query(query, values);
    return this.formatMessage(result.rows[0]);
  },

  async findByCampaign(campaignId, limit = 100) {
    const query = `
      SELECT * FROM chat_messages
      WHERE campaign_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const result = await pool.query(query, [campaignId, limit]);
    return result.rows.reverse().map(this.formatMessage);
  },

  formatMessage(row) {
    return {
      id: row.id,
      userId: row.user_id,
      username: row.username,
      message: row.message,
      timestamp: row.created_at
    };
  }
};
