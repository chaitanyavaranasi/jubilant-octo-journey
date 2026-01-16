import React, { useState } from 'react';
import { rollDice } from '../../utils/dice';
import { useCampaign } from '../../contexts/CampaignContext';

interface DiceRollerProps {
  username: string;
}

export const DiceRoller: React.FC<DiceRollerProps> = ({ username }) => {
  const [diceNotation, setDiceNotation] = useState('1d20');
  const [lastRoll, setLastRoll] = useState<{ rolls: number[], total: number, notation: string } | null>(null);
  const { rollDice: broadcastRoll } = useCampaign();

  const quickRolls = [
    { label: 'd4', value: '1d4' },
    { label: 'd6', value: '1d6' },
    { label: 'd8', value: '1d8' },
    { label: 'd10', value: '1d10' },
    { label: 'd12', value: '1d12' },
    { label: 'd20', value: '1d20' },
    { label: 'd100', value: '1d100' }
  ];

  const handleRoll = () => {
    try {
      const result = rollDice(diceNotation);
      setLastRoll(result);
      broadcastRoll(diceNotation, username);
    } catch (error) {
      console.error('Invalid dice notation:', error);
    }
  };

  const handleQuickRoll = (notation: string) => {
    setDiceNotation(notation);
    try {
      const result = rollDice(notation);
      setLastRoll(result);
      broadcastRoll(notation, username);
    } catch (error) {
      console.error('Invalid dice notation:', error);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Dice Roller</h3>

      <div style={styles.quickRolls}>
        {quickRolls.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => handleQuickRoll(value)}
            style={styles.quickButton}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={styles.customRoll}>
        <input
          type="text"
          value={diceNotation}
          onChange={(e) => setDiceNotation(e.target.value)}
          placeholder="e.g., 2d20+5"
          style={styles.input}
        />
        <button onClick={handleRoll} style={styles.rollButton}>
          Roll
        </button>
      </div>

      {lastRoll && (
        <div style={styles.result}>
          <div style={styles.resultText}>
            <strong>{lastRoll.notation}</strong>
          </div>
          <div style={styles.rolls}>
            Rolls: [{lastRoll.rolls.join(', ')}]
          </div>
          <div style={styles.total}>
            Total: <strong>{lastRoll.total}</strong>
          </div>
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
  title: {
    margin: '0 0 15px 0',
    color: '#fff',
    fontSize: '18px'
  },
  quickRolls: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(60px, 1fr))',
    gap: '8px',
    marginBottom: '15px'
  },
  quickButton: {
    padding: '8px',
    background: '#444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  customRoll: {
    display: 'flex',
    gap: '8px',
    marginBottom: '15px'
  },
  input: {
    flex: 1,
    padding: '10px',
    background: '#333',
    color: '#fff',
    border: '1px solid #555',
    borderRadius: '4px',
    fontSize: '14px'
  },
  rollButton: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  result: {
    background: '#1a1a1a',
    padding: '15px',
    borderRadius: '4px',
    textAlign: 'center'
  },
  resultText: {
    color: '#aaa',
    marginBottom: '8px'
  },
  rolls: {
    color: '#ccc',
    fontSize: '14px',
    marginBottom: '8px'
  },
  total: {
    color: '#fff',
    fontSize: '24px'
  }
};
