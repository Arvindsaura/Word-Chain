'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import Card from '@/components/Card';
import Avatar from '@/components/Avatar';
import RulesModal from '@/components/RulesModal';
import VoteModal from '@/components/VoteModal';
import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/hooks/useSocket';
import { soundManager } from '@/lib/sounds';

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Nala',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
];

export default function LobbyPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = typeof params.id === 'string' ? params.id : '';
  const { room, playerId, setNotification } = useGameStore();
  const { setReady, leaveRoom, joinRoom, startVote } = useSocket();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Missing room state for direct-link joins
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);

  useEffect(() => {
    const saved = localStorage.getItem('word_chain_name');
    if (saved) setName(saved);
  }, []);

  const handleUpdateName = (val: string) => {
    setName(val);
    localStorage.setItem('word_chain_name', val);
  };

  const handleCopyLink = () => {
    soundManager.playClick();
    const url = `${window.location.origin}/lobby/${room?.id || roomId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setNotification('Link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDirectJoin = () => {
    if (!name.trim()) {
      setNotification('Set your name first!');
      soundManager.playAlert();
      return;
    }
    soundManager.playClick();
    joinRoom(roomId, name, selectedAvatar);
  };

  if (!room) {
    return (
      <div className="screen-container gap-4 justify-center">
        <motion.h1 
          className="text-3xl font-black uppercase tracking-tighter text-center mb-4"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          Join <span className="text-white/20">Room</span>
        </motion.h1>

        <Card
          type="hero"
          color="purple"
          label="Identity"
          title={name || "New Player"}
          description="Enter name to join"
          avatar={selectedAvatar}
        >
          <div className="mt-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              value={name}
              onChange={(e) => handleUpdateName(e.target.value)}
              placeholder="Username..."
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              className="flex-1 min-w-0 bg-black/30 border-2 border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white transition-all font-semibold"
            />
            <button
              onClick={() => {
                soundManager.playClick();
                if (typeof document !== 'undefined') (document.activeElement as HTMLElement)?.blur();
              }}
              className="bg-white/20 hover:bg-white/30 active:scale-95 transition-all text-white font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center shrink-0"
            >
              Done
            </button>
          </div>
        </Card>

        <div className="flex justify-between gap-2 px-2 mt-2">
          {AVATARS.map(av => (
            <button 
              key={av} 
              onClick={() => { setSelectedAvatar(av); soundManager.playClick(); }}
              className={`p-1 rounded-full border-2 transition-all ${selectedAvatar === av ? 'border-cardPurple scale-110' : 'border-transparent opacity-50'}`}
            >
              <Avatar src={av} size={50} />
            </button>
          ))}
        </div>

        <button
          onClick={handleDirectJoin}
          className="mt-6 w-full bg-cardGreen text-black font-black py-4 rounded-card uppercase tracking-widest active:scale-[0.98] transition-transform"
        >
          JOIN ROOM
        </button>
        <button
          onClick={() => router.push('/')}
          className="w-full bg-transparent border border-white/20 text-white font-bold py-4 rounded-card uppercase tracking-widest active:scale-[0.98] transition-transform"
        >
          BACK HOME
        </button>
      </div>
    );
  }

  const currentPlayer = room.players.find((p) => p.id === playerId);
  const isReady = currentPlayer?.isReady || false;
  const allReady = room.players.length >= 2 && room.players.every((p) => p.isReady);

  return (
    <div className="screen-container gap-4">
      {/* Header */}
      <div className="flex items-center justify-between py-2">
        <button 
          onClick={() => leaveRoom(room.id)}
          className="text-[12px] font-medium uppercase tracking-widest text-white/50 hover:text-white"
        >
          &larr; Exit
        </button>
        <h1 className="text-sm font-semibold uppercase tracking-widest">Lobby</h1>
        <button 
          onClick={() => setIsRulesOpen(true)}
          className="text-white/40 hover:text-white transition-all font-serif italic text-lg"
        >
          i
        </button>
      </div>

      {/* Hero Card - Room Status */}
      <Card
        type="hero"
        color="blue"
        label="Room Network"
        title="Invite Link"
        description={allReady ? "Starting now..." : "Waiting for players to ready up"}
        onClick={handleCopyLink}
        className="cursor-pointer border-2 border-transparent hover:border-white/20 transition-all"
      >
        <div className="mt-4 flex gap-2">
          <div className="flex-1 overflow-hidden bg-black/30 rounded-lg px-3 py-2 text-xs truncate border border-white/10 text-white/70">
            {`${typeof window !== 'undefined' ? window.location.origin : ''}/lobby/${room.id}`}
          </div>
          <div className="bg-white/20 text-white font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center">
            {copied ? 'COPIED' : 'COPY'}
          </div>
        </div>
      </Card>

      <span className="card-label px-2">Players • {room.players.length}/8</span>

      {/* Player List */}
      <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] scroll-hide pb-4">
        {room.players.map((player) => (
          <Card
            key={player.id}
            type="player"
            color={player.id === playerId ? "dark" : "black"}
            title={player.name}
            label={player.isReady ? "READY" : "WAITING"}
            avatar={player.avatar}
            className={!player.isConnected ? 'opacity-30' : ''}
          >
            {!player.isConnected && <p className="text-[10px] text-cardRed font-bold mt-1">DISCONNECTED</p>}
            {player.id !== playerId && player.isConnected && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Initiate vote to remove ${player.name}?`)) {
                    startVote(room.id, player.id);
                  }
                }}
                className="mt-2 px-3 py-1.5 bg-cardRed/10 text-cardRed text-[10px] font-black uppercase tracking-widest rounded-lg border border-cardRed/30 hover:bg-cardRed hover:text-white transition-all w-fit"
              >
                VOTE KICK
              </button>
            )}
          </Card>
        ))}
      </div>

      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      <VoteModal />

      {/* Bottom CTA */}
      <div className="mt-auto pt-4">
        <button
          onClick={() => {
            soundManager.playClick();
            setReady(room.id);
          }}
          disabled={isReady}
          className={`
            w-full py-5 rounded-card text-lg font-bold uppercase tracking-widest transition-all
            ${isReady 
              ? 'bg-card-dark text-white/30 cursor-default' 
              : 'bg-cardGreen text-black active:scale-[0.97] hover:scale-[1.02]'}
          `}
        >
          {isReady ? '✓ READY' : 'CLICK TO READY'}
        </button>
      </div>
    </div>
  );
}
