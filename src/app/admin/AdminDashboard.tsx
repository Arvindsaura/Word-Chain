'use client';

import { useEffect, useState } from 'react';
import Card from '@/components/Card';
import Avatar from '@/components/Avatar';
import { Room } from '@/types';

interface StatsData {
  rooms: Room[];
  players: { totalConnected: number };
  stats: {
    totalRoomsCreated: number;
    totalGamesPlayed: number;
    avgDurationMs: number;
    avgPlayers: number;
  };
  events: Array<{ type: string; details: Record<string, unknown>; timestamp: number }>;
}

export default function AdminDashboard({ initialData }: { initialData: StatsData }) {
  const [data, setData] = useState<StatsData>(initialData);
  const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/stats');
        if (res.ok) {
          const newData = await res.json();
          setData(newData);
        }
      } catch {
        // ignore fetch failures temporarily (e.g. server restart)
      }
    };
    const i = setInterval(fetchStats, 3000);
    return () => clearInterval(i);
  }, []);

  const formatTime = (ms: number) => {
    if (ms < 1000) return '0s';
    if (ms < 60000) return `${Math.floor(ms/1000)}s`;
    return `${Math.floor(ms/60000)}m ${Math.floor((ms%60000)/1000)}s`;
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 font-montserrat">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 w-full">
        <header className="flex justify-between items-center bg-dark border border-white/10 p-6 rounded-2xl">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-widest text-cardPurple">Admin Secure System</h1>
            <p className="text-white/40 text-sm mt-1 uppercase font-bold tracking-wider">Live Monitoring Dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cardGreen opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cardGreen shadow-[0_0_10px_#00FF66]"></span>
            </span>
            <span className="text-cardGreen font-bold text-xs uppercase tracking-widest">LIVE SYNC</span>
          </div>
        </header>

        {/* Global Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card type="minimal" color="purple" title={data.stats.totalRoomsCreated.toString()} label="Total Rooms Created" />
          <Card type="minimal" color="blue" title={data.players.totalConnected.toString()} label="Total Players Connected" />
          <Card type="minimal" color="green" title={data.stats.totalGamesPlayed.toString()} label="Total Games Concluded" />
          <Card type="minimal" color="red" title={formatTime(data.stats.avgDurationMs)} label="Average Game Duration" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Rooms */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h2 className="text-xl font-black uppercase tracking-widest border-b border-white/10 pb-2">Active Rooms ({data.rooms.length})</h2>
            {data.rooms.length === 0 ? (
              <div className="w-full h-32 bg-dark/50 border border-dashed border-white/20 rounded-2xl flex items-center justify-center">
                <p className="text-white/30 font-bold uppercase tracking-widest text-xs">No active rooms found</p>
              </div>
            ) : (
              data.rooms.map(room => (
                 <div key={room.id} className="bg-dark border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                   {/* Room Header */}
                   <div 
                     className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors"
                     onClick={() => setExpandedRoomId(expandedRoomId === room.id ? null : room.id)}
                   >
                     <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-black border border-white/20 flex items-center justify-center font-black text-sm">
                         {room.players.length}
                       </div>
                       <div>
                         <h3 className="font-black text-lg">{room.id}</h3>
                         <p className="text-xs text-white/50 uppercase tracking-widest font-bold">STATE: <span className={room.gameState === 'inProgress' ? 'text-cardGreen' : 'text-cardBlue'}>{room.gameState}</span></p>
                       </div>
                     </div>
                     <div className="text-xs font-black uppercase px-4 py-2 bg-white/10 rounded-lg">
                       TURN: {room.turnIndex}
                     </div>
                   </div>

                   {/* Room Details Expanded */}
                   {expandedRoomId === room.id && (
                     <div className="p-5 border-t border-white/5 bg-black/30 flex flex-col gap-4">
                       {/* Vote Status */}
                       {room.vote?.isActive && (
                         <div className="border border-cardRed bg-cardRed/10 p-3 rounded-lg flex items-center justify-between">
                           <span className="text-cardRed text-xs font-bold uppercase tracking-widest animate-pulse">VOTE KICK ACTIVE TARGETING {room.players.find(p => p.id === room.vote?.targetId)?.name}</span>
                         </div>
                       )}

                       {/* Word Chain minimal */}
                       {room.wordChain.length > 0 && (
                          <div className="text-xs flex gap-2 overflow-x-auto pb-2 scroll-hide">
                            {room.wordChain.slice(-5).map((w,i) => (
                               <span key={i} className="whitespace-nowrap px-3 py-1.5 bg-dark border border-white/20 rounded-md font-bold uppercase">{w.word} <span className="text-white/30 ml-2">({w.playerName})</span></span>
                            ))}
                          </div>
                       )}

                       {/* Player List */}
                       <div className="flex flex-col gap-2">
                         {room.players.map(p => (
                            <div key={p.id} className={`flex items-center justify-between p-3 rounded-lg border ${p.id === room.currentTurn ? 'border-cardGreen bg-cardGreen/5' : 'border-white/5 bg-dark'} ${!p.isConnected ? 'opacity-40 grayscale' : ''}`}>
                              <div className="flex items-center gap-3">
                                <Avatar src={p.avatar} size={32} />
                                <div>
                                  <p className="font-bold text-sm tracking-wider uppercase">{p.name}</p>
                                  <p className="text-[10px] text-white/40 uppercase font-black">{!p.isAlive ? 'ELIMINATED' : !p.isConnected ? 'DISCONNECTED' : 'ALIVE'}</p>
                                </div>
                              </div>
                            </div>
                         ))}
                       </div>
                     </div>
                   )}
                 </div>
              ))
            )}
          </div>

          {/* Activity Log */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-black uppercase tracking-widest border-b border-white/10 pb-2">Live Audit Log</h2>
            <div className="bg-dark border border-white/10 rounded-2xl p-4 flex flex-col gap-3 min-h-[400px] overflow-y-auto max-h-[800px]">
               {data.events.map((e, index) => {
                  let colorClass = "text-white/40";
                  if (e.type.includes('started')) colorClass = "text-cardGreen";
                  if (e.type.includes('left') || e.type.includes('failed') || e.type.includes('kicked')) colorClass = "text-cardRed";
                  if (e.type.includes('vote')) colorClass = "text-cardPurple";
                  if (e.type.includes('created')) colorClass = "text-cardBlue";

                  return (
                    <div key={index} className="flex flex-col border-b border-white/5 pb-2">
                       <div className="flex justify-between items-end">
                         <p className={`text-[10px] font-black tracking-widest uppercase ${colorClass}`}>{e.type.replace('_',' ')}</p>
                         <p className="text-[9px] text-white/20 font-mono">{new Date(e.timestamp).toLocaleTimeString()}</p>
                       </div>
                       <p className="text-xs text-white/70 mt-1 font-mono tracking-tighter truncate max-w-full">
                         {JSON.stringify(e.details).replace(/"/g, '')}
                       </p>
                    </div>
                  );
               })}
               {data.events.length === 0 && <p className="text-center text-xs font-bold text-white/20 uppercase tracking-widest mt-10">No events recorded</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
