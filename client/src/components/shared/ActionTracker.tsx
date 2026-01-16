import React, { useState } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';

interface ActionTrackerProps {
  username: string;
  campaignId: string;
}

export const ActionTracker: React.FC<ActionTrackerProps> = ({ username, campaignId }) => {
  const [action, setAction] = useState('');
  const { socket } = useCampaign();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (action.trim() && socket) {
      socket.emit('player_action', {
        campaignId,
        action: action.trim(),
        actor: username
      });
      setAction('');
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>✨ Player Action (AI Adapts!)</h3>
      <p style={styles.subtitle}>
        Describe what you do - the AI will adapt the campaign in real-time!
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <textarea
          value={action}
          onChange={(e) => setAction(e.target.value)}
          placeholder="e.g., 'I knock politely on the door instead of breaking it down' or 'I try to befriend the goblin chief instead of attacking'"
          style={styles.textarea}
          rows={3}
        />
        <button type="submit" style={styles.button}>
          Submit Action
        </button>
      </form>

      <div style={styles.examples}>
        <strong>Examples:</strong>
        <ul style={styles.exampleList}>
          <li>I knock on the door politely instead of breaking it down</li>
          <li>I offer the guard a bribe to let us pass</li>
          <li>I cast detect magic on the suspicious amulet</li>
          <li>I try to convince the dragon to talk instead of fighting</li>
        </ul>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: '#2a2a2a',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    border: '2px solid #764ba2'
  },
  title: {
    margin: '0 0 8px 0',
    color: '#fff',
    fontSize: '18px'
  },
  subtitle: {
    margin: '0 0 16px 0',
    color: '#aaa',
    fontSize: '13px'
  },
  form: {
    marginBottom: '16px'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    background: '#1a1a1a',
    border: '1px solid #555',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box',
    marginBottom: '12px'
  },
  button: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  examples: {
    color: '#aaa',
    fontSize: '12px'
  },
  exampleList: {
    marginTop: '8px',
    marginLeft: '20px',
    color: '#888'
  }
};
