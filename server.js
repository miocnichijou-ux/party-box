const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const os = require('os');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const PORT = process.env.PORT || 3000;
const app = express();
app.set('trust proxy', 1);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  pingInterval: 10000,
  pingTimeout: 25000
});

app.use(express.static(path.join(__dirname, 'public')));

// Load all 5 trilingual datasets
const DATA = {
  undercover: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/undercover.json'), 'utf8')),
  number_master: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/number_master.json'), 'utf8')),
  word_bomb: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/word_bomb.json'), 'utf8')),
  wavelength: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/wavelength.json'), 'utf8')),
  quiz_show: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/quiz_show.json'), 'utf8'))
};

const ALL_GAMES = ['undercover', 'number_master', 'word_bomb', 'wavelength', 'quiz_show'];
const QUIZ_CATS = ['anime', 'games', 'movies', 'celebs', 'music', 'geo'];

// ==========================================
// NETWORK, HEALTH & UTILITY HELPERS
// ==========================================
function getLanIps() {
  const ifaces = os.networkInterfaces();
  const candidates = [];
  for (const [name, addrs] of Object.entries(ifaces)) {
    for (const addr of addrs || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        let score = 0;
        const lower = name.toLowerCase();
        if (addr.address.startsWith('192.168.')) score += 50;
        else if (addr.address.startsWith('10.')) score += 35;
        else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(addr.address)) score += 20;

        if (/(wi-fi|wifi|wlan|ethernet|en0|eth0)/i.test(lower)) score += 30;
        if (/(vethernet|wsl|docker|virtual|vmware|vbox|hyper-v|tailscale|zerotier|loopback|utun)/i.test(lower)) score -= 60;
        candidates.push({ name, ip: addr.address, score });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates;
}

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    version: '5.0.0',
    uptime: Math.floor(process.uptime()),
    activeRooms: rooms.size
  });
});

app.get('/api/network', (req, res) => {
  const ips = getLanIps();
  res.json({
    port: PORT,
    defaultIp: ips.length ? ips[0].ip : 'localhost',
    ips: ips.map(({ name, ip }) => ({ name, ip }))
  });
});

app.get('/api/qr', async (req, res) => {
  const url = String(req.query.url || '');
  if (!url) return res.status(400).json({ error: 'Missing url' });
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: { dark: '#1C1917', light: '#FFFFFF' }
    });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/covers', (req, res) => {
  const exts = ['png', 'jpg', 'jpeg', 'webp'];
  const result = {};
  for (const g of ALL_GAMES) {
    for (const ext of exts) {
      const p = path.join(__dirname, 'public', 'assets', `${g}.${ext}`);
      if (fs.existsSync(p)) {
        result[g] = `/assets/${g}.${ext}`;
        break;
      }
    }
  }
  res.json(result);
});


app.get('/api/quiz/solo', (req, res) => {
  const rawCats = String(req.query.categories || 'all')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  let pool = DATA.quiz_show;
  if (!rawCats.includes('all') && rawCats.length > 0) {
    const filtered = pool.filter(q => rawCats.includes(q.cat));
    if (filtered.length) pool = filtered;
  }

  const limit = Math.min(pool.length, Math.max(1, Number(req.query.limit) || pool.length));
  const picked = shuffle(pool).slice(0, limit).map(raw => {
    const perm = shuffle([0, 1, 2, 3]);
    return {
      cat: raw.cat,
      q_zh: raw.q_zh, q_en: raw.q_en, q_ja: raw.q_ja,
      opts_zh: perm.map(i => raw.opts_zh[i]),
      opts_en: perm.map(i => raw.opts_en[i]),
      opts_ja: perm.map(i => raw.opts_ja[i]),
      correctIdx: perm.indexOf(raw.ans),
      note_zh: raw.note_zh, note_en: raw.note_en, note_ja: raw.note_ja
    };
  });

  res.json({ totalPool: pool.length, questions: picked });
});

app.get('/api/stats', (req, res) => {
  const wb = DATA.word_bomb;
  res.json({
    undercover: DATA.undercover.length,
    number_master: DATA.number_master.length,
    word_bomb: wb.pinyin.length + wb.kana.length + wb.category.length + wb.letter_cat.length,
    wavelength: DATA.wavelength.length,
    quiz_show: DATA.quiz_show.length
  });
});

// ==========================================
// ROOM STORAGE & HELPERS
// ==========================================
const rooms = new Map();
const socketToMeta = new Map();

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const VALID_LANGS = new Set(['zh', 'en', 'ja']);
const VALID_REACTIONS = new Set(['😂', '😱', '👏', '🔥', '💀', '🤯', '🎉', '👀']);

function cleanLang(l) {
  return VALID_LANGS.has(l) ? l : 'zh';
}

function generateRoomCode() {
  for (let i = 0; i < 100; i++) {
    let code = '';
    for (let j = 0; j < 4; j++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    if (!rooms.has(code)) return code;
  }
  return 'P' + Math.floor(100 + Math.random() * 900);
}

function defaultSettings(gameType) {
  if (gameType === 'undercover') return { undercoverCount: 'auto', mrWhite: 0, category: 'all' };
  if (gameType === 'number_master') return { rounds: 6, guessTime: 25, betting: true, category: 'all' };
  if (gameType === 'word_bomb') return { mode: 'category', trapMode: 'player_trap', turnTime: 10, rounds: 5 };
  if (gameType === 'wavelength') return { rounds: 6, category: 'all' };
  if (gameType === 'quiz_show') return { rounds: 10, answerTime: 18, doubleCard: true, finalDouble: true, categories: ['all'] };
  return {};
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeWord(w) {
  return String(w || '')
    .trim()
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\s\-_'".,!?，。！？・ー/()（）「」『』]/g, '');
}

function trapAllVariants(trap) {
  if (!trap) return [];
  if (typeof trap === 'string') return [normalizeWord(trap)].filter(Boolean);
  const list = [trap.zh, trap.en, trap.ja, ...(trap.aliases || [])];
  return Array.from(new Set(list.map(normalizeWord).filter(Boolean)));
}

function makeTrapObj(raw) {
  if (typeof raw === 'string') {
    const s = raw.trim().slice(0, 28);
    return { zh: s, en: s, ja: s, aliases: [] };
  }
  return {
    zh: String(raw.zh || raw.en || raw.ja || '').trim().slice(0, 28),
    en: String(raw.en || raw.zh || raw.ja || '').trim().slice(0, 28),
    ja: String(raw.ja || raw.en || raw.zh || '').trim().slice(0, 28),
    aliases: Array.isArray(raw.aliases) ? raw.aliases.slice(0, 8) : []
  };
}

function clearRoomTimer(room) {
  if (room && room.timer) {
    clearTimeout(room.timer);
    clearInterval(room.timer);
    room.timer = null;
  }
}

function pickUnused(pool, usedSet) {
  let available = pool.map((item, idx) => ({ item, idx })).filter(x => !usedSet.has(x.idx));
  if (available.length === 0) {
    usedSet.clear();
    available = pool.map((item, idx) => ({ item, idx }));
  }
  const chosen = available[Math.floor(Math.random() * available.length)];
  usedSet.add(chosen.idx);
  return chosen.item;
}

// ==========================================
// STATE SANITIZATION & BROADCAST
// ==========================================
function buildClientState(room, viewerId) {
  const base = {
    code: room.code,
    hostId: room.hostId,
    gameType: room.gameType,
    settings: room.settings,
    phase: room.phase,
    serverNow: Date.now(),
    players: room.players.map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      lang: p.lang || 'zh',
      connected: p.connected,
      score: p.score
    })),
    gameState: null
  };

  if (!room.gameState) return base;
  const gs = room.gameState;

  if (room.gameType === 'undercover') {
    const revealAll = gs.stage === 'GAME_OVER';
    const meRole = gs.roles[viewerId] || 'spectator';
    let myWord = null;
    if (meRole === 'civilian') myWord = gs.pair.civilian;
    else if (meRole === 'undercover') myWord = gs.pair.undercover;

    base.gameState = {
      stage: gs.stage,
      round: gs.round,
      aliveIds: gs.aliveIds,
      eliminated: gs.eliminated,
      firstSpeakerId: gs.firstSpeakerId,
      direction: gs.direction,
      myWord,
      isMrWhite: meRole === 'mr_white',
      isAlive: gs.aliveIds.includes(viewerId),
      votedIds: Object.keys(gs.votes),
      myVote: gs.votes[viewerId] || null,
      voteSummary: gs.stage === 'VOTE_RESULT' || gs.stage === 'MR_WHITE_GUESS' || gs.stage === 'GAME_OVER' ? gs.lastVoteSummary : null,
      mrWhiteGuessingId: gs.mrWhiteGuessingId || null,
      mrWhiteGuessText: gs.mrWhiteGuessText || '',
      winner: gs.winner || null,
      reveal: revealAll ? { pair: gs.pair, roles: gs.roles } : null
    };
  } else if (room.gameType === 'number_master') {
    const isResult = gs.stage === 'ROUND_RESULT' || gs.stage === 'GAME_OVER';
    base.gameState = {
      stage: gs.stage,
      round: gs.round,
      totalRounds: gs.totalRounds,
      question: {
        cat: gs.question.cat,
        q_zh: gs.question.q_zh, q_en: gs.question.q_en, q_ja: gs.question.q_ja,
        unit_zh: gs.question.unit_zh, unit_en: gs.question.unit_en, unit_ja: gs.question.unit_ja
      },
      phaseEndsAt: gs.phaseEndsAt,
      submittedGuessIds: Object.keys(gs.guesses),
      myGuess: gs.guesses[viewerId] !== undefined ? gs.guesses[viewerId] : null,
      betOptions: gs.stage === 'BETTING' || isResult ? gs.betOptions : [],
      submittedBetIds: Object.keys(gs.bets),
      myBet: gs.bets[viewerId] !== undefined ? gs.bets[viewerId] : null,
      betsByOption: isResult ? gs.betsByOption : null,
      result: isResult ? gs.roundResult : null,
      awards: gs.stage === 'GAME_OVER' ? gs.awards : null
    };
  } else if (room.gameType === 'word_bomb') {
    const isTrapMaster = gs.trapMasterId === viewerId;
    const isReveal = gs.stage === 'BOOM_RESULT' || gs.stage === 'GAME_OVER';
    base.gameState = {
      stage: gs.stage,
      round: gs.round,
      totalRounds: gs.totalRounds,
      mode: gs.mode,
      effectiveTrapMode: gs.effectiveTrapMode,
      trapMasterId: gs.trapMasterId,
      isTrapMaster,
      prompt: gs.prompt,
      suggestedTraps: isTrapMaster && gs.stage === 'SET_TRAPS' ? gs.suggestedTraps : null,
      lockedTraps: (isTrapMaster || isReveal) ? gs.lockedTraps : null,
      trapCount: gs.lockedTraps.length,
      turnOrder: gs.turnOrder,
      activePlayerId: gs.activePlayerId,
      turnEndsAt: gs.turnEndsAt,
      turnDuration: gs.turnDuration,
      passCount: gs.passCount,
      usedWords: gs.usedWords,
      boomInfo: isReveal ? gs.boomInfo : null
    };
  } else if (room.gameType === 'wavelength') {
    const isPsychic = gs.psychicId === viewerId;
    const isReveal = gs.stage === 'REVEAL' || gs.stage === 'GAME_OVER';
    base.gameState = {
      stage: gs.stage,
      round: gs.round,
      totalRounds: gs.totalRounds,
      psychicId: gs.psychicId,
      isPsychic,
      spectrum: gs.spectrum,
      clue: gs.clue,
      target: (isPsychic || isReveal) ? gs.target : null,
      submittedGuessIds: Object.keys(gs.guesses),
      myGuess: gs.guesses[viewerId] !== undefined ? gs.guesses[viewerId] : null,
      guesses: isReveal ? gs.guesses : null,
      roundResult: isReveal ? gs.roundResult : null,
      awards: gs.stage === 'GAME_OVER' ? gs.awards : null
    };
  } else if (room.gameType === 'quiz_show') {
    const isReveal = gs.stage === 'ANSWER_REVEAL' || gs.stage === 'GAME_OVER';
    const isQuestion = gs.stage === 'QUESTION' || isReveal;
    base.gameState = {
      stage: gs.stage,
      round: gs.round,
      totalRounds: gs.totalRounds,
      isFinalDouble: gs.isFinalDouble,
      category: gs.currentQ ? gs.currentQ.cat : 'anime',
      question: isQuestion && gs.currentQ ? {
        cat: gs.currentQ.cat,
        q_zh: gs.currentQ.q_zh, q_en: gs.currentQ.q_en, q_ja: gs.currentQ.q_ja,
        opts_zh: gs.currentQ.opts_zh, opts_en: gs.currentQ.opts_en, opts_ja: gs.currentQ.opts_ja
      } : null,
      phaseEndsAt: gs.phaseEndsAt,
      phaseDuration: gs.phaseDuration,
      canUseDouble: Boolean(room.settings.doubleCard && !gs.doubleUsed[viewerId]),
      myDoubleActive: Boolean(gs.doubleActive[viewerId]),
      doubleActiveIds: Object.keys(gs.doubleActive).filter(id => gs.doubleActive[id]),
      answeredIds: Object.keys(gs.answers),
      myAnswer: gs.answers[viewerId] ? gs.answers[viewerId].optIdx : null,
      streaks: gs.streaks,
      reveal: isReveal ? gs.roundResult : null,
      awards: gs.stage === 'GAME_OVER' ? gs.awards : null
    };
  }

  return base;
}

function broadcastRoom(room) {
  for (const p of room.players) {
    if (p.connected && p.socketId) {
      io.to(p.socketId).emit('room_update', buildClientState(room, p.id));
    }
  }
}

// ==========================================
// GAME 1: UNDERCOVER ENGINE
// ==========================================
function startUndercover(room) {
  clearRoomTimer(room);
  const players = room.players.filter(p => p.connected);
  const n = players.length;

  let pool = DATA.undercover;
  if (room.settings.category && room.settings.category !== 'all') {
    const filtered = pool.filter(x => x.cat === room.settings.category);
    if (filtered.length) pool = filtered;
  }
  const raw = pickUnused(pool, room.usedIds.undercover);
  const flip = Math.random() < 0.5;
  const pair = {
    civilian: { zh: flip ? raw.zh[1] : raw.zh[0], en: flip ? raw.en[1] : raw.en[0], ja: flip ? raw.ja[1] : raw.ja[0] },
    undercover: { zh: flip ? raw.zh[0] : raw.zh[1], en: flip ? raw.en[0] : raw.en[1], ja: flip ? raw.ja[0] : raw.ja[1] }
  };

  let uCount = room.settings.undercoverCount === 'auto'
    ? (n >= 6 ? 2 : 1)
    : Math.min(Number(room.settings.undercoverCount) || 1, Math.max(1, Math.floor((n - 1) / 2)));
  let wCount = room.settings.mrWhite ? (n >= 4 ? 1 : 0) : 0;
  if (uCount + wCount >= n - 1) { wCount = 0; uCount = 1; }

  const shuffledIds = shuffle(players.map(p => p.id));
  const roles = {};
  shuffledIds.forEach((id, idx) => {
    if (idx < uCount) roles[id] = 'undercover';
    else if (idx < uCount + wCount) roles[id] = 'mr_white';
    else roles[id] = 'civilian';
  });

  const nonWhite = shuffledIds.filter(id => roles[id] !== 'mr_white');
  const firstSpeakerId = nonWhite.length ? nonWhite[Math.floor(Math.random() * nonWhite.length)] : shuffledIds[0];

  room.phase = 'PLAYING';
  room.gameState = {
    stage: 'REVEAL_DISCUSS',
    round: 1,
    pair,
    roles,
    aliveIds: players.map(p => p.id),
    eliminated: [],
    firstSpeakerId,
    direction: Math.random() < 0.5 ? 'cw' : 'ccw',
    votes: {},
    lastVoteSummary: null,
    mrWhiteGuessingId: null,
    mrWhiteGuessText: '',
    winner: null
  };
  broadcastRoom(room);
}

function checkUndercoverWin(room) {
  const gs = room.gameState;
  const alive = gs.aliveIds;
  let c = 0, u = 0, w = 0;
  for (const id of alive) {
    if (gs.roles[id] === 'civilian') c++;
    else if (gs.roles[id] === 'undercover') u++;
    else if (gs.roles[id] === 'mr_white') w++;
  }
  if (u === 0 && w === 0) return 'civilians';
  if (c <= 1) return u > 0 ? 'undercover' : 'mr_white';
  if (u > 0 && u >= c && w === 0 && alive.length <= 2) return 'undercover';
  return null;
}

function tallyUndercoverVotes(room) {
  const gs = room.gameState;
  const counts = {};
  for (const id of gs.aliveIds) counts[id] = 0;
  const ballotList = [];
  for (const [voterId, targetId] of Object.entries(gs.votes)) {
    if (counts[targetId] !== undefined) counts[targetId]++;
    ballotList.push({ voterId, targetId });
  }

  let maxVotes = 0;
  for (const v of Object.values(counts)) if (v > maxVotes) maxVotes = v;
  const topIds = Object.keys(counts).filter(id => counts[id] === maxVotes && maxVotes > 0);
  const isTie = topIds.length !== 1;
  const eliminatedId = isTie ? null : topIds[0];
  let eliminatedRole = null;

  if (eliminatedId) {
    eliminatedRole = gs.roles[eliminatedId];
    gs.aliveIds = gs.aliveIds.filter(id => id !== eliminatedId);
    gs.eliminated.push({ id: eliminatedId, role: eliminatedRole, round: gs.round });
  }

  gs.lastVoteSummary = { counts, ballotList, isTie, eliminatedId, eliminatedRole };

  if (eliminatedRole === 'mr_white') {
    gs.stage = 'MR_WHITE_GUESS';
    gs.mrWhiteGuessingId = eliminatedId;
    gs.mrWhiteGuessText = '';
    broadcastRoom(room);
    return;
  }

  const winner = checkUndercoverWin(room);
  if (winner) {
    gs.winner = winner;
    gs.stage = 'GAME_OVER';
    for (const p of room.players) {
      const r = gs.roles[p.id];
      if (winner === 'civilians' && r === 'civilian') p.score += 2;
      if (winner === 'undercover' && r === 'undercover') p.score += 3;
      if (winner === 'mr_white' && r === 'mr_white') p.score += 4;
    }
  } else {
    gs.stage = 'VOTE_RESULT';
  }
  broadcastRoom(room);
}

// ==========================================
// GAME 2: NUMBER MASTER ENGINE
// ==========================================
function startNumberMaster(room) {
  clearRoomTimer(room);
  room.players.forEach(p => { p.score = 0; });
  room.phase = 'PLAYING';
  room.gameState = {
    stage: 'GUESSING',
    round: 0,
    totalRounds: Number(room.settings.rounds) || 6,
    question: null,
    phaseEndsAt: 0,
    guesses: {},
    betOptions: [],
    bets: {},
    betsByOption: {},
    roundResult: null,
    stats: {},
    awards: null
  };
  room.players.forEach(p => {
    room.gameState.stats[p.id] = { closestCount: 0, bullseyeCount: 0, betWins: 0 };
  });
  nextNumberMasterRound(room);
}

function nextNumberMasterRound(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  gs.round += 1;

  let pool = DATA.number_master;
  if (room.settings.category && room.settings.category !== 'all') {
    const filtered = pool.filter(x => x.cat === room.settings.category);
    if (filtered.length) pool = filtered;
  }
  gs.question = pickUnused(pool, room.usedIds.number_master);
  gs.stage = 'GUESSING';
  gs.guesses = {};
  gs.betOptions = [];
  gs.bets = {};
  gs.betsByOption = {};
  gs.roundResult = null;

  const durationMs = (Number(room.settings.guessTime) || 25) * 1000;
  gs.phaseEndsAt = Date.now() + durationMs;
  broadcastRoom(room);

  room.timer = setTimeout(() => finishNumberMasterGuessing(room), durationMs + 300);
}

function finishNumberMasterGuessing(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!gs || gs.stage !== 'GUESSING') return;

  const map = new Map();
  for (const [pid, val] of Object.entries(gs.guesses)) {
    if (!map.has(val)) map.set(val, []);
    map.get(val).push(pid);
  }
  const sortedVals = Array.from(map.keys()).sort((a, b) => a - b);
  gs.betOptions = [
    { key: 'ALL_TOO_HIGH', value: null, guesserIds: [] },
    ...sortedVals.map(v => ({ key: String(v), value: v, guesserIds: map.get(v) }))
  ];

  if (room.settings.betting && sortedVals.length > 0) {
    gs.stage = 'BETTING';
    const betMs = 18000;
    gs.phaseEndsAt = Date.now() + betMs;
    broadcastRoom(room);
    room.timer = setTimeout(() => scoreNumberMasterRound(room), betMs + 300);
  } else {
    scoreNumberMasterRound(room);
  }
}

function scoreNumberMasterRound(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!gs || (gs.stage !== 'BETTING' && gs.stage !== 'GUESSING')) return;

  const ans = gs.question.answer;
  const guessEntries = Object.entries(gs.guesses).map(([pid, val]) => ({
    playerId: pid, value: val, diff: Math.abs(val - ans)
  }));

  let minDiff = Infinity;
  for (const g of guessEntries) if (g.diff < minDiff) minDiff = g.diff;
  const closestIds = guessEntries.filter(g => g.diff === minDiff).map(g => g.playerId);

  const bullseyeThreshold = ans === 0 ? 0 : Math.abs(ans) * 0.05;
  const bullseyeIds = guessEntries.filter(g => g.diff <= bullseyeThreshold).map(g => g.playerId);

  const underOrEqual = gs.betOptions
    .filter(opt => opt.value !== null && opt.value <= ans)
    .sort((a, b) => b.value - a.value);
  const winningBetKey = underOrEqual.length > 0 ? underOrEqual[0].key : 'ALL_TOO_HIGH';

  const betsByOption = {};
  for (const [pid, key] of Object.entries(gs.bets)) {
    if (!betsByOption[key]) betsByOption[key] = [];
    betsByOption[key].push(pid);
  }
  gs.betsByOption = betsByOption;

  const betWinners = betsByOption[winningBetKey] || [];
  const totalBettors = Object.keys(gs.bets).length;
  const isSoloBet = betWinners.length === 1 && totalBettors >= 2;

  const breakdown = {};
  for (const p of room.players) {
    let delta = 0;
    const badges = [];
    if (closestIds.includes(p.id)) {
      delta += 3; badges.push('closest');
      if (gs.stats[p.id]) gs.stats[p.id].closestCount++;
    }
    if (bullseyeIds.includes(p.id)) {
      delta += 2; badges.push('bullseye');
      if (gs.stats[p.id]) gs.stats[p.id].bullseyeCount++;
    }
    if (betWinners.includes(p.id)) {
      delta += 2; badges.push('bet_win');
      if (gs.stats[p.id]) gs.stats[p.id].betWins++;
      if (isSoloBet) { delta += 2; badges.push('solo_bet'); }
    }
    p.score += delta;
    breakdown[p.id] = {
      guess: gs.guesses[p.id] !== undefined ? gs.guesses[p.id] : null,
      bet: gs.bets[p.id] || null,
      delta, badges
    };
  }

  gs.roundResult = {
    answer: ans,
    fact_zh: gs.question.fact_zh, fact_en: gs.question.fact_en, fact_ja: gs.question.fact_ja,
    closestIds, bullseyeIds, winningBetKey, betWinners, isSoloBet, breakdown
  };
  gs.stage = 'ROUND_RESULT';
  gs.phaseEndsAt = 0;
  broadcastRoom(room);
}

function finalizeNumberMaster(room) {
  const gs = room.gameState;
  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
  let bestCalculator = null, bestBettor = null;
  for (const p of room.players) {
    const st = gs.stats[p.id] || { closestCount: 0, bullseyeCount: 0, betWins: 0 };
    const calcScore = st.closestCount * 2 + st.bullseyeCount * 3;
    if (calcScore > 0 && (!bestCalculator || calcScore > bestCalculator.val)) bestCalculator = { playerId: p.id, val: calcScore };
    if (st.betWins > 0 && (!bestBettor || st.betWins > bestBettor.val)) bestBettor = { playerId: p.id, val: st.betWins };
  }
  gs.awards = { mvpId: sortedPlayers[0]?.id || null, calculatorId: bestCalculator?.playerId || null, bettorId: bestBettor?.playerId || null };
  gs.stage = 'GAME_OVER';
  broadcastRoom(room);
}

// ==========================================
// GAME 3: WORD BOMB ENGINE
// ==========================================
function startWordBomb(room) {
  clearRoomTimer(room);
  room.players.forEach(p => { p.score = 0; });
  room.phase = 'PLAYING';
  room.gameState = {
    stage: 'SET_TRAPS',
    round: 0,
    totalRounds: Number(room.settings.rounds) || 5,
    mode: room.settings.mode || 'category',
    effectiveTrapMode: room.settings.trapMode || 'player_trap',
    trapMasterIdx: -1,
    trapMasterId: null,
    prompt: null,
    suggestedTraps: [],
    lockedTraps: [],
    turnOrder: [],
    turnIndex: 0,
    activePlayerId: null,
    turnDuration: Number(room.settings.turnTime) || 10,
    turnEndsAt: 0,
    passCount: 0,
    usedWords: [],
    boomInfo: null
  };
  nextWordBombRound(room, false);
}

function nextWordBombRound(room, keepRoundNumber = false) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!keepRoundNumber) gs.round += 1;
  gs.passCount = 0;
  gs.usedWords = [];
  gs.boomInfo = null;
  gs.lockedTraps = [];

  const activePlayers = room.players.filter(p => p.connected);
  const mode = ['category', 'pinyin', 'kana', 'letter_cat'].includes(room.settings.mode) ? room.settings.mode : 'category';
  gs.mode = mode;

  if (!room.usedIds[`wb_${mode}`]) room.usedIds[`wb_${mode}`] = new Set();
  const rawPrompt = pickUnused(DATA.word_bomb[mode], room.usedIds[`wb_${mode}`]);

  if (mode === 'pinyin') {
    gs.prompt = { type: 'pinyin', main: rawPrompt.prompt, zh: `双字拼音缩写：${rawPrompt.prompt}`, en: `Chinese Pinyin Initials: ${rawPrompt.prompt}`, ja: `中国語ピンイン頭文字：${rawPrompt.prompt}` };
    gs.suggestedTraps = rawPrompt.traps.map(makeTrapObj);
  } else if (mode === 'kana') {
    gs.prompt = { type: 'kana', main: rawPrompt.kana, zh: rawPrompt.zh, en: rawPrompt.en, ja: rawPrompt.ja };
    gs.suggestedTraps = rawPrompt.traps.map(makeTrapObj);
  } else if (mode === 'category') {
    gs.prompt = { type: 'category', main: rawPrompt.zh, zh: rawPrompt.zh, en: rawPrompt.en, ja: rawPrompt.ja };
    gs.suggestedTraps = rawPrompt.traps.map(makeTrapObj);
  } else {
    gs.prompt = { type: 'letter_cat', main: rawPrompt.letter, zh: rawPrompt.zh, en: rawPrompt.en, ja: rawPrompt.ja };
    gs.suggestedTraps = rawPrompt.traps.map(makeTrapObj);
  }

  const wantHumanTrap = room.settings.trapMode === 'player_trap' && activePlayers.length >= 3;
  gs.effectiveTrapMode = room.settings.trapMode === 'typing_auto' ? 'typing_auto' : (wantHumanTrap ? 'player_trap' : 'typing_auto');

  if (wantHumanTrap) {
    if (!keepRoundNumber) gs.trapMasterIdx = (gs.trapMasterIdx + 1) % activePlayers.length;
    else if (gs.trapMasterIdx < 0 || gs.trapMasterIdx >= activePlayers.length) gs.trapMasterIdx = 0;
    gs.trapMasterId = activePlayers[gs.trapMasterIdx].id;
    gs.turnOrder = shuffle(activePlayers.filter(p => p.id !== gs.trapMasterId).map(p => p.id));
    gs.stage = 'SET_TRAPS';
    broadcastRoom(room);
  } else {
    gs.trapMasterId = null;
    gs.turnOrder = shuffle(activePlayers.map(p => p.id));
    gs.lockedTraps = shuffle(gs.suggestedTraps).slice(0, 2);
    beginWordBombPassing(room);
  }
}

function beginWordBombPassing(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  gs.stage = 'PASSING';
  gs.turnIndex = 0;
  gs.activePlayerId = gs.turnOrder[0];
  scheduleWordBombTurnTimer(room);
  broadcastRoom(room);
}

function scheduleWordBombTurnTimer(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  const sec = Math.max(5, gs.turnDuration - Math.floor(gs.passCount / 6));
  const ms = sec * 1000;
  gs.turnEndsAt = Date.now() + ms;
  room.timer = setTimeout(() => triggerWordBombBoom(room, gs.activePlayerId, 'TIMEOUT', null), ms + 150);
}

function triggerWordBombBoom(room, victimId, reason, triggeredTrap) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!gs || gs.stage !== 'PASSING') return;

  const roundPoints = {};
  for (const p of room.players) {
    let delta = 0;
    if (p.id === gs.trapMasterId) { if (reason === 'TRAP') delta = 2; }
    else if (gs.turnOrder.includes(p.id) && p.id !== victimId) delta = 1;
    p.score += delta;
    roundPoints[p.id] = delta;
  }

  gs.boomInfo = {
    victimId, reason,
    triggeredTrap: triggeredTrap ? makeTrapObj(triggeredTrap) : null,
    trapMasterId: gs.trapMasterId, roundPoints
  };
  gs.stage = 'BOOM_RESULT';
  gs.turnEndsAt = 0;
  broadcastRoom(room);
}

// ==========================================
// GAME 4: WAVELENGTH ENGINE (脑电波 / 波长)
// ==========================================
function startWavelength(room) {
  clearRoomTimer(room);
  room.players.forEach(p => { p.score = 0; });
  room.phase = 'PLAYING';
  room.gameState = {
    stage: 'CLUE_GIVING',
    round: 0,
    totalRounds: Number(room.settings.rounds) || 6,
    psychicIdx: -1,
    psychicId: null,
    spectrum: null,
    target: 50,
    clue: '',
    guesses: {},
    roundResult: null,
    stats: {},
    awards: null
  };
  room.players.forEach(p => {
    room.gameState.stats[p.id] = { bullseyes: 0, psychicPts: 0 };
  });
  nextWavelengthRound(room, false);
}

function nextWavelengthRound(room, rerollOnly = false) {
  clearRoomTimer(room);
  const gs = room.gameState;
  const active = room.players.filter(p => p.connected);
  if (!rerollOnly) {
    gs.round += 1;
    gs.psychicIdx = (gs.psychicIdx + 1) % active.length;
    gs.psychicId = active[gs.psychicIdx].id;
  }

  let pool = DATA.wavelength;
  if (room.settings.category && room.settings.category !== 'all') {
    const filtered = pool.filter(x => x.cat === room.settings.category);
    if (filtered.length) pool = filtered;
  }
  gs.spectrum = pickUnused(pool, room.usedIds.wavelength);
  gs.target = 10 + Math.floor(Math.random() * 81); // 10..90 so 4/3/2 zones always fit neatly on dial!
  gs.clue = '';
  gs.guesses = {};
  gs.roundResult = null;
  gs.stage = 'CLUE_GIVING';
  broadcastRoom(room);
}

function scoreWavelengthRound(room) {
  const gs = room.gameState;
  if (!gs || gs.stage !== 'GUESSING') return;

  const breakdown = {};
  let bestGuesserPts = 0;

  for (const p of room.players) {
    if (p.id === gs.psychicId) continue;
    const val = gs.guesses[p.id];
    if (val === undefined) {
      breakdown[p.id] = { guess: null, diff: null, pts: 0, zone: 'miss' };
      continue;
    }
    const diff = Math.abs(val - gs.target);
    let pts = 0, zone = 'miss';
    if (diff <= 4) { pts = 4; zone = 'bullseye'; if (gs.stats[p.id]) gs.stats[p.id].bullseyes++; }
    else if (diff <= 10) { pts = 3; zone = 'close'; }
    else if (diff <= 16) { pts = 2; zone = 'near'; }

    if (pts > bestGuesserPts) bestGuesserPts = pts;
    p.score += pts;
    breakdown[p.id] = { guess: val, diff, pts, zone };
  }

  // Psychic reward based on how well their clue resonated!
  let psychicPts = 0;
  if (bestGuesserPts === 4) psychicPts = 3;
  else if (bestGuesserPts === 3) psychicPts = 2;
  else if (bestGuesserPts === 2) psychicPts = 1;

  const psychic = room.players.find(p => p.id === gs.psychicId);
  if (psychic) {
    psychic.score += psychicPts;
    if (gs.stats[psychic.id]) gs.stats[psychic.id].psychicPts += psychicPts;
  }
  breakdown[gs.psychicId] = { guess: null, diff: null, pts: psychicPts, zone: 'psychic' };

  gs.roundResult = { target: gs.target, psychicPts, breakdown };
  gs.stage = 'REVEAL';
  broadcastRoom(room);
}

function finalizeWavelength(room) {
  const gs = room.gameState;
  const sorted = [...room.players].sort((a, b) => b.score - a.score);
  let bestTelepath = null, bestPsychic = null;
  for (const p of room.players) {
    const st = gs.stats[p.id] || { bullseyes: 0, psychicPts: 0 };
    if (st.bullseyes > 0 && (!bestTelepath || st.bullseyes > bestTelepath.val)) bestTelepath = { id: p.id, val: st.bullseyes };
    if (st.psychicPts > 0 && (!bestPsychic || st.psychicPts > bestPsychic.val)) bestPsychic = { id: p.id, val: st.psychicPts };
  }
  gs.awards = { mvpId: sorted[0]?.id || null, telepathId: bestTelepath?.id || null, psychicId: bestPsychic?.id || null };
  gs.stage = 'GAME_OVER';
  broadcastRoom(room);
}

// ==========================================
// GAME 5: QUIZ SHOW ENGINE (智力积分赛)
// ==========================================
function startQuizShow(room) {
  clearRoomTimer(room);
  room.players.forEach(p => { p.score = 0; });
  room.phase = 'PLAYING';
  room.gameState = {
    stage: 'CATEGORY_PREVIEW',
    round: 0,
    totalRounds: Number(room.settings.rounds) || 10,
    isFinalDouble: false,
    currentQ: null,
    phaseEndsAt: 0,
    phaseDuration: 5,
    questionStartedAt: 0,
    doubleUsed: {},
    doubleActive: {},
    answers: {},
    streaks: {},
    stats: {},
    roundResult: null,
    awards: null
  };
  room.players.forEach(p => {
    room.gameState.doubleUsed[p.id] = false;
    room.gameState.streaks[p.id] = 0;
    room.gameState.stats[p.id] = { correct: 0, maxStreak: 0, speedBonusSum: 0 };
  });
  nextQuizShowRound(room);
}

function nextQuizShowRound(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  gs.round += 1;
  gs.isFinalDouble = Boolean(room.settings.finalDouble && gs.round === gs.totalRounds && gs.totalRounds >= 3);
  gs.doubleActive = {};
  gs.answers = {};
  gs.roundResult = null;

  const selectedCats = Array.isArray(room.settings.categories) ? room.settings.categories : ['all'];
  let pool = DATA.quiz_show;
  if (!selectedCats.includes('all') && selectedCats.length > 0) {
    const filtered = pool.filter(q => selectedCats.includes(q.cat));
    if (filtered.length) pool = filtered;
  }

  const raw = pickUnused(pool, room.usedIds.quiz_show);
  // Shuffle the 4 options identically across zh/en/ja!
  const perm = shuffle([0, 1, 2, 3]);
  const correctIdx = perm.indexOf(raw.ans);

  gs.currentQ = {
    cat: raw.cat,
    q_zh: raw.q_zh, q_en: raw.q_en, q_ja: raw.q_ja,
    opts_zh: perm.map(i => raw.opts_zh[i]),
    opts_en: perm.map(i => raw.opts_en[i]),
    opts_ja: perm.map(i => raw.opts_ja[i]),
    correctIdx,
    note_zh: raw.note_zh, note_en: raw.note_en, note_ja: raw.note_ja
  };

  // If doubleCard is enabled and at least one player still has a double card (or it's final round hype), show Category Preview for 5.5s
  const anyoneHasDouble = room.settings.doubleCard && room.players.some(p => p.connected && !gs.doubleUsed[p.id]);
  if (anyoneHasDouble || gs.isFinalDouble) {
    gs.stage = 'CATEGORY_PREVIEW';
    gs.phaseDuration = 6;
    gs.phaseEndsAt = Date.now() + 6000;
    broadcastRoom(room);
    room.timer = setTimeout(() => startQuizQuestion(room), 6100);
  } else {
    startQuizQuestion(room);
  }
}

function startQuizQuestion(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!gs) return;
  const sec = Number(room.settings.answerTime) || 18;
  gs.stage = 'QUESTION';
  gs.phaseDuration = sec;
  gs.questionStartedAt = Date.now();
  gs.phaseEndsAt = gs.questionStartedAt + sec * 1000;
  broadcastRoom(room);
  room.timer = setTimeout(() => scoreQuizRound(room), sec * 1000 + 250);
}

function scoreQuizRound(room) {
  clearRoomTimer(room);
  const gs = room.gameState;
  if (!gs || gs.stage !== 'QUESTION') return;

  const totalMs = (gs.phaseDuration || 18) * 1000;
  const correctIdx = gs.currentQ.correctIdx;
  const breakdown = {};
  const optionPicks = [[], [], [], []];

  for (const p of room.players) {
    const ansObj = gs.answers[p.id];
    const usedDouble = Boolean(gs.doubleActive[p.id]);
    if (ansObj && ansObj.optIdx >= 0 && ansObj.optIdx <= 3) {
      optionPicks[ansObj.optIdx].push(p.id);
    }

    if (ansObj && ansObj.optIdx === correctIdx) {
      gs.streaks[p.id] = (gs.streaks[p.id] || 0) + 1;
      const streak = gs.streaks[p.id];
      const elapsed = Math.max(0, ansObj.timeMs - gs.questionStartedAt);
      const remainRatio = Math.max(0, Math.min(1, 1 - elapsed / totalMs));
      const speedBonus = Math.round(remainRatio * 50);
      const streakBonus = streak >= 2 ? Math.min(streak - 1, 3) * 25 : 0;
      let pts = 100 + speedBonus + streakBonus;
      if (usedDouble) pts *= 2;
      if (gs.isFinalDouble) pts *= 2;

      p.score += pts;
      if (gs.stats[p.id]) {
        gs.stats[p.id].correct += 1;
        if (streak > gs.stats[p.id].maxStreak) gs.stats[p.id].maxStreak = streak;
        gs.stats[p.id].speedBonusSum += speedBonus;
      }
      breakdown[p.id] = { optIdx: ansObj.optIdx, correct: true, pts, speedBonus, streak, usedDouble };
    } else {
      gs.streaks[p.id] = 0;
      breakdown[p.id] = { optIdx: ansObj ? ansObj.optIdx : null, correct: false, pts: 0, speedBonus: 0, streak: 0, usedDouble };
    }
  }

  gs.roundResult = {
    correctIdx,
    note_zh: gs.currentQ.note_zh,
    note_en: gs.currentQ.note_en,
    note_ja: gs.currentQ.note_ja,
    optionPicks,
    breakdown
  };
  gs.stage = 'ANSWER_REVEAL';
  gs.phaseEndsAt = 0;
  broadcastRoom(room);
}

function finalizeQuizShow(room) {
  const gs = room.gameState;
  const sorted = [...room.players].sort((a, b) => b.score - a.score);
  let fastest = null, streaker = null;
  for (const p of room.players) {
    const st = gs.stats[p.id] || { correct: 0, maxStreak: 0, speedBonusSum: 0 };
    if (st.speedBonusSum > 0 && (!fastest || st.speedBonusSum > fastest.val)) fastest = { id: p.id, val: st.speedBonusSum };
    if (st.maxStreak >= 2 && (!streaker || st.maxStreak > streaker.val)) streaker = { id: p.id, val: st.maxStreak };
  }
  gs.awards = {
    mvpId: sorted[0]?.id || null,
    fastestId: fastest?.id || null,
    streakerId: streaker?.id || null,
    maxStreakVal: streaker?.val || 0
  };
  gs.stage = 'GAME_OVER';
  broadcastRoom(room);
}

// ==========================================
// SOCKET.IO HANDLERS
// ==========================================
io.on('connection', (socket) => {
  socket.on('create_room', ({ playerId, name, avatar, color, lang, gameType, settings }, cb) => {
    const code = generateRoomCode();
    const gType = ALL_GAMES.includes(gameType) ? gameType : 'number_master';
    const room = {
      code,
      hostId: playerId,
      gameType: gType,
      settings: { ...defaultSettings(gType), ...(settings || {}) },
      phase: 'LOBBY',
      players: [{
        id: playerId,
        socketId: socket.id,
        name: String(name || 'Player').trim().slice(0, 16) || 'Player',
        avatar: avatar || 'fox',
        color: color || '#FDE68A',
        lang: cleanLang(lang),
        connected: true,
        score: 0
      }],
      gameState: null,
      timer: null,
      usedIds: { undercover: new Set(), number_master: new Set(), wavelength: new Set(), quiz_show: new Set() },
      lastActivity: Date.now()
    };
    rooms.set(code, room);
    socketToMeta.set(socket.id, { roomCode: code, playerId });
    socket.join(code);
    cb && cb({ ok: true, code });
    broadcastRoom(room);
  });

  socket.on('join_room', ({ code, playerId, name, avatar, color, lang }, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb && cb({ ok: false, error: 'ROOM_NOT_FOUND' });

    let player = room.players.find(p => p.id === playerId);
    if (player) {
      player.socketId = socket.id;
      player.connected = true;
      if (name) player.name = String(name).trim().slice(0, 16) || player.name;
      if (avatar) player.avatar = avatar;
      if (color) player.color = color;
      if (lang) player.lang = cleanLang(lang);
    } else {
      if (room.phase !== 'LOBBY') return cb && cb({ ok: false, error: 'GAME_IN_PROGRESS' });
      if (room.players.length >= 10) return cb && cb({ ok: false, error: 'ROOM_FULL' });
      player = {
        id: playerId,
        socketId: socket.id,
        name: String(name || 'Player').trim().slice(0, 16) || `Player ${room.players.length + 1}`,
        avatar: avatar || 'cat',
        color: color || '#BAE6FD',
        lang: cleanLang(lang),
        connected: true,
        score: 0
      };
      room.players.push(player);
    }

    room.lastActivity = Date.now();
    socketToMeta.set(socket.id, { roomCode: cleanCode, playerId });
    socket.join(cleanCode);
    cb && cb({ ok: true, code: cleanCode });
    broadcastRoom(room);
  });

  socket.on('rejoin_room', ({ code, playerId, lang }, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb && cb({ ok: false });
    const player = room.players.find(p => p.id === playerId);
    if (!player) return cb && cb({ ok: false });

    player.socketId = socket.id;
    player.connected = true;
    if (lang) player.lang = cleanLang(lang);
    room.lastActivity = Date.now();
    socketToMeta.set(socket.id, { roomCode: cleanCode, playerId });
    socket.join(cleanCode);
    cb && cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('set_lang', ({ lang }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room) return;
    const p = room.players.find(x => x.id === meta.playerId);
    if (!p) return;
    p.lang = cleanLang(lang);
    broadcastRoom(room);
  });

  socket.on('send_reaction', ({ emoji }) => {
    if (!VALID_REACTIONS.has(emoji)) return;
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room) return;
    const p = room.players.find(x => x.id === meta.playerId);
    if (!p) return;
    io.to(room.code).emit('reaction_burst', {
      emoji, senderName: p.name, senderAvatar: p.avatar, id: Math.random().toString(36).slice(2, 8)
    });
  });

  socket.on('transfer_host', ({ targetId }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId) return;
    const target = room.players.find(p => p.id === targetId && p.connected);
    if (!target) return;
    room.hostId = target.id;
    broadcastRoom(room);
  });

  socket.on('update_settings', ({ gameType, settings }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId) return;
    if (gameType && ALL_GAMES.includes(gameType) && gameType !== room.gameType) {
      room.gameType = gameType;
      room.settings = { ...defaultSettings(gameType), ...(settings || {}) };
    } else if (settings) {
      room.settings = { ...room.settings, ...settings };
    }
    broadcastRoom(room);
  });

  socket.on('kick_player', ({ targetId }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || targetId === room.hostId) return;
    const target = room.players.find(p => p.id === targetId);
    if (target && target.socketId) {
      io.to(target.socketId).emit('kicked');
      socketToMeta.delete(target.socketId);
    }
    room.players = room.players.filter(p => p.id !== targetId);
    broadcastRoom(room);
  });

  socket.on('leave_room', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    socketToMeta.delete(socket.id);
    socket.leave(meta.roomCode);
    if (!room) return;

    room.players = room.players.filter(p => p.id !== meta.playerId);
    if (room.players.length === 0) {
      clearRoomTimer(room);
      rooms.delete(room.code);
      return;
    }
    if (room.hostId === meta.playerId) {
      const nextHost = room.players.find(p => p.connected) || room.players[0];
      room.hostId = nextHost.id;
    }
    broadcastRoom(room);
  });

  socket.on('back_to_lobby', ({ nextGameType } = {}) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId) return;
    clearRoomTimer(room);
    room.phase = 'LOBBY';
    room.gameState = null;
    if (nextGameType && ALL_GAMES.includes(nextGameType)) {
      room.gameType = nextGameType;
      room.settings = defaultSettings(nextGameType);
    }
    broadcastRoom(room);
  });

  socket.on('start_game', (cb) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId) return;

    const connectedCount = room.players.filter(p => p.connected).length;
    const minNeeded = room.gameType === 'undercover' ? 3 : 2;
    if (connectedCount < minNeeded) {
      return cb && cb({ ok: false, error: 'NOT_ENOUGH_PLAYERS', minNeeded });
    }

    if (room.gameType === 'undercover') startUndercover(room);
    else if (room.gameType === 'number_master') startNumberMaster(room);
    else if (room.gameType === 'word_bomb') startWordBomb(room);
    else if (room.gameType === 'wavelength') startWavelength(room);
    else if (room.gameType === 'quiz_show') startQuizShow(room);
    cb && cb({ ok: true });
  });

  // --- UNDERCOVER EVENTS ---
  socket.on('uc_redraw', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'undercover') return;
    startUndercover(room);
  });

  socket.on('uc_start_vote', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'undercover') return;
    if (room.gameState.stage !== 'REVEAL_DISCUSS') return;
    room.gameState.stage = 'VOTING';
    room.gameState.votes = {};
    broadcastRoom(room);
  });

  socket.on('uc_cast_vote', ({ targetId }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'undercover' || room.gameState.stage !== 'VOTING') return;
    const gs = room.gameState;
    if (!gs.aliveIds.includes(meta.playerId) || !gs.aliveIds.includes(targetId) || targetId === meta.playerId) return;

    gs.votes[meta.playerId] = targetId;
    const connectedAlive = gs.aliveIds.filter(id => room.players.find(p => p.id === id)?.connected);
    if (connectedAlive.every(id => gs.votes[id])) tallyUndercoverVotes(room);
    else broadcastRoom(room);
  });

  socket.on('uc_force_tally', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'undercover') return;
    if (room.gameState.stage === 'VOTING') tallyUndercoverVotes(room);
  });

  socket.on('uc_mr_white_submit', ({ guess }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'undercover' || room.gameState.stage !== 'MR_WHITE_GUESS') return;
    if (room.gameState.mrWhiteGuessingId !== meta.playerId) return;
    room.gameState.mrWhiteGuessText = String(guess || '').trim().slice(0, 30);
    broadcastRoom(room);
  });

  socket.on('uc_mr_white_judge', ({ correct }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'undercover') return;
    const gs = room.gameState;
    if (gs.stage !== 'MR_WHITE_GUESS') return;

    if (correct) {
      gs.winner = 'mr_white';
      gs.stage = 'GAME_OVER';
      const p = room.players.find(x => x.id === gs.mrWhiteGuessingId);
      if (p) p.score += 4;
    } else {
      const winner = checkUndercoverWin(room);
      if (winner) {
        gs.winner = winner;
        gs.stage = 'GAME_OVER';
        for (const p of room.players) {
          const r = gs.roles[p.id];
          if (winner === 'civilians' && r === 'civilian') p.score += 2;
          if (winner === 'undercover' && r === 'undercover') p.score += 3;
        }
      } else gs.stage = 'VOTE_RESULT';
    }
    broadcastRoom(room);
  });

  socket.on('uc_next_round', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'undercover') return;
    const gs = room.gameState;
    if (gs.stage !== 'VOTE_RESULT') return;
    gs.round += 1;
    gs.stage = 'REVEAL_DISCUSS';
    gs.votes = {};
    gs.firstSpeakerId = gs.aliveIds[Math.floor(Math.random() * gs.aliveIds.length)];
    broadcastRoom(room);
  });

  // --- NUMBER MASTER EVENTS ---
  socket.on('nm_submit_guess', ({ value }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'number_master' || room.gameState.stage !== 'GUESSING') return;
    const num = Number(value);
    if (!Number.isFinite(num)) return;

    room.gameState.guesses[meta.playerId] = num;
    const connected = room.players.filter(p => p.connected);
    if (connected.every(p => room.gameState.guesses[p.id] !== undefined)) finishNumberMasterGuessing(room);
    else broadcastRoom(room);
  });

  socket.on('nm_submit_bet', ({ optionKey }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'number_master' || room.gameState.stage !== 'BETTING') return;
    if (!room.gameState.betOptions.some(o => o.key === optionKey)) return;

    room.gameState.bets[meta.playerId] = optionKey;
    const connected = room.players.filter(p => p.connected);
    if (connected.every(p => room.gameState.bets[p.id] !== undefined)) scoreNumberMasterRound(room);
    else broadcastRoom(room);
  });

  socket.on('nm_skip_timer', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'number_master') return;
    if (room.gameState.stage === 'GUESSING') finishNumberMasterGuessing(room);
    else if (room.gameState.stage === 'BETTING') scoreNumberMasterRound(room);
  });

  socket.on('nm_next', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'number_master') return;
    if (room.gameState.stage !== 'ROUND_RESULT') return;
    if (room.gameState.round >= room.gameState.totalRounds) finalizeNumberMaster(room);
    else nextNumberMasterRound(room);
  });

  // --- WORD BOMB EVENTS ---
  socket.on('wb_skip_prompt', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'word_bomb') return;
    if (room.gameState.stage === 'SET_TRAPS' || (room.gameState.stage === 'PASSING' && room.gameState.passCount === 0)) {
      nextWordBombRound(room, true);
    }
  });

  socket.on('wb_lock_traps', ({ traps }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'word_bomb' || room.gameState.stage !== 'SET_TRAPS') return;
    if (room.gameState.trapMasterId !== meta.playerId) return;

    const gs = room.gameState;
    const cleaned = [];
    for (const raw of (Array.isArray(traps) ? traps : []).slice(0, 3)) {
      const candidate = makeTrapObj(raw);
      const norm = normalizeWord(candidate.zh || candidate.en || candidate.ja);
      if (!norm) continue;
      const matched = (gs.suggestedTraps || []).find(st => trapAllVariants(st).includes(norm));
      cleaned.push(matched || candidate);
    }
    if (cleaned.length === 0) return;

    gs.lockedTraps = cleaned;
    beginWordBombPassing(room);
  });

  socket.on('wb_pass', ({ word } = {}, cb) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'word_bomb' || room.gameState.stage !== 'PASSING') return;
    const gs = room.gameState;
    if (gs.activePlayerId !== meta.playerId) return;

    if (gs.effectiveTrapMode === 'typing_auto') {
      const clean = String(word || '').trim().slice(0, 28);
      const norm = normalizeWord(clean);
      if (!norm) return cb && cb({ ok: false, error: 'EMPTY_WORD' });

      const matchedConcept = (gs.suggestedTraps || []).find(st => trapAllVariants(st).includes(norm));
      const isDup = gs.usedWords.some(u => {
        const uNorm = normalizeWord(u.word);
        if (uNorm === norm) return true;
        if (matchedConcept && trapAllVariants(matchedConcept).includes(uNorm)) return true;
        return false;
      });
      if (isDup) return cb && cb({ ok: false, error: 'DUPLICATE_WORD' });

      const hitTrap = gs.lockedTraps.find(tr => trapAllVariants(tr).includes(norm));
      gs.usedWords.push({ playerId: meta.playerId, word: clean });
      if (hitTrap) {
        cb && cb({ ok: true, boom: true });
        triggerWordBombBoom(room, meta.playerId, 'TRAP', hitTrap);
        return;
      }
    }

    gs.passCount += 1;
    gs.turnIndex = (gs.turnIndex + 1) % gs.turnOrder.length;
    gs.activePlayerId = gs.turnOrder[gs.turnIndex];
    scheduleWordBombTurnTimer(room);
    cb && cb({ ok: true });
    broadcastRoom(room);
  });

  socket.on('wb_detonate', ({ trapIdx }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'word_bomb' || room.gameState.stage !== 'PASSING') return;
    const gs = room.gameState;
    if (gs.trapMasterId !== meta.playerId) return;

    const chosen = gs.lockedTraps[Number(trapIdx)] || gs.lockedTraps[0] || makeTrapObj('💣');
    triggerWordBombBoom(room, gs.activePlayerId, 'TRAP', chosen);
  });

  socket.on('wb_next', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'word_bomb') return;
    const gs = room.gameState;
    if (gs.stage !== 'BOOM_RESULT') return;
    if (gs.round >= gs.totalRounds) { gs.stage = 'GAME_OVER'; broadcastRoom(room); }
    else nextWordBombRound(room, false);
  });

  // --- WAVELENGTH EVENTS ---
  socket.on('wl_reroll', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'wavelength' || room.gameState.stage !== 'CLUE_GIVING') return;
    if (meta.playerId !== room.gameState.psychicId && meta.playerId !== room.hostId) return;
    nextWavelengthRound(room, true);
  });

  socket.on('wl_clue_ready', ({ clue } = {}) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'wavelength' || room.gameState.stage !== 'CLUE_GIVING') return;
    if (meta.playerId !== room.gameState.psychicId && meta.playerId !== room.hostId) return;
    room.gameState.clue = String(clue || '').trim().slice(0, 48);
    room.gameState.stage = 'GUESSING';
    broadcastRoom(room);
  });

  socket.on('wl_submit_guess', ({ value }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'wavelength' || room.gameState.stage !== 'GUESSING') return;
    const gs = room.gameState;
    if (meta.playerId === gs.psychicId) return;
    const v = Math.max(0, Math.min(100, Math.round(Number(value))));
    if (!Number.isFinite(v)) return;

    gs.guesses[meta.playerId] = v;
    const guessers = room.players.filter(p => p.connected && p.id !== gs.psychicId);
    if (guessers.length > 0 && guessers.every(p => gs.guesses[p.id] !== undefined)) {
      scoreWavelengthRound(room);
    } else {
      broadcastRoom(room);
    }
  });

  socket.on('wl_force_reveal', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'wavelength' || room.gameState.stage !== 'GUESSING') return;
    if (meta.playerId !== room.hostId && meta.playerId !== room.gameState.psychicId) return;
    scoreWavelengthRound(room);
  });

  socket.on('wl_next', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'wavelength') return;
    if (room.gameState.stage !== 'REVEAL') return;
    if (room.gameState.round >= room.gameState.totalRounds) finalizeWavelength(room);
    else nextWavelengthRound(room, false);
  });

  // --- QUIZ SHOW EVENTS ---
  socket.on('qs_use_double', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'quiz_show' || room.gameState.stage !== 'CATEGORY_PREVIEW') return;
    const gs = room.gameState;
    if (!room.settings.doubleCard || gs.doubleUsed[meta.playerId]) return;
    gs.doubleUsed[meta.playerId] = true;
    gs.doubleActive[meta.playerId] = true;
    broadcastRoom(room);
  });

  socket.on('qs_skip_phase', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'quiz_show') return;
    if (room.gameState.stage === 'CATEGORY_PREVIEW') startQuizQuestion(room);
    else if (room.gameState.stage === 'QUESTION') scoreQuizRound(room);
  });

  socket.on('qs_answer', ({ optIdx }) => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.gameType !== 'quiz_show' || room.gameState.stage !== 'QUESTION') return;
    const gs = room.gameState;
    if (gs.answers[meta.playerId]) return; // lock first choice
    const idx = Number(optIdx);
    if (idx < 0 || idx > 3) return;

    gs.answers[meta.playerId] = { optIdx: idx, timeMs: Date.now() };
    const connected = room.players.filter(p => p.connected);
    if (connected.every(p => gs.answers[p.id])) scoreQuizRound(room);
    else broadcastRoom(room);
  });

  socket.on('qs_next', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    const room = rooms.get(meta.roomCode);
    if (!room || room.hostId !== meta.playerId || room.gameType !== 'quiz_show') return;
    if (room.gameState.stage !== 'ANSWER_REVEAL') return;
    if (room.gameState.round >= room.gameState.totalRounds) finalizeQuizShow(room);
    else nextQuizShowRound(room);
  });

  // --- DISCONNECT ---
  socket.on('disconnect', () => {
    const meta = socketToMeta.get(socket.id);
    if (!meta) return;
    socketToMeta.delete(socket.id);
    const room = rooms.get(meta.roomCode);
    if (!room) return;
    const p = room.players.find(x => x.id === meta.playerId);
    if (p && p.socketId === socket.id) {
      p.connected = false;
      room.lastActivity = Date.now();
      broadcastRoom(room);
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const anyConnected = room.players.some(p => p.connected);
    if (!anyConnected && now - room.lastActivity > 20 * 60 * 1000) {
      clearRoomTimer(room);
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000);

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLanIps();
  const wb = DATA.word_bomb;
  console.log('\n=============================================================');
  console.log('  🎲 Party Box v5 破冰桌游 (5合1 中/英/日三语云端版) 已启动!');
  console.log('=============================================================');
  console.log(`  Port: ${PORT}  |  Health: /health`);
  console.log(`  本机访问 / Local:   http://localhost:${PORT}`);
  if (ips.length) {
    ips.forEach((item, i) => {
      console.log(`  局域网 ${i === 0 ? '(推荐)' : '      '} / LAN: http://${item.ip}:${PORT}  [${item.name}]`);
    });
  }
  console.log('-------------------------------------------------------------');
  console.log(`  脑电波 ${DATA.wavelength.length}组 | 智力赛 ${DATA.quiz_show.length}题 | 估数字 ${DATA.number_master.length}题 | 卧底 ${DATA.undercover.length}组 | 雷区 ${wb.category.length + wb.pinyin.length + wb.kana.length + wb.letter_cat.length}题`);
  console.log('=============================================================\n');
});
