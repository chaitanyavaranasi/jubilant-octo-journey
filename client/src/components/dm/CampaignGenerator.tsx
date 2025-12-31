import React, { useState } from 'react';

interface GeneratedCampaign {
  title?: string;
  overview?: string;
  plotHook?: string;
  npcs?: Array<{
    name: string;
    role: string;
    description: string;
  }>;
  encounters?: Array<{
    name: string;
    description: string;
    cr: string;
  }>;
  locations?: Array<{
    name: string;
    description: string;
  }>;
  tone?: string;
}

export const CampaignGenerator: React.FC = () => {
  const [theme, setTheme] = useState('');
  const [generationType, setGenerationType] = useState<'full' | 'npcs' | 'encounters' | 'locations' | 'monsters'>('full');
  const [loading, setLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const themeExamples = [
    'Dark fantasy in a cursed forest',
    'High seas pirate adventure',
    'Political intrigue in a royal court',
    'Post-apocalyptic wasteland',
    'Steampunk city mystery',
    'Feywild fairy tale',
    'Underdark exploration',
    'Dragon-ruled empire'
  ];

  const handleGenerate = async () => {
    if (!theme.trim()) {
      setError('Please enter a campaign theme');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/campaign-generator/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          theme,
          type: generationType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      const data = await response.json();
      setGeneratedContent(data);
    } catch (err) {
      setError('Failed to generate campaign content. Make sure your API key is configured.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderFullCampaign = (content: GeneratedCampaign) => (
    <div style={styles.contentSection}>
      <h3 style={styles.contentTitle}>{content.title}</h3>

      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>Overview</h4>
        <p style={styles.sectionText}>{content.overview}</p>
      </div>

      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>Plot Hook</h4>
        <p style={styles.sectionText}>{content.plotHook}</p>
      </div>

      {content.npcs && content.npcs.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Main NPCs</h4>
          {content.npcs.map((npc, idx) => (
            <div key={idx} style={styles.card}>
              <strong style={styles.cardTitle}>{npc.name}</strong>
              <div style={styles.cardSubtitle}>{npc.role}</div>
              <p style={styles.cardText}>{npc.description}</p>
            </div>
          ))}
        </div>
      )}

      {content.encounters && content.encounters.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Encounters</h4>
          {content.encounters.map((encounter, idx) => (
            <div key={idx} style={styles.card}>
              <strong style={styles.cardTitle}>{encounter.name}</strong>
              <div style={styles.cardSubtitle}>CR {encounter.cr}</div>
              <p style={styles.cardText}>{encounter.description}</p>
            </div>
          ))}
        </div>
      )}

      {content.locations && content.locations.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Locations</h4>
          {content.locations.map((location, idx) => (
            <div key={idx} style={styles.card}>
              <strong style={styles.cardTitle}>{location.name}</strong>
              <p style={styles.cardText}>{location.description}</p>
            </div>
          ))}
        </div>
      )}

      {content.tone && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Campaign Tone</h4>
          <p style={styles.sectionText}>{content.tone}</p>
        </div>
      )}
    </div>
  );

  const renderNPCs = (data: any) => (
    <div style={styles.contentSection}>
      <h3 style={styles.contentTitle}>Generated NPCs</h3>
      {data.npcs?.map((npc: any, idx: number) => (
        <div key={idx} style={styles.card}>
          <strong style={styles.cardTitle}>{npc.name}</strong>
          <div style={styles.cardSubtitle}>{npc.race} - {npc.occupation}</div>
          <p style={styles.cardText}><strong>Personality:</strong> {npc.personality}</p>
          <p style={styles.cardText}><strong>Motivation:</strong> {npc.motivation}</p>
          <p style={styles.cardText}><strong>Secret:</strong> {npc.secret}</p>
        </div>
      ))}
    </div>
  );

  const renderContent = () => {
    if (!generatedContent) return null;

    switch (generationType) {
      case 'full':
        return renderFullCampaign(generatedContent);
      case 'npcs':
        return renderNPCs(generatedContent);
      default:
        return (
          <div style={styles.contentSection}>
            <pre style={styles.jsonOutput}>{JSON.stringify(generatedContent, null, 2)}</pre>
          </div>
        );
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>✨ AI Campaign Generator</h2>
        <p style={styles.subtitle}>Generate campaign content using AI based on your theme</p>
      </div>

      <div style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Campaign Theme</label>
          <textarea
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="Describe your campaign theme... (e.g., 'Dark fantasy with dragons and ancient ruins')"
            style={styles.textarea}
            rows={3}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Quick Theme Ideas</label>
          <div style={styles.examplesGrid}>
            {themeExamples.map((example, idx) => (
              <button
                key={idx}
                onClick={() => setTheme(example)}
                style={styles.exampleButton}
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Generation Type</label>
          <div style={styles.typeButtons}>
            <button
              onClick={() => setGenerationType('full')}
              style={{
                ...styles.typeButton,
                ...(generationType === 'full' ? styles.typeButtonActive : {})
              }}
            >
              Full Campaign
            </button>
            <button
              onClick={() => setGenerationType('npcs')}
              style={{
                ...styles.typeButton,
                ...(generationType === 'npcs' ? styles.typeButtonActive : {})
              }}
            >
              NPCs
            </button>
            <button
              onClick={() => setGenerationType('encounters')}
              style={{
                ...styles.typeButton,
                ...(generationType === 'encounters' ? styles.typeButtonActive : {})
              }}
            >
              Encounters
            </button>
            <button
              onClick={() => setGenerationType('locations')}
              style={{
                ...styles.typeButton,
                ...(generationType === 'locations' ? styles.typeButtonActive : {})
              }}
            >
              Locations
            </button>
            <button
              onClick={() => setGenerationType('monsters')}
              style={{
                ...styles.typeButton,
                ...(generationType === 'monsters' ? styles.typeButtonActive : {})
              }}
            >
              Monsters
            </button>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            ...styles.generateButton,
            ...(loading ? styles.generateButtonDisabled : {})
          }}
        >
          {loading ? 'Generating...' : '✨ Generate Content'}
        </button>

        {error && (
          <div style={styles.error}>{error}</div>
        )}
      </div>

      {renderContent()}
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
    marginBottom: '20px'
  },
  title: {
    margin: '0 0 8px 0',
    color: '#fff',
    fontSize: '24px'
  },
  subtitle: {
    margin: 0,
    color: '#aaa',
    fontSize: '14px'
  },
  form: {
    background: '#1a1a1a',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    color: '#fff',
    marginBottom: '8px',
    fontWeight: 'bold',
    fontSize: '14px'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    background: '#333',
    border: '1px solid #555',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box'
  },
  examplesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '8px'
  },
  exampleButton: {
    padding: '8px 12px',
    background: '#333',
    border: '1px solid #555',
    borderRadius: '4px',
    color: '#aaa',
    fontSize: '12px',
    cursor: 'pointer',
    textAlign: 'left'
  },
  typeButtons: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  typeButton: {
    padding: '10px 16px',
    background: '#333',
    border: '1px solid #555',
    borderRadius: '4px',
    color: '#aaa',
    fontSize: '14px',
    cursor: 'pointer'
  },
  typeButtonActive: {
    background: '#4CAF50',
    borderColor: '#4CAF50',
    color: '#fff'
  },
  generateButton: {
    width: '100%',
    padding: '15px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px'
  },
  generateButtonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  },
  error: {
    marginTop: '15px',
    padding: '12px',
    background: '#f443361a',
    border: '1px solid #f44336',
    borderRadius: '4px',
    color: '#f44336',
    fontSize: '14px'
  },
  contentSection: {
    background: '#1a1a1a',
    padding: '20px',
    borderRadius: '8px'
  },
  contentTitle: {
    margin: '0 0 20px 0',
    color: '#fff',
    fontSize: '22px',
    borderBottom: '2px solid #4CAF50',
    paddingBottom: '10px'
  },
  section: {
    marginBottom: '30px'
  },
  sectionTitle: {
    margin: '0 0 15px 0',
    color: '#4CAF50',
    fontSize: '18px'
  },
  sectionText: {
    color: '#ccc',
    lineHeight: '1.6',
    margin: '0 0 10px 0'
  },
  card: {
    background: '#2a2a2a',
    padding: '15px',
    borderRadius: '6px',
    marginBottom: '12px',
    border: '1px solid #444'
  },
  cardTitle: {
    color: '#fff',
    fontSize: '16px',
    display: 'block',
    marginBottom: '4px'
  },
  cardSubtitle: {
    color: '#4CAF50',
    fontSize: '13px',
    marginBottom: '8px'
  },
  cardText: {
    color: '#ccc',
    fontSize: '14px',
    lineHeight: '1.5',
    margin: '4px 0'
  },
  jsonOutput: {
    background: '#0a0a0a',
    padding: '15px',
    borderRadius: '4px',
    color: '#4CAF50',
    fontSize: '12px',
    overflow: 'auto',
    fontFamily: 'monospace'
  }
};
