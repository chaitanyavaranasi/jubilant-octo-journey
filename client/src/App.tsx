import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CampaignProvider, useCampaign } from './contexts/CampaignContext';
import { DMView } from './pages/DMView';
import { PlayerView } from './pages/PlayerView';

const JoinScreen: React.FC<{ onJoin: (campaignId: string, username: string, userId: string, role: 'dm' | 'player') => void }> = ({ onJoin }) => {
  const [campaignId, setCampaignId] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<'dm' | 'player'>('player');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (campaignId && username) {
      const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      onJoin(campaignId, username, userId, role);
    }
  };

  const generateCampaignId = () => {
    const id = `campaign_${Math.random().toString(36).substr(2, 9)}`;
    setCampaignId(id);
  };

  return (
    <div style={styles.joinScreen}>
      <div style={styles.joinCard}>
        <h1 style={styles.joinTitle}>🎲 D&D Campaign Manager</h1>
        <p style={styles.joinSubtitle}>Join or create a campaign to get started</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Your Name</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Role</label>
            <div style={styles.roleButtons}>
              <button
                type="button"
                onClick={() => setRole('player')}
                style={{
                  ...styles.roleButton,
                  ...(role === 'player' ? styles.roleButtonActive : {})
                }}
              >
                🗡️ Player
              </button>
              <button
                type="button"
                onClick={() => setRole('dm')}
                style={{
                  ...styles.roleButton,
                  ...(role === 'dm' ? styles.roleButtonActive : {})
                }}
              >
                🎭 Dungeon Master
              </button>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Campaign ID</label>
            <div style={styles.campaignIdRow}>
              <input
                type="text"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                placeholder="Enter or generate Campaign ID"
                style={styles.input}
                required
              />
              <button
                type="button"
                onClick={generateCampaignId}
                style={styles.generateButton}
              >
                Generate
              </button>
            </div>
            <small style={styles.hint}>
              Share this ID with other players to join the same campaign
            </small>
          </div>

          <button type="submit" style={styles.joinButton}>
            Join Campaign
          </button>
        </form>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [sessionData, setSessionData] = useState<{
    campaignId: string;
    username: string;
    userId: string;
    role: 'dm' | 'player';
  } | null>(null);
  const { joinCampaign } = useCampaign();

  useEffect(() => {
    // Check localStorage for existing session
    const savedSession = localStorage.getItem('dnd_session');
    if (savedSession) {
      const data = JSON.parse(savedSession);
      setSessionData(data);
      joinCampaign(data.campaignId, data.userId, data.username, data.role);
    }
  }, [joinCampaign]);

  const handleJoin = (campaignId: string, username: string, userId: string, role: 'dm' | 'player') => {
    const data = { campaignId, username, userId, role };
    setSessionData(data);
    localStorage.setItem('dnd_session', JSON.stringify(data));
    joinCampaign(campaignId, userId, username, role);
  };

  const handleLeave = () => {
    setSessionData(null);
    localStorage.removeItem('dnd_session');
    window.location.reload();
  };

  if (!sessionData) {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <div style={styles.appContainer}>
      <button onClick={handleLeave} style={styles.leaveButton}>
        Leave Campaign
      </button>
      <Routes>
        <Route
          path="/"
          element={
            sessionData.role === 'dm' ? (
              <DMView username={sessionData.username} userId={sessionData.userId} />
            ) : (
              <PlayerView username={sessionData.username} userId={sessionData.userId} />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <CampaignProvider>
        <AppContent />
      </CampaignProvider>
    </Router>
  );
}

const styles: Record<string, React.CSSProperties> = {
  joinScreen: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d1b3d 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  joinCard: {
    background: '#2a2a2a',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '500px',
    width: '100%',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
  },
  joinTitle: {
    margin: '0 0 10px 0',
    color: '#fff',
    fontSize: '32px',
    textAlign: 'center'
  },
  joinSubtitle: {
    margin: '0 0 30px 0',
    color: '#aaa',
    textAlign: 'center',
    fontSize: '16px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    color: '#fff',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  input: {
    padding: '12px',
    background: '#1a1a1a',
    border: '2px solid #444',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '16px',
    outline: 'none'
  },
  roleButtons: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px'
  },
  roleButton: {
    padding: '15px',
    background: '#1a1a1a',
    border: '2px solid #444',
    borderRadius: '6px',
    color: '#aaa',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  roleButtonActive: {
    background: '#4CAF50',
    borderColor: '#4CAF50',
    color: '#fff'
  },
  campaignIdRow: {
    display: 'flex',
    gap: '10px'
  },
  generateButton: {
    padding: '12px 20px',
    background: '#2196F3',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: 'bold',
    whiteSpace: 'nowrap'
  },
  hint: {
    color: '#888',
    fontSize: '12px'
  },
  joinButton: {
    padding: '15px',
    background: '#4CAF50',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px'
  },
  appContainer: {
    position: 'relative'
  },
  leaveButton: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '10px 20px',
    background: '#f44336',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 'bold',
    zIndex: 1000
  }
};

export default App;
