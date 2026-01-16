import React, { useState } from 'react';
import { InitiativeTracker } from '../components/dm/InitiativeTracker';
import { MonsterManager } from '../components/dm/MonsterManager';
import { CampaignGenerator } from '../components/dm/CampaignGenerator';
import { CampaignAdaptation } from '../components/dm/CampaignAdaptation';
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
  const [activeTab, setActiveTab] = useState<'campaign' | 'generator'>('campaign');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🎲 {campaign?.name || 'Campaign Manager'}</h1>
        <div style={styles.status}>
          <span style={{ ...styles.statusDot, background: connected ? '#4CAF50' : '#f44336' }} />
          {connected ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('campaign')}
          style={{
            ...styles.tab,
            ...(activeTab === 'campaign' ? styles.activeTab : {})
          }}
        >
          Campaign Management
        </button>
        <button
          onClick={() => setActiveTab('generator')}
          style={{
            ...styles.tab,
            ...(activeTab === 'generator' ? styles.activeTab : {})
          }}
        >
          ✨ AI Campaign Generator
        </button>
      </div>

      {activeTab === 'campaign' ? (
        <>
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
          {/* AI Campaign Adaptation Panel (floats on top) */}
          <CampaignAdaptation />
        </>
      ) : (
        <div style={styles.generatorContent}>
          <CampaignGenerator />
        </div>
      )}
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
  tabs: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  tab: {
    padding: '12px 24px',
    background: '#2a2a2a',
    border: 'none',
    borderRadius: '8px 8px 0 0',
    color: '#aaa',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  activeTab: {
    background: '#4CAF50',
    color: '#fff'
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
  },
  generatorContent: {
    maxWidth: '1200px',
    margin: '0 auto'
  }
};
