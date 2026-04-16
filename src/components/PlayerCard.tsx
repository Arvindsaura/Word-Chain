'use client';

import Avatar from './Avatar';
import { Player } from '@/types';

interface PlayerCardProps {
  player: Player;
  isCurrentUser?: boolean;
  isCurrentTurn?: boolean;
  onVoteKick?: () => void;
  className?: string;
}

export default function PlayerCard({ player, isCurrentUser, isCurrentTurn, onVoteKick, className = '' }: PlayerCardProps) {
  return (
    <div
      className={`
        flex items-center gap-4 p-3 rounded-xl
        bg-white/5 border transition-all duration-300
        ${isCurrentTurn ? 'border-neonGreen/60 shadow-[0_0_15px_#00FF6633]' : 'border-white/10'}
        ${!player.isAlive || !player.isConnected ? 'opacity-40 grayscale' : ''}
        ${className}
      `}
    >
      <Avatar
        src={player.avatar}
        size={64}
        isActive={isCurrentTurn}
        isEliminated={!player.isAlive}
      />
      <div className="flex-1 min-w-0">
        <p className="font-montserrat font-bold text-white text-sm uppercase tracking-wider truncate">
          {player.name}
          {isCurrentUser && (
            <span className="text-neonGreen ml-2 text-xs">(YOU)</span>
          )}
        </p>
        <p className={`
          font-montserrat text-xs uppercase tracking-wider mt-1
          ${!player.isConnected ? 'text-neonRed' : player.isReady ? 'text-neonGreen' : 'text-white/40'}
        `}>
          {!player.isConnected ? 'Disconnected' : !player.isAlive ? 'Eliminated' : player.isReady ? 'Ready' : 'Waiting'}
        </p>
      </div>
        <div className="flex items-center gap-2">
          {onVoteKick && !isCurrentUser && player.isConnected && (
            <button 
              onClick={(e) => { e.stopPropagation(); onVoteKick(); }}
              className="px-3 py-1.5 bg-cardRed/10 text-cardRed text-[10px] font-black uppercase tracking-widest rounded-lg border border-cardRed/30 hover:bg-cardRed hover:text-white transition-all"
            >
              KICK
            </button>
          )}
          {player.isReady && player.isAlive && (
            <div className="w-3 h-3 rounded-full bg-neonGreen shadow-[0_0_8px_#00FF66]" />
          )}
        </div>
    </div>
  );
}
