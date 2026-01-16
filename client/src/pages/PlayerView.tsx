import React from 'react';
import { CharacterSheet } from '../components/player/CharacterSheet';
import { DiceRoller } from '../components/shared/DiceRoller';
import { Chat } from '../components/shared/Chat';
import { Notes } from '../components/shared/Notes';
import { ActionTracker } from '../components/shared/ActionTracker';
import { CampaignAdaptation } from '../components/dm/CampaignAdaptation';
import { useCampaign } from '../contexts/CampaignContext';

interface PlayerViewProps {
  username: string;
  userId: string;
}

export const PlayerView: React.FC<PlayerViewProps> = ({ username, userId }) => {
  const { campaign, connected } = useCampaign();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>⚔️ {campaign?.name || 'D&D Campaign'}</h1>
        <div style={styles.status}>
          <span style={{ ...styles.statusDot, background: connected ? '#4CAF50' : '#f44336' }} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      {campaign?.combatActive && (
        <div style={styles.combatBanner}>
          ⚔️ Combat Active - Current Turn: {campaign.initiative[campaign.currentTurn]?.name || 'N/A'}
        </div>
      )}

      <div style={styles.content}>
        <div style={styles.leftColumn}>
          <CharacterSheet userId={userId} />
          <ActionTracker username={username} campaignId={campaign?.id || ''} />
          <DiceRoller username={username} />
        </div>

        <div style={styles.rightColumn}>
          <Notes />
          <Chat username={username} userId={userId} />
        </div>
      </div>
      {/* AI Campaign Adaptation Panel (floats on top) */}
      <CampaignAdaptation />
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
    marginBottom: '20px',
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
  combatBanner: {
    background: '#f44336',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: '20px',
    fontSize: '18px'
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
