import React, { useState } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';
import { InitiativeEntry } from '../../types';

export const InitiativeTracker: React.FC = () => {
  const { campaign, addToInitiative, removeFromInitiative, startCombat, endCombat, nextTurn, updateInitiative } = useCampaign();
  const [newEntry, setNewEntry] = useState({ name: '', initiative: 0, hp: 0, maxHp: 0 });

  const handleAdd = () => {
    if (newEntry.name && newEntry.initiative > 0) {
      addToInitiative({
        ...newEntry,
        type: 'character'
      });
      setNewEntry({ name: '', initiative: 0, hp: 0, maxHp: 0 });
    }
  };

  const handleRemove = (id: string) => {
    removeFromInitiative(id);
  };

  const handleHpChange = (entry: InitiativeEntry, newHp: number) => {
    const updated = campaign?.initiative.map(e =>
      e.id === entry.id ? { ...e, hp: Math.max(0, Math.min(newHp, e.maxHp)) } : e
    );
    if (updated) {
      updateInitiative(updated);
    }
  };

  const addCharacterToInitiative = (characterId: string) => {
    const character = campaign?.characters.find(c => c.id === characterId);
    if (character) {
      addToInitiative({
        name: character.name,
        initiative: character.initiative,
        hp: character.hp,
        maxHp: character.maxHp,
        type: 'character'
      });
    }
  };

  const addMonsterToInitiative = (monsterId: string) => {
    const monster = campaign?.monsters.find(m => m.id === monsterId);
    if (monster) {
      addToInitiative({
        name: monster.name,
        initiative: monster.initiative,
        hp: monster.hp,
        maxHp: monster.maxHp,
        type: 'monster'
      });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Initiative Tracker</h3>
        {!campaign?.combatActive ? (
          <button onClick={startCombat} style={styles.startButton}>
            Start Combat
          </button>
        ) : (
          <div style={styles.combatControls}>
            <button onClick={nextTurn} style={styles.nextButton}>
              Next Turn
            </button>
            <button onClick={endCombat} style={styles.endButton}>
              End Combat
            </button>
          </div>
        )}
      </div>

      {campaign?.combatActive && (
        <div style={styles.currentTurn}>
          Current Turn: {campaign.initiative[campaign.currentTurn]?.name || 'N/A'}
        </div>
      )}

      <div style={styles.addForm}>
        <input
          type="text"
          placeholder="Name"
          value={newEntry.name}
          onChange={(e) => setNewEntry({ ...newEntry, name: e.target.value })}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Initiative"
          value={newEntry.initiative || ''}
          onChange={(e) => setNewEntry({ ...newEntry, initiative: parseInt(e.target.value) || 0 })}
          style={styles.numberInput}
        />
        <input
          type="number"
          placeholder="HP"
          value={newEntry.hp || ''}
          onChange={(e) => setNewEntry({ ...newEntry, hp: parseInt(e.target.value) || 0 })}
          style={styles.numberInput}
        />
        <input
          type="number"
          placeholder="Max HP"
          value={newEntry.maxHp || ''}
          onChange={(e) => setNewEntry({ ...newEntry, maxHp: parseInt(e.target.value) || 0 })}
          style={styles.numberInput}
        />
        <button onClick={handleAdd} style={styles.addButton}>
          Add
        </button>
      </div>

      <div style={styles.quickAdd}>
        <div style={styles.quickAddSection}>
          <strong>Quick Add Characters:</strong>
          {campaign?.characters.map(char => (
            <button
              key={char.id}
              onClick={() => addCharacterToInitiative(char.id)}
              style={styles.quickAddButton}
            >
              {char.name}
            </button>
          ))}
        </div>
        <div style={styles.quickAddSection}>
          <strong>Quick Add Monsters:</strong>
          {campaign?.monsters.map(monster => (
            <button
              key={monster.id}
              onClick={() => addMonsterToInitiative(monster.id)}
              style={styles.quickAddButton}
            >
              {monster.name}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.initiativeList}>
        {campaign?.initiative.map((entry, index) => (
          <div
            key={entry.id}
            style={{
              ...styles.initiativeEntry,
              ...(campaign.combatActive && index === campaign.currentTurn ? styles.activeEntry : {})
            }}
          >
            <div style={styles.entryMain}>
              <span style={styles.initiative}>{entry.initiative}</span>
              <span style={styles.entryName}>{entry.name}</span>
              <span style={styles.entryType}>({entry.type})</span>
            </div>
            <div style={styles.entryHp}>
              <button
                onClick={() => handleHpChange(entry, entry.hp - 1)}
                style={styles.hpButton}
              >
                -
              </button>
              <span style={styles.hp}>
                {entry.hp}/{entry.maxHp} HP
              </span>
              <button
                onClick={() => handleHpChange(entry, entry.hp + 1)}
                style={styles.hpButton}
              >
                +
              </button>
            </div>
            <button
              onClick={() => handleRemove(entry.id)}
              style={styles.removeButton}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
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
    marginBottom: '15px'
  },
  title: {
    margin: 0,
    color: '#fff',
    fontSize: '20px'
  },
  startButton: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  combatControls: {
    display: 'flex',
    gap: '10px'
  },
  nextButton: {
    padding: '10px 20px',
    background: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  endButton: {
    padding: '10px 20px',
    background: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  currentTurn: {
    background: '#4CAF50',
    padding: '10px',
    borderRadius: '4px',
    marginBottom: '15px',
    textAlign: 'center',
    color: '#fff',
    fontWeight: 'bold'
  },
  addForm: {
    display: 'flex',
    gap: '8px',
    marginBottom: '15px'
  },
  input: {
    flex: 1,
    padding: '8px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px'
  },
  numberInput: {
    width: '80px',
    padding: '8px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px'
  },
  addButton: {
    padding: '8px 16px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  quickAdd: {
    marginBottom: '15px',
    padding: '10px',
    background: '#1a1a1a',
    borderRadius: '4px'
  },
  quickAddSection: {
    marginBottom: '10px',
    color: '#fff'
  },
  quickAddButton: {
    margin: '5px',
    padding: '5px 10px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  initiativeList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  initiativeEntry: {
    background: '#1a1a1a',
    padding: '12px',
    borderRadius: '4px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '2px solid transparent'
  },
  activeEntry: {
    border: '2px solid #4CAF50'
  },
  entryMain: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1
  },
  initiative: {
    background: '#4CAF50',
    color: '#fff',
    padding: '5px 10px',
    borderRadius: '4px',
    fontWeight: 'bold',
    minWidth: '40px',
    textAlign: 'center'
  },
  entryName: {
    color: '#fff',
    fontWeight: 'bold'
  },
  entryType: {
    color: '#888',
    fontSize: '12px'
  },
  entryHp: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginRight: '15px'
  },
  hp: {
    color: '#fff',
    minWidth: '80px',
    textAlign: 'center'
  },
  hpButton: {
    padding: '4px 10px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  removeButton: {
    padding: '6px 12px',
    background: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};
