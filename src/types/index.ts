// Types for the Word Chain game

export interface Player {
  id: string;
  peerId?: string;
  name: string;
  avatar: string;
  targetWord: string;
  poolId: number;
  isAlive: boolean;
  isConnected: boolean;
  isReady: boolean;
  turnsPlayed: number;
  correctGuesses: number;
}

export interface RoomItem {
  word: string;
  playerName: string;
}

export interface Room {
  id: string;
  players: Player[];
  currentTurn: string; // playerId
  wordChain: RoomItem[];
  gameState: 'waiting' | 'inProgress' | 'accuse' | 'ended';
  turnIndex: number;
  vote?: {
    isActive: boolean;
    targetId: string | null;
    initiatedBy: string | null;
    votes: Record<string, boolean>;
    expiresAt: number | null;
  };
}

export interface AccusePayload {
  accuserId: string;
  accusedId: string;
  guessedWord: string;
}

export interface GameResult {
  type: 'win' | 'eliminated';
  playerId: string;
  playerName: string;
  avatar: string;
  turnsPlayed: number;
  correctGuesses: number;
}

export type PoolName = string;

export interface WordPool {
  id: number;
  name: PoolName;
  words: string[];
}

// Socket event types
export interface ServerToClientEvents {
  'room:joined': (room: Room, playerId: string) => void;
  'room:reconnected': (room: Room, playerId: string) => void;
  'room:updated': (room: Room) => void;
  'room:error': (message: string) => void;
  'game:message': (message: string) => void;
  'game:started': (room: Room) => void;
  'game:wordSubmitted': (room: Room) => void;
  'game:accuse-result': (result: { success: boolean; accuserId: string; accusedId: string; message: string }, room: Room) => void;
  'game:ended': (result: GameResult) => void;
  'game:turnSkipped': (playerId: string, room: Room) => void;
}

export interface ClientToServerEvents {
  'room:create': (playerName: string, avatar: string, peerId: string) => void;
  'room:join': (roomId: string, playerName: string, avatar: string, peerId: string) => void;
  'room:ready': (roomId: string) => void;
  'room:leave': (roomId: string) => void;
  'game:submitWord': (roomId: string, word: string) => void;
  'game:accuse': (roomId: string, payload: AccusePayload) => void;
  'room:quickplay': (playerName: string, avatar: string, peerId: string) => void;
  'vote:start': (roomId: string, targetId: string) => void;
  'vote:cast': (roomId: string, isYes: boolean) => void;
}
