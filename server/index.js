// Socket.io Game Server for Word Chain
// Run with: node server/index.js

const { createServer } = require('http');
const { Server } = require('socket.io');
const { randomUUID } = require('crypto');

// ─── Word Pools (Imported from Curated gamePool.js) ───
const { wordPools } = require('./gamePool');
console.log(`Successfully loaded ${wordPools.length} curated word pools.`);

const neutralWords = [
  'begin','start','open','ready','go','hi','hello','new','game',
  'now','here','there','some','any','all','big','small','good'
];

function getRandomNeutralWord() {
  return neutralWords[Math.floor(Math.random() * neutralWords.length)];
}

function getUniqueWords(poolIds) {
  const usedWords = new Set();
  return poolIds.map((poolId) => {
    let pool = wordPools.find((p) => p.id === poolId);
    if (!pool) pool = wordPools[0];
    
    let word;
    let attempts = 0;
    do {
      word = pool.words[Math.floor(Math.random() * pool.words.length)];
      attempts++;
    } while (usedWords.has(word) && attempts < 100);
    
    usedWords.add(word);
    return word;
  });
}

function generateRoomId() {
  let result;
  do {
    result = randomUUID();
  } while (rooms.has(result));
  return result;
}

// ─── Global State & Admin ───
const globalStats = {
  totalRoomsCreated: 0,
  totalGamesPlayed: 0,
  totalDurationsMs: 0, // for avg duration
};
const globalEvents = [];
function logEvent(type, details) {
  globalEvents.unshift({ type, details, timestamp: Date.now() });
  if (globalEvents.length > 20) globalEvents.pop();
}

// ─── Server Setup ───
const httpServer = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  if (req.url === '/admin/stats' && req.method === 'GET') {
    const authHeader = req.headers['authorization'];
    const adminPass = process.env.ADMIN_PASSWORD;
    if (!adminPass) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Server missing ADMIN_PASSWORD' }));
    }
    if (authHeader !== `Bearer ${adminPass}`) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Unauthorized' }));
    }

    const roomsData = Array.from(rooms.values());
    let totalPlayers = 0;
    roomsData.forEach(r => {
      totalPlayers += r.players.filter(p => p.isConnected).length;
    });

    const avgDuration = globalStats.totalGamesPlayed > 0 
      ? globalStats.totalDurationsMs / globalStats.totalGamesPlayed 
      : 0;
    const avgPlayers = globalStats.totalRoomsCreated > 0 
      ? totalPlayers / globalStats.totalRoomsCreated // rough estimate
      : 0;

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      rooms: roomsData,
      players: { totalConnected: totalPlayers },
      stats: {
         totalRoomsCreated: globalStats.totalRoomsCreated,
         totalGamesPlayed: globalStats.totalGamesPlayed,
         avgDurationMs: avgDuration,
         avgPlayers: avgPlayers
      },
      events: globalEvents
    }));
    return;
  }
  
  res.writeHead(404);
  res.end('Not Found');
});

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001', '*'],
    methods: ['GET', 'POST'],
  },
});

// ─── State ───
const rooms = new Map();
const playerRooms = new Map(); // socketId -> roomId
const lastEmitTime = new Map(); // socketId -> timestamp (throttle)

const THROTTLE_MS = 250;

function throttleCheck(socketId) {
  const now = Date.now();
  const last = lastEmitTime.get(socketId) || 0;
  if (now - last < THROTTLE_MS) return false;
  lastEmitTime.set(socketId, now);
  return true;
}

// ─── Game Logic ───
function assignPoolsAndWords(players) {
  const poolCount = wordPools.length;
  const poolIds = players.map((_, i) => i % poolCount);
  
  for (let i = poolIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [poolIds[i], poolIds[j]] = [poolIds[j], poolIds[i]];
  }
  
  const words = getUniqueWords(poolIds);
  players.forEach((player, i) => {
    player.poolId = poolIds[i];
    player.targetWord = words[i];
  });
}

function getNextAliveTurn(room) {
  const alivePlayers = room.players.filter((p) => p.isAlive);
  if (alivePlayers.length === 0) return null;

  const currentIdxInAlive = alivePlayers.findIndex((p) => p.id === room.currentTurn);
  const nextIdx = (currentIdxInAlive + 1) % alivePlayers.length;
  return alivePlayers[nextIdx].id;
}

function checkWinConditions(room) {
  const alivePlayers = room.players.filter((p) => p.isAlive);

  if (alivePlayers.length === 1) {
    return {
      type: 'win',
      playerId: alivePlayers[0].id,
      playerName: alivePlayers[0].name,
      avatar: alivePlayers[0].avatar,
      turnsPlayed: alivePlayers[0].turnsPlayed,
      correctGuesses: alivePlayers[0].correctGuesses,
    };
  }

  const lastWordItem = room.wordChain[room.wordChain.length - 1];
  const lastWord = lastWordItem?.word;
  if (lastWord) {
    const winner = room.players.find(
      (p) => p.isAlive && p.targetWord.toLowerCase() === lastWord.toLowerCase()
    );
    if (winner) {
      return {
        type: 'win',
        playerId: winner.id,
        playerName: winner.name,
        avatar: winner.avatar,
        turnsPlayed: winner.turnsPlayed,
        correctGuesses: winner.correctGuesses,
      };
    }
  }

  return null;
}

// ─── Socket Events ───
io.on('connection', (socket) => {
  socket.on('room:create', (playerName, avatar, playerPeerId) => {
    const roomId = generateRoomId();
    console.log(`🏠 Creating room ${roomId} for ${playerName}`);
    const player = {
      id: socket.id,
      peerId: playerPeerId || socket.id,
      name: playerName || 'Player',
      avatar: avatar || '',
      targetWord: '',
      poolId: -1,
      isAlive: true,
      isConnected: true,
      isReady: false,
      turnsPlayed: 0,
      correctGuesses: 0,
    };

    const room = {
      id: roomId,
      players: [player],
      currentTurn: '',
      wordChain: [],
      gameState: 'waiting',
      turnIndex: 0,
      vote: { isActive: false, targetId: null, initiatedBy: null, votes: {}, expiresAt: null }
    };

    rooms.set(roomId, room);
    playerRooms.set(socket.id, roomId);
    globalStats.totalRoomsCreated++;
    logEvent('room_created', { roomId, playerName });
    socket.join(roomId);
    socket.emit('room:joined', room, socket.id);
  });

  socket.on('room:join', (roomId, playerName, avatar, playerPeerId) => {
    const id = roomId ? roomId : '';
    console.log(`👤 ${playerName} joining room ${id}`);
    const room = rooms.get(id);
    if (!room) {
      console.log(`❌ Room ${id} not found`);
      socket.emit('room:error', 'Room not found');
      return;
    }

    // --- RECONNECTION LOGIC ---
    if (playerPeerId) {
      const existingPlayer = room.players.find(p => p.peerId === playerPeerId && p.name === playerName);
      if (existingPlayer) {
        const oldId = existingPlayer.id;
        // Update socket ID and status
        existingPlayer.id = socket.id;
        existingPlayer.isConnected = true;
        playerRooms.set(socket.id, roomId);
        
        // Fix for turn continuity
        if (room.currentTurn === oldId) {
          room.currentTurn = socket.id;
        }

        socket.join(roomId);
        
        socket.emit('room:reconnected', room, socket.id);
        io.to(roomId).emit('game:message', `${existingPlayer.name} reconnected!`);
        io.to(roomId).emit('room:updated', room);
        return;
      }
    }

    if (room.gameState !== 'waiting') {
      socket.emit('room:error', 'Game in progress');
      return;
    }
    if (room.players.length >= 8) {
      socket.emit('room:error', 'Room is full');
      return;
    }

    // Prevent duplicate entries for non-peerId users by checking name
    if (!playerPeerId) {
       room.players = room.players.filter(p => p.name !== playerName);
    }

    const player = {
      id: socket.id,
      peerId: playerPeerId || socket.id,
      name: playerName || 'Player',
      avatar: avatar || '',
      targetWord: '',
      poolId: -1,
      isAlive: true,
      isConnected: true,
      isReady: false,
      turnsPlayed: 0,
      correctGuesses: 0,
    };

    room.players.push(player);
    playerRooms.set(socket.id, roomId);
    socket.join(roomId);

    socket.emit('room:joined', room, socket.id);
    logEvent('player_joined', { roomId, playerName: player.name });
    io.to(roomId).emit('game:message', `${player.name} joined the room!`);
    io.to(roomId).emit('room:updated', room);
  });

  socket.on('room:quickplay', (playerName, avatar, playerPeerId) => {
    console.log(`⚡ Quickplay request from ${playerName}`);
    let bestRoom = null;
    for (const room of rooms.values()) {
      if (room.gameState === 'waiting' && room.players.length < 8) {
        bestRoom = room;
        break;
      }
    }

    if (bestRoom) {
      const player = {
        id: socket.id,
        peerId: playerPeerId || socket.id,
        name: playerName || 'Player',
        avatar: avatar || '',
        targetWord: '',
        poolId: -1,
        isAlive: true,
        isConnected: true,
        isReady: false,
        turnsPlayed: 0,
        correctGuesses: 0,
      };
      bestRoom.players.push(player);
      playerRooms.set(socket.id, bestRoom.id);
      socket.join(bestRoom.id);
      socket.emit('room:joined', bestRoom, socket.id);
      io.to(bestRoom.id).emit('room:updated', bestRoom);
    } else {
      // Create new room if none found
      const roomId = generateRoomId();
      const player = {
        id: socket.id,
        peerId: playerPeerId || socket.id,
        name: playerName || 'Player',
        avatar: avatar || '',
        targetWord: '',
        poolId: -1,
        isAlive: true,
        isConnected: true,
        isReady: false,
        turnsPlayed: 0,
        correctGuesses: 0,
      };
      const room = {
        id: roomId,
        players: [player],
        currentTurn: '',
        wordChain: [],
        gameState: 'waiting',
        turnIndex: 0,
        vote: { isActive: false, targetId: null, initiatedBy: null, votes: {}, expiresAt: null }
      };
      rooms.set(roomId, room);
      playerRooms.set(socket.id, roomId);
      globalStats.totalRoomsCreated++;
      logEvent('room_created', { roomId, playerName: player.name });
      socket.join(roomId);
      socket.emit('room:joined', room, socket.id);
    }
  });

  socket.on('room:ready', (roomId) => {
    const room = rooms.get(roomId);
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    player.isReady = true;
    io.to(roomId).emit('room:updated', room);

    if (room.players.length >= 2) {
      const connectedPlayers = room.players.filter(p => p.isConnected);
      if (connectedPlayers.length >= 2 && connectedPlayers.every(p => p.isReady)) {
         assignPoolsAndWords(room.players);
         room.gameState = 'inProgress';
         room.startedAt = Date.now();
         room.wordChain = [{ word: getRandomNeutralWord(), playerName: 'SYSTEM' }];
         room.currentTurn = room.players.find(p => p.isConnected).id;
         room.turnIndex = 0;
         logEvent('game_started', { roomId: room.id, playersCount: room.players.length });
         io.to(roomId).emit('game:started', room);
      }
    }
  });

  socket.on('room:leave', (roomId) => {
    const room = rooms.get(roomId);
    if (!room) return;
    
    // Find player by id or peerId (more robust)
    const playerIdx = room.players.findIndex(p => p.id === socket.id);
    if (playerIdx !== -1) {
      const player = room.players[playerIdx];
      // In lobby/waiting, just remove them. In game, they stay but are marked disconnected.
      if (room.gameState === 'waiting') {
        room.players.splice(playerIdx, 1);
      } else {
        player.isConnected = false;
      }
      logEvent('player_left', { roomId, playerName: player.name });
      io.to(roomId).emit('game:message', `${player.name} left the room.`);
      io.to(roomId).emit('room:updated', room);
    }
    
    socket.leave(roomId);
    playerRooms.delete(socket.id);
  });

  socket.on('game:submitWord', (roomId, word) => {
    if (!throttleCheck(socket.id)) return;
    const room = rooms.get(roomId);
    if (!room || room.gameState !== 'inProgress') return;
    if (room.currentTurn !== socket.id) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player || !player.isAlive) return;

    const clean = word.trim().toLowerCase();
    
    // Chain validation
    const lastWordItem = room.wordChain[room.wordChain.length - 1];
    const lastWord = lastWordItem?.word;
    if (lastWord && clean[0] !== lastWord[lastWord.length - 1]) {
      socket.emit('room:error', `Word must start with "${lastWord[lastWord.length - 1].toUpperCase()}"`);
      return;
    }

    if (clean.length < 2 || room.wordChain.some(item => item.word === clean)) {
      socket.emit('room:error', 'Invalid or already used word');
      return;
    }

    room.wordChain.push({ word: clean, playerName: player.name });
    player.turnsPlayed++;
    logEvent('word_submitted', { roomId, playerName: player.name, word: clean });

    const result = checkWinConditions(room);
    if (result) {
      room.gameState = 'ended';
      globalStats.totalGamesPlayed++;
      if (room.startedAt) globalStats.totalDurationsMs += (Date.now() - room.startedAt);
      logEvent('game_ended', { roomId, winner: result.playerName });
      io.to(roomId).emit('game:ended', result);
      rooms.delete(roomId);
      return;
    }

    room.currentTurn = getNextAliveTurn(room);
    room.turnIndex++;
    io.to(roomId).emit('game:wordSubmitted', room);
  });

  socket.on('game:accuse', (roomId, { accusedId, guessedWord }) => {
    if (!throttleCheck(socket.id)) return;
    const room = rooms.get(roomId);
    if (!room || room.gameState !== 'inProgress' || room.currentTurn !== socket.id) return;

    const accuser = room.players.find((p) => p.id === socket.id);
    const accused = room.players.find((p) => p.id === accusedId);
    if (!accuser || !accused || !accuser.isAlive || !accused.isAlive) return;

    const isCorrect = accused.targetWord.toLowerCase() === guessedWord.toLowerCase();
    if (isCorrect) {
      accused.isAlive = false;
      accuser.correctGuesses++;
      io.to(roomId).emit('game:accuse-result', { success: true, accuserId: accuser.id, accusedId, message: `CORRECT! ${accuser.name} eliminated ${accused.name}` }, room);
    } else {
      accuser.isAlive = false;
      io.to(roomId).emit('game:accuse-result', { success: false, accuserId: accuser.id, accusedId, message: `WRONG! ${accuser.name} is eliminated` }, room);
    }

    const result = checkWinConditions(room);
    if (result) {
      room.gameState = 'ended';
      io.to(roomId).emit('game:ended', result);
      rooms.delete(roomId);
    } else {
      room.currentTurn = getNextAliveTurn(room);
      room.turnIndex++;
      io.to(roomId).emit('room:updated', room);
    }
  });

  socket.on('disconnect', () => {
    const roomId = playerRooms.get(socket.id);
    if (!roomId) return;
    const room = rooms.get(roomId);
    if (!room) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (player) {
      player.isConnected = false;
      io.to(roomId).emit('game:message', `${player.name} disconnected.`);
    }

    // Auto-skip turn if they were active
    if (room.gameState === 'inProgress' && room.currentTurn === socket.id) {
      const activePeerId = player.peerId;
      setTimeout(() => {
        const currentRoom = rooms.get(roomId);
        if (!currentRoom) return;
        
        const p = currentRoom.players.find(item => item.peerId === activePeerId);
        // Skip ONLY if they are still disconnected AND it's still their turn (by checking current socket id)
        if (p && !p.isConnected && currentRoom.currentTurn === p.id) {
           console.log(`Auto-skipping turn for disconnected player: ${p.name}`);
           currentRoom.currentTurn = getNextAliveTurn(currentRoom);
           io.to(roomId).emit('game:turnSkipped', p.id, currentRoom);
        }
      }, 8000);
    }

    const alive = room.players.filter(p => p.isAlive && p.isConnected);
    // Only kill room if NO ONE is left and it's not and-ing
    if (room.players.every(p => !p.isConnected)) {
      // Delay deletion to allow reconnection
      setTimeout(() => {
        if (room.players.every(p => !p.isConnected)) {
          rooms.delete(roomId);
        }
      }, 30000); // 30s grace period for reconnection
    } else {
      io.to(roomId).emit('room:updated', room);
    }
    playerRooms.delete(socket.id);
  });

  // ─── VOTING SYSTEM ───
  socket.on('vote:start', (roomId, targetId) => {
    if (!throttleCheck(socket.id)) return;
    const room = rooms.get(roomId);
    if (!room || room.gameState !== 'inProgress') return;

    if (room.vote?.isActive) {
      socket.emit('room:error', 'A vote is already in progress');
      return;
    }

    const initiator = room.players.find(p => p.id === socket.id);
    const target = room.players.find(p => p.id === targetId);

    if (!initiator || !target || !initiator.isAlive || !initiator.isConnected || !target.isAlive || !target.isConnected) {
      socket.emit('room:error', 'Invalid vote request');
      return;
    }

    // Cooldown check
    if (room.lastVoteTime && Date.now() - room.lastVoteTime < 30000) {
      socket.emit('room:error', 'Voting is on cooldown (30s)');
      return;
    }

    room.vote = {
      isActive: true,
      targetId: targetId,
      initiatedBy: socket.id,
      votes: { [socket.id]: true }, // initiator automatically votes YES
      expiresAt: Date.now() + 12000
    };
    room.lastVoteTime = Date.now();

    logEvent('vote_started', { roomId, initiator: initiator.name, target: target.name });
    io.to(roomId).emit('room:updated', room);

    // Vote resolution timer
    setTimeout(() => {
      const currentRoom = rooms.get(roomId);
      if (!currentRoom || !currentRoom.vote?.isActive || currentRoom.vote.targetId !== targetId) return;

      resolveVote(currentRoom, roomId);
    }, 12000);
  });

  socket.on('vote:cast', (roomId, isYes) => {
    if (!throttleCheck(socket.id)) return;
    const room = rooms.get(roomId);
    if (!room || !room.vote?.isActive) return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player || !player.isAlive || !player.isConnected) return;
    if (socket.id === room.vote.targetId) return; // Target cannot vote

    room.vote.votes[socket.id] = !!isYes;
    io.to(roomId).emit('room:updated', room);

    // Check if everyone voted
    const activeVoters = room.players.filter(p => p.isAlive && p.isConnected && p.id !== room.vote.targetId);
    const totalVotes = Object.keys(room.vote.votes).length;
    
    if (totalVotes >= activeVoters.length) {
      resolveVote(room, roomId);
    }
  });

  function resolveVote(room, roomId) {
    if (!room.vote?.isActive) return;

    const target = room.players.find(p => p.id === room.vote.targetId);
    const activeVoters = room.players.filter(p => p.isAlive && p.isConnected && p.id !== room.vote.targetId);
    
    let yesVotes = 0;
    Object.values(room.vote.votes).forEach(val => { if (val) yesVotes++ });

    const requiredVotes = Math.ceil(activeVoters.length * 0.6);
    const passed = yesVotes >= requiredVotes && yesVotes > 0;

    room.vote.isActive = false;

    if (passed && target) {
      target.isAlive = false;
      target.isConnected = false; // Kick them virtually
      io.to(roomId).emit('game:message', `🗳️ ${target.name} was KICKED by vote!`);
      logEvent('player_kicked', { roomId, target: target.name });
      
      const targetSocket = io.sockets.sockets.get(target.id);
      if (targetSocket) {
        targetSocket.emit('room:error', 'You were kicked from the room.');
        targetSocket.leave(roomId);
      }

      if (room.currentTurn === target.id) {
         room.currentTurn = getNextAliveTurn(room);
         room.turnIndex++;
      }

      const result = checkWinConditions(room);
      if (result) {
        room.gameState = 'ended';
        globalStats.totalGamesPlayed++;
        if (room.startedAt) globalStats.totalDurationsMs += (Date.now() - room.startedAt);
        io.to(roomId).emit('game:ended', result);
        rooms.delete(roomId);
        return;
      }
    } else {
      io.to(roomId).emit('game:message', `🗳️ Vote to kick ${target?.name} FAILED.`);
      logEvent('vote_result', { roomId, result: 'failed' });
    }

    room.vote = { isActive: false, targetId: null, initiatedBy: null, votes: {}, expiresAt: null };
    io.to(roomId).emit('room:updated', room);
  }

});


const PORT = process.env.PORT || 3005;
httpServer.listen(PORT, () => {
  console.log(`\n⚡ Word Chain Socket.IO server running on port ${PORT}\n`);
});
