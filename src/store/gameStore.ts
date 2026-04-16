'use client';

import { create } from 'zustand';
import { Player, Room, GameResult } from '@/types';

interface GameState {
  // Player state
  playerId: string | null;
  playerName: string;
  selectedAvatar: string;
  
  // Room state
  room: Room | null;
  
  // Game result
  gameResult: GameResult | null;
  
  // UI state
  isAccuseModalOpen: boolean;
  accuseTargetId: string | null;
  notification: string | null;
  
  // Actions
  setPlayerId: (id: string) => void;
  setPlayerName: (name: string) => void;
  setSelectedAvatar: (avatar: string) => void;
  setRoom: (room: Room | null) => void;
  setGameResult: (result: GameResult | null) => void;
  setAccuseModalOpen: (open: boolean) => void;
  setAccuseTargetId: (id: string | null) => void;
  setNotification: (msg: string | null) => void;
  
  // Computed helpers
  getCurrentPlayer: () => Player | null;
  getActivePlayer: () => Player | null;
  isMyTurn: () => boolean;
  getAlivePlayers: () => Player[];
  
  // Reset
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  playerId: null,
  playerName: '',
  selectedAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix',
  room: null,
  gameResult: null,
  isAccuseModalOpen: false,
  accuseTargetId: null,
  notification: null,

  setPlayerId: (id) => set({ playerId: id }),
  setPlayerName: (name) => set({ playerName: name }),
  setSelectedAvatar: (avatar) => set({ selectedAvatar: avatar }),
  setRoom: (room) => set({ room }),
  setGameResult: (result) => set({ gameResult: result }),
  setAccuseModalOpen: (open) => set({ isAccuseModalOpen: open }),
  setAccuseTargetId: (id) => set({ accuseTargetId: id }),
  setNotification: (msg) => {
    set({ notification: msg });
    if (msg) {
      setTimeout(() => set({ notification: null }), 3000);
    }
  },

  getCurrentPlayer: () => {
    const { room, playerId } = get();
    if (!room || !playerId) return null;
    return room.players.find((p) => p.id === playerId) || null;
  },

  getActivePlayer: () => {
    const { room } = get();
    if (!room) return null;
    return room.players.find((p) => p.id === room.currentTurn) || null;
  },

  isMyTurn: () => {
    const { room, playerId } = get();
    if (!room || !playerId) return false;
    return room.currentTurn === playerId;
  },

  getAlivePlayers: () => {
    const { room } = get();
    if (!room) return [];
    return room.players.filter((p) => p.isAlive);
  },

  resetGame: () =>
    set({
      room: null,
      gameResult: null,
      isAccuseModalOpen: false,
      accuseTargetId: null,
      notification: null,
    }),
}));
