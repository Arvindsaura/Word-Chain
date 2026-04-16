'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '@/components/Card';
import Avatar from '@/components/Avatar';
import RulesModal from '@/components/RulesModal';
import { useSocket } from '@/hooks/useSocket';
import { soundManager } from '@/lib/sounds';
import { useGameStore } from '@/store/gameStore';

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Nala',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jasper',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe',
];

export default function Home() {
  const { createRoom, quickPlay, joinRoom } = useSocket();
  const { setNotification } = useGameStore();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  // Load saved name
  useEffect(() => {
    const saved = localStorage.getItem('word_chain_name');
    if (saved) setName(saved);
  }, []);

  const handleUpdateName = (val: string) => {
    setName(val);
    localStorage.setItem('word_chain_name', val);
  };

  const validate = () => {
    if (!name.trim()) {
      setNotification('Set your name first!');
      soundManager.playAlert();
      return false;
    }
    return true;
  };

  const onQuickPlay = () => { if (validate()) { soundManager.playClick(); quickPlay(name, selectedAvatar); } };
  const onCreate = () => { if (validate()) { soundManager.playClick(); createRoom(name, selectedAvatar); } };
  const onJoin = () => { 
    if (validate() && roomCodeInput.length > 0) { 
      soundManager.playClick(); 
      joinRoom(roomCodeInput.trim(), name, selectedAvatar); 
    } else if (roomCodeInput.length === 0) {
      setNotification('Enter a room code');
    }
  };

  return (
    <div className="screen-container gap-4">
      {/* Header */}
      <div className="flex items-center justify-between py-6 px-1">
        <div className="w-10" /> {/* Spacer */}
        <motion.h1 
          className="text-4xl font-black uppercase tracking-tighter"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          Chain <span className="text-white/20">Game</span>
        </motion.h1>
        <button 
          onClick={() => setIsRulesOpen(true)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all font-serif italic text-lg"
        >
          i
        </button>
      </div>

      {/* Hero Card - Profile Customization */}
      <Card
        type="hero"
        color="purple"
        label="Identity"
        title={name || "New Player"}
        description="Tap avatar to change character"
        avatar={selectedAvatar}
        onClick={() => { soundManager.playClick(); setIsAvatarOpen(!isAvatarOpen); }}
      >
        <div className="mt-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
          <input
            type="text"
            value={name}
            onChange={(e) => handleUpdateName(e.target.value)}
            placeholder="Type your username..."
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

      {/* Avatar Picker Drawer (Brutalist style) */}
      <AnimatePresence>
        {isAvatarOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-dark border border-white/10 rounded-card p-4 grid grid-cols-4 gap-3">
              {AVATARS.map((av) => (
                <button 
                  key={av} 
                  onClick={() => { setSelectedAvatar(av); setIsAvatarOpen(false); soundManager.playClick(); }}
                  className={`p-1 rounded-full border-2 transition-all ${selectedAvatar === av ? 'border-cardPurple scale-110' : 'border-transparent opacity-50'}`}
                >
                  <Avatar src={av} size={50} />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="card-label px-2 mt-2">Pick a Mode</span>

      {/* Primary Action */}
      <Card
        type="action"
        color="green"
        title="Quick Play"
        description="Instant match with survivors"
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=Ghost"
        onClick={onQuickPlay}
      />

      {/* Secondary Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Card
          type="action"
          color="blue"
          title="Create"
          description="Host private"
          onClick={onCreate}
        />
        <Card
          type="action"
          color="beige"
          title="Join"
          description="Enter code"
          onClick={() => { soundManager.playClick(); setShowJoinInput(!showJoinInput); }}
        />
      </div>

      {/* Join Input Drawer */}
      <AnimatePresence>
        {showJoinInput && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
          >
            <Card type="action" color="black" title="Enter Room Code">
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value)}
                  placeholder="Paste Room ID"
                  className="flex-1 bg-black border-2 border-white/10 rounded-xl px-4 py-3 text-center font-bold focus:border-cardBeige transition-all"
                />
                <button
                  onClick={onJoin}
                  className="bg-cardBeige text-black font-black px-6 rounded-xl active:scale-[0.95] transition-transform"
                >
                  JOIN
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto py-6 flex flex-col items-center gap-1 opacity-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.5em]">Global Word Network</p>
        <p className="text-[10px] uppercase font-black">Online & Secure</p>
      </div>

      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
    </div>
  );
}
