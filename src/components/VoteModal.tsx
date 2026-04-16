import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/hooks/useSocket';
import { soundManager } from '@/lib/sounds';
import Avatar from './Avatar';
import { useEffect, useState } from 'react';

export default function VoteModal() {
  const { room, playerId } = useGameStore();
  const { castVote } = useSocket();
  const [timeLeft, setTimeLeft] = useState(0);

  const voteState = room?.vote;

  useEffect(() => {
    if (voteState?.isActive && voteState.expiresAt) {
      const updateTimer = () => {
        const ms = Math.max(0, voteState.expiresAt! - Date.now());
        setTimeLeft(Math.ceil(ms / 1000));
      };
      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [voteState?.isActive, voteState?.expiresAt]);

  if (!voteState?.isActive || !room) return null;

  const targetPlayer = room.players.find(p => p.id === voteState.targetId);
  const initiatorPlayer = room.players.find(p => p.id === voteState.initiatedBy);

  if (!targetPlayer) return null;

  const hasVoted = playerId ? voteState.votes[playerId] !== undefined : false;
  const isTarget = playerId === voteState.targetId;

  const handleVote = (isYes: boolean) => {
    soundManager.playClick();
    castVote(room.id, isYes);
  };

  const totalYes = Object.values(voteState.votes).filter(v => v).length;
  const totalNo = Object.values(voteState.votes).filter(v => !v).length;
  
  const activeVotersCount = room.players.filter(p => p.isAlive && p.isConnected && p.id !== targetPlayer.id).length;
  const requiredVotes = Math.ceil(activeVotersCount * 0.6);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/95 z-[60] flex flex-col p-5 items-center justify-center"
      >
        <div className="w-full max-w-[340px] bg-dark border border-cardRed p-6 rounded-card shadow-[0_0_40px_rgba(255,0,0,0.2)] flex flex-col items-center text-center">
          <h2 className="text-cardRed font-black text-2xl uppercase tracking-widest mb-1">VOTE KICK</h2>
          <p className="text-white/50 text-xs mb-6 uppercase tracking-wider">
            Initiated by {initiatorPlayer?.name || 'Unknown'}
          </p>

          <Avatar src={targetPlayer.avatar} size={80} className="mb-4" />
          <h3 className="text-white font-bold text-xl uppercase tracking-wider mb-2">
            Kick {targetPlayer.name}?
          </h3>
          
          <div className="flex items-center gap-2 mb-6">
            <span className="text-cardRed font-black text-lg">{timeLeft}s</span>
            <span className="text-white/30 text-xs uppercase">Remaining</span>
          </div>

          <div className="w-full bg-black/50 rounded-lg p-3 mb-6 flex justify-between text-xs font-bold uppercase tracking-wider border border-white/5">
            <span className="text-cardGreen">YES: {totalYes}</span>
            <span className="text-cardRed">NO: {totalNo}</span>
            <span className="text-white/50">Required: {requiredVotes}</span>
          </div>

          {isTarget ? (
            <p className="text-cardRed font-bold uppercase tracking-widest text-sm bg-cardRed/10 py-3 px-4 rounded-xl w-full">
              You are being voted on
            </p>
          ) : hasVoted ? (
            <p className="text-white/50 font-bold uppercase tracking-widest text-sm bg-white/5 py-3 px-4 rounded-xl w-full">
              Vote cast. Waiting...
            </p>
          ) : (
            <div className="flex gap-3 w-full">
              <button
                onClick={() => handleVote(true)}
                className="flex-1 bg-cardGreen/20 text-cardGreen border border-cardGreen font-black py-4 rounded-xl uppercase tracking-widest hover:bg-cardGreen hover:text-black transition-all active:scale-95"
              >
                YES
              </button>
              <button
                onClick={() => handleVote(false)}
                className="flex-1 bg-cardRed/20 text-cardRed border border-cardRed font-black py-4 rounded-xl uppercase tracking-widest hover:bg-cardRed hover:text-white transition-all active:scale-95"
              >
                NO
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
