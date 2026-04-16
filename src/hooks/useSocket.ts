'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { connectSocket, getSocket } from '@/lib/socket';
import { useGameStore } from '@/store/gameStore';
import { Room } from '@/types';

const getPeerId = () => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('word_chain_peer_id');
  if (!id) {
    id = 'peer_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('word_chain_peer_id', id);
  }
  return id;
};

export function useSocket() {
  const router = useRouter();
  const { setPlayerId, setRoom, setNotification, playerId } = useGameStore();

  useEffect(() => {
    const socket = connectSocket();

    const onJoin = (room: Room, id: string) => {
      console.log('Joined room:', room.id);
      setPlayerId(id);
      setRoom(room);
      router.push(`/lobby/${room.id}`);
    };

    const onError = (msg: string) => {
      console.error('Socket Error:', msg);
      setNotification(msg);
    };

    const onUpdate = (room: Room) => setRoom(room);
    
    const onGameStart = (room: Room) => {
      setRoom(room);
      router.push(`/game/${room.id}`);
    };

    socket.on('room:joined', onJoin);
    socket.on('room:error', onError);
    socket.on('room:updated', onUpdate);
    socket.on('game:started', onGameStart);
    socket.on('room:reconnected', (room, id) => {
      setPlayerId(id);
      setRoom(room);
      if (room.gameState === 'inProgress') router.push(`/game/${room.id}`);
      else if (room.gameState === 'waiting') router.push(`/lobby/${room.id}`);
    });

    return () => {
      socket.off('room:joined', onJoin);
      socket.off('room:error', onError);
      socket.off('room:updated', onUpdate);
      socket.off('game:started', onGameStart);
    };
  }, [router, setPlayerId, setRoom, setNotification]);

  const createRoom = useCallback((playerName: string, avatar: string) => {
    const socket = connectSocket();
    console.log('Emitting room:create');
    socket.emit('room:create', playerName, avatar, getPeerId());
  }, []);

  const quickPlay = useCallback((playerName: string, avatar: string) => {
    const socket = connectSocket();
    console.log('Emitting room:quickplay');
    socket.emit('room:quickplay', playerName, avatar, getPeerId());
  }, []);

  const joinRoom = useCallback((roomId: string, playerName: string, avatar: string) => {
    const socket = connectSocket();
    socket.emit('room:join', roomId, playerName, avatar, getPeerId());
  }, []);

  const setReady = useCallback((roomId: string) => {
    getSocket().emit('room:ready', roomId);
  }, []);

  const submitWord = useCallback((roomId: string, word: string) => {
    getSocket().emit('game:submitWord', roomId, word);
  }, []);

  const accuse = useCallback((roomId: string, accusedId: string, guessedWord: string) => {
    getSocket().emit('game:accuse', roomId, { accuserId: playerId, accusedId, guessedWord });
  }, [playerId]);

  const leaveRoom = useCallback((roomId: string) => {
    getSocket().emit('room:leave', roomId);
    setRoom(null);
    router.push('/');
  }, [router, setRoom]);

  const startVote = useCallback((roomId: string, targetId: string) => {
    getSocket().emit('vote:start', roomId, targetId);
  }, []);

  const castVote = useCallback((roomId: string, isYes: boolean) => {
    getSocket().emit('vote:cast', roomId, isYes);
  }, []);

  return { createRoom, quickPlay, joinRoom, setReady, submitWord, accuse, leaveRoom, startVote, castVote };
}
