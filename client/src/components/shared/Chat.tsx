import React, { useState, useEffect, useRef } from 'react';
import { useCampaign } from '../../contexts/CampaignContext';

interface ChatProps {
  username: string;
  userId: string;
}

export const Chat: React.FC<ChatProps> = ({ username, userId }) => {
  const [message, setMessage] = useState('');
  const { campaign, sendMessage } = useCampaign();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [campaign?.chatMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(message, username, userId);
      setMessage('');
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Chat</h3>

      <div style={styles.messages}>
        {campaign?.chatMessages.map((msg) => (
          <div key={msg.id} style={styles.message}>
            <strong style={styles.username}>{msg.username}:</strong>{' '}
            <span style={styles.messageText}>{msg.message}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} style={styles.form}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          style={styles.input}
        />
        <button type="submit" style={styles.sendButton}>
          Send
        </button>
      </form>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: '#2a2a2a',
    borderRadius: '8px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    height: '400px'
  },
  title: {
    margin: '0 0 15px 0',
    color: '#fff',
    fontSize: '18px'
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    marginBottom: '15px',
    padding: '10px',
    background: '#1a1a1a',
    borderRadius: '4px'
  },
  message: {
    marginBottom: '8px',
    color: '#fff'
  },
  username: {
    color: '#4CAF50'
  },
  messageText: {
    color: '#ccc'
  },
  form: {
    display: 'flex',
    gap: '8px'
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
  sendButton: {
    padding: '10px 20px',
    background: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  }
};
