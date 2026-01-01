import React, { useState, useEffect } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';

interface AIAdaptation {
  event_id: string;
  actor: string;
  action: string;
  ai_adaptation: {
    immediate: string;
    story_impact: string;
    opportunities: string[];
    complications: string[];
    npc_reactions: Array<{ npc: string; reaction: string }>;
    suggested_dm_narration: string;
  };
  timestamp: string;
}

export const CampaignAdaptation: React.FC = () => {
  const { socket, campaign } = useCampaign();
  const [adaptations, setAdaptations] = useState<AIAdaptation[]>([]);
  const [showPanel, setShowPanel] = useState(false);
  const [latestAdaptation, setLatestAdaptation] = useState<AIAdaptation | null>(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('campaign_adapted', (data: AIAdaptation) => {
      setLatestAdaptation(data);
      setAdaptations(prev => [data, ...prev]);
      setShowPanel(true);
    });

    return () => {
      socket.off('campaign_adapted');
    };
  }, [socket]);

  if (!showPanel && !latestAdaptation) return null;

  return (
    <>
      {/* Floating notification for new adaptation */}
      {latestAdaptation && (
        <div style={styles.notification}>
          <div style={styles.notificationHeader}>
            <span>✨ AI Campaign Adaptation</span>
            <button onClick={() => setLatestAdaptation(null)} style={styles.closeButton}>
              ×
            </button>
          </div>
          <div style={styles.notificationBody}>
            <strong>{latestAdaptation.actor}</strong>: {latestAdaptation.action}
          </div>
          <button
            onClick={() => {
              setShowPanel(true);
              setLatestAdaptation(null);
            }}
            style={styles.viewButton}
          >
            View AI Suggestions
          </button>
        </div>
      )}

      {/* Full adaptation panel */}
      {showPanel && adaptations.length > 0 && (
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>🎭 AI Campaign Adaptations</h3>
            <button onClick={() => setShowPanel(false)} style={styles.closeButton}>
              ×
            </button>
          </div>

          <div style={styles.adaptationsList}>
            {adaptations.map((adaptation) => (
              <div key={adaptation.event_id} style={styles.adaptationCard}>
                <div style={styles.adaptationHeader}>
                  <div style={styles.actorBadge}>{adaptation.actor}</div>
                  <div style={styles.timestamp}>
                    {new Date(adaptation.timestamp).toLocaleTimeString()}
                  </div>
                </div>

                <div style={styles.action}>
                  <strong>Action:</strong> {adaptation.action}
                </div>

                {adaptation.ai_adaptation.suggested_dm_narration && (
                  <div style={styles.narration}>
                    <strong>📖 Suggested Narration:</strong>
                    <p>{adaptation.ai_adaptation.suggested_dm_narration}</p>
                  </div>
                )}

                {adaptation.ai_adaptation.immediate && (
                  <div style={styles.section}>
                    <strong>⚡ Immediate Consequences:</strong>
                    <p>{adaptation.ai_adaptation.immediate}</p>
                  </div>
                )}

                {adaptation.ai_adaptation.story_impact && (
                  <div style={styles.section}>
                    <strong>📜 Story Impact:</strong>
                    <p>{adaptation.ai_adaptation.story_impact}</p>
                  </div>
                )}

                {adaptation.ai_adaptation.opportunities?.length > 0 && (
                  <div style={styles.section}>
                    <strong>🌟 New Opportunities:</strong>
                    <ul style={styles.list}>
                      {adaptation.ai_adaptation.opportunities.map((opp, idx) => (
                        <li key={idx}>{opp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {adaptation.ai_adaptation.complications?.length > 0 && (
                  <div style={styles.section}>
                    <strong>⚠️ Potential Complications:</strong>
                    <ul style={styles.list}>
                      {adaptation.ai_adaptation.complications.map((comp, idx) => (
                        <li key={idx}>{comp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {adaptation.ai_adaptation.npc_reactions?.length > 0 && (
                  <div style={styles.section}>
                    <strong>👥 NPC Reactions:</strong>
                    {adaptation.ai_adaptation.npc_reactions.map((npc, idx) => (
                      <div key={idx} style={styles.npcReaction}>
                        <strong>{npc.npc}:</strong> {npc.reaction}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

const styles: Record<string, React.CSSProperties> = {
  notification: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    padding: '16px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    maxWidth: '350px',
    zIndex: 1000,
    animation: 'slideIn 0.3s ease'
  },
  notificationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    fontWeight: 'bold'
  },
  notificationBody: {
    marginBottom: '12px',
    fontSize: '14px'
  },
  viewButton: {
    width: '100%',
    padding: '8px',
    background: '#fff',
    color: '#764ba2',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  panel: {
    position: 'fixed',
    right: '20px',
    top: '100px',
    width: '450px',
    maxHeight: '80vh',
    background: '#2a2a2a',
    borderRadius: '8px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    zIndex: 999,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff'
  },
  panelTitle: {
    margin: 0,
    fontSize: '18px'
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '0 8px'
  },
  adaptationsList: {
    overflowY: 'auto',
    padding: '16px'
  },
  adaptationCard: {
    background: '#1a1a1a',
    padding: '16px',
    borderRadius: '6px',
    marginBottom: '16px',
    border: '1px solid #444'
  },
  adaptationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  actorBadge: {
    background: '#4CAF50',
    color: '#fff',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  timestamp: {
    color: '#888',
    fontSize: '12px'
  },
  action: {
    color: '#fff',
    marginBottom: '16px',
    fontSize: '14px'
  },
  narration: {
    background: '#764ba2',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '12px',
    color: '#fff'
  },
  section: {
    marginBottom: '12px',
    color: '#fff'
  },
  list: {
    marginTop: '8px',
    marginLeft: '20px',
    color: '#ccc'
  },
  npcReaction: {
    background: '#2a2a2a',
    padding: '8px',
    borderRadius: '4px',
    marginTop: '6px',
    color: '#ccc'
  }
};
