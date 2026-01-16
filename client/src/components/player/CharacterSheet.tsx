import React, { useState } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';
import { Character } from '../../types';
import { formatModifier } from '../../utils/dice';

interface CharacterSheetProps {
  userId: string;
}

export const CharacterSheet: React.FC<CharacterSheetProps> = ({ userId }) => {
  const { campaign, addCharacter, updateCharacter, deleteCharacter } = useCampaign();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newCharacter, setNewCharacter] = useState({
    name: '',
    race: '',
    class: '',
    level: 1,
    hp: 0,
    maxHp: 0,
    ac: 10,
    initiative: 0,
    stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
  });

  const myCharacters = campaign?.characters.filter(c => c.playerId === userId) || [];

  const handleSubmit = () => {
    if (newCharacter.name && newCharacter.class) {
      if (editingId) {
        updateCharacter(editingId, newCharacter);
        setEditingId(null);
      } else {
        addCharacter({ ...newCharacter, playerId: userId, hp: newCharacter.maxHp });
      }
      resetForm();
    }
  };

  const resetForm = () => {
    setNewCharacter({
      name: '',
      race: '',
      class: '',
      level: 1,
      hp: 0,
      maxHp: 0,
      ac: 10,
      initiative: 0,
      stats: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
    });
    setShowForm(false);
  };

  const handleEdit = (character: Character) => {
    setNewCharacter({
      name: character.name,
      race: character.race,
      class: character.class,
      level: character.level,
      hp: character.hp,
      maxHp: character.maxHp,
      ac: character.ac,
      initiative: character.initiative,
      stats: character.stats
    });
    setEditingId(character.id);
    setShowForm(true);
  };

  const handleHpChange = (characterId: string, newHp: number) => {
    const character = myCharacters.find(c => c.id === characterId);
    if (character) {
      updateCharacter(characterId, { hp: Math.max(0, Math.min(newHp, character.maxHp)) });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>My Characters</h3>
        <button onClick={() => setShowForm(!showForm)} style={styles.addButton}>
          {showForm ? 'Cancel' : 'New Character'}
        </button>
      </div>

      {showForm && (
        <div style={styles.form}>
          <h4 style={styles.formTitle}>
            {editingId ? 'Edit Character' : 'Create New Character'}
          </h4>

          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Character Name"
              value={newCharacter.name}
              onChange={(e) => setNewCharacter({ ...newCharacter, name: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Race"
              value={newCharacter.race}
              onChange={(e) => setNewCharacter({ ...newCharacter, race: e.target.value })}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Class"
              value={newCharacter.class}
              onChange={(e) => setNewCharacter({ ...newCharacter, class: e.target.value })}
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Level"
              value={newCharacter.level}
              onChange={(e) => setNewCharacter({ ...newCharacter, level: parseInt(e.target.value) || 1 })}
              style={styles.numberInput}
            />
          </div>

          <div style={styles.formRow}>
            <input
              type="number"
              placeholder="Max HP"
              value={newCharacter.maxHp || ''}
              onChange={(e) => setNewCharacter({ ...newCharacter, maxHp: parseInt(e.target.value) || 0 })}
              style={styles.numberInput}
            />
            <input
              type="number"
              placeholder="AC"
              value={newCharacter.ac}
              onChange={(e) => setNewCharacter({ ...newCharacter, ac: parseInt(e.target.value) || 10 })}
              style={styles.numberInput}
            />
            <input
              type="number"
              placeholder="Initiative"
              value={newCharacter.initiative}
              onChange={(e) => setNewCharacter({ ...newCharacter, initiative: parseInt(e.target.value) || 0 })}
              style={styles.numberInput}
            />
          </div>

          <div style={styles.statsSection}>
            <h5 style={styles.statsTitle}>Ability Scores</h5>
            <div style={styles.statsGrid}>
              {Object.entries(newCharacter.stats).map(([stat, value]) => (
                <div key={stat} style={styles.statInput}>
                  <label style={styles.statLabel}>{stat.toUpperCase()}</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setNewCharacter({
                      ...newCharacter,
                      stats: { ...newCharacter.stats, [stat]: parseInt(e.target.value) || 10 }
                    })}
                    style={styles.numberInput}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={styles.formButtons}>
            <button onClick={handleSubmit} style={styles.submitButton}>
              {editingId ? 'Update' : 'Create'}
            </button>
            <button onClick={resetForm} style={styles.cancelButton}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={styles.characterList}>
        {myCharacters.map((character) => (
          <div key={character.id} style={styles.characterCard}>
            <div style={styles.characterHeader}>
              <div>
                <h4 style={styles.characterName}>{character.name}</h4>
                <div style={styles.characterInfo}>
                  Level {character.level} {character.race} {character.class}
                </div>
              </div>
              <div style={styles.mainStats}>
                <div style={styles.mainStat}>
                  <div style={styles.mainStatLabel}>AC</div>
                  <div style={styles.mainStatValue}>{character.ac}</div>
                </div>
                <div style={styles.mainStat}>
                  <div style={styles.mainStatLabel}>Init</div>
                  <div style={styles.mainStatValue}>+{character.initiative}</div>
                </div>
              </div>
            </div>

            <div style={styles.hpSection}>
              <div style={styles.hpLabel}>Hit Points</div>
              <div style={styles.hpControl}>
                <button
                  onClick={() => handleHpChange(character.id, character.hp - 1)}
                  style={styles.hpButton}
                >
                  -
                </button>
                <div style={styles.hpDisplay}>
                  <div style={styles.hpBar}>
                    <div
                      style={{
                        ...styles.hpBarFill,
                        width: `${(character.hp / character.maxHp) * 100}%`
                      }}
                    />
                  </div>
                  <span style={styles.hpText}>
                    {character.hp} / {character.maxHp}
                  </span>
                </div>
                <button
                  onClick={() => handleHpChange(character.id, character.hp + 1)}
                  style={styles.hpButton}
                >
                  +
                </button>
              </div>
            </div>

            <div style={styles.abilityScores}>
              {Object.entries(character.stats).map(([stat, value]) => (
                <div key={stat} style={styles.ability}>
                  <div style={styles.abilityName}>{stat.toUpperCase()}</div>
                  <div style={styles.abilityScore}>{value}</div>
                  <div style={styles.abilityModifier}>{formatModifier(value)}</div>
                </div>
              ))}
            </div>

            <div style={styles.characterActions}>
              <button onClick={() => handleEdit(character)} style={styles.editButton}>
                Edit
              </button>
              <button onClick={() => deleteCharacter(character.id)} style={styles.deleteButton}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {myCharacters.length === 0 && !showForm && (
        <div style={styles.emptyState}>
          No characters yet. Create your first character to get started!
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: '#2a2a2a',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  title: {
    margin: 0,
    color: '#fff',
    fontSize: '24px'
  },
  addButton: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  form: {
    background: '#1a1a1a',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  formTitle: {
    margin: '0 0 15px 0',
    color: '#fff'
  },
  formRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '10px'
  },
  input: {
    flex: 1,
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px'
  },
  numberInput: {
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    width: '100px'
  },
  statsSection: {
    marginBottom: '15px'
  },
  statsTitle: {
    margin: '0 0 10px 0',
    color: '#fff'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px'
  },
  statInput: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  statLabel: {
    color: '#aaa',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  formButtons: {
    display: 'flex',
    gap: '10px'
  },
  submitButton: {
    flex: 1,
    padding: '12px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  cancelButton: {
    flex: 1,
    padding: '12px',
    background: '#666',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  characterList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
    gap: '20px'
  },
  characterCard: {
    background: '#1a1a1a',
    padding: '20px',
    borderRadius: '8px',
    border: '2px solid #333'
  },
  characterHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '15px'
  },
  characterName: {
    margin: '0 0 5px 0',
    color: '#fff',
    fontSize: '20px'
  },
  characterInfo: {
    color: '#aaa',
    fontSize: '14px'
  },
  mainStats: {
    display: 'flex',
    gap: '15px'
  },
  mainStat: {
    textAlign: 'center'
  },
  mainStatLabel: {
    color: '#aaa',
    fontSize: '12px',
    marginBottom: '5px'
  },
  mainStatValue: {
    color: '#fff',
    fontSize: '24px',
    fontWeight: 'bold'
  },
  hpSection: {
    marginBottom: '15px'
  },
  hpLabel: {
    color: '#aaa',
    fontSize: '12px',
    marginBottom: '8px'
  },
  hpControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  hpButton: {
    padding: '10px 15px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '18px',
    fontWeight: 'bold'
  },
  hpDisplay: {
    flex: 1
  },
  hpBar: {
    width: '100%',
    height: '12px',
    background: '#333',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '8px'
  },
  hpBarFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #f44336, #4CAF50)',
    transition: 'width 0.3s ease'
  },
  hpText: {
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    display: 'block',
    textAlign: 'center'
  },
  abilityScores: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '10px',
    marginBottom: '15px'
  },
  ability: {
    background: '#333',
    padding: '10px',
    borderRadius: '4px',
    textAlign: 'center'
  },
  abilityName: {
    color: '#aaa',
    fontSize: '10px',
    fontWeight: 'bold',
    marginBottom: '5px'
  },
  abilityScore: {
    color: '#fff',
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '2px'
  },
  abilityModifier: {
    color: '#4CAF50',
    fontSize: '14px'
  },
  characterActions: {
    display: 'flex',
    gap: '10px'
  },
  editButton: {
    flex: 1,
    padding: '10px',
    background: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  deleteButton: {
    flex: 1,
    padding: '10px',
    background: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  emptyState: {
    textAlign: 'center',
    color: '#888',
    padding: '40px',
    fontSize: '16px'
  }
};
