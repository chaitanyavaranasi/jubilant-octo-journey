import React, { useState } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';

export const MonsterManager: React.FC = () => {
  const { campaign, addMonster, updateMonster, deleteMonster } = useCampaign();
  const [showForm, setShowForm] = useState(false);
  const [newMonster, setNewMonster] = useState({
    name: '',
    hp: 0,
    maxHp: 0,
    ac: 0,
    initiative: 0,
    cr: '',
    type: ''
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = () => {
    if (newMonster.name && newMonster.maxHp > 0) {
      if (editingId) {
        updateMonster(editingId, newMonster);
        setEditingId(null);
      } else {
        addMonster({ ...newMonster, hp: newMonster.maxHp });
      }
      setNewMonster({ name: '', hp: 0, maxHp: 0, ac: 0, initiative: 0, cr: '', type: '' });
      setShowForm(false);
    }
  };

  const handleEdit = (monsterId: string) => {
    const monster = campaign?.monsters.find(m => m.id === monsterId);
    if (monster) {
      setNewMonster({
        name: monster.name,
        hp: monster.hp,
        maxHp: monster.maxHp,
        ac: monster.ac,
        initiative: monster.initiative,
        cr: monster.cr || '',
        type: monster.type || ''
      });
      setEditingId(monsterId);
      setShowForm(true);
    }
  };

  const handleCancel = () => {
    setNewMonster({ name: '', hp: 0, maxHp: 0, ac: 0, initiative: 0, cr: '', type: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleHpChange = (monsterId: string, newHp: number) => {
    const monster = campaign?.monsters.find(m => m.id === monsterId);
    if (monster) {
      updateMonster(monsterId, { hp: Math.max(0, Math.min(newHp, monster.maxHp)) });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Monster Manager</h3>
        <button onClick={() => setShowForm(!showForm)} style={styles.addButton}>
          {showForm ? 'Cancel' : 'Add Monster'}
        </button>
      </div>

      {showForm && (
        <div style={styles.form}>
          <input
            type="text"
            placeholder="Monster Name"
            value={newMonster.name}
            onChange={(e) => setNewMonster({ ...newMonster, name: e.target.value })}
            style={styles.input}
          />
          <div style={styles.formRow}>
            <input
              type="number"
              placeholder="Max HP"
              value={newMonster.maxHp || ''}
              onChange={(e) => setNewMonster({ ...newMonster, maxHp: parseInt(e.target.value) || 0 })}
              style={styles.numberInput}
            />
            <input
              type="number"
              placeholder="AC"
              value={newMonster.ac || ''}
              onChange={(e) => setNewMonster({ ...newMonster, ac: parseInt(e.target.value) || 0 })}
              style={styles.numberInput}
            />
            <input
              type="number"
              placeholder="Initiative"
              value={newMonster.initiative || ''}
              onChange={(e) => setNewMonster({ ...newMonster, initiative: parseInt(e.target.value) || 0 })}
              style={styles.numberInput}
            />
          </div>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="CR (e.g., 1/4, 5)"
              value={newMonster.cr}
              onChange={(e) => setNewMonster({ ...newMonster, cr: e.target.value })}
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Type (e.g., Beast, Dragon)"
              value={newMonster.type}
              onChange={(e) => setNewMonster({ ...newMonster, type: e.target.value })}
              style={styles.input}
            />
          </div>
          <div style={styles.formButtons}>
            <button onClick={handleSubmit} style={styles.submitButton}>
              {editingId ? 'Update' : 'Create'}
            </button>
            <button onClick={handleCancel} style={styles.cancelButton}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={styles.monsterList}>
        {campaign?.monsters.map((monster) => (
          <div key={monster.id} style={styles.monsterCard}>
            <div style={styles.monsterHeader}>
              <h4 style={styles.monsterName}>{monster.name}</h4>
              <div style={styles.monsterStats}>
                <span style={styles.stat}>CR: {monster.cr || 'N/A'}</span>
                <span style={styles.stat}>AC: {monster.ac}</span>
                <span style={styles.stat}>Init: +{monster.initiative}</span>
              </div>
            </div>
            {monster.type && (
              <div style={styles.monsterType}>{monster.type}</div>
            )}
            <div style={styles.hpControl}>
              <button
                onClick={() => handleHpChange(monster.id, monster.hp - 1)}
                style={styles.hpButton}
              >
                -
              </button>
              <div style={styles.hpDisplay}>
                <div style={styles.hpBar}>
                  <div
                    style={{
                      ...styles.hpBarFill,
                      width: `${(monster.hp / monster.maxHp) * 100}%`
                    }}
                  />
                </div>
                <span style={styles.hpText}>
                  {monster.hp} / {monster.maxHp} HP
                </span>
              </div>
              <button
                onClick={() => handleHpChange(monster.id, monster.hp + 1)}
                style={styles.hpButton}
              >
                +
              </button>
            </div>
            <div style={styles.monsterActions}>
              <button onClick={() => handleEdit(monster.id)} style={styles.editButton}>
                Edit
              </button>
              <button onClick={() => deleteMonster(monster.id)} style={styles.deleteButton}>
                Delete
              </button>
            </div>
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
    padding: '15px',
    borderRadius: '4px',
    marginBottom: '15px'
  },
  input: {
    width: '100%',
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    marginBottom: '10px',
    boxSizing: 'border-box'
  },
  formRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '10px'
  },
  numberInput: {
    flex: 1,
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px'
  },
  formButtons: {
    display: 'flex',
    gap: '10px'
  },
  submitButton: {
    flex: 1,
    padding: '10px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  cancelButton: {
    flex: 1,
    padding: '10px',
    background: '#666',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  monsterList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '15px'
  },
  monsterCard: {
    background: '#1a1a1a',
    padding: '15px',
    borderRadius: '4px',
    border: '1px solid #333'
  },
  monsterHeader: {
    marginBottom: '10px'
  },
  monsterName: {
    margin: '0 0 5px 0',
    color: '#fff',
    fontSize: '18px'
  },
  monsterStats: {
    display: 'flex',
    gap: '15px'
  },
  stat: {
    color: '#aaa',
    fontSize: '14px'
  },
  monsterType: {
    color: '#888',
    fontSize: '12px',
    fontStyle: 'italic',
    marginBottom: '10px'
  },
  hpControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px'
  },
  hpButton: {
    padding: '8px 12px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold'
  },
  hpDisplay: {
    flex: 1
  },
  hpBar: {
    width: '100%',
    height: '8px',
    background: '#333',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '5px'
  },
  hpBarFill: {
    height: '100%',
    background: '#4CAF50',
    transition: 'width 0.3s ease'
  },
  hpText: {
    color: '#fff',
    fontSize: '14px'
  },
  monsterActions: {
    display: 'flex',
    gap: '8px'
  },
  editButton: {
    flex: 1,
    padding: '8px',
    background: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  deleteButton: {
    flex: 1,
    padding: '8px',
    background: '#f44336',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};
