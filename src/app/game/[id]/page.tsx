'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/Card';
import Avatar from '@/components/Avatar';
import RulesModal from '@/components/RulesModal';
import AccuseModal from '@/components/AccuseModal';
import VoteModal from '@/components/VoteModal';
import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/hooks/useSocket';
import { soundManager } from '@/lib/sounds';

export default function GamePage() {
  const router = useRouter();
  const { room, playerId, setAccuseModalOpen, setNotification } = useGameStore();
  const { submitWord, accuse, leaveRoom, startVote } = useSocket();
  const [inputWord, setInputWord] = useState('');
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevTurnRef = useRef<string | null>(null);

  useEffect(() => {
    if (!room) {
      router.push('/');
    }
    // Reset submission state when room updates
    setIsSubmitting(false);
  }, [room, router]);

  useEffect(() => {
    if (room && room.currentTurn !== prevTurnRef.current) {
      prevTurnRef.current = room.currentTurn;
      if (room.currentTurn === playerId) {
        soundManager.playTurnAlert();
        inputRef.current?.focus();
      }
    }
  }, [room?.currentTurn, playerId, room]);

  if (!room) return null;

  const currentPlayer = room.players.find((p) => p.id === playerId);
  const activePlayer = room.players.find((p) => p.id === room.currentTurn);
  const isMyTurn = playerId === room.currentTurn;
  const lastWordItem = room.wordChain[room.wordChain.length - 1];
  const lastWord = lastWordItem?.word;

  const handleSubmit = () => {
    if (!isMyTurn || isSubmitting) return;
    const word = inputWord.trim().toLowerCase();
    if (!word) return;
    if (word.length < 2) return setNotification('Too short');
    if (room.wordChain.some(item => item.word === word)) return setNotification('Used!');
    
    setIsSubmitting(true);
    soundManager.playClick();
    submitWord(room.id, word);
    setInputWord('');
  };

  const handleAccuse = (accusedId: string, guessedWord: string) => {
    accuse(room.id, accusedId, guessedWord);
    setAccuseModalOpen(false);
  };

  return (
    <div className="screen-container gap-4">
      {/* Header */}
      <div className="flex items-center justify-between py-2">
        <div className="flex gap-2 items-center">
          <button 
            onClick={() => confirm('Quit?') && leaveRoom(room.id)}
            className="text-[12px] font-black uppercase tracking-widest text-cardRed mr-2"
          >
            QUIT
          </button>
          <button 
            onClick={() => setIsRulesOpen(true)}
            className="text-white/40 hover:text-white transition-all font-serif italic text-lg pr-2"
          >
            i
          </button>
        </div>
        <div className="flex gap-2">
          {room.players.map(p => {
            const canKick = p.id !== playerId && p.isConnected && p.isAlive;
            return (
              <button 
                key={p.id}
                disabled={!canKick}
                title={canKick ? `Vote Kick ${p.name}` : p.name}
                onClick={() => {
                  if (canKick && window.confirm(`Initiate vote to remove ${p.name}?`)) {
                    startVote(room.id, p.id);
                  }
                }}
                className={`transition-transform cursor-default ${canKick ? 'hover:scale-110 cursor-pointer' : ''}`}
              >
                <Avatar 
                  src={p.avatar} 
                  size={24} 
                  isActive={p.id === room.currentTurn} 
                  isEliminated={!p.isAlive} 
                />
              </button>
            )
          })}
        </div>
      </div>

      {/* Hero Card - Current Turn */}
      <Card
        type="hero"
        color={isMyTurn ? "green" : "dark"}
        label={isMyTurn ? "Your Turn" : `${activePlayer?.name}'s Turn`}
        title={lastWord || "Start!"}
        description={isMyTurn ? "Submit a word chain" : `Waiting for ${activePlayer?.name}...`}
        avatar={activePlayer?.avatar}
      />

      {/* Target Hint */}
      {currentPlayer?.isAlive && (
        <Card
          type="minimal"
          color="black"
          label="Secret Target"
          title={currentPlayer.targetWord}
          className="border-dashed border-white/20"
        />
      )}

      {/* Word Chain History */}
      <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[300px] py-4 scroll-hide">
        {room.wordChain.slice().reverse().map((item, i) => (
          <div key={i} className={`
            flex justify-between items-center px-5 py-4 rounded-xl border border-white/5 bg-dark
            ${i === 0 ? 'border-white/20 scale-102 bg-white/5' : 'opacity-40'}
          `}>
             <span className="text-sm font-black uppercase tracking-[0.2em]">{item.word}</span>
             <span className="text-[10px] font-bold text-white/30 truncate max-w-[80px] uppercase">{item.playerName}</span>
          </div>
        ))}
      </div>

      {/* Bottom CTA / Input */}
      <div className="flex flex-col gap-3 pb-2">
        <input
          ref={inputRef}
          type="text"
          value={inputWord}
          onChange={(e) => setInputWord(e.target.value)}
          placeholder={isMyTurn ? 'Type it...' : 'Wait...'}
          disabled={!isMyTurn}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          className="w-full bg-dark border border-white/10 rounded-card px-5 py-4 text-white focus:outline-none focus:border-white transition-all disabled:opacity-20"
        />
        
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={!isMyTurn || !inputWord || isSubmitting}
            className="flex-1 bg-white text-black font-bold py-4 rounded-card uppercase tracking-widest disabled:opacity-20 transition-all active:scale-[0.98]"
          >
            {isSubmitting ? '...' : 'SUBMIT'}
          </button>
          <button
            onClick={() => setAccuseModalOpen(true)}
            disabled={!isMyTurn}
            className="px-6 bg-cardRed text-white font-bold py-4 rounded-card uppercase tracking-widest disabled:opacity-20 transition-all active:scale-[0.98]"
          >
            ACCUSE
          </button>
        </div>
      </div>

      {/* Accuse Modal */}
      <AccuseModal
        onConfirm={handleAccuse}
        onClose={() => setAccuseModalOpen(false)}
      />

      {/* Rules Modal */}
      <RulesModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Vote Modal */}
      <VoteModal />
    </div>
  );
}
