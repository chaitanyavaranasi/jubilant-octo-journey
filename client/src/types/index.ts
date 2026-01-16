export interface Player {
  userId: string;
  username: string;
  role: 'dm' | 'player';
  socketId?: string;
}

export interface Character {
  id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  hp: number;
  maxHp: number;
  ac: number;
  initiative: number;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  playerId: string;
}

export interface Monster {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  ac: number;
  initiative: number;
  cr?: string;
  type?: string;
}

export interface InitiativeEntry {
  id: string;
  name: string;
  initiative: number;
  hp: number;
  maxHp: number;
  type: 'character' | 'monster';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  category?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: Date;
}

export interface DiceRoll {
  roll: string;
  username: string;
  result?: number;
  timestamp: Date;
}

export interface Campaign {
  id: string;
  name: string;
  dmId: string;
  players: Player[];
  characters: Character[];
  initiative: InitiativeEntry[];
  monsters: Monster[];
  notes: Note[];
  combatActive: boolean;
  currentTurn: number;
  chatMessages: ChatMessage[];
  createdAt: Date;
}
