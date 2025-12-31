import React from 'react';
import { InitiativeTracker } from '../components/dm/InitiativeTracker';
import { MonsterManager } from '../components/dm/MonsterManager';
import { DiceRoller } from '../components/shared/DiceRoller';
import { Chat } from '../components/shared/Chat';
import { Notes } from '../components/shared/Notes';
import { useCampaign } from '../contexts/CampaignContext';

interface DMViewProps {
  username: string;
  userId: string;
}

export const DMView: React.FC<DMViewProps> = ({ username, userId }) => {
  const { campaign, connected } = useCampaign();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🎲 {campaign?.name || 'Campaign Manager'}</h1>
        <div style={styles.status}>
          <span style={{ ...styles.statusDot, background: connected ? '#4CAF50' : '#f44336' }} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.leftColumn}>
          <InitiativeTracker />
          <MonsterManager />
        </div>

        <div style={styles.rightColumn}>
          <DiceRoller username={username} />
          <Notes />
          <Chat username={username} userId={userId} />
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: '#1a1a1a',
    color: '#fff',
    padding: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    padding: '20px',
    background: '#2a2a2a',
    borderRadius: '8px'
  },
  title: {
    margin: 0,
    fontSize: '32px'
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#aaa'
  },
  statusDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
  },
  leftColumn: {
    display: 'flex',
    flexDirection: 'column'
  },
  rightColumn: {
    display: 'flex',
    flexDirection: 'column'
  }
};
