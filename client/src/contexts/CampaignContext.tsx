import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Campaign, Character, Monster, InitiativeEntry, Note, ChatMessage, DiceRoll } from '../types';

interface CampaignContextType {
  socket: Socket | null;
  campaign: Campaign | null;
  connected: boolean;
  joinCampaign: (campaignId: string, userId: string, username: string, role: 'dm' | 'player') => void;
  addCharacter: (character: Partial<Character>) => void;
  updateCharacter: (characterId: string, updates: Partial<Character>) => void;
  deleteCharacter: (characterId: string) => void;
  addMonster: (monster: Partial<Monster>) => void;
  updateMonster: (monsterId: string, updates: Partial<Monster>) => void;
  deleteMonster: (monsterId: string) => void;
  addToInitiative: (entity: Partial<InitiativeEntry>) => void;
  updateInitiative: (initiative: InitiativeEntry[]) => void;
  removeFromInitiative: (entityId: string) => void;
  startCombat: () => void;
  endCombat: () => void;
  nextTurn: () => void;
  rollDice: (roll: string, username: string) => void;
  sendMessage: (message: string, username: string, userId: string) => void;
  addNote: (note: Partial<Note>) => void;
  updateNote: (noteId: string, updates: Partial<Note>) => void;
  deleteNote: (noteId: string) => void;
  submitPlayerAction: (action: string, actor: string) => void;
}

const CampaignContext = createContext<CampaignContextType | undefined>(undefined);

export const useCampaign = () => {
  const context = useContext(CampaignContext);
  if (!context) {
    throw new Error('useCampaign must be used within CampaignProvider');
  }
  return context;
};

export const CampaignProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [connected, setConnected] = useState(false);
  const [campaignId, setCampaignId] = useState<string>('');

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('campaign_state', (state: Campaign) => {
      setCampaign(state);
    });

    newSocket.on('campaign_updated', (state: Campaign) => {
      setCampaign(state);
    });

    newSocket.on('character_added', (character: Character) => {
      setCampaign(prev => prev ? { ...prev, characters: [...prev.characters, character] } : null);
    });

    newSocket.on('character_updated', (character: Character) => {
      setCampaign(prev => prev ? {
        ...prev,
        characters: prev.characters.map(c => c.id === character.id ? character : c)
      } : null);
    });

    newSocket.on('character_deleted', (characterId: string) => {
      setCampaign(prev => prev ? {
        ...prev,
        characters: prev.characters.filter(c => c.id !== characterId)
      } : null);
    });

    newSocket.on('monster_added', (monster: Monster) => {
      setCampaign(prev => prev ? { ...prev, monsters: [...prev.monsters, monster] } : null);
    });

    newSocket.on('monster_updated', (monster: Monster) => {
      setCampaign(prev => prev ? {
        ...prev,
        monsters: prev.monsters.map(m => m.id === monster.id ? monster : m)
      } : null);
    });

    newSocket.on('monster_deleted', (monsterId: string) => {
      setCampaign(prev => prev ? {
        ...prev,
        monsters: prev.monsters.filter(m => m.id !== monsterId)
      } : null);
    });

    newSocket.on('initiative_updated', (initiative: InitiativeEntry[]) => {
      setCampaign(prev => prev ? { ...prev, initiative } : null);
    });

    newSocket.on('combat_started', ({ initiative, currentTurn }: { initiative: InitiativeEntry[], currentTurn: number }) => {
      setCampaign(prev => prev ? { ...prev, combatActive: true, initiative, currentTurn } : null);
    });

    newSocket.on('combat_ended', () => {
      setCampaign(prev => prev ? { ...prev, combatActive: false, initiative: [], currentTurn: 0 } : null);
    });

    newSocket.on('turn_changed', (currentTurn: number) => {
      setCampaign(prev => prev ? { ...prev, currentTurn } : null);
    });

    newSocket.on('message_received', (message: ChatMessage) => {
      setCampaign(prev => prev ? { ...prev, chatMessages: [...prev.chatMessages, message] } : null);
    });

    newSocket.on('note_added', (note: Note) => {
      setCampaign(prev => prev ? { ...prev, notes: [...prev.notes, note] } : null);
    });

    newSocket.on('note_updated', (note: Note) => {
      setCampaign(prev => prev ? {
        ...prev,
        notes: prev.notes.map(n => n.id === note.id ? note : n)
      } : null);
    });

    newSocket.on('note_deleted', (noteId: string) => {
      setCampaign(prev => prev ? {
        ...prev,
        notes: prev.notes.filter(n => n.id !== noteId)
      } : null);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const joinCampaign = (campaignId: string, userId: string, username: string, role: 'dm' | 'player') => {
    setCampaignId(campaignId);
    socket?.emit('join_campaign', { campaignId, userId, username, role });
  };

  const addCharacter = (character: Partial<Character>) => {
    socket?.emit('add_character', { campaignId, character });
  };

  const updateCharacter = (characterId: string, updates: Partial<Character>) => {
    socket?.emit('update_character', { campaignId, characterId, updates });
  };

  const deleteCharacter = (characterId: string) => {
    socket?.emit('delete_character', { campaignId, characterId });
  };

  const addMonster = (monster: Partial<Monster>) => {
    socket?.emit('add_monster', { campaignId, monster });
  };

  const updateMonster = (monsterId: string, updates: Partial<Monster>) => {
    socket?.emit('update_monster', { campaignId, monsterId, updates });
  };

  const deleteMonster = (monsterId: string) => {
    socket?.emit('delete_monster', { campaignId, monsterId });
  };

  const addToInitiative = (entity: Partial<InitiativeEntry>) => {
    socket?.emit('add_to_initiative', { campaignId, entity });
  };

  const updateInitiative = (initiative: InitiativeEntry[]) => {
    socket?.emit('update_initiative', { campaignId, initiative });
  };

  const removeFromInitiative = (entityId: string) => {
    socket?.emit('remove_from_initiative', { campaignId, entityId });
  };

  const startCombat = () => {
    socket?.emit('start_combat', { campaignId });
  };

  const endCombat = () => {
    socket?.emit('end_combat', { campaignId });
  };

  const nextTurn = () => {
    socket?.emit('next_turn', { campaignId });
  };

  const rollDice = (roll: string, username: string) => {
    socket?.emit('roll_dice', { campaignId, roll, username });
  };

  const sendMessage = (message: string, username: string, userId: string) => {
    socket?.emit('send_message', { campaignId, message, username, userId });
  };

  const addNote = (note: Partial<Note>) => {
    socket?.emit('add_note', { campaignId, note });
  };

  const updateNote = (noteId: string, updates: Partial<Note>) => {
    socket?.emit('update_note', { campaignId, noteId, updates });
  };

  const deleteNote = (noteId: string) => {
    socket?.emit('delete_note', { campaignId, noteId });
  };

  const submitPlayerAction = (action: string, actor: string) => {
    socket?.emit('player_action', { campaignId, action, actor });
  };

  return (
    <CampaignContext.Provider value={{
      socket,
      campaign,
      connected,
      joinCampaign,
      addCharacter,
      updateCharacter,
      deleteCharacter,
      addMonster,
      updateMonster,
      deleteMonster,
      addToInitiative,
      updateInitiative,
      removeFromInitiative,
      startCombat,
      endCombat,
      nextTurn,
      rollDice,
      sendMessage,
      addNote,
      updateNote,
      deleteNote,
      submitPlayerAction
    }}>
      {children}
    </CampaignContext.Provider>
  );
};
