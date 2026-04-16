'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Card from './Card';
import { useGameStore } from '@/store/gameStore';
import { soundManager } from '@/lib/sounds';

interface AccuseModalProps {
  onConfirm: (accusedId: string, guessedWord: string) => void;
  onClose: () => void;
}

export default function AccuseModal({ onConfirm, onClose }: AccuseModalProps) {
  const { room, playerId, isAccuseModalOpen } = useGameStore();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [guessedWord, setGuessedWord] = useState('');
  const [step, setStep] = useState<'select' | 'guess'>('select');

  useEffect(() => {
    if (!isAccuseModalOpen) {
      setStep('select');
      setSelectedPlayerId(null);
      setGuessedWord('');
    }
  }, [isAccuseModalOpen]);

  const otherPlayers = room?.players.filter(
    (p) => p.id !== playerId && p.isAlive
  ) || [];

  const selectedPlayer = otherPlayers.find((p) => p.id === selectedPlayerId);

  const handleSelectPlayer = (id: string) => {
    soundManager.playClick();
    setSelectedPlayerId(id);
    setStep('guess');
  };

  const handleConfirm = () => {
    if (selectedPlayerId && guessedWord.trim()) {
      soundManager.playAlert();
      onConfirm(selectedPlayerId, guessedWord.trim().toLowerCase());
      setGuessedWord('');
      setSelectedPlayerId(null);
      setStep('select');
    }
  };

  return (
    <AnimatePresence>
      {isAccuseModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/95 z-50 flex flex-col p-5"
          onClick={onClose}
        >
          <div 
            className="flex-1 max-w-[400px] mx-auto w-full flex flex-col gap-4 pt-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title Card */}
            <Card
              type="hero"
              color="red"
              label="Hunt Mode"
              title="Accuse Player"
              description={step === 'select' ? "Choose your target" : `Guessing for ${selectedPlayer?.name}`}
            />

            <span className="card-label px-2">
              {step === 'select' ? 'Candidates' : 'Suspicion'}
            </span>

            {step === 'select' ? (
              <div className="flex flex-col gap-3">
                {otherPlayers.map((player) => (
                  <Card
                    key={player.id}
                    type="player"
                    color="dark"
                    title={player.name}
                    avatar={player.avatar}
                    onClick={() => handleSelectPlayer(player.id)}
                  />
                ))}
                {otherPlayers.length === 0 && (
                  <p className="text-center text-white/20 py-10 uppercase tracking-widest text-xs">No targets available</p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                 <input
                  type="text"
                  value={guessedWord}
                  onChange={(e) => setGuessedWord(e.target.value)}
                  placeholder="Suspected word..."
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && handleConfirm()}
                  className="w-full bg-dark border border-white/20 rounded-card px-5 py-4 text-white focus:outline-none focus:border-white transition-all uppercase"
                />
                
                <div className="flex gap-3">
                  <button
                    onClick={() => { setStep('select'); setSelectedPlayerId(null); }}
                    className="flex-1 bg-dark text-white font-bold py-4 rounded-card uppercase tracking-widest"
                  >
                    BACK
                  </button>
                  <button
                    onClick={handleConfirm}
                    disabled={!guessedWord.trim()}
                    className="flex-1 bg-white text-black font-bold py-4 rounded-card uppercase tracking-widest disabled:opacity-20"
                  >
                    CONFIRM
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={onClose}
              className="mt-auto py-6 text-white/30 text-xs font-bold uppercase tracking-[0.4em] hover:text-white transition-colors"
            >
              [ CANCEL ]
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
