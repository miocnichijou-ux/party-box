(() => {
  const socket = io();
  const Ico = window.Icons;
  const Av = window.Avatars;
  const Hero = window.Heroes;

  const REACTIONS = ['😂', '😱', '👏', '🔥', '💀', '🤯'];
  const LANG_SHORT = { zh: '中', en: 'EN', ja: '日' };

  function storeGet(k) {
    try { return localStorage.getItem(k); } catch (_) { return null; }
  }
  function storeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }

  let playerId = storeGet('pb_pid');
  if (!playerId) {
    playerId = 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    storeSet('pb_pid', playerId);
  }

  // Bulletproof language priority:
  // 1) User's explicit previous choice (NEVER overwritten by QR links or joins)
  // 2) Invite URL ?lang=zh|en|ja hint (fixes English-OS iPhone scanning a Chinese host's QR!)
  // 3) Saved non-explicit pb_lang
  // 4) Browser navigator.language fallback
  function detectInitialLang() {
    const valid = ['zh', 'en', 'ja'];
    const explicit = storeGet('pb_lang_explicit') === '1';
    const saved = storeGet('pb_lang');
    if (explicit && saved && valid.includes(saved)) return saved;

    const urlLang = (new URLSearchParams(location.search).get('lang') || '').trim().toLowerCase();
    if (urlLang && valid.includes(urlLang)) {
      storeSet('pb_lang', urlLang);
      return urlLang;
    }

    if (saved && valid.includes(saved)) return saved;
    const nav = (navigator.language || '').toLowerCase();
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('zh')) return 'zh';
    return 'en';
  }

  let lang = detectInitialLang();
  let theme = storeGet('pb_theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#121118' : '#F6F4EE');
  }
  applyTheme();

  function applyLang(nextLang, isExplicit = true) {
    if (!['zh', 'en', 'ja'].includes(nextLang)) return;
    lang = nextLang;
    storeSet('pb_lang', lang);
    if (isExplicit) storeSet('pb_lang_explicit', '1');
    document.documentElement.lang = lang === 'ja' ? 'ja' : lang === 'en' ? 'en' : 'zh-CN';
    if (lang !== 'zh' && Array.isArray(setupSettings?.categories)) {
      const cleaned = setupSettings.categories.filter(c => c !== 'history' && c !== 'poetry');
      setupSettings.categories = cleaned.length ? cleaned : ['all'];
    }
    if (room) socket.emit('set_lang', { lang });
  }
  document.documentElement.lang = lang === 'ja' ? 'ja' : lang === 'en' ? 'en' : 'zh-CN';

  let showUcBridge = storeGet('pb_uc_bridge') === '1';
  const randHero = Hero.LIST[Math.floor(Math.random() * Hero.LIST.length)];
  const savedHeroId = Hero.normalizeId(storeGet('pb_hero') || storeGet('pb_avatar') || randHero.id);
  const initHero = Hero.get(savedHeroId);
  let profile = {
    heroId: initHero.id,
    avatar: initHero.id,
    color: initHero.color
  };
  let quickJoinMeta = { gameType: 'quiz_show', heroSkills: true, takenHeroes: [] };

  let view = 'HOME'; // HOME | SETUP | QUICK_JOIN | ROOM | SOLO_QUIZ
  let quizPlayMode = 'multi'; // 'multi' | 'solo'
  let soloFormat = 'survival'; // 'survival' | 'sprint'
  let soloState = null;
  let selectedGame = 'quiz_show';
  let setupSettings = {};
  let quickJoinCode = '';
  let room = null;
  let serverOffset = 0;
  let networkInfo = { port: 3000, defaultIp: location.hostname, ips: [] };
  let chosenIp = '';
  let qrCache = {};
  let qrCollapsed = false;
  let statsInfo = { undercover: 144, number_master: 112, word_bomb: 220, wavelength: 120, quiz_show: 720, quiz_show_global: 560 };
  let wasDisconnected = false;
  let isDraggingDial = false;
  let prevScores = {};

  const drafts = {
    joinCode: '',
    ucVote: null,
    mrWhiteGuess: '',
    nmGuess: '',
    wbSelectedTraps: [],
    wbCustomTrap: '',
    wbWord: '',
    wlClue: '',
    wlDial: 50,
    lastPhaseKey: ''
  };

  let lastBeepSec = -1;
  let lastStageSoundKey = '';
  let lastReactTime = 0;

  const $app = document.getElementById('app');
  const $btnHome = document.getElementById('btn-home');
  const $navBrandIcon = document.getElementById('nav-brand-icon');
  const $navBrandText = document.getElementById('nav-brand-text');
  const $navCrumb = document.getElementById('nav-crumb');
  const $navCrumbText = document.getElementById('nav-crumb-text');
  const $connDot = document.getElementById('conn-dot');
  const $btnHostLobby = document.getElementById('btn-host-lobby');
  const $btnRules = document.getElementById('btn-rules');
  const $btnTheme = document.getElementById('btn-theme');
  const $btnSound = document.getElementById('btn-sound');
  const $btnLang = document.getElementById('btn-lang');
  const $navLangIcon = document.getElementById('nav-lang-icon');
  const $navLangText = document.getElementById('nav-lang-text');
  const $navLangChev = document.getElementById('nav-lang-chev');
  const $langDropdown = document.getElementById('lang-dropdown');
  const $modalOverlay = document.getElementById('modal-overlay');
  const $modalTitle = document.getElementById('modal-title');
  const $modalBody = document.getElementById('modal-body');
  const $modalClose = document.getElementById('modal-close');
  const $toastContainer = document.getElementById('toast-container');
  const $reactionLayer = document.getElementById('reaction-layer');

  function avHtml(raw, size = 34) {
    return Av.render(raw, size);
  }
  function avEmoji(raw) {
    return Av.renderPlainEmoji(raw);
  }
  function playerHeroId(p) {
    return Hero.normalizeId(p?.heroId || p?.avatar || 'fox');
  }
  function playerName(p) {
    if (!p) return '';
    return Hero.getName(playerHeroId(p), lang);
  }
  function myHeroId() {
    if (room) {
      const me = getPlayer(playerId);
      if (me) return playerHeroId(me);
    }
    return profile.heroId;
  }
  function formatHeroTag(ht) {
    if (!ht || !ht.key) return '';
    const v = t('ht_' + ht.key);
    if (typeof v === 'function') return v(ht.val);
    return v;
  }

  function t(key) {
    return (window.I18N[lang] && window.I18N[lang][key] !== undefined) ? window.I18N[lang][key] : key;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2200);
  }

  function saveProfile() {
    const h = Hero.get(profile.heroId);
    profile.heroId = h.id;
    profile.avatar = h.id;
    profile.color = h.color;
    storeSet('pb_hero', h.id);
    storeSet('pb_avatar', h.id);
    storeSet('pb_color', h.color);
  }

  function defaultSettingsFor(gameType) {
    if (gameType === 'undercover') return { undercoverCount: 'auto', mrWhite: 0, category: 'all' };
    if (gameType === 'number_master') return { rounds: 6, guessTime: 25, betting: true, heroSkills: true, category: 'all' };
    if (gameType === 'wavelength') return { rounds: 6, category: 'all' };
    if (gameType === 'quiz_show') return { rounds: 10, answerTime: 18, doubleCard: true, finalDouble: true, heroSkills: true, categories: ['all'] };
    return { mode: 'category', trapMode: 'player_trap', turnTime: 10, rounds: 5 };
  }

  function getPlayer(id) {
    return room?.players?.find(p => p.id === id) || null;
  }

  function isMixedLanguageRoom() {
    if (!room || !room.players) return false;
    const langs = new Set(room.players.filter(p => p.connected).map(p => p.lang || 'zh'));
    return langs.size > 1;
  }

  function formatNum(n) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return '-';
    const loc = lang === 'ja' ? 'ja-JP' : lang === 'zh' ? 'zh-CN' : 'en-US';
    return Number(n).toLocaleString(loc);
  }

  function trapMainText(trap) {
    if (!trap) return '';
    if (typeof trap === 'string') return trap;
    return trap[lang] || trap.en || trap.zh || trap.ja || '';
  }

  function trapOtherText(trap) {
    if (!trap || typeof trap === 'string') return '';
    const main = trapMainText(trap);
    const others = ['zh', 'ja', 'en']
      .filter(l => l !== lang)
      .map(l => trap[l])
      .filter(v => v && v !== main);
    return Array.from(new Set(others)).join(' · ');
  }

  function trapKey(trap) {
    if (!trap) return '';
    if (typeof trap === 'string') return trap.trim().toLowerCase();
    return `${trap.zh || ''}|${trap.en || ''}|${trap.ja || ''}`.toLowerCase();
  }

  function spawnReactionFloat(emoji, senderName, senderAvatar) {
    const el = document.createElement('div');
    el.className = 'float-react';
    const leftPct = 12 + Math.random() * 68;
    el.style.left = leftPct + '%';
    el.innerHTML = `<span class="fr-emoji">${esc(emoji)}</span>${avHtml(senderAvatar, 22)}<span>${esc(senderName || '')}</span>`;
    $reactionLayer.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function renderReactionBar() {
    return `
      <div class="reaction-bar" title="${esc(t('reactPrompt'))}">
        ${REACTIONS.map(em => `<button type="button" class="react-btn" data-react="${em}">${em}</button>`).join('')}
      </div>
    `;
  }

  function bindReactionButtons() {
    $app.querySelectorAll('[data-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastReactTime < 450) return;
        lastReactTime = now;
        window.SoundFX.click();
        socket.emit('send_reaction', { emoji: btn.dataset.react });
      });
    });
  }

  // ==========================================
  // TOPBAR, THEME, LANGUAGE DROPDOWN & MODAL
  // ==========================================
  function updateTopbar() {
    $navBrandIcon.innerHTML = Ico.get('dice', 17);
    $navBrandText.textContent = t('brand');
    $btnHostLobby.innerHTML = Ico.get('home', 16);
    $btnHostLobby.title = t('backLobby');
    $btnRules.innerHTML = Ico.get('book', 16);
    $btnRules.title = t('rules');
    $btnTheme.innerHTML = theme === 'dark' ? Ico.get('sun', 16) : Ico.get('moon', 16);
    $btnTheme.title = theme === 'dark' ? t('themeLight') : t('themeDark');
    $btnSound.innerHTML = window.SoundFX.isMuted() ? Ico.get('volumeOff', 16) : Ico.get('volume', 16);
    $navLangIcon.innerHTML = Ico.get('globe', 15);
    $navLangText.textContent = t('langShortBtn');
    $navLangChev.innerHTML = Ico.get('chevronDown', 13);
    $modalClose.innerHTML = Ico.get('close', 16);

    $langDropdown.querySelectorAll('.lang-item').forEach(item => {
      const isAct = item.dataset.setLang === lang;
      item.classList.toggle('active', isAct);
      const tick = item.querySelector('.lang-tick');
      if (tick) tick.innerHTML = isAct ? Ico.get('check', 14) : '';
    });

    const activeGameType = room ? room.gameType : (view === 'SOLO_QUIZ' ? 'quiz_show' : (view === 'SETUP' ? selectedGame : null));
    document.body.classList.toggle('in-subview', Boolean(activeGameType || view === 'QUICK_JOIN'));

    if (activeGameType) {
      const g = window.I18N[lang].games[activeGameType];
      $navCrumbText.textContent = view === 'SOLO_QUIZ' ? t('soloCrumb') : (room ? `${room.code} · ${g.name}` : g.name);
      $navCrumb.classList.remove('hidden');
      $btnRules.classList.remove('hidden');
    } else {
      $navCrumb.classList.add('hidden');
      $btnRules.classList.add('hidden');
    }

    const showHostLobby = Boolean(room && room.phase === 'PLAYING' && room.hostId === playerId);
    $btnHostLobby.classList.toggle('hidden', !showHostLobby);
  }

  $btnLang.addEventListener('click', (e) => {
    e.stopPropagation();
    window.SoundFX.click();
    const open = $langDropdown.classList.toggle('hidden');
    $btnLang.setAttribute('aria-expanded', String(!open));
  });

  $langDropdown.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = btn.dataset.setLang;
      if (['zh', 'en', 'ja'].includes(next)) {
        applyLang(next, true);
        window.SoundFX.pop();
        $langDropdown.classList.add('hidden');
        render();
      }
    });
  });

  document.addEventListener('click', () => {
    $langDropdown.classList.add('hidden');
    $btnLang.setAttribute('aria-expanded', 'false');
  });

  $btnTheme.addEventListener('click', () => {
    window.SoundFX.click();
    theme = theme === 'dark' ? 'light' : 'dark';
    storeSet('pb_theme', theme);
    applyTheme();
    updateTopbar();
  });

  $btnSound.addEventListener('click', () => {
    window.SoundFX.toggleMute();
    updateTopbar();
  });

  $btnHostLobby.addEventListener('click', () => {
    window.SoundFX.click();
    if (confirm(t('hostLobbyConfirm'))) {
      socket.emit('back_to_lobby');
    }
  });

  $btnHome.addEventListener('click', () => {
    window.SoundFX.click();
    if (view === 'SOLO_QUIZ' && soloState) {
      if (soloState.stage !== 'GAME_OVER' && !confirm(t('soloExitConfirm'))) return;
      clearSoloTimer();
      soloState = null;
      view = 'HOME';
      render();
      return;
    }
    if (room) {
      const msg = lang === 'ja' ? '現在のルームを退出してホームに戻りますか？'
        : lang === 'en' ? 'Leave current room and return home?'
        : '确定退出当前房间返回首页吗？';
      if (confirm(msg)) {
        socket.emit('leave_room');
        room = null;
        sessionStorage.removeItem('pb_room');
        history.replaceState({}, '', '/');
        view = 'HOME';
        render();
      }
    } else {
      view = 'HOME';
      history.replaceState({}, '', '/');
      render();
    }
  });

  $btnRules.addEventListener('click', () => {
    window.SoundFX.click();
    const gType = room ? room.gameType : (view === 'SOLO_QUIZ' ? 'quiz_show' : selectedGame);
    const g = window.I18N[lang].games[gType];
    if (!g) return;
    $modalTitle.innerHTML = `${Ico.get('book', 20)} <span>${esc(g.name)} · ${esc(t('rules'))}</span>`;
    $modalBody.innerHTML = g.rulesHtml;
    $modalOverlay.classList.remove('hidden');
  });

  $modalClose.addEventListener('click', () => $modalOverlay.classList.add('hidden'));
  $modalOverlay.addEventListener('click', (e) => {
    if (e.target === $modalOverlay) $modalOverlay.classList.add('hidden');
  });

  // ==========================================
  // QR CODE HELPER
  // ==========================================
  function isLocalNetworkHost() {
    const h = location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h.startsWith('192.168.') || h.startsWith('10.') || /^172\.(1[6-9]|2\d|3[0-1])\./.test(h);
  }

  function getActiveIp() {
    if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return location.hostname;
    return chosenIp || networkInfo.defaultIp || location.hostname;
  }

  function getInviteUrl(code) {
    if (!isLocalNetworkHost()) {
      return `${location.origin}/?room=${code}&lang=${lang}`;
    }
    const ip = getActiveIp();
    const port = location.port || networkInfo.port || 3000;
    const proto = location.protocol;
    const isStandardPort = (proto === 'http:' && String(port) === '80') || (proto === 'https:' && String(port) === '443');
    const host = (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1')
      ? location.host
      : (isStandardPort ? ip : `${ip}:${port}`);
    return `${proto}//${host}/?room=${code}&lang=${lang}`;
  }

  async function ensureQr(url) {
    if (qrCache[url]) return qrCache[url];
    try {
      const res = await fetch('/api/qr?url=' + encodeURIComponent(url));
      const data = await res.json();
      if (data.dataUrl) {
        qrCache[url] = data.dataUrl;
        const img = document.getElementById('lobby-qr-img');
        if (img) img.src = data.dataUrl;
      }
    } catch (_) {}
  }

  // ==========================================
  // SOCKET LISTENERS
  // ==========================================
  socket.on('room_update', (state) => {
    // Capture previous scores for smooth count-up animation
    const oldMap = {};
    if (room && room.players) room.players.forEach(p => { oldMap[p.id] = p.score; });

    const prevPhaseKey = drafts.lastPhaseKey;
    room = state;
    serverOffset = (state.serverNow || Date.now()) - Date.now();
    try { sessionStorage.setItem('pb_room', state.code); } catch (_) {}
    view = 'ROOM';

    const gs = state.gameState;
    const phaseKey = gs ? `${state.gameType}_${gs.stage}_${gs.round || 0}_${gs.activePlayerId || ''}` : 'LOBBY';

    // Non-destructive drag guard: if user is actively dragging Wavelength dial and stage hasn't changed, do NOT wipe SVG!
    if (isDraggingDial && phaseKey === prevPhaseKey && state.gameType === 'wavelength' && gs?.stage === 'GUESSING') {
      const cntEl = document.getElementById('wl-guess-progress');
      if (cntEl) {
        const guessersCount = state.players.filter(p => p.connected && p.id !== gs.psychicId).length;
        cntEl.textContent = `${gs.submittedGuessIds.length} / ${guessersCount}`;
      }
      return;
    }

    if (phaseKey !== drafts.lastPhaseKey) {
      prevScores = oldMap;
      const prevStage = drafts.lastPhaseKey.split('_')[1];
      drafts.lastPhaseKey = phaseKey;
      if (gs) {
        if (gs.stage === 'VOTING') drafts.ucVote = null;
        if (gs.stage === 'MR_WHITE_GUESS') drafts.mrWhiteGuess = '';
        if (gs.stage === 'GUESSING') drafts.nmGuess = '';
        if (gs.stage === 'SET_TRAPS') { drafts.wbSelectedTraps = []; drafts.wbCustomTrap = ''; }
        if (gs.stage === 'PASSING') drafts.wbWord = '';
        if (gs.stage === 'CLUE_GIVING') { drafts.wlClue = ''; drafts.wlDial = 50; }
        if (gs.stage === 'GUESSING' && state.gameType === 'wavelength') { drafts.wlDial = 50; }

        const soundKey = `${state.gameType}_${gs.stage}_${gs.round || 0}`;
        if (soundKey !== lastStageSoundKey) {
          lastStageSoundKey = soundKey;
          if (gs.stage === 'BOOM_RESULT') {
            window.SoundFX.boom();
            window.FX.edgeFlash('danger');
            window.FX.shakeSheet();
          } else if (gs.stage === 'GAME_OVER') {
            window.SoundFX.fanfare();
            window.FX.confetti(95);
          } else if (gs.stage === 'REVEAL' && state.gameType === 'wavelength') {
            window.SoundFX.success();
            const myB = gs.roundResult?.breakdown?.[playerId];
            if (myB && myB.zone === 'bullseye') { window.FX.confetti(65); window.FX.edgeFlash('success'); }
          } else if (gs.stage === 'ROUND_RESULT' && state.gameType === 'number_master') {
            window.SoundFX.success();
            const myB = gs.result?.breakdown?.[playerId];
            if (myB && (myB.badges?.includes('bullseye') || myB.badges?.includes('solo_bet'))) { window.FX.miniPop(); window.FX.edgeFlash('success'); }
          } else if (gs.stage === 'ANSWER_REVEAL' && state.gameType === 'quiz_show') {
            const myB = gs.reveal?.breakdown?.[playerId];
            if (myB?.correct) {
              window.SoundFX.success();
              window.FX.edgeFlash('success');
              if (myB.streak >= 2 || myB.usedDouble) window.FX.miniPop();
            } else {
              window.SoundFX.error();
              window.FX.edgeFlash('danger');
              window.FX.shakeSheet();
            }
          } else if (gs.stage === 'VOTE_RESULT') {
            window.SoundFX.success();
          } else if (gs.stage === 'BETTING' || gs.stage === 'VOTING' || gs.stage === 'QUESTION' || gs.stage === 'CATEGORY_PREVIEW') {
            window.SoundFX.pop();
          }
        }
        if (state.gameType === 'word_bomb' && gs.stage === 'PASSING' && gs.activePlayerId === playerId && prevStage === 'PASSING') {
          window.SoundFX.pop();
        }
      }
    }

    render();
    window.FX.animateCounters($app);
  });

  socket.on('reaction_burst', ({ emoji, senderHeroId, senderName, senderAvatar }) => {
    const displayName = senderHeroId ? Hero.getShortName(senderHeroId, lang) : senderName;
    spawnReactionFloat(emoji, displayName, senderHeroId || senderAvatar);
  });

  socket.on('kicked', () => {
    room = null;
    sessionStorage.removeItem('pb_room');
    view = 'HOME';
    toast(t('kickedMsg'));
    render();
  });

  socket.on('disconnect', () => {
    wasDisconnected = true;
    $connDot.classList.remove('online');
    $connDot.classList.add('offline');
    toast(t('reconnecting'));
  });

  socket.on('connect', () => {
    $connDot.classList.remove('offline');
    $connDot.classList.add('online');
    if (wasDisconnected) {
      wasDisconnected = false;
      toast(t('reconnected'));
    }

    // Bugfix v2: NEVER hijack QUICK_JOIN with a stale room from sessionStorage!
    if (view === 'QUICK_JOIN') return;
    const urlRoom = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase();
    const targetCode = room?.code || (urlRoom || sessionStorage.getItem('pb_room'));
    if (targetCode) {
      socket.emit('rejoin_room', { code: targetCode, playerId, lang }, (res) => {
        if (!res || !res.ok) {
          if (!room) sessionStorage.removeItem('pb_room');
        }
      });
    }
  });

  // ==========================================
  // LIVE TIMER LOOP
  // ==========================================
  setInterval(() => {
    // Live timer for Solo Quiz Show
    if (view === 'SOLO_QUIZ' && soloState && (soloState.stage === 'PREVIEW' || soloState.stage === 'QUESTION') && soloState.phaseEndsAt) {
      const totalMs = (soloState.phaseDuration || 18) * 1000;
      const remainMs = Math.max(0, soloState.phaseEndsAt - Date.now());
      const sec = Math.ceil(remainMs / 1000);
      const pct = Math.min(100, (remainMs / totalMs) * 100);
      const fill = document.getElementById('solo-timer-fill');
      const num = document.getElementById('solo-timer-num');
      if (fill) {
        fill.style.width = pct + '%';
        fill.className = 'timer-fill' + (sec <= 4 ? ' danger' : sec <= 8 ? ' warn' : '');
      }
      if (num) num.textContent = sec + 's';
      if (soloState.stage === 'QUESTION' && sec <= 4 && sec > 0 && sec !== lastBeepSec) {
        lastBeepSec = sec;
        window.SoundFX.urgentTick();
      }
      return;
    }
    if (!room || room.phase !== 'PLAYING' || !room.gameState) return;
    const gs = room.gameState;
    const now = Date.now() + serverOffset;

    if (room.gameType === 'number_master' && (gs.stage === 'GUESSING' || gs.stage === 'BETTING') && gs.phaseEndsAt) {
      const totalMs = gs.stage === 'GUESSING' ? (Number(room.settings.guessTime) || 25) * 1000 : 18000;
      const remainMs = Math.max(0, gs.phaseEndsAt - now);
      const sec = Math.ceil(remainMs / 1000);
      const pct = Math.min(100, (remainMs / totalMs) * 100);
      const fill = document.getElementById('nm-timer-fill');
      const num = document.getElementById('nm-timer-num');
      if (fill) {
        fill.style.width = pct + '%';
        fill.className = 'timer-fill' + (sec <= 5 ? ' danger' : sec <= 10 ? ' warn' : '');
      }
      if (num) num.textContent = sec + 's';
      if (sec <= 5 && sec > 0 && sec !== lastBeepSec) {
        lastBeepSec = sec;
        window.SoundFX.urgentTick();
      }
    }

    if (room.gameType === 'word_bomb' && gs.stage === 'PASSING' && gs.turnEndsAt) {
      const remainMs = Math.max(0, gs.turnEndsAt - now);
      const secFloat = (remainMs / 1000).toFixed(1);
      const secInt = Math.ceil(remainMs / 1000);
      const el = document.getElementById('wb-countdown');
      if (el) el.textContent = secFloat + 's';
      if (secInt <= 4 && secInt > 0 && secInt !== lastBeepSec) {
        lastBeepSec = secInt;
        if (gs.activePlayerId === playerId) { window.SoundFX.urgentTick(); if (secInt <= 3) window.FX.edgeFlash('danger'); }
        else window.SoundFX.tick();
      }
    }

    if (room.gameType === 'quiz_show' && (gs.stage === 'CATEGORY_PREVIEW' || gs.stage === 'QUESTION') && gs.phaseEndsAt) {
      const totalMs = (gs.phaseDuration || 18) * 1000;
      const remainMs = Math.max(0, gs.phaseEndsAt - now);
      const sec = Math.ceil(remainMs / 1000);
      const pct = Math.min(100, (remainMs / totalMs) * 100);
      const fill = document.getElementById('qs-timer-fill');
      const num = document.getElementById('qs-timer-num');
      if (fill) {
        fill.style.width = pct + '%';
        fill.className = 'timer-fill' + (sec <= 4 ? ' danger' : sec <= 8 ? ' warn' : '');
      }
      if (num) num.textContent = sec + 's';
      if (gs.stage === 'QUESTION' && sec <= 4 && sec > 0 && sec !== lastBeepSec) {
        lastBeepSec = sec;
        window.SoundFX.urgentTick();
      }
    }
  }, 100);

  // ==========================================
  // RENDER ROOT
  // ==========================================
  function render() {
    updateTopbar();

    const active = document.activeElement;
    const focusInfo = (active && active.id && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA'))
      ? { id: active.id, start: active.selectionStart, end: active.selectionEnd }
      : null;

    if (view === 'HOME') renderHome();
    else if (view === 'SETUP') renderSetup();
    else if (view === 'QUICK_JOIN') renderQuickJoin();
    else if (view === 'SOLO_QUIZ') {
      renderSoloQuiz();
      if (soloState) {
        $app.insertAdjacentHTML('afterbegin', renderHeroHud('quiz_show'));
        bindHeroHud('quiz_show');
      }
    } else if (view === 'ROOM' && room) {
      if (room.phase === 'LOBBY') renderLobby();
      else {
        if (room.gameType === 'undercover') renderUndercover();
        else if (room.gameType === 'number_master') renderNumberMaster();
        else if (room.gameType === 'word_bomb') renderWordBomb();
        else if (room.gameType === 'wavelength') renderWavelength();
        else if (room.gameType === 'quiz_show') renderQuizShow();
        $app.insertAdjacentHTML('afterbegin', renderHeroHud(room.gameType));
        bindHeroHud(room.gameType);
      }
    }

    if (focusInfo) {
      const nextEl = document.getElementById(focusInfo.id);
      if (nextEl) {
        nextEl.focus();
        try { nextEl.setSelectionRange(focusInfo.start, focusInfo.end); } catch (_) {}
      }
    }
  }

  // ==========================================
  // VIEW 1: HOME
  // ==========================================
  function renderHome() {
    const games = window.I18N[lang].games;
    const order = ['quiz_show', 'wavelength', 'number_master', 'undercover', 'word_bomb'];

    $app.innerHTML = `
      <h1 class="sheet-title">${esc(t('homeTitle'))}</h1>
      <p class="sheet-sub">${esc(t('homeSub'))}</p>

      <div class="games-grid">
        ${order.map((gKey, idx) => {
          const g = games[gKey];
          const countBadge = gKey === 'undercover'
            ? (lang === 'ja' ? `${statsInfo.undercover}ペア (3言語)` : lang === 'zh' ? `${statsInfo.undercover} 组三语词库` : `${statsInfo.undercover} Pairs`)
            : gKey === 'number_master'
            ? (lang === 'ja' ? `${statsInfo.number_master}問 (3言語)` : lang === 'zh' ? `${statsInfo.number_master} 道三语冷知识` : `${statsInfo.number_master} Trivia Qs`)
            : gKey === 'wavelength'
            ? (lang === 'ja' ? `${statsInfo.wavelength}組 (3言語)` : lang === 'zh' ? `${statsInfo.wavelength} 组三语光谱` : `${statsInfo.wavelength} Spectrums`)
            : gKey === 'quiz_show'
            ? (lang === 'ja' ? `${statsInfo.quiz_show_global || 560}問 (7ジャンル)` : lang === 'zh' ? `${statsInfo.quiz_show} 题 · 9大领域` : `${statsInfo.quiz_show_global || 560} Qs · 7 Topics`)
            : (lang === 'ja' ? `${statsInfo.word_bomb}題 (4モード)` : lang === 'zh' ? `${statsInfo.word_bomb} 组炸弹题库` : `${statsInfo.word_bomb} Prompts`);
          return `
            <button class="game-card ${idx === 0 ? 'featured' : ''}" data-pick-game="${gKey}">
              <div class="game-cover">${window.GameCovers.render(gKey)}</div>
              <div class="game-card-body">
                <h2 class="game-card-title">${esc(g.name)} <span style="font-size:12.5px;font-weight:700;color:#64748B;">${esc(g.subTitle)}</span></h2>
                <p class="game-card-desc">${esc(g.short)}</p>
                <div class="tag-row">
                  ${g.tags.map((tg, i) => `<span class="pill pill-static ${i === 0 ? 'pill-yellow' : i === 2 ? 'pill-mint' : ''}">${esc(tg)}</span>`).join('')}
                  <span class="pill pill-static pill-sky">${esc(countBadge)}</span>
                  ${gKey === 'quiz_show' ? `<span class="pill pill-static pill-pink">${Ico.get('user', 12)} ${esc(t('soloBadge'))}</span>` : ''}
                </div>
              </div>
            </button>`;
        }).join('')}
      </div>

      <div class="divider"></div>

      <div class="section-label" style="margin-top:0;">${esc(t('joinQuickTitle'))}</div>
      <div class="join-row">
        <input id="home-join-code" class="text-input code-input" maxlength="4" placeholder="ABCD" value="${esc(drafts.joinCode)}" />
        <button id="home-join-btn" class="btn btn-primary" style="flex-shrink:0;">${esc(t('joinBtn'))}</button>
      </div>
    `;

    $app.querySelectorAll('[data-pick-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        selectedGame = btn.dataset.pickGame;
        setupSettings = defaultSettingsFor(selectedGame);
        view = 'SETUP';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const codeInput = document.getElementById('home-join-code');
    codeInput.addEventListener('input', (e) => {
      drafts.joinCode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      e.target.value = drafts.joinCode;
    });
    const goJoin = () => {
      const code = (codeInput.value || '').trim().toUpperCase();
      if (code.length < 4) return toast(t('errNotFound'));
      window.SoundFX.click();
      quickJoinCode = code;
      view = 'QUICK_JOIN';
      render();
      loadQuickJoinRoomMeta(code);
    };
    document.getElementById('home-join-btn').addEventListener('click', goJoin);
    codeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') goJoin(); });
  }

  // ==========================================
  // HERO GALLERY, SPOTLIGHT, HUD & INSPECTOR MODAL
  // ==========================================
  function renderHeroGallery({ gameType, skillsEnabled = true, selectedId = profile.heroId, takenIds = [] }) {
    const takenSet = new Set(takenIds.map(Hero.normalizeId));
    const hasGameSkills = (gameType === 'quiz_show' || gameType === 'number_master');
    const showSkill = hasGameSkills && skillsEnabled;

    return `
      <div class="hero-gallery">
        ${Hero.LIST.map(h => {
          const isSel = h.id === selectedId;
          const isTaken = takenSet.has(h.id) && !isSel;
          const sk = Hero.getSkill(h.id, gameType);
          const typeChip = showSkill && sk
            ? `<span class="hero-type-chip ${sk.type === 'active' ? 'active-type' : ''}">${esc(sk.tag[lang] || sk.tag.en)}</span>`
            : `<span class="hero-type-chip classic-type">${esc(hasGameSkills ? t('heroSkillsDisabledBadge') : t('heroClassicBadge'))}</span>`;
          return `
            <button type="button" class="hero-card ${isSel ? 'selected' : ''} ${isTaken ? 'taken' : ''}" data-pick-hero="${h.id}" ${isTaken ? 'disabled' : ''}>
              <div class="hero-art-box">
                ${Hero.renderPortrait(h.id)}
                ${typeChip}
                ${isSel ? `<span class="hero-sel-badge">${Ico.get('check', 14)}</span>` : ''}
                ${isTaken ? `<div class="hero-taken-mask">🔒 ${esc(t('heroLockedTag'))}</div>` : ''}
              </div>
              <div class="hero-card-body">
                <div class="hero-card-name">${esc(h.name[lang] || h.name.en)}</div>
                ${showSkill && sk ? `
                  <div class="hero-card-skill-title">${sk.type === 'active' ? '⚡' : '✨'} ${esc(sk.name[lang] || sk.name.en)}</div>
                  <div class="hero-card-skill-desc">${esc(sk.desc[lang] || sk.desc.en)}</div>
                ` : `
                  <div class="hero-card-skill-desc">${esc(hasGameSkills ? t('heroSkillsDisabledBadge') : t('heroClassicBadge'))}</div>
                `}
              </div>
            </button>`;
        }).join('')}
      </div>
    `;
  }

  function renderHeroSpotlight({ gameType, skillsEnabled = true, heroId = profile.heroId }) {
    const h = Hero.get(heroId);
    const hasGameSkills = (gameType === 'quiz_show' || gameType === 'number_master');
    const sk = (hasGameSkills && skillsEnabled) ? Hero.getSkill(h.id, gameType) : null;
    return `
      <div class="hero-spotlight">
        <div class="hero-spotlight-thumb" style="background:${h.color};">${Hero.renderPortrait(h.id)}</div>
        <div class="hero-spotlight-meta">
          <div class="hero-spotlight-name">${esc(h.name[lang] || h.name.en)}</div>
          <div class="hero-spotlight-skill">
            ${sk ? `<b>${sk.type === 'active' ? '⚡' : '✨'} ${esc(sk.name[lang] || sk.name.en)}</b>：${esc(sk.desc[lang] || sk.desc.en)}` : esc(hasGameSkills ? t('heroSkillsDisabledBadge') : t('heroClassicBadge'))}
          </div>
        </div>
      </div>
    `;
  }

  function bindHeroGalleryEvents(onPick, container = $app) {
    container.querySelectorAll('[data-pick-hero]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        window.SoundFX.pop();
        onPick(btn.dataset.pickHero);
      });
    });
  }

  function getLiveSkillStatus(gameType) {
    const hid = myHeroId();
    const sk = Hero.getSkill(hid, gameType);
    const isSolo = (view === 'SOLO_QUIZ' && soloState);
    const skillsEnabled = isSolo ? Boolean(soloState.heroSkills) : Boolean(room?.settings?.heroSkills !== false);
    if (!sk) return { text: t('heroClassicBadge'), ready: false, sk: null, skillsEnabled: false };
    if (!skillsEnabled) return { text: t('heroSkillsDisabledBadge'), ready: false, sk, skillsEnabled: false };

    const hs = isSolo ? soloState.heroState : room?.gameState?.myHeroState;
    if (!hs) return { text: `${sk.name[lang] || sk.name.en} · ${sk.tag[lang] || sk.tag.en}`, ready: false, sk, skillsEnabled: true };

    if (gameType === 'quiz_show') {
      if (hid === 'fox') {
        if (hs.eliminatedOpt !== null && hs.eliminatedOpt !== undefined) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        if (hs.cd > 0) return { text: t('heroStatusCd')(hs.cd), ready: false, sk, skillsEnabled: true };
        return { text: t('heroStatusReady'), ready: true, sk, skillsEnabled: true };
      }
      if (hid === 'octopus') {
        if (hs.twinActive) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        return hs.charges > 0 ? { text: t('heroStatusLeft')(hs.charges), ready: true, sk, skillsEnabled: true } : { text: t('heroStatusUsed'), ready: false, sk, skillsEnabled: true };
      }
      if (hid === 'dino') {
        if (hs.meteorActive) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        return hs.charges > 0 ? { text: t('heroStatusLeft')(hs.charges), ready: true, sk, skillsEnabled: true } : { text: t('heroStatusUsed'), ready: false, sk, skillsEnabled: true };
      }
      if (hid === 'panda') {
        return { text: `${sk.name[lang] || sk.name.en} · ${t('heroStatusShield')(hs.shieldLeft ?? 0)}`, ready: false, sk, skillsEnabled: true };
      }
      return { text: `${sk.name[lang] || sk.name.en} · ${t('heroStatusPassive')}`, ready: false, sk, skillsEnabled: true };
    }

    if (gameType === 'number_master') {
      if (hid === 'fox') {
        if (hs.peeked) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        return hs.charges > 0 ? { text: t('heroStatusLeft')(hs.charges), ready: true, sk, skillsEnabled: true } : { text: t('heroStatusUsed'), ready: false, sk, skillsEnabled: true };
      }
      if (hid === 'octopus') {
        if (hs.doubleBetActive) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        return hs.charges > 0 ? { text: t('heroStatusLeft')(hs.charges), ready: true, sk, skillsEnabled: true } : { text: t('heroStatusUsed'), ready: false, sk, skillsEnabled: true };
      }
      if (hid === 'dino') {
        if (hs.allInActive) return { text: t('heroStatusActive'), ready: false, sk, skillsEnabled: true };
        return hs.charges > 0 ? { text: t('heroStatusLeft')(hs.charges), ready: true, sk, skillsEnabled: true } : { text: t('heroStatusUsed'), ready: false, sk, skillsEnabled: true };
      }
      return { text: `${sk.name[lang] || sk.name.en} · ${t('heroStatusPassive')}`, ready: false, sk, skillsEnabled: true };
    }

    return { text: t('heroClassicBadge'), ready: false, sk: null, skillsEnabled: false };
  }

  function renderHeroHud(gameType) {
    const h = Hero.get(myHeroId());
    const st = getLiveSkillStatus(gameType);
    return `
      <div id="hero-hud-bar" class="hero-hud-bar ${st.ready ? 'skill-ready' : ''}" data-hud-game="${gameType}">
        <div class="hero-hud-left">
          <div class="p-avatar" style="width:36px;height:36px;background:${h.color};">${avHtml(h.id, 30)}</div>
          <div class="hero-hud-info">
            <div class="hero-hud-name">${esc(h.name[lang] || h.name.en)}</div>
            <div class="hero-hud-sub">${esc(st.text)}</div>
          </div>
        </div>
        <span class="hero-hud-cta">${Ico.get('sparkles', 13)} ${esc(t('heroHudInspect'))}</span>
      </div>
    `;
  }

  function bindHeroHud(gameType) {
    const bar = document.getElementById('hero-hud-bar');
    if (bar) {
      bar.addEventListener('click', () => {
        window.SoundFX.click();
        openHeroInspector(gameType, 'mine');
      });
    }
  }

  function openHeroInspector(gameType, activeTab = 'mine') {
    const isSolo = (view === 'SOLO_QUIZ' && Boolean(soloState));
    const hasRoster = Boolean(room && !isSolo);
    const tab = (hasRoster && activeTab === 'roster') ? 'roster' : 'mine';
    const h = Hero.get(myHeroId());
    const st = getLiveSkillStatus(gameType);
    const hasGameSkills = (gameType === 'quiz_show' || gameType === 'number_master');
    const skillsOn = isSolo ? Boolean(soloState?.heroSkills) : Boolean(room?.settings?.heroSkills !== false);

    $modalTitle.innerHTML = `${Ico.get('sparkles', 20)} <span>${esc(t('heroHudInspect'))}</span>`;

    const tabsHtml = hasRoster ? `
      <div class="modal-tabs">
        <button type="button" class="modal-tab-btn ${tab === 'mine' ? 'active' : ''}" data-insp-tab="mine">${esc(t('heroTabMine'))}</button>
        <button type="button" class="modal-tab-btn ${tab === 'roster' ? 'active' : ''}" data-insp-tab="roster">${esc(t('heroTabRoster'))} (${room.players.length})</button>
      </div>
    ` : '';

    let bodyHtml = '';
    if (tab === 'mine') {
      const sk = st.sk;
      bodyHtml = `
        <div class="hero-inspect-hero-card">
          <div class="hero-inspect-art">${Hero.renderPortrait(h.id)}</div>
          <div class="hero-inspect-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <strong style="font-family:var(--font-display);font-size:21px;">${esc(h.name[lang] || h.name.en)}</strong>
              <span class="pill pill-static ${st.ready ? 'pill-red' : 'pill-yellow'}">${esc(st.text)}</span>
            </div>
            ${sk && skillsOn ? `
              <div style="margin-bottom:6px;">
                <span class="pill pill-static ${sk.type === 'active' ? 'pill-pink' : 'pill-mint'}">${esc(sk.type === 'active' ? t('heroActiveType') : t('heroPassiveType'))}</span>
                <span class="pill pill-static pill-sky" style="margin-left:4px;">${esc(sk.tag[lang] || sk.tag.en)}</span>
              </div>
              <div style="font-size:16px;font-weight:900;margin-bottom:4px;">${esc(sk.name[lang] || sk.name.en)}</div>
              <p style="margin:0;font-size:14px;line-height:1.5;">${esc(sk.desc[lang] || sk.desc.en)}</p>
            ` : `
              <p style="margin:0;font-size:14px;">${esc(hasGameSkills ? t('heroSkillsDisabledBadge') : t('heroClassicBadge'))}</p>
            `}
            ${isSolo && skillsOn ? `<div class="fact-box" style="margin-top:10px;font-size:12.5px;">💡 ${esc(t('heroModalSoloNote'))}</div>` : ''}
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="roster-list">
          ${room.players.map(p => {
            const ph = Hero.get(playerHeroId(p));
            const psk = (hasGameSkills && skillsOn) ? Hero.getSkill(ph.id, gameType) : null;
            return `
              <div class="roster-item ${p.id === playerId ? 'is-me' : ''}">
                <div class="p-avatar" style="width:42px;height:42px;background:${ph.color};">${avHtml(ph.id, 36)}</div>
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:900;font-size:14.5px;">
                    ${esc(ph.name[lang] || ph.name.en)}
                    <span class="lang-tag">${LANG_SHORT[p.lang] || '中'}</span>
                    ${p.id === playerId ? `<span class="mini-badge gold" style="margin-left:4px;">${esc(t('youBadge'))}</span>` : ''}
                  </div>
                  ${psk ? `
                    <div style="font-size:12.5px;font-weight:800;color:var(--red);margin-top:2px;">${psk.type === 'active' ? '⚡' : '✨'} ${esc(psk.name[lang] || psk.name.en)} (${esc(psk.tag[lang] || psk.tag.en)})</div>
                    <div style="font-size:12px;color:var(--muted);line-height:1.4;margin-top:2px;">${esc(psk.desc[lang] || psk.desc.en)}</div>
                  ` : `<div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(hasGameSkills ? t('heroSkillsDisabledBadge') : t('heroClassicBadge'))}</div>`}
                </div>
              </div>`;
          }).join('')}
        </div>
      `;
    }

    $modalBody.innerHTML = tabsHtml + bodyHtml;
    $modalOverlay.classList.remove('hidden');

    $modalBody.querySelectorAll('[data-insp-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        openHeroInspector(gameType, btn.dataset.inspTab);
      });
    });
  }

  function openLobbyHeroSwapModal() {
    if (!room || room.phase !== 'LOBBY') return;
    const takenOthers = room.players.filter(p => p.id !== playerId).map(p => playerHeroId(p));
    $modalTitle.innerHTML = `${Ico.get('users', 20)} <span>${esc(t('changeHeroTitle'))}</span>`;
    $modalBody.innerHTML = renderHeroGallery({
      gameType: room.gameType,
      skillsEnabled: room.settings?.heroSkills !== false,
      selectedId: myHeroId(),
      takenIds: takenOthers
    });
    $modalOverlay.classList.remove('hidden');
    bindHeroGalleryEvents((hid) => {
      socket.emit('change_hero', { heroId: hid }, (res) => {
        if (res && !res.ok && res.error === 'HERO_TAKEN') {
          window.SoundFX.error();
          toast(t('heroTakenToast'));
          openLobbyHeroSwapModal();
        } else {
          profile.heroId = hid;
          saveProfile();
          $modalOverlay.classList.add('hidden');
        }
      });
    }, $modalBody);
  }

  // ==========================================
  // VIEW 2: QUICK JOIN (Hero Select Gallery — Zero Typing!)
  // ==========================================
  async function loadQuickJoinRoomMeta(code) {
    try {
      const res = await fetch('/api/room/' + encodeURIComponent(code) + '/heroes');
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          quickJoinMeta = {
            gameType: data.gameType || 'quiz_show',
            heroSkills: data.heroSkills !== false,
            takenHeroes: data.takenHeroes || []
          };
          if (quickJoinMeta.takenHeroes.includes(profile.heroId)) {
            const avail = Hero.LIST.find(h => !quickJoinMeta.takenHeroes.includes(h.id));
            if (avail) { profile.heroId = avail.id; saveProfile(); }
          }
          if (view === 'QUICK_JOIN') render();
        }
      }
    } catch (_) {}
  }

  function renderQuickJoin() {
    const taken = quickJoinMeta.takenHeroes || [];
    if (taken.includes(profile.heroId)) {
      const avail = Hero.LIST.find(h => !taken.includes(h.id));
      if (avail) { profile.heroId = avail.id; saveProfile(); }
    }
    const gName = window.I18N[lang].games[quickJoinMeta.gameType]?.name || '';

    $app.innerHTML = `
      <div style="text-align:center; margin-bottom:12px;">
        <span class="pill pill-static pill-yellow">${esc(t('enterRoomTitle'))}${gName ? ' · ' + esc(gName) : ''}</span>
        <div class="room-code-big">${esc(quickJoinCode)}</div>
      </div>

      <div class="section-label" style="justify-content:center; margin-top:4px;">${esc(t('chooseLangHint'))}</div>
      <div class="inline-lang-bar">
        <button type="button" class="inline-lang-pill ${lang === 'zh' ? 'active' : ''}" data-qj-lang="zh">简体中文</button>
        <button type="button" class="inline-lang-pill ${lang === 'en' ? 'active' : ''}" data-qj-lang="en">English</button>
        <button type="button" class="inline-lang-pill ${lang === 'ja' ? 'active' : ''}" data-qj-lang="ja">日本語</button>
      </div>

      <div class="section-label">
        <span>${esc(t('pickHeroTitle'))}</span>
        <span class="section-hint">${esc(t('pickHeroHint'))}</span>
      </div>
      ${renderHeroGallery({ gameType: quickJoinMeta.gameType, skillsEnabled: quickJoinMeta.heroSkills, selectedId: profile.heroId, takenIds: taken })}
      ${renderHeroSpotlight({ gameType: quickJoinMeta.gameType, skillsEnabled: quickJoinMeta.heroSkills, heroId: profile.heroId })}

      <button id="btn-confirm-join" class="btn btn-primary btn-full">${esc(t('enterRoomBtn'))} ${Ico.get('arrowRight', 18)}</button>
    `;

    bindHeroGalleryEvents((hid) => {
      profile.heroId = hid;
      saveProfile();
      render();
    });

    $app.querySelectorAll('[data-qj-lang]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        applyLang(btn.dataset.qjLang, true);
        render();
      });
    });

    document.getElementById('btn-confirm-join').addEventListener('click', () => {
      applyLang(lang, true);
      saveProfile();
      window.SoundFX.pop();
      socket.emit('join_room', { code: quickJoinCode, playerId, heroId: profile.heroId, lang }, (res) => {
        if (!res || !res.ok) {
          window.SoundFX.error();
          if (res?.error === 'HERO_TAKEN') {
            quickJoinMeta.takenHeroes = res.takenHeroes || [];
            toast(t('heroTakenToast'));
            render();
          } else if (res?.error === 'GAME_IN_PROGRESS') toast(t('errInProgress'));
          else if (res?.error === 'ROOM_FULL') toast(t('errFull'));
          else toast(t('errNotFound'));
        }
      });
    });
  }

  // ==========================================
  // SETTINGS CONTROLS
  // ==========================================
  function renderSettingsControls(gameType, settings, isHost) {
    const dis = isHost ? '' : 'disabled style="pointer-events:none;opacity:0.75;"';
    if (gameType === 'undercover') {
      const cats = [
        ['all', t('catAll')], ['food', t('catFood')], ['daily', t('catDaily')], ['pop', t('catPop')], ['fun', t('catFun')]
      ];
      return `
        <div class="section-label">${esc(t('ucUndercoverCount'))}</div>
        <div class="option-pills" ${dis}>
          ${[['auto', t('ucAuto')], [1, '1'], [2, '2']].map(([val, lbl]) => `
            <button type="button" class="opt-pill ${String(settings.undercoverCount) === String(val) ? 'active' : ''}" data-set-key="undercoverCount" data-set-val="${val}">${esc(lbl)}</button>
          `).join('')}
        </div>

        <div class="section-label">${esc(t('ucMrWhite'))}</div>
        <div class="option-pills" ${dis}>
          ${[[0, t('ucOff')], [1, t('ucOn1')]].map(([val, lbl]) => `
            <button type="button" class="opt-pill ${Number(settings.mrWhite) === val ? 'active' : ''}" data-set-key="mrWhite" data-set-val="${val}" data-set-type="num">${esc(lbl)}</button>
          `).join('')}
        </div>

        <div class="section-label">${esc(t('categoryLabel'))}</div>
        <div class="option-pills" ${dis}>
          ${cats.map(([val, lbl]) => `
            <button type="button" class="opt-pill ${settings.category === val ? 'active' : ''}" data-set-key="category" data-set-val="${val}">${esc(lbl)}</button>
          `).join('')}
        </div>
      `;
    }

    if (gameType === 'number_master') {
      const cats = [
        ['all', t('catAll')], ['world', t('catWorld')], ['pop', t('catPop')], ['daily', t('catDaily')], ['science', t('catScience')]
      ];
      return `
        <div class="section-label">${esc(t('nmBetting'))}</div>
        <div class="mode-grid" ${dis}>
          <button type="button" class="mode-card ${settings.betting ? 'active-mint' : ''}" data-set-key="betting" data-set-val="true" data-set-type="bool">
            ${settings.betting ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">🪙</span>
            <span class="mode-title">${esc(t('nmBetOn'))}</span>
          </button>
          <button type="button" class="mode-card ${!settings.betting ? 'active' : ''}" data-set-key="betting" data-set-val="false" data-set-type="bool">
            ${!settings.betting ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">🎯</span>
            <span class="mode-title">${esc(t('nmBetOff'))}</span>
          </button>
        </div>

        <div class="section-label">${esc(t('heroSkillsLabel'))}</div>
        <div class="option-pills" ${dis}>
          <button type="button" class="opt-pill ${settings.heroSkills !== false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="true" data-set-type="bool">${esc(t('heroSkillsOn'))}</button>
          <button type="button" class="opt-pill ${settings.heroSkills === false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="false" data-set-type="bool">${esc(t('heroSkillsOff'))}</button>
        </div>

        <div class="section-label">${esc(t('categoryLabel'))}</div>
        <div class="option-pills" ${dis}>
          ${cats.map(([val, lbl]) => `
            <button type="button" class="opt-pill ${settings.category === val ? 'active' : ''}" data-set-key="category" data-set-val="${val}">${esc(lbl)}</button>
          `).join('')}
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <div class="section-label">${esc(t('nmTime'))}</div>
            <div class="option-pills" ${dis}>
              ${[20, 25, 35].map(v => `
                <button type="button" class="opt-pill ${Number(settings.guessTime) === v ? 'active' : ''}" data-set-key="guessTime" data-set-val="${v}" data-set-type="num">${v}s</button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="section-label">${esc(t('nmRounds'))}</div>
            <div class="option-pills" ${dis}>
              ${[4, 6, 8, 10].map(v => `
                <button type="button" class="opt-pill ${Number(settings.rounds) === v ? 'active' : ''}" data-set-key="rounds" data-set-val="${v}" data-set-type="num">${v}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (gameType === 'wavelength') {
      const cats = [
        ['all', t('catAll')], ['daily', t('wlCatDaily')], ['debate', t('wlCatDebate')], ['pop', t('wlCatPop')]
      ];
      return `
        <div class="section-label">${esc(t('categoryLabel'))}</div>
        <div class="option-pills" ${dis}>
          ${cats.map(([val, lbl]) => `
            <button type="button" class="opt-pill ${settings.category === val ? 'active' : ''}" data-set-key="category" data-set-val="${val}">${esc(lbl)}</button>
          `).join('')}
        </div>

        <div class="section-label">${esc(t('wlRounds'))}</div>
        <div class="option-pills" ${dis}>
          ${[4, 6, 8, 10].map(v => `
            <button type="button" class="opt-pill ${Number(settings.rounds) === v ? 'active' : ''}" data-set-key="rounds" data-set-val="${v}" data-set-type="num">${v}</button>
          `).join('')}
        </div>
      `;
    }

    if (gameType === 'quiz_show') {
      const selCats = Array.isArray(settings.categories) ? settings.categories : ['all'];
      const isAll = selCats.includes('all') || selCats.length === 0;
      const qCats = [
        ['all', t('catAll')],
        ['anime', t('qsCatAnime')],
        ['games', t('qsCatGames')],
        ['movies', t('qsCatMovies')],
        ['celebs', t('qsCatCelebs')],
        ['music', t('qsCatMusic')],
        ['geo', t('qsCatGeo')],
        ['trivia', t('qsCatTrivia')],
        ...(lang === 'zh' ? [['history', t('qsCatHistory')], ['poetry', t('qsCatPoetry')]] : [])
      ];
      return `
        <div class="section-label">${esc(t('qsCategories'))}</div>
        <div class="option-pills" ${dis}>
          ${qCats.map(([val, lbl]) => {
            const active = val === 'all' ? isAll : (!isAll && selCats.includes(val));
            return `<button type="button" class="opt-pill ${active ? 'active' : ''}" data-qs-cat="${val}">${esc(lbl)}</button>`;
          }).join('')}
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <div class="section-label">${esc(t('qsAnswerTime'))}</div>
            <div class="option-pills" ${dis}>
              ${[12, 18, 25].map(v => `
                <button type="button" class="opt-pill ${Number(settings.answerTime) === v ? 'active' : ''}" data-set-key="answerTime" data-set-val="${v}" data-set-type="num">${v}s</button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="section-label">${esc(t('nmRounds'))}</div>
            <div class="option-pills" ${dis}>
              ${[6, 10, 14, 18].map(v => `
                <button type="button" class="opt-pill ${Number(settings.rounds) === v ? 'active' : ''}" data-set-key="rounds" data-set-val="${v}" data-set-type="num">${v}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <div class="section-label">${esc(t('qsDoubleCard'))}</div>
            <div class="option-pills" ${dis}>
              <button type="button" class="opt-pill ${settings.doubleCard ? 'active' : ''}" data-set-key="doubleCard" data-set-val="true" data-set-type="bool">${esc(t('qsDoubleOn'))}</button>
              <button type="button" class="opt-pill ${!settings.doubleCard ? 'active' : ''}" data-set-key="doubleCard" data-set-val="false" data-set-type="bool">${esc(t('ucOff'))}</button>
            </div>
          </div>
          <div>
            <div class="section-label">${esc(t('qsFinalDouble'))}</div>
            <div class="option-pills" ${dis}>
              <button type="button" class="opt-pill ${settings.finalDouble ? 'active' : ''}" data-set-key="finalDouble" data-set-val="true" data-set-type="bool">${esc(t('qsFinalOn'))}</button>
              <button type="button" class="opt-pill ${!settings.finalDouble ? 'active' : ''}" data-set-key="finalDouble" data-set-val="false" data-set-type="bool">${esc(t('ucOff'))}</button>
            </div>
          </div>
        </div>

        <div class="section-label">${esc(t('heroSkillsLabel'))}</div>
        <div class="option-pills" ${dis}>
          <button type="button" class="opt-pill ${settings.heroSkills !== false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="true" data-set-type="bool">${esc(t('heroSkillsOn'))}</button>
          <button type="button" class="opt-pill ${settings.heroSkills === false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="false" data-set-type="bool">${esc(t('heroSkillsOff'))}</button>
        </div>
      `;
    }

    // Word Bomb (4 modes!)
    return `
      <div class="section-label">${esc(t('wbMode'))}</div>
      <div class="mode-grid cols-4" ${dis}>
        ${[
          ['category', '🌍', t('wbModeCat'), t('wbModeCatSub')],
          ['kana', '🇯🇵', t('wbModeKana'), t('wbModeKanaSub')],
          ['pinyin', '🇨🇳', t('wbModePinyin'), t('wbModePinyinSub')],
          ['letter_cat', '🅰️', t('wbModeLetter'), t('wbModeLetterSub')]
        ].map(([val, icon, title, sub]) => `
          <button type="button" class="mode-card ${settings.mode === val ? 'active-mint' : ''}" data-set-key="mode" data-set-val="${val}">
            ${settings.mode === val ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">${icon}</span>
            <span class="mode-title">${esc(title)}</span>
            <span class="mode-sub">${esc(sub)}</span>
          </button>
        `).join('')}
      </div>

      <div class="section-label">${esc(t('wbTrapMode'))}</div>
      <div class="mode-grid" ${dis}>
        ${[
          ['player_trap', '😈', t('wbPlayerTrap'), t('wbPlayerTrapSub')],
          ['typing_auto', '⌨️', t('wbTypingAuto'), t('wbTypingAutoSub')]
        ].map(([val, icon, title, sub]) => `
          <button type="button" class="mode-card ${settings.trapMode === val ? 'active' : ''}" data-set-key="trapMode" data-set-val="${val}">
            ${settings.trapMode === val ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">${icon}</span>
            <span class="mode-title">${esc(title)}</span>
            <span class="mode-sub">${esc(sub)}</span>
          </button>
        `).join('')}
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div>
          <div class="section-label">${esc(t('wbTurnTime'))}</div>
          <div class="option-pills" ${dis}>
            ${[8, 10, 15].map(v => `
              <button type="button" class="opt-pill ${Number(settings.turnTime) === v ? 'active' : ''}" data-set-key="turnTime" data-set-val="${v}" data-set-type="num">${v}s</button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="section-label">${esc(t('wbRounds'))}</div>
          <div class="option-pills" ${dis}>
            ${[3, 5, 7].map(v => `
              <button type="button" class="opt-pill ${Number(settings.rounds) === v ? 'active' : ''}" data-set-key="rounds" data-set-val="${v}" data-set-type="num">${v}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function bindSettingsEvents(onChange, currentSettings) {
    $app.querySelectorAll('[data-set-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        const k = btn.dataset.setKey;
        let v = btn.dataset.setVal;
        if (btn.dataset.setType === 'num') v = Number(v);
        else if (btn.dataset.setType === 'bool') v = (v === 'true');
        onChange(k, v);
      });
    });
    $app.querySelectorAll('[data-qs-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        const val = btn.dataset.qsCat;
        if (val === 'all') {
          onChange('categories', ['all']);
          return;
        }
        const prev = Array.isArray(currentSettings?.categories) ? currentSettings.categories.filter(x => x !== 'all') : [];
        let next = prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val];
        const totalVisibleCats = lang === 'zh' ? 9 : 7;
        if (next.length === 0 || next.length >= totalVisibleCats) next = ['all'];
        onChange('categories', next);
      });
    });
  }

  // ==========================================
  // VIEW 3: GAME SETUP (Supports Solo Mode for Quiz Show!)
  // ==========================================
  function getSoloBest(fmt) {
    return Number(storeGet(fmt === 'sprint' ? 'pb_solo_best_sprint' : 'pb_solo_best_survival') || 0);
  }
  function getSoloBestStreak() {
    return Number(storeGet('pb_solo_best_streak') || 0);
  }

  function renderSetup() {
    const g = window.I18N[lang].games[selectedGame];
    const isQuiz = selectedGame === 'quiz_show';
    const isSolo = isQuiz && quizPlayMode === 'solo';

    const soloControlsHtml = isSolo ? `
      <div class="section-label">${esc(t('soloFormatLabel'))}</div>
      <div class="mode-grid">
        <button type="button" class="mode-card ${soloFormat === 'survival' ? 'active-mint' : ''}" data-solo-fmt="survival">
          ${soloFormat === 'survival' ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
          <span class="mode-icon" style="color:#EF4444;">${Ico.get('heart', 17)}</span>
          <span class="mode-title">${esc(t('soloSurvival'))}</span>
          <span class="mode-sub">${esc(t('soloSurvivalSub'))}</span>
        </button>
        <button type="button" class="mode-card ${soloFormat === 'sprint' ? 'active' : ''}" data-solo-fmt="sprint">
          ${soloFormat === 'sprint' ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
          <span class="mode-icon" style="color:#E54D2E;">${Ico.get('bolt', 17)}</span>
          <span class="mode-title">${esc(t('soloSprint'))}</span>
          <span class="mode-sub">${esc(t('soloSprintSub'))}</span>
        </button>
      </div>

      <div class="solo-records-bar">
        <div class="solo-stat-card">
          <div class="solo-stat-label">🏆 ${esc(t('soloBestScore'))}</div>
          <div class="solo-stat-val">${formatNum(getSoloBest(soloFormat))}</div>
        </div>
        <div class="solo-stat-card">
          <div class="solo-stat-label">🔥 ${esc(t('soloBestStreak'))}</div>
          <div class="solo-stat-val">${getSoloBestStreak()}</div>
        </div>
      </div>

      ${renderQuizSoloTopicAndTimer(setupSettings)}

      <div class="divider"></div>
      <div class="section-label" style="margin-top:0;">
        <span>${esc(t('pickHeroTitle'))}</span>
        <span class="section-hint">${esc(t('pickHeroHint'))}</span>
      </div>
      ${renderHeroGallery({ gameType: 'quiz_show', skillsEnabled: setupSettings.heroSkills !== false, selectedId: profile.heroId })}
      ${renderHeroSpotlight({ gameType: 'quiz_show', skillsEnabled: setupSettings.heroSkills !== false, heroId: profile.heroId })}

      <button id="btn-start-solo" class="btn btn-primary btn-full">${Ico.get('play', 18)} ${esc(t('soloStartBtn'))}</button>
    ` : `
      ${renderSettingsControls(selectedGame, setupSettings, true)}

      <div class="divider"></div>
      <div class="section-label" style="margin-top:0;">
        <span>${esc(t('pickHeroTitle'))}</span>
        <span class="section-hint">${esc(t('pickHeroHint'))}</span>
      </div>
      ${renderHeroGallery({ gameType: selectedGame, skillsEnabled: setupSettings.heroSkills !== false, selectedId: profile.heroId })}
      ${renderHeroSpotlight({ gameType: selectedGame, skillsEnabled: setupSettings.heroSkills !== false, heroId: profile.heroId })}

      <button id="btn-create-room" class="btn btn-primary btn-full">${esc(t('createRoom'))} 🚀</button>

      <div class="divider"></div>
      <div class="section-label" style="margin-top:0;">${esc(t('joinQuickTitle'))}</div>
      <div class="join-row">
        <input id="setup-join-code" class="text-input code-input" maxlength="4" placeholder="ABCD" value="${esc(drafts.joinCode)}" />
        <button id="setup-join-btn" class="btn btn-dark" style="flex-shrink:0;">${esc(t('joinBtn'))}</button>
      </div>
    `;

    $app.innerHTML = `
      <div class="setup-banner">${window.GameCovers.render(selectedGame)}</div>
      <h1 class="sheet-title">${esc(g.name)} <span style="font-size:15px;font-weight:700;color:#64748B;">${esc(g.subTitle)}</span></h1>
      <p class="sheet-sub" style="margin-bottom:10px;">${esc(g.short)}</p>
      <div class="tag-row" style="margin-bottom:14px;">
        ${g.tags.map((tg, i) => `<span class="pill pill-static ${i === 0 ? 'pill-yellow' : ''}">${esc(tg)}</span>`).join('')}
        ${isQuiz ? `<span class="pill pill-static pill-pink">${Ico.get('user', 12)} ${esc(t('soloBadge'))}</span>` : ''}
      </div>

      ${isQuiz ? `
        <div class="section-label" style="margin-top:6px;">${esc(t('playStyleLabel'))}</div>
        <div class="mode-grid" style="margin-bottom:6px;">
          <button type="button" class="mode-card ${quizPlayMode === 'multi' ? 'active' : ''}" data-quiz-play="multi">
            ${quizPlayMode === 'multi' ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">${Ico.get('users', 18)}</span>
            <span class="mode-title">${esc(t('modeMultiTitle'))}</span>
            <span class="mode-sub">${esc(t('modeMultiSub'))}</span>
          </button>
          <button type="button" class="mode-card ${quizPlayMode === 'solo' ? 'active-mint' : ''}" data-quiz-play="solo">
            ${quizPlayMode === 'solo' ? `<span class="mode-check">${Ico.get('check', 13)}</span>` : ''}
            <span class="mode-icon">${Ico.get('user', 18)}</span>
            <span class="mode-title">${esc(t('modeSoloTitle'))}</span>
            <span class="mode-sub">${esc(t('modeSoloSub'))}</span>
          </button>
        </div>
      ` : ''}

      ${soloControlsHtml}
    `;

    $app.querySelectorAll('[data-quiz-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        quizPlayMode = btn.dataset.quizPlay;
        render();
      });
    });

    $app.querySelectorAll('[data-solo-fmt]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.SoundFX.click();
        soloFormat = btn.dataset.soloFmt;
        render();
      });
    });

    bindSettingsEvents((k, v) => {
      setupSettings[k] = v;
      render();
    }, setupSettings);

    bindHeroGalleryEvents((hid) => {
      profile.heroId = hid;
      saveProfile();
      render();
    });

    if (isSolo) {
      document.getElementById('btn-start-solo')?.addEventListener('click', () => {
        applyLang(lang, true);
        saveProfile();
        window.SoundFX.pop();
        startSoloQuiz();
      });
      return;
    }

    document.getElementById('btn-create-room')?.addEventListener('click', () => {
      applyLang(lang, true);
      saveProfile();
      window.SoundFX.pop();
      socket.emit('create_room', {
        playerId,
        heroId: profile.heroId,
        lang,
        gameType: selectedGame,
        settings: setupSettings
      });
    });

    const codeInput = document.getElementById('setup-join-code');
    if (codeInput) {
      codeInput.addEventListener('input', (e) => {
        drafts.joinCode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
        e.target.value = drafts.joinCode;
      });
      document.getElementById('setup-join-btn')?.addEventListener('click', () => {
        const code = (codeInput.value || '').trim().toUpperCase();
        if (code.length < 4) return toast(t('errNotFound'));
        window.SoundFX.click();
        quickJoinCode = code;
        view = 'QUICK_JOIN';
        render();
        loadQuickJoinRoomMeta(code);
      });
    }
  }

  function renderQuizSoloTopicAndTimer(settings) {
    const selCats = Array.isArray(settings.categories) ? settings.categories : ['all'];
    const isAll = selCats.includes('all') || selCats.length === 0;
    const qCats = [
      ['all', t('catAll')],
      ['anime', t('qsCatAnime')],
      ['games', t('qsCatGames')],
      ['movies', t('qsCatMovies')],
      ['celebs', t('qsCatCelebs')],
      ['music', t('qsCatMusic')],
      ['geo', t('qsCatGeo')],
      ['trivia', t('qsCatTrivia')],
      ...(lang === 'zh' ? [['history', t('qsCatHistory')], ['poetry', t('qsCatPoetry')]] : [])
    ];
    return `
      <div class="section-label">${esc(t('qsCategories'))}</div>
      <div class="option-pills">
        ${qCats.map(([val, lbl]) => {
          const active = val === 'all' ? isAll : (!isAll && selCats.includes(val));
          return `<button type="button" class="opt-pill ${active ? 'active' : ''}" data-qs-cat="${val}">${esc(lbl)}</button>`;
        }).join('')}
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div>
          <div class="section-label">${esc(t('qsAnswerTime'))}</div>
          <div class="option-pills">
            ${[12, 18, 25].map(v => `
              <button type="button" class="opt-pill ${Number(settings.answerTime || 18) === v ? 'active' : ''}" data-set-key="answerTime" data-set-val="${v}" data-set-type="num">${v}s</button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="section-label">${esc(t('heroSkillsLabel'))}</div>
          <div class="option-pills">
            <button type="button" class="opt-pill ${settings.heroSkills !== false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="true" data-set-type="bool">${esc(t('heroSkillsOn'))}</button>
            <button type="button" class="opt-pill ${settings.heroSkills === false ? 'active' : ''}" data-set-key="heroSkills" data-set-val="false" data-set-type="bool">${esc(t('heroSkillsOff'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================
  // VIEW 4: ROOM WAITING LOBBY
  // ==========================================
  function renderLobby() {
    const isHost = room.hostId === playerId;
    const g = window.I18N[lang].games[room.gameType];
    const inviteUrl = getInviteUrl(room.code);
    const qrSrc = qrCache[inviteUrl] || '';
    if (!qrSrc) ensureQr(inviteUrl);

    const isLocal = isLocalNetworkHost();
    const activeIp = getActiveIp();
    const ipParts = activeIp.split('.');
    const subnetPrefix = (isLocal && ipParts.length === 4) ? ipParts.slice(0, 3).join('.') : null;

    const onlineCount = room.players.filter(p => p.connected).length;
    const minNeeded = room.gameType === 'undercover' ? 3 : 2;
    const showIpPicker = isLocal && (location.hostname === 'localhost' || location.hostname === '127.0.0.1') && networkInfo.ips.length > 1;
    const mixed = isMixedLanguageRoom();

    $app.innerHTML = `
      <div class="room-hero">
        <div class="room-hero-top">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="pill pill-static pill-mint">${esc(g.name)}</span>
            <span class="pill pill-static pill-yellow" style="font-family:var(--font-display);letter-spacing:0.1em;">${esc(room.code)}</span>
            ${!isLocal ? `<span class="pill pill-static pill-sky">${Ico.get('cloud', 13)} ${esc(t('cloudOnlineBadge').replace('☁️ ', ''))}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;">
            <button id="btn-enlarge-qr" class="pill pill-yellow" style="padding:5px 10px;font-size:12px;">${Ico.get('qr', 14)} ${esc(t('qrEnlarge'))}</button>
            <button id="btn-toggle-qr" class="pill" style="padding:5px 10px;font-size:12px;">${qrCollapsed ? Ico.get('chevronDown', 14) : Ico.get('chevronUp', 14)} ${esc(qrCollapsed ? t('qrExpand') : t('qrCollapse'))}</button>
          </div>
        </div>

        <div class="room-hero-body ${qrCollapsed ? 'collapsed' : ''}">
          <div id="lobby-qr-box" class="qr-box" title="${esc(t('qrEnlarge'))}">
            <img id="lobby-qr-img" src="${qrSrc}" alt="QR Code" style="min-height:136px;background:#F8FAFC;" />
            <div style="font-size:11px;font-weight:800;color:#64748B;margin-top:4px;">${esc(isLocal ? t('scanHint') : t('scanHintCloud'))}</div>
          </div>
          <div>
            <div class="room-code-big">${esc(room.code)}</div>
            <div style="font-size:12px;color:var(--muted);word-break:break-all;margin-bottom:10px;">${esc(inviteUrl)}</div>
            <div class="btn-row">
              <button id="btn-copy-link" class="btn btn-sm btn-yellow">${Ico.get('copy', 15)} ${esc(t('copyLink'))}</button>
            </div>
            ${subnetPrefix ? `<div class="subnet-tip">${esc(t('subnetTip')(subnetPrefix))}</div>` : ''}
            ${showIpPicker ? `
              <div style="font-size:11px;color:var(--muted);margin-top:8px;">${esc(t('ipSelectorHint'))}</div>
              <select id="lan-ip-select" class="lan-select">
                ${networkInfo.ips.map(item => `
                  <option value="${esc(item.ip)}" ${(chosenIp || networkInfo.defaultIp) === item.ip ? 'selected' : ''}>${esc(item.ip)} (${esc(item.name)})</option>
                `).join('')}
              </select>
            ` : ''}
          </div>
        </div>
      </div>

      ${mixed ? `<div class="question-card" style="padding:10px 14px;background:var(--sky-soft);font-size:13px;font-weight:800;margin-bottom:14px;">${esc(t('crossLangHint'))}</div>` : ''}

      ${isHost ? `
        <div class="section-label" style="margin-top:0;">${esc(t('switchGame'))}</div>
        <div class="option-pills" style="margin-bottom:14px;">
          ${['quiz_show', 'wavelength', 'number_master', 'undercover', 'word_bomb'].map(gt => `
            <button type="button" class="opt-pill ${room.gameType === gt ? 'active' : ''}" data-switch-game="${gt}">${esc(window.I18N[lang].games[gt].name)}</button>
          `).join('')}
        </div>
      ` : ''}

      ${renderHeroHud(room.gameType)}

      <div class="section-label">
        <span>${esc(t('playersTitle'))} (${onlineCount}/${room.players.length})</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <button id="btn-swap-hero" type="button" class="pill pill-yellow" style="padding:4px 10px;font-size:12px;">${Ico.get('refresh', 13)} ${esc(t('changeHeroBtn'))}</button>
          <span class="section-hint">${onlineCount < minNeeded ? esc(t('minPlayersWarn')(minNeeded)) : '✅ Ready'}</span>
        </div>
      </div>
      <div class="player-grid">
        ${room.players.map(p => `
          <div class="player-chip ${!p.connected ? 'offline' : ''} ${p.id === playerId ? 'highlight' : ''}">
            <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
            <div class="p-meta">
              <div class="p-name">${esc(playerName(p))}<span class="lang-tag">${LANG_SHORT[p.lang] || '中'}</span></div>
              <div class="p-sub">
                ${p.id === room.hostId ? '👑 ' + esc(t('hostBadge')) : ''}
                ${p.id === playerId ? ' · ' + esc(t('youBadge')) : ''}
                ${!p.connected ? ' · ' + esc(t('offline')) : ''}
              </div>
            </div>
            ${isHost && p.id !== playerId ? `
              <div class="chip-actions">
                ${p.connected ? `<button class="mini-icon-btn" data-transfer="${p.id}" data-transfer-name="${esc(playerName(p))}" title="${esc(t('transferHostTitle'))}">${Ico.get('crown', 15)}</button>` : ''}
                <button class="mini-icon-btn" data-kick="${p.id}" title="Kick">${Ico.get('close', 14)}</button>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>

      ${renderSettingsControls(room.gameType, room.settings, isHost)}

      <div class="divider"></div>
      ${isHost ? `
        <button id="btn-start-game" class="btn btn-primary btn-full" ${onlineCount < minNeeded ? 'disabled' : ''}>
          ${esc(t('startGame'))} (${onlineCount}P) 🎮
        </button>
      ` : `
        <div style="text-align:center;font-weight:800;color:#64748B;padding:10px;">⏳ ${esc(t('waitingHost'))}</div>
      `}
      ${renderReactionBar()}
    `;

    bindReactionButtons();
    bindHeroHud(room.gameType);
    document.getElementById('btn-swap-hero')?.addEventListener('click', () => { window.SoundFX.click(); openLobbyHeroSwapModal(); });

    const openQrModal = () => {
      window.SoundFX.click();
      $modalTitle.innerHTML = `${Ico.get('qr', 20)} <span>${esc(t('qrModalTitle'))} · ${esc(room.code)}</span>`;
      const src = qrCache[inviteUrl] || document.getElementById('lobby-qr-img')?.src || '';
      $modalBody.innerHTML = `
        <div style="text-align:center;">
          <div style="background:#FFF;border:2px solid #18181B;border-radius:18px;padding:14px;display:inline-block;box-shadow:0 4px 0 #18181B;">
            <img src="${src}" style="width:240px;height:240px;display:block;" alt="QR" />
          </div>
          <div class="room-code-big" style="margin-top:12px;">${esc(room.code)}</div>
          <p style="font-size:13px;word-break:break-all;margin-bottom:0;">${esc(inviteUrl)}</p>
        </div>
      `;
      $modalOverlay.classList.remove('hidden');
    };
    document.getElementById('btn-enlarge-qr')?.addEventListener('click', openQrModal);
    document.getElementById('lobby-qr-box')?.addEventListener('click', openQrModal);
    document.getElementById('btn-toggle-qr')?.addEventListener('click', () => {
      window.SoundFX.click();
      qrCollapsed = !qrCollapsed;
      render();
    });
    document.getElementById('btn-copy-link')?.addEventListener('click', () => {
      window.SoundFX.click();
      navigator.clipboard?.writeText(inviteUrl).then(() => toast(t('linkCopied'))).catch(() => toast(inviteUrl));
    });

    const ipSelect = document.getElementById('lan-ip-select');
    if (ipSelect) {
      ipSelect.addEventListener('change', (e) => {
        chosenIp = e.target.value;
        render();
      });
    }

    if (isHost) {
      $app.querySelectorAll('[data-switch-game]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.click();
          socket.emit('update_settings', { gameType: btn.dataset.switchGame });
        });
      });

      bindSettingsEvents((k, v) => {
        socket.emit('update_settings', { settings: { [k]: v } });
      }, room.settings);

      $app.querySelectorAll('[data-transfer]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.click();
          if (confirm(t('transferHostConfirm')(btn.dataset.transferName))) {
            socket.emit('transfer_host', { targetId: btn.dataset.transfer });
          }
        });
      });

      $app.querySelectorAll('[data-kick]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.click();
          socket.emit('kick_player', { targetId: btn.dataset.kick });
        });
      });

      const startBtn = document.getElementById('btn-start-game');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          window.SoundFX.pop();
          socket.emit('start_game', (res) => {
            if (res && !res.ok && res.error === 'NOT_ENOUGH_PLAYERS') {
              toast(t('minPlayersWarn')(res.minNeeded));
            }
          });
        });
      }
    }
  }

  // ==========================================
  // GAME 1 VIEW: UNDERCOVER (Trilingual!)
  // ==========================================
  function renderUndercover() {
    const gs = room.gameState;
    const isHost = room.hostId === playerId;
    const roleLabel = (r) => r === 'undercover' ? t('roleUndercover') : r === 'mr_white' ? t('roleMrWhite') : t('roleCivilian');

    if (gs.stage === 'REVEAL_DISCUSS') {
      const first = getPlayer(gs.firstSpeakerId);
      const wordText = gs.isMrWhite ? '???' : (gs.myWord ? (gs.myWord[lang] || gs.myWord.en) : '---');
      const otherWords = (!gs.isMrWhite && gs.myWord)
        ? ['zh', 'ja', 'en'].filter(l => l !== lang).map(l => `${LANG_SHORT[l]}: ${gs.myWord[l]}`).join('  /  ')
        : '';

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundN')(gs.round))}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${!gs.isMrWhite && gs.isAlive ? `
              <button id="uc-bridge-toggle" class="bridge-toggle" style="margin-top:0;">
                ${esc(showUcBridge ? t('hideBridge') : t('showBridge'))}
              </button>
            ` : ''}
            <span class="pill pill-static pill-mint">${gs.aliveIds.length} ${lang === 'ja' ? '人生存' : lang === 'zh' ? '人存活' : 'Alive'}</span>
          </div>
        </div>

        ${gs.isAlive ? `
          <div id="uc-secret-card" class="secret-card ${gs.isMrWhite ? 'mr-white' : ''}" oncontextmenu="return false">
            <div id="uc-card-locked">
              <div style="font-size:40px;margin-bottom:6px;">🕵️</div>
              <div style="font-size:19px;font-weight:900;">${esc(t('holdToPeek'))}</div>
              <div class="secret-hint" style="margin-top:4px;">${esc(t('releaseToHide'))}</div>
            </div>
            <div id="uc-card-open" class="hidden">
              <div class="secret-hint">${gs.isMrWhite ? esc(t('youAreMrWhite')) : (lang === 'ja' ? 'あなたの秘密ワード' : lang === 'zh' ? '你的秘密词语' : 'Your Secret Word')}</div>
              <div class="secret-word">${esc(wordText)}</div>
              ${gs.isMrWhite
                ? `<div class="secret-hint">${esc(t('mrWhiteTip'))}</div>`
                : (showUcBridge ? `<div class="secret-hint" style="margin-top:6px;">${esc(otherWords)}</div>` : '')
              }
            </div>
          </div>
        ` : `<div class="question-card" style="text-align:center;">${esc(t('spectatorNote'))}</div>`}

        <div class="profile-strip" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="p-avatar" style="background:${first?.color || '#FDE68A'};">${avHtml(first?.avatar, 32)}</div>
            <div>
              <div style="font-size:12px;color:#64748B;font-weight:800;">🎤 ${esc(t('firstSpeaker'))}</div>
              <div style="font-size:16px;font-weight:900;">${esc(playerName(first))}</div>
            </div>
          </div>
          <span class="pill pill-static pill-sky">${esc(gs.direction === 'cw' ? t('dirCW') : t('dirCCW'))}</span>
        </div>

        <div class="player-grid">
          ${room.players.map(p => {
            const alive = gs.aliveIds.includes(p.id);
            const elim = gs.eliminated.find(e => e.id === p.id);
            return `
              <div class="player-chip ${!alive ? 'eliminated' : ''} ${p.id === gs.firstSpeakerId ? 'highlight' : ''}">
                <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                <div class="p-meta">
                  <div class="p-name">${esc(playerName(p))}<span class="lang-tag">${LANG_SHORT[p.lang] || '中'}</span></div>
                  <div class="p-sub">${elim ? esc(roleLabel(elim.role)) : (p.id === gs.firstSpeakerId ? '🎤 #1' : '●')}</div>
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <div class="btn-row">
            ${gs.round === 1 ? `<button id="uc-redraw" class="btn btn-yellow">🔄 ${esc(t('redrawBtn'))}</button>` : ''}
            <button id="uc-start-vote" class="btn btn-primary">🗳️ ${esc(t('startVoteBtn'))}</button>
          </div>
        ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      `;

      document.getElementById('uc-bridge-toggle')?.addEventListener('click', () => {
        window.SoundFX.click();
        showUcBridge = !showUcBridge;
        localStorage.setItem('pb_uc_bridge', showUcBridge ? '1' : '0');
        render();
      });

      const card = document.getElementById('uc-secret-card');
      if (card) {
        const show = (e) => {
          e.preventDefault();
          card.classList.add('revealed');
          document.getElementById('uc-card-locked').classList.add('hidden');
          document.getElementById('uc-card-open').classList.remove('hidden');
          window.SoundFX.flip();
        };
        const hide = () => {
          card.classList.remove('revealed');
          document.getElementById('uc-card-locked').classList.remove('hidden');
          document.getElementById('uc-card-open').classList.add('hidden');
        };
        card.addEventListener('pointerdown', show);
        card.addEventListener('pointerup', hide);
        card.addEventListener('pointerleave', hide);
        card.addEventListener('pointercancel', hide);
      }

      document.getElementById('uc-redraw')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('uc_redraw'); });
      document.getElementById('uc-start-vote')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('uc_start_vote'); });
      return;
    }

    if (gs.stage === 'VOTING') {
      const canVote = gs.isAlive && !gs.myVote;
      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundN')(gs.round))}</span>
          <span class="pill pill-static pill-pink">${esc(t('voteProgress')(gs.votedIds.length, gs.aliveIds.length))}</span>
        </div>
        <h2 class="sheet-title" style="font-size:22px;">🗳️ ${esc(t('votingTitle'))}</h2>
        <p class="sheet-sub" style="margin-bottom:12px;">${esc(gs.isAlive ? t('votingSub') : t('spectatorNote'))}</p>

        ${canVote ? `
          <div class="vote-grid">
            ${gs.aliveIds.filter(id => id !== playerId).map(id => {
              const p = getPlayer(id);
              return `
                <button class="vote-option ${drafts.ucVote === id ? 'selected' : ''}" data-vote-id="${id}">
                  <div class="p-avatar" style="background:${p?.color || '#FFF'};">${avHtml(p?.avatar, 32)}</div>
                  <div style="font-weight:800;font-size:15px;">${esc(playerName(p))}</div>
                </button>`;
            }).join('')}
          </div>
          <button id="uc-confirm-vote" class="btn btn-primary btn-full" ${!drafts.ucVote ? 'disabled' : ''}>${esc(t('confirmVote'))}</button>
        ` : gs.myVote ? `
          <div class="question-card" style="text-align:center;background:var(--mint-soft);">
            ✅ ${esc(t('votedWait'))} (${esc(playerName(getPlayer(gs.myVote)))})
          </div>
        ` : ''}

        ${isHost ? `
          <div style="margin-top:14px;">
            <button id="uc-force-tally" class="btn btn-sm btn-yellow btn-full">${esc(t('forceTally'))}</button>
          </div>
        ` : ''}
      `;

      $app.querySelectorAll('[data-vote-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.click();
          drafts.ucVote = btn.dataset.voteId;
          render();
        });
      });
      document.getElementById('uc-confirm-vote')?.addEventListener('click', () => {
        if (!drafts.ucVote) return;
        window.SoundFX.pop();
        socket.emit('uc_cast_vote', { targetId: drafts.ucVote });
      });
      document.getElementById('uc-force-tally')?.addEventListener('click', () => {
        window.SoundFX.click();
        socket.emit('uc_force_tally');
      });
      return;
    }

    if (gs.stage === 'MR_WHITE_GUESS') {
      const mw = getPlayer(gs.mrWhiteGuessingId);
      const isMeWhite = gs.mrWhiteGuessingId === playerId;
      $app.innerHTML = `
        <div class="boom-card" style="background:var(--pink);">
          <div style="font-size:44px;">🃏</div>
          <h2 style="margin:6px 0;">${esc(t('mrWhiteChance')(playerName(mw)))}</h2>
          ${gs.mrWhiteGuessText ? `<div class="pill pill-static pill-yellow" style="font-size:20px;padding:8px 18px;margin-top:8px;">“${esc(gs.mrWhiteGuessText)}”</div>` : ''}
        </div>

        ${isMeWhite && !gs.mrWhiteGuessText ? `
          <div class="join-row" style="margin-bottom:14px;">
            <input id="mw-guess-input" class="text-input" placeholder="${esc(t('mrWhiteGuessPlaceholder'))}" value="${esc(drafts.mrWhiteGuess)}" />
            <button id="mw-guess-btn" class="btn btn-primary" style="flex-shrink:0;">${esc(t('submitGuess'))}</button>
          </div>
        ` : ''}

        ${isHost ? `
          <div class="section-label">${esc(t('hostJudgeTitle'))}</div>
          <div class="btn-row">
            <button id="mw-judge-yes" class="btn btn-mint">${esc(t('judgeCorrect'))}</button>
            <button id="mw-judge-no" class="btn btn-primary">${esc(t('judgeWrong'))}</button>
          </div>
        ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      `;

      const inp = document.getElementById('mw-guess-input');
      if (inp) {
        inp.addEventListener('input', (e) => { drafts.mrWhiteGuess = e.target.value; });
        document.getElementById('mw-guess-btn').addEventListener('click', () => {
          if (!drafts.mrWhiteGuess.trim()) return;
          window.SoundFX.pop();
          socket.emit('uc_mr_white_submit', { guess: drafts.mrWhiteGuess });
        });
      }
      document.getElementById('mw-judge-yes')?.addEventListener('click', () => socket.emit('uc_mr_white_judge', { correct: true }));
      document.getElementById('mw-judge-no')?.addEventListener('click', () => socket.emit('uc_mr_white_judge', { correct: false }));
      return;
    }

    if (gs.stage === 'VOTE_RESULT') {
      const vs = gs.voteSummary;
      const elimP = vs.eliminatedId ? getPlayer(vs.eliminatedId) : null;
      const maxC = Math.max(1, ...Object.values(vs.counts));

      $app.innerHTML = `
        <div class="question-card" style="text-align:center;background:${vs.isTie ? 'var(--sky-soft)' : 'var(--coral-soft)'};">
          <div style="font-size:40px;">${vs.isTie ? '⚖️' : '🚨'}</div>
          <h2 style="margin:6px 0 4px;">${esc(vs.isTie ? t('tieTitle') : t('eliminatedTitle')(playerName(elimP)))}</h2>
          ${elimP ? `<span class="pill pill-static pill-yellow" style="font-size:14px;">${esc(roleLabel(vs.eliminatedRole))}</span>` : ''}
        </div>

        <div style="margin:14px 0 18px;">
          ${Object.entries(vs.counts).sort((a, b) => b[1] - a[1]).map(([id, c]) => {
            const p = getPlayer(id);
            const voters = vs.ballotList.filter(b => b.targetId === id).map(b => avEmoji(getPlayer(b.voterId)?.avatar)).join(' ');
            return `
              <div class="bar-row">
                <div class="bar-head">
                  <span>${avEmoji(p?.avatar)} ${esc(playerName(p))} <span style="font-size:12px;color:#64748B;">${voters}</span></span>
                  <span>${c}</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${(c / maxC) * 100}%"></div></div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <button id="uc-next-round" class="btn btn-primary btn-full">${esc(t('nextRoundBtn'))} →</button>
        ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
        ${renderReactionBar()}
      `;
      bindReactionButtons();
      document.getElementById('uc-next-round')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('uc_next_round'); });
      return;
    }

    // GAME_OVER (Trilingual word reveal!)
    const winTitle = gs.winner === 'civilians' ? t('winCivilians') : gs.winner === 'mr_white' ? t('winMrWhite') : t('winUndercover');
    const pair = gs.reveal.pair;
    $app.innerHTML = `
      <div class="answer-hero" style="background:var(--yellow);">
        <div style="font-size:24px;font-weight:900;">${esc(winTitle)}</div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:center;margin-top:10px;">
          <span class="pill pill-static pill-mint">${esc(t('civilianWordLabel'))}: <b>${esc(pair.civilian.zh)} / ${esc(pair.civilian.ja)} / ${esc(pair.civilian.en)}</b></span>
          <span class="pill pill-static pill-pink">${esc(t('undercoverWordLabel'))}: <b>${esc(pair.undercover.zh)} / ${esc(pair.undercover.ja)} / ${esc(pair.undercover.en)}</b></span>
        </div>
      </div>

      <div class="score-list">
        ${room.players.map(p => {
          const r = gs.reveal.roles[p.id];
          const badgeCls = r === 'undercover' ? 'pink' : r === 'mr_white' ? 'gold' : '';
          return `
            <div class="score-row">
              <div class="score-left">
                <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                <div>
                  <div class="p-name">${esc(playerName(p))}</div>
                  <span class="mini-badge ${badgeCls}">${esc(roleLabel(r))}</span>
                </div>
              </div>
              <div style="font-weight:900;font-size:17px;">${p.score} pts</div>
            </div>`;
        }).join('')}
      </div>

      ${isHost ? `
        <div class="btn-row">
          <button id="btn-again" class="btn btn-primary">🔄 ${esc(t('playAgain'))}</button>
          <button id="btn-to-lobby" class="btn btn-yellow">🎲 ${esc(t('backLobby'))}</button>
        </div>
      ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      ${renderReactionBar()}
    `;
    bindReactionButtons();
    document.getElementById('btn-again')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('start_game'); });
    document.getElementById('btn-to-lobby')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('back_to_lobby'); });
  }

  // ==========================================
  // GAME 2 VIEW: NUMBER MASTER (v6 with 12 Hero Skills!)
  // ==========================================
  function renderNumberMaster() {
    const gs = room.gameState;
    const isHost = room.hostId === playerId;
    const qText = gs.question[`q_${lang}`] || gs.question.q_en;
    const uText = gs.question[`unit_${lang}`] || gs.question.unit_en;
    const hid = myHeroId();
    const hs = gs.myHeroState || {};

    if (gs.stage === 'GUESSING') {
      const submitted = gs.myGuess !== null;
      const canFoxPeek = gs.heroSkills && hid === 'fox' && !submitted && hs.charges > 0 && !hs.peeked;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static pill-sky">${gs.submittedGuessIds.length} / ${room.players.filter(p => p.connected).length} ✓</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="nm-timer-fill" class="timer-fill" style="width:100%;"></div></div>
          <div id="nm-timer-num" class="timer-num">${room.settings.guessTime}s</div>
        </div>

        <div class="question-card">
          <span class="pill pill-static pill-mint">${esc(t('unitLabel'))}: ${esc(uText)}</span>
          <div class="question-text">${esc(qText)}</div>
        </div>

        ${hs.peeked ? `
          <div class="peek-intel-box">${esc(t('nmFoxPeekResult')(Hero.getName(hs.peeked.heroId, lang), formatNum(hs.peeked.value)))}</div>
        ` : canFoxPeek ? `
          <button id="nm-use-skill" type="button" class="hero-skill-btn">${esc(t('nmUseFoxBtn')(hs.charges))}</button>
        ` : ''}

        ${!submitted ? `
          <div class="join-row" style="margin-bottom:14px;">
            <input id="nm-guess-input" type="number" step="any" inputmode="decimal" class="text-input" style="font-size:22px;text-align:center;" placeholder="${esc(t('guessPlaceholder'))}" value="${esc(drafts.nmGuess)}" />
            <button id="nm-guess-submit" class="btn btn-primary" style="flex-shrink:0;">${esc(t('lockGuess'))}</button>
          </div>
        ` : `
          <div class="question-card" style="text-align:center;background:var(--mint-soft);font-weight:800;">
            ✅ ${esc(t('guessLocked')(formatNum(gs.myGuess)))}
          </div>
        `}

        <div class="player-grid">
          ${room.players.filter(p => p.connected).map(p => {
            const done = gs.submittedGuessIds.includes(p.id);
            return `
              <div class="player-chip ${done ? 'highlight' : ''}">
                <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                <div class="p-meta">
                  <div class="p-name">${esc(playerName(p))}</div>
                  <div class="p-sub">${done ? '✅ Locked' : '🤔 ...'}</div>
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `<button id="nm-skip-timer" class="btn btn-sm btn-yellow btn-full">${esc(t('skipTimerBtn'))}</button>` : ''}
      `;

      document.getElementById('nm-use-skill')?.addEventListener('click', () => {
        socket.emit('nm_use_skill', {}, (res) => {
          if (res && !res.ok && res.error === 'NO_GUESS_YET') {
            window.SoundFX.error();
            toast(t('nmFoxNoGuess'));
          } else {
            window.SoundFX.fanfare();
          }
        });
      });

      const inp = document.getElementById('nm-guess-input');
      if (inp) {
        inp.addEventListener('input', (e) => { drafts.nmGuess = e.target.value; });
        const submit = () => {
          if (drafts.nmGuess === '' || !Number.isFinite(Number(drafts.nmGuess))) return;
          window.SoundFX.pop();
          socket.emit('nm_submit_guess', { value: Number(drafts.nmGuess) });
        };
        document.getElementById('nm-guess-submit').addEventListener('click', submit);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      }
      document.getElementById('nm-skip-timer')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('nm_skip_timer'); });
      return;
    }

    if (gs.stage === 'BETTING') {
      const myBets = gs.myBets || [];
      const needTwo = Boolean(gs.heroSkills && hs.doubleBetActive && gs.betOptions.length >= 2);
      const betsDone = myBets.length >= (needTwo ? 2 : 1);
      const canOcto = gs.heroSkills && hid === 'octopus' && hs.charges > 0 && !hs.doubleBetActive && myBets.length === 0 && gs.betOptions.length >= 2;
      const canDino = gs.heroSkills && hid === 'dino' && hs.charges > 0 && !hs.allInActive;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static pill-pink">${gs.submittedBetIds.length} / ${room.players.filter(p => p.connected).length} 🪙</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="nm-timer-fill" class="timer-fill warn" style="width:100%;"></div></div>
          <div id="nm-timer-num" class="timer-num">20s</div>
        </div>

        <h2 class="sheet-title" style="font-size:22px;">${esc(t('betTitle'))}</h2>
        <p class="sheet-sub" style="margin-bottom:10px;">${esc(t('betSub'))}</p>
        <div style="font-size:13.5px;font-weight:800;color:var(--muted);margin-bottom:10px;">📌 ${esc(qText)} (${esc(uText)})</div>

        ${canOcto ? `<button id="nm-use-skill" type="button" class="hero-skill-btn">${esc(t('nmUseOctoBtn')(hs.charges))}</button>` : ''}
        ${needTwo && myBets.length < 2 ? `<div class="peek-intel-box">${esc(t('nmOctoPickSecond'))} (${myBets.length}/2)</div>` : ''}
        ${hs.allInActive ? `<div class="hero-skill-btn armed">${esc(t('nmDinoArmed'))}</div>` : canDino ? `<button id="nm-use-skill" type="button" class="hero-skill-btn dino-btn">${esc(t('nmUseDinoBtn'))}</button>` : ''}

        <div class="bet-strip">
          ${gs.betOptions.map(opt => {
            const isSel = myBets.includes(opt.key);
            if (opt.key === 'ALL_TOO_HIGH') {
              return `
                <button class="bet-card special ${isSel ? 'selected' : ''}" data-bet-key="ALL_TOO_HIGH">
                  <div class="bet-val" style="font-size:16px;">📉 ${esc(t('allTooHigh'))}</div>
                  <div class="bet-guesser" style="${isSel ? 'color:#FFF;' : ''}">${esc(t('allTooHighSub'))}</div>
                </button>`;
            }
            const names = opt.guesserIds.map(id => {
              const p = getPlayer(id);
              return p ? `${avEmoji(p.avatar)} ${playerName(p)}` : '';
            }).join(', ');
            return `
              <button class="bet-card ${isSel ? 'selected' : ''}" data-bet-key="${esc(opt.key)}">
                <div class="bet-val">${esc(formatNum(opt.value))}</div>
                <div class="bet-guesser">${esc(names)}</div>
              </button>`;
          }).join('')}
        </div>

        ${betsDone ? `<div style="text-align:center;font-weight:800;color:#16A34A;margin:8px 0;">✅ ${esc(t('betLocked'))}</div>` : ''}
        ${isHost ? `<button id="nm-skip-timer" class="btn btn-sm btn-yellow btn-full" style="margin-top:8px;">${esc(t('skipTimerBtn'))}</button>` : ''}
      `;

      document.getElementById('nm-use-skill')?.addEventListener('click', () => {
        window.SoundFX.fanfare();
        socket.emit('nm_use_skill', {});
      });

      $app.querySelectorAll('[data-bet-key]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.pop();
          socket.emit('nm_submit_bet', { optionKey: btn.dataset.betKey });
        });
      });
      document.getElementById('nm-skip-timer')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('nm_skip_timer'); });
      return;
    }

    if (gs.stage === 'ROUND_RESULT') {
      const res = gs.result;
      const fact = res[`fact_${lang}`] || res.fact_en;
      const badgeText = (b) => b === 'closest' ? t('badgeClosest') : b === 'bullseye' ? t('badgeBullseye') : b === 'solo_bet' ? t('badgeSoloBet') : t('badgeBetWin');

      const guessedPlayers = room.players
        .filter(p => res.breakdown[p.id]?.guess !== null)
        .sort((a, b) => res.breakdown[a.id].guess - res.breakdown[b.id].guess);

      const vals = [res.answer, ...guessedPlayers.map(p => res.breakdown[p.id].guess)];
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const span = maxV - minV || 1;
      const pct = (v) => 6 + ((v - minV) / span) * 88;

      const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
      const hasBets = gs.betsByOption && Object.keys(gs.betsByOption).length > 0;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static pill-mint">${esc(uText)}</span>
        </div>

        <div class="ruler-box">
          <div class="answer-hero">
            <div style="font-size:12px;font-weight:800;color:#166534;">✨ ${esc(t('exactAnswer'))}</div>
            <div class="answer-big">${esc(formatNum(res.answer))} <span style="font-size:16px;">${esc(uText)}</span></div>
          </div>

          <div class="ruler-track tall">
            <div class="ruler-line"></div>
            ${guessedPlayers.map((p, idx) => {
              const gVal = res.breakdown[p.id].guess;
              const tier = idx % 3;
              return `
                <div class="ruler-pin" style="left:${pct(gVal)}%;" title="${esc(playerName(p))}: ${gVal}">
                  <div class="ruler-label tier-${tier}">${avEmoji(p.avatar)} ${esc(formatNum(gVal))}</div>
                  <div class="ruler-dot" style="background:${p.color};"></div>
                </div>`;
            }).join('')}
            <div class="ruler-pin ans" style="left:${pct(res.answer)}%; z-index:5;">
              <div class="ruler-dot"></div>
            </div>
          </div>

          ${hasBets ? `
            <div style="font-size:11.5px;font-weight:800;color:var(--muted);text-align:center;margin-top:4px;">🪙 ${esc(t('betSummaryLabel'))}</div>
            <div class="bet-result-strip">
              ${gs.betOptions.filter(o => (gs.betsByOption[o.key] || []).length > 0).map(o => {
                const isWin = o.key === res.winningBetKey;
                const bettors = (gs.betsByOption[o.key] || []).map(id => avEmoji(getPlayer(id)?.avatar)).join('');
                const lbl = o.key === 'ALL_TOO_HIGH' ? t('allTooHigh') : formatNum(o.value);
                return `<span class="bet-res-chip ${isWin ? 'winner' : ''}">${isWin ? '✓ ' : ''}${esc(lbl)}: ${bettors}</span>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="fact-box">💡 ${esc(fact)}</div>
        </div>

        <div class="score-list">
          ${sortedPlayers.map((p, i) => {
            const b = res.breakdown[p.id] || { guess: null, delta: 0, badges: [], heroTags: [] };
            return `
              <div class="score-row ${i === 0 ? 'rank-1' : ''}">
                <div class="score-left">
                  <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                  <div>
                    <div class="p-name">${esc(playerName(p))} <span style="font-size:12px;color:var(--muted);">(${b.guess !== null ? esc(formatNum(b.guess)) : '—'})</span></div>
                    <div class="score-badges">
                      ${(b.badges || []).map(bg => `<span class="mini-badge ${bg === 'solo_bet' ? 'gold' : bg === 'bullseye' ? 'pink' : ''}">${esc(badgeText(bg))}</span>`).join('')}
                      ${(b.heroTags || []).map(ht => `<span class="mini-badge ${ht.val < 0 ? 'hero-neg' : 'hero-tag'}">${esc(formatHeroTag(ht))}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div style="font-weight:900;font-size:18px;font-family:var(--font-display);" data-count-from="${prevScores[p.id] ?? p.score}" data-count-to="${p.score}">${p.score}</div>
                  ${b.delta > 0 ? `<div style="font-size:12px;font-weight:900;color:#16A34A;">+${b.delta}</div>` : b.delta < 0 ? `<div style="font-size:12px;font-weight:900;color:#EF4444;">${b.delta}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <button id="nm-next" class="btn btn-primary btn-full">
            ${gs.round >= gs.totalRounds ? '🏆 ' + esc(t('viewFinal')) : esc(t('nextQuestion')) + ' →'}
          </button>
        ` : `<div style="text-align:center;color:var(--muted);font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
        ${renderReactionBar()}
      `;

      bindReactionButtons();
      document.getElementById('nm-next')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('nm_next'); });
      return;
    }

    // GAME_OVER
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const aw = gs.awards || {};
    $app.innerHTML = `
      <h1 class="sheet-title" style="text-align:center;">${esc(t('gameOverTitle'))}</h1>
      <div class="tag-row" style="justify-content:center;margin-bottom:16px;">
        ${aw.mvpId ? `<span class="pill pill-static pill-yellow">${esc(t('awardMvp'))}: ${esc(avEmoji(getPlayer(aw.mvpId)?.avatar))} ${esc(playerName(getPlayer(aw.mvpId)))}</span>` : ''}
        ${aw.calculatorId ? `<span class="pill pill-static pill-mint">${esc(t('awardCalc'))}: ${esc(playerName(getPlayer(aw.calculatorId)))}</span>` : ''}
        ${aw.bettorId ? `<span class="pill pill-static pill-pink">${esc(t('awardBet'))}: ${esc(playerName(getPlayer(aw.bettorId)))}</span>` : ''}
      </div>

      <div class="score-list">
        ${sorted.map((p, idx) => `
          <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
            <div class="score-left">
              <strong style="width:24px;font-size:18px;">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1)}</strong>
              <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
              <div class="p-name">${esc(playerName(p))}</div>
            </div>
            <div style="font-weight:900;font-size:20px;">${p.score} pts</div>
          </div>
        `).join('')}
      </div>

      ${isHost ? `
        <div class="btn-row">
          <button id="btn-again" class="btn btn-primary">🔄 ${esc(t('playAgain'))}</button>
          <button id="btn-to-lobby" class="btn btn-yellow">🎲 ${esc(t('backLobby'))}</button>
        </div>
      ` : `<div style="text-align:center;color:var(--muted);font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      ${renderReactionBar()}
    `;
    bindReactionButtons();
    document.getElementById('btn-again')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('start_game'); });
    document.getElementById('btn-to-lobby')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('back_to_lobby'); });
  }

  // ==========================================
  // GAME 3 VIEW: WORD BOMB (v2 Trilingual Synced Traps + Kana Mode!)
  // ==========================================
  function renderWordBomb() {
    const gs = room.gameState;
    const isHost = room.hostId === playerId;
    const mixed = isMixedLanguageRoom();

    const promptTitle = gs.prompt.type === 'pinyin'
      ? gs.prompt.main
      : (gs.prompt[lang] || gs.prompt.en || gs.prompt.zh);

    let promptSub = '';
    if (gs.prompt.type === 'pinyin') {
      promptSub = gs.prompt[lang] || '';
    } else if (gs.prompt.type === 'category' || gs.prompt.type === 'kana') {
      promptSub = ['zh', 'ja', 'en'].filter(l => l !== lang).map(l => gs.prompt[l]).filter(Boolean).join(' · ');
    }

    if (gs.stage === 'SET_TRAPS') {
      const tm = getPlayer(gs.trapMasterId);
      if (gs.isTrapMaster) {
        const sugList = gs.suggestedTraps || [];
        const selectedKeys = new Set(drafts.wbSelectedTraps.map(trapKey));

        $app.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
            <span class="pill pill-static pill-pink">😈 Trap Master</span>
          </div>

          <div class="question-card" style="text-align:center;">
            <div class="bomb-prompt-big" style="font-size:28px;">${esc(promptTitle)}</div>
            ${promptSub ? `<div style="font-size:12.5px;color:#64748B;font-weight:700;">${esc(promptSub)}</div>` : ''}
          </div>

          <h2 style="margin:0 0 4px;font-size:20px;font-weight:900;">${esc(t('trapMasterTitle'))}</h2>
          <p class="sheet-sub" style="margin-bottom:12px;">${esc(t('trapMasterSub'))}</p>

          <div class="trap-chips">
            ${sugList.map((tr, idx) => {
              const isSel = selectedKeys.has(trapKey(tr));
              const main = trapMainText(tr);
              const other = mixed ? trapOtherText(tr) : '';
              return `
                <button type="button" class="trap-chip ${isSel ? 'selected' : ''}" data-trap-idx="${idx}">
                  ${isSel ? '💣 ' : ''}${esc(main)}${other ? ` <span style="font-size:11px;color:#64748B;font-weight:700;">(${esc(other)})</span>` : ''}
                </button>`;
            }).join('')}
          </div>

          <div class="join-row" style="margin:12px 0;">
            <input id="wb-custom-trap" class="text-input" maxlength="20" placeholder="${esc(t('customTrapPlaceholder'))}" value="${esc(drafts.wbCustomTrap)}" />
            <button id="wb-add-trap" class="btn btn-sm btn-yellow" style="flex-shrink:0;">+ ${esc(t('addTrap'))}</button>
          </div>

          <div style="margin-bottom:14px;font-size:13.5px;font-weight:800;">
            ${esc(t('selectedTraps'))} (${drafts.wbSelectedTraps.length}/2):
            ${drafts.wbSelectedTraps.map((tr, idx) => `<span class="pill pill-static pill-red" style="margin-left:4px;cursor:pointer;" data-rm-trap="${idx}">💣 ${esc(trapMainText(tr))} ✕</span>`).join('')}
          </div>

          <div class="btn-row">
            ${isHost ? `<button id="wb-skip-prompt" class="btn btn-yellow" style="flex:0 0 auto;">${esc(t('skipPromptBtn'))}</button>` : ''}
            <button id="wb-lock-traps" class="btn btn-primary" ${drafts.wbSelectedTraps.length === 0 ? 'disabled' : ''}>
              ${esc(t('lockTrapsBtn'))}
            </button>
          </div>
        `;

        $app.querySelectorAll('[data-trap-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            window.SoundFX.click();
            const tr = sugList[Number(btn.dataset.trapIdx)];
            if (!tr) return;
            const k = trapKey(tr);
            if (drafts.wbSelectedTraps.some(x => trapKey(x) === k)) {
              drafts.wbSelectedTraps = drafts.wbSelectedTraps.filter(x => trapKey(x) !== k);
            } else {
              if (drafts.wbSelectedTraps.length >= 2) drafts.wbSelectedTraps.shift();
              drafts.wbSelectedTraps.push(tr);
            }
            render();
          });
        });

        $app.querySelectorAll('[data-rm-trap]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.rmTrap);
            drafts.wbSelectedTraps.splice(idx, 1);
            render();
          });
        });

        const inp = document.getElementById('wb-custom-trap');
        inp.addEventListener('input', (e) => { drafts.wbCustomTrap = e.target.value; });
        const addCustom = () => {
          const w = drafts.wbCustomTrap.trim();
          if (!w) return;
          const customObj = { zh: w, en: w, ja: w, aliases: [] };
          const k = trapKey(customObj);
          if (!drafts.wbSelectedTraps.some(x => trapKey(x) === k)) {
            if (drafts.wbSelectedTraps.length >= 2) drafts.wbSelectedTraps.shift();
            drafts.wbSelectedTraps.push(customObj);
          }
          drafts.wbCustomTrap = '';
          window.SoundFX.pop();
          render();
        };
        document.getElementById('wb-add-trap').addEventListener('click', addCustom);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') addCustom(); });

        document.getElementById('wb-lock-traps').addEventListener('click', () => {
          if (!drafts.wbSelectedTraps.length) return;
          window.SoundFX.pop();
          socket.emit('wb_lock_traps', { traps: drafts.wbSelectedTraps });
        });
        document.getElementById('wb-skip-prompt')?.addEventListener('click', () => {
          window.SoundFX.click();
          socket.emit('wb_skip_prompt');
        });
      } else {
        $app.innerHTML = `
          <span class="pill pill-static pill-yellow" style="margin-bottom:12px;">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <div class="question-card" style="text-align:center;">
            <div style="font-size:44px;">😈</div>
            <h2 style="margin:6px 0;">${esc(t('trapWaitTitle')(playerName(tm)))}</h2>
            <p style="margin:0 0 12px;color:#475569;font-size:14px;">${esc(t('trapWaitSub'))}</p>
            <div class="pill pill-static pill-mint" style="font-size:19px;padding:8px 18px;">${esc(promptTitle)}</div>
            ${promptSub ? `<div style="font-size:12px;color:#64748B;margin-top:8px;font-weight:700;">${esc(promptSub)}</div>` : ''}
          </div>
          ${isHost ? `<button id="wb-skip-prompt" class="btn btn-sm btn-yellow btn-full">${esc(t('skipPromptBtn'))}</button>` : ''}
        `;
        document.getElementById('wb-skip-prompt')?.addEventListener('click', () => {
          window.SoundFX.click();
          socket.emit('wb_skip_prompt');
        });
      }
      return;
    }

    if (gs.stage === 'PASSING') {
      const activeP = getPlayer(gs.activePlayerId);
      const isMyTurn = gs.activePlayerId === playerId;
      const isTyping = gs.effectiveTrapMode === 'typing_auto';

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${isHost && gs.passCount === 0 ? `<button id="wb-skip-prompt" class="pill pill-yellow">${esc(t('skipPromptBtn'))}</button>` : ''}
            <span class="pill pill-static pill-sky">${esc(t('passCounter')(gs.passCount))}</span>
          </div>
        </div>

        <div class="bomb-stage ${isMyTurn ? 'my-turn' : ''}">
          <div class="bomb-prompt-big" style="font-size:26px;">${esc(promptTitle)}</div>
          ${promptSub ? `<div style="font-size:12px;color:#475569;font-weight:700;margin-bottom:8px;">${esc(promptSub)}</div>` : ''}
          <div class="bomb-icon-anim" style="color:var(--red);">${Ico.get('bomb', 56)}</div>
          <div id="wb-countdown" class="bomb-countdown">${gs.turnDuration}.0s</div>
          <div style="font-size:18px;font-weight:900;margin-top:4px;">
            ${isMyTurn ? esc(t('yourTurnBomb')) : `${avEmoji(activeP?.avatar)} ${esc(t('turnOfPlayer')(playerName(activeP)))}`}
          </div>
        </div>

        ${isMyTurn && !isTyping ? `
          <button id="wb-pass-btn" class="giant-pass-btn">${esc(t('sayAndPass'))}</button>
        ` : ''}

        ${isMyTurn && isTyping ? `
          <div class="join-row" style="margin-bottom:10px;">
            <input id="wb-word-input" class="text-input" placeholder="${esc(t('typeWordPlaceholder'))}" value="${esc(drafts.wbWord)}" autocomplete="off" />
            <button id="wb-send-word" class="btn btn-primary" style="flex-shrink:0;">${esc(t('sendWord'))}</button>
          </div>
        ` : ''}

        ${gs.isTrapMaster && !isTyping ? `
          <div class="question-card" style="background:#FEF2F2;border-color:#B91C1C;">
            <div style="font-size:13.5px;font-weight:800;margin-bottom:10px;color:#991B1B;">${esc(t('detonateTitle'))}</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(gs.lockedTraps || []).map((tr, idx) => {
                const main = trapMainText(tr);
                const other = trapOtherText(tr);
                return `
                  <button class="detonate-btn" data-detonate-idx="${idx}">
                    ${esc(t('detonateBtn')(main))}
                    ${other ? `<span class="detonate-sub">${esc(other)}</span>` : ''}
                  </button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${gs.usedWords && gs.usedWords.length ? `
          <div class="section-label">${esc(t('usedWordsLabel'))} (${gs.usedWords.length})</div>
          <div class="word-cloud">
            ${gs.usedWords.slice(-24).reverse().map(u => `<span class="used-word-pill">${esc(u.word)}</span>`).join('')}
          </div>
        ` : ''}

        <div class="player-grid" style="margin-top:14px;">
          ${gs.turnOrder.map(id => {
            const p = getPlayer(id);
            return `
              <div class="player-chip ${id === gs.activePlayerId ? 'active-turn' : ''}">
                <div class="p-avatar" style="background:${p?.color || '#FFF'};">${avHtml(p?.avatar, 32)}</div>
                <div class="p-meta">
                  <div class="p-name">${esc(playerName(p))}<span class="lang-tag">${LANG_SHORT[p?.lang] || '中'}</span></div>
                  <div class="p-sub">${id === gs.activePlayerId ? '💣 HOLDING' : `${p?.score || 0} pts`}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
      `;

      document.getElementById('wb-skip-prompt')?.addEventListener('click', () => {
        window.SoundFX.click();
        socket.emit('wb_skip_prompt');
      });

      document.getElementById('wb-pass-btn')?.addEventListener('click', () => {
        window.SoundFX.pop();
        socket.emit('wb_pass', {});
      });

      const wordInp = document.getElementById('wb-word-input');
      if (wordInp) {
        wordInp.addEventListener('input', (e) => { drafts.wbWord = e.target.value; });
        const send = () => {
          const w = drafts.wbWord.trim();
          if (!w) return toast(t('emptyWordToast'));
          socket.emit('wb_pass', { word: w }, (res) => {
            if (res && !res.ok) {
              window.SoundFX.error();
              if (res.error === 'DUPLICATE_WORD') toast(t('dupWordToast'));
            } else {
              drafts.wbWord = '';
              if (!res?.boom) window.SoundFX.pop();
            }
          });
        };
        document.getElementById('wb-send-word').addEventListener('click', send);
        wordInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      }

      $app.querySelectorAll('[data-detonate-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          socket.emit('wb_detonate', { trapIdx: Number(btn.dataset.detonateIdx) });
        });
      });
      return;
    }

    if (gs.stage === 'BOOM_RESULT') {
      const b = gs.boomInfo;
      const victim = getPlayer(b.victimId);
      const sorted = [...room.players].sort((a, b2) => b2.score - a.score);
      const trigWord = b.triggeredTrap ? trapMainText(b.triggeredTrap) : '';

      $app.innerHTML = `
        <div class="boom-card">
          <div style="font-size:54px;line-height:1;">💥</div>
          <h2 style="margin:8px 0 6px;font-size:21px;font-weight:900;">
            ${b.reason === 'TRAP' ? esc(t('boomTrap')(playerName(victim), trigWord)) : esc(t('boomTimeout')(playerName(victim)))}
          </h2>
          <div style="margin-top:10px;font-size:13px;font-weight:800;color:#7F1D1D;">${esc(t('lockedTrapsProof'))}:</div>
          <div class="tag-row" style="justify-content:center;">
            ${(gs.lockedTraps || []).map(tr => {
              const main = trapMainText(tr);
              const other = trapOtherText(tr);
              return `<span class="pill pill-static pill-yellow">💣 ${esc(main)}${other ? ` (${esc(other)})` : ''}</span>`;
            }).join('')}
          </div>
          <div style="margin-top:10px;font-size:13px;font-weight:800;color:#166534;">
            ${b.reason === 'TRAP' && b.trapMasterId ? esc(t('mastermindBonus')) + ' · ' : ''}${esc(t('survivorsBonus'))}
          </div>
        </div>

        <div class="score-list">
          ${sorted.map((p, idx) => {
            const delta = b.roundPoints?.[p.id] || 0;
            return `
              <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
                <div class="score-left">
                  <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                  <div class="p-name">${esc(playerName(p))} ${p.id === b.victimId ? '💥' : p.id === b.trapMasterId ? '😈' : ''}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:900;font-size:18px;font-family:var(--font-display);" data-count-from="${prevScores[p.id] ?? p.score}" data-count-to="${p.score}">${p.score}</div>
                  ${delta > 0 ? `<div style="font-size:12px;font-weight:900;color:#16A34A;">+${delta}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <button id="wb-next" class="btn btn-primary btn-full">
            ${gs.round >= gs.totalRounds ? '🏆 ' + esc(t('viewFinal')) : esc(t('nextBombRound')) + ' →'}
          </button>
        ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
        ${renderReactionBar()}
      `;

      bindReactionButtons();
      document.getElementById('wb-next')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('wb_next'); });
      return;
    }

    // GAME_OVER
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    $app.innerHTML = `
      <h1 class="sheet-title" style="text-align:center;">${esc(t('gameOverTitle'))}</h1>
      <div class="score-list">
        ${sorted.map((p, idx) => `
          <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
            <div class="score-left">
              <strong style="width:24px;font-size:18px;">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1)}</strong>
              <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
              <div class="p-name">${esc(playerName(p))}</div>
            </div>
            <div style="font-weight:900;font-size:20px;">${p.score} pts</div>
          </div>
        `).join('')}
      </div>

      ${isHost ? `
        <div class="btn-row">
          <button id="btn-again" class="btn btn-primary">🔄 ${esc(t('playAgain'))}</button>
          <button id="btn-to-lobby" class="btn btn-yellow">🎲 ${esc(t('backLobby'))}</button>
        </div>
      ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      ${renderReactionBar()}
    `;
    bindReactionButtons();
    document.getElementById('btn-again')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('start_game'); });
    document.getElementById('btn-to-lobby')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('back_to_lobby'); });
  }


  // ==========================================
  // GAME 4 VIEW: WAVELENGTH (脑电波 / 波长)
  // ==========================================
  function polarPoint(val, radius, cx = 180, cy = 188) {
    const theta = Math.PI - (Math.max(0, Math.min(100, val)) / 100) * Math.PI;
    return { x: cx + radius * Math.cos(theta), y: cy - radius * Math.sin(theta) };
  }

  function wedgePath(v1, v2, radius = 152, cx = 180, cy = 188) {
    const a = Math.max(0, Math.min(100, v1));
    const b = Math.max(0, Math.min(100, v2));
    if (b <= a) return '';
    const p1 = polarPoint(a, radius, cx, cy);
    const p2 = polarPoint(b, radius, cx, cy);
    return `M ${cx} ${cy} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${radius} ${radius} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`;
  }

  function buildWavelengthSvg({ target, showTarget, needleVal, showNeedle, pins = [], animateShutter = false }) {
    const cx = 180, cy = 188, R = 152;
    let zonesHtml = '';
    if (showTarget && target !== null && target !== undefined) {
      zonesHtml = `
        <path d="${wedgePath(target - 16, target + 16, R, cx, cy)}" fill="#FDE68A" stroke="#1C1917" stroke-width="1.8"/>
        <path d="${wedgePath(target - 10, target + 10, R, cx, cy)}" fill="#FDBA74" stroke="#1C1917" stroke-width="1.8"/>
        <path d="${wedgePath(target - 4, target + 4, R, cx, cy)}" fill="#DF5A3B" stroke="#1C1917" stroke-width="2"/>
      `;
      const p4 = polarPoint(target, R - 24, cx, cy);
      const p3l = polarPoint(target - 7, R - 24, cx, cy);
      const p3r = polarPoint(target + 7, R - 24, cx, cy);
      const p2l = polarPoint(target - 13, R - 24, cx, cy);
      const p2r = polarPoint(target + 13, R - 24, cx, cy);
      zonesHtml += `
        <text x="${p4.x.toFixed(1)}" y="${(p4.y + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF">4</text>
        ${target - 7 >= 2 ? `<text x="${p3l.x.toFixed(1)}" y="${(p3l.y + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#1C1917">3</text>` : ''}
        ${target + 7 <= 98 ? `<text x="${p3r.x.toFixed(1)}" y="${(p3r.y + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#1C1917">3</text>` : ''}
        ${target - 13 >= 2 ? `<text x="${p2l.x.toFixed(1)}" y="${(p2l.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#1C1917">2</text>` : ''}
        ${target + 13 <= 98 ? `<text x="${p2r.x.toFixed(1)}" y="${(p2r.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#1C1917">2</text>` : ''}
      `;
    } else {
      // Closed mystery shutter pattern
      zonesHtml = `
        <path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#E0E7FF" stroke="#1C1917" stroke-width="3.5"/>
        <text x="${cx}" y="${cy - 68}" text-anchor="middle" font-size="22" font-weight="900" fill="#6366F1" opacity="0.55">? ? ?</text>
      `;
    }

    // Subtle tick marks every 10%
    let ticksHtml = '';
    for (let v = 10; v <= 90; v += 10) {
      const pOut = polarPoint(v, R, cx, cy);
      const pIn = polarPoint(v, R - (v === 50 ? 12 : 7), cx, cy);
      ticksHtml += `<line x1="${pOut.x.toFixed(1)}" y1="${pOut.y.toFixed(1)}" x2="${pIn.x.toFixed(1)}" y2="${pIn.y.toFixed(1)}" stroke="#1C1917" stroke-width="${v === 50 ? 2.5 : 1.5}" opacity="0.4"/>`;
    }

    // Draggable single needle
    let needleHtml = '';
    if (showNeedle) {
      const tip = polarPoint(needleVal, R - 10, cx, cy);
      needleHtml = `
        <g id="wl-needle-group">
          <line id="wl-needle-shadow" x1="${cx}" y1="${cy}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#1C1917" stroke-width="10" stroke-linecap="round"/>
          <line id="wl-needle-core" x1="${cx}" y1="${cy}" x2="${tip.x.toFixed(1)}" y2="${tip.y.toFixed(1)}" stroke="#DF5A3B" stroke-width="4.5" stroke-linecap="round"/>
          <circle id="wl-needle-knob" cx="${tip.x.toFixed(1)}" cy="${tip.y.toFixed(1)}" r="10" fill="#FDE68A" stroke="#1C1917" stroke-width="3"/>
        </g>
      `;
    }

    // Reveal pins for all guessers
    let pinsHtml = '';
    pins.forEach((pin, idx) => {
      const pLine = polarPoint(pin.val, R + 2, cx, cy);
      const pBadge = polarPoint(pin.val, R + 17 + (idx % 2) * 8, cx, cy);
      pinsHtml += `
        <line x1="${cx}" y1="${cy}" x2="${pLine.x.toFixed(1)}" y2="${pLine.y.toFixed(1)}" stroke="#1C1917" stroke-width="3" stroke-dasharray="5 3" opacity="0.8"/>
        <circle cx="${pBadge.x.toFixed(1)}" cy="${pBadge.y.toFixed(1)}" r="13" fill="${pin.color || '#FFF'}" stroke="#1C1917" stroke-width="2.5"/>
        <text x="${pBadge.x.toFixed(1)}" y="${(pBadge.y + 5).toFixed(1)}" text-anchor="middle" font-size="14">${pin.avatar}</text>
      `;
    });

    return `
      <svg id="wl-svg-dial" class="wl-svg" viewBox="0 0 360 218" xmlns="http://www.w3.org/2000/svg">
        <!-- Base dial -->
        <path d="M ${cx - R} ${cy + 5} A ${R} ${R} 0 0 1 ${cx + R} ${cy + 5} Z" fill="#1C1917"/>
        <path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#FFFFFF" stroke="#1C1917" stroke-width="4"/>
        ${zonesHtml}
        ${ticksHtml}
        <path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="none" stroke="#1C1917" stroke-width="4"/>
        ${animateShutter ? `<path class="wl-shutter-curtain" d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#C7D2FE" stroke="#18181B" stroke-width="3.5"/>` : ''}
        ${pinsHtml}
        ${needleHtml}
        <circle cx="${cx}" cy="${cy}" r="18" fill="#E54D2E" stroke="#18181B" stroke-width="3.5"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="#FFFFFF" stroke="#1C1917" stroke-width="2.5"/>
      </svg>
    `;
  }

  function bindWavelengthDialDrag(onValChange) {
    const svg = document.getElementById('wl-svg-dial');
    const slider = document.getElementById('wl-range-slider');
    if (!svg) return;

    const updateVisual = (v) => {
      drafts.wlDial = v;
      const tip = polarPoint(v, 142, 180, 188);
      const l1 = document.getElementById('wl-needle-shadow');
      const l2 = document.getElementById('wl-needle-core');
      const k = document.getElementById('wl-needle-knob');
      const badge = document.getElementById('wl-val-badge');
      if (l1) { l1.setAttribute('x2', tip.x.toFixed(1)); l1.setAttribute('y2', tip.y.toFixed(1)); }
      if (l2) { l2.setAttribute('x2', tip.x.toFixed(1)); l2.setAttribute('y2', tip.y.toFixed(1)); }
      if (k) { k.setAttribute('cx', tip.x.toFixed(1)); k.setAttribute('cy', tip.y.toFixed(1)); }
      if (slider) slider.value = v;
      if (badge) badge.textContent = v;
      onValChange && onValChange(v);
    };

    const calcFromClient = (clientX, clientY) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((clientX - rect.left) / rect.width) * 360;
      const sy = ((clientY - rect.top) / rect.height) * 218;
      const dx = sx - 180;
      const dy = Math.max(0, 188 - sy);
      const angle = Math.atan2(dy, dx);
      return Math.max(0, Math.min(100, Math.round(((Math.PI - angle) / Math.PI) * 100)));
    };

    let dragging = false;
    svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      isDraggingDial = true;
      svg.setPointerCapture?.(e.pointerId);
      updateVisual(calcFromClient(e.clientX, e.clientY));
    });
    svg.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateVisual(calcFromClient(e.clientX, e.clientY));
    });
    const stopDrag = () => { dragging = false; isDraggingDial = false; };
    svg.addEventListener('pointerup', stopDrag);
    svg.addEventListener('pointercancel', stopDrag);

    if (slider) {
      slider.addEventListener('input', (e) => updateVisual(Number(e.target.value)));
    }
  }

  function renderWavelength() {
    const gs = room.gameState;
    const isHost = room.hostId === playerId;
    const psychic = getPlayer(gs.psychicId);
    const mixed = isMixedLanguageRoom();

    const leftMain = gs.spectrum.left[lang] || gs.spectrum.left.en;
    const rightMain = gs.spectrum.right[lang] || gs.spectrum.right.en;
    const leftSub = mixed ? ['zh', 'ja', 'en'].filter(l => l !== lang).map(l => gs.spectrum.left[l]).join(' / ') : '';
    const rightSub = mixed ? ['zh', 'ja', 'en'].filter(l => l !== lang).map(l => gs.spectrum.right[l]).join(' / ') : '';

    const endpointsHtml = `
      <div class="wl-endpoints">
        <div class="wl-end-card left">← ${esc(leftMain)}${leftSub ? `<span class="wl-end-sub">${esc(leftSub)}</span>` : ''}</div>
        <div class="wl-end-card right">${esc(rightMain)} →${rightSub ? `<span class="wl-end-sub">${esc(rightSub)}</span>` : ''}</div>
      </div>
    `;

    if (gs.stage === 'CLUE_GIVING') {
      if (gs.isPsychic) {
        $app.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
            <span class="pill pill-static pill-pink">${esc(t('wlPsychicBadge'))}</span>
          </div>

          <h2 style="margin:0 0 4px;font-size:20px;font-weight:900;">${esc(t('wlYouArePsychic'))}</h2>
          <p class="sheet-sub" style="margin-bottom:12px;">${esc(t('wlPsychicInstruction'))}</p>

          <div class="wl-dial-wrap">
            ${buildWavelengthSvg({ target: gs.target, showTarget: true, needleVal: gs.target, showNeedle: false })}
            ${endpointsHtml}
          </div>

          <input id="wl-clue-input" class="text-input" style="margin-bottom:12px;" maxlength="44" placeholder="${esc(t('wlCluePlaceholder'))}" value="${esc(drafts.wlClue)}" />

          <div class="btn-row">
            <button id="wl-reroll" class="btn btn-yellow" style="flex:0 0 auto;">${esc(t('wlRerollBtn'))}</button>
            <button id="wl-clue-ready" class="btn btn-primary">${esc(t('wlClueReadyBtn'))}</button>
          </div>
        `;

        const inp = document.getElementById('wl-clue-input');
        inp.addEventListener('input', (e) => { drafts.wlClue = e.target.value; });
        const ready = () => { window.SoundFX.pop(); socket.emit('wl_clue_ready', { clue: drafts.wlClue }); };
        document.getElementById('wl-clue-ready').addEventListener('click', ready);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ready(); });
        document.getElementById('wl-reroll').addEventListener('click', () => { window.SoundFX.click(); socket.emit('wl_reroll'); });
      } else {
        $app.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
            <span class="pill pill-static pill-lavender">${avEmoji(psychic?.avatar)} ${esc(playerName(psychic))}</span>
          </div>

          <div class="question-card" style="text-align:center;">
            <div style="font-size:40px;">🔮</div>
            <h2 style="margin:6px 0 4px;">${esc(t('wlWaitPsychic')(playerName(psychic)))}</h2>
            <p style="margin:0;color:#475569;font-size:13.5px;">${esc(t('wlWaitPsychicSub'))}</p>
          </div>

          <div class="wl-dial-wrap">
            ${buildWavelengthSvg({ target: null, showTarget: false, needleVal: 50, showNeedle: false })}
            ${endpointsHtml}
          </div>
        `;
      }
      return;
    }

    if (gs.stage === 'GUESSING') {
      const guessers = room.players.filter(p => p.connected && p.id !== gs.psychicId);
      const locked = gs.myGuess !== null;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static pill-sky">${Ico.get('target', 13)} <span id="wl-guess-progress">${gs.submittedGuessIds.length} / ${guessers.length}</span></span>
        </div>

        ${gs.clue ? `
          <div class="clue-banner">
            <div style="font-size:12px;font-weight:800;color:#78350F;">${avEmoji(psychic?.avatar)} ${esc(playerName(psychic))} · ${esc(t('wlClueLabel'))}</div>
            <div class="clue-big">“${esc(gs.clue)}”</div>
          </div>
        ` : ''}

        <div class="wl-dial-wrap">
          ${buildWavelengthSvg({
            target: gs.isPsychic ? gs.target : null,
            showTarget: gs.isPsychic,
            needleVal: locked ? gs.myGuess : drafts.wlDial,
            showNeedle: !gs.isPsychic
          })}
          ${endpointsHtml}
          ${!gs.isPsychic && !locked ? `
            <div class="wl-slider-row">
              <span style="font-size:12px;font-weight:800;">0</span>
              <input id="wl-range-slider" class="wl-range" type="range" min="0" max="100" value="${drafts.wlDial}" />
              <span id="wl-val-badge" class="pill pill-static pill-yellow">${drafts.wlDial}</span>
            </div>
            <div style="text-align:center;font-size:12px;color:#64748B;font-weight:700;margin-top:6px;">${esc(t('wlDragHint'))}</div>
          ` : ''}
        </div>

        ${!gs.isPsychic && !locked ? `
          <button id="wl-lock-btn" class="btn btn-primary btn-full">${esc(t('wlLockDialBtn'))}</button>
        ` : !gs.isPsychic && locked ? `
          <div class="question-card" style="text-align:center;background:var(--mint-soft);font-weight:800;">✅ ${esc(t('wlDialLocked')(gs.myGuess))}</div>
        ` : `
          <div class="question-card" style="text-align:center;background:var(--sky-soft);font-weight:800;">${esc(t('wlPsychicWatching'))}</div>
        `}

        <div class="player-grid" style="margin-top:12px;">
          ${guessers.map(p => {
            const done = gs.submittedGuessIds.includes(p.id);
            return `
              <div class="player-chip ${done ? 'highlight' : ''}">
                <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                <div class="p-meta">
                  <div class="p-name">${esc(playerName(p))}</div>
                  <div class="p-sub">${done ? '✅ Locked' : '🎛️ ...'}</div>
                </div>
              </div>`;
          }).join('')}
        </div>

        ${(isHost || gs.isPsychic) ? `<button id="wl-force-reveal" class="btn btn-sm btn-yellow btn-full">${esc(t('wlForceReveal'))}</button>` : ''}
      `;

      if (!gs.isPsychic && !locked) {
        bindWavelengthDialDrag();
        document.getElementById('wl-lock-btn').addEventListener('click', () => {
          window.SoundFX.pop();
          socket.emit('wl_submit_guess', { value: drafts.wlDial });
        });
      }
      document.getElementById('wl-force-reveal')?.addEventListener('click', () => {
        window.SoundFX.click();
        socket.emit('wl_force_reveal');
      });
      return;
    }

    if (gs.stage === 'REVEAL') {
      const res = gs.roundResult;
      const pins = room.players
        .filter(p => p.id !== gs.psychicId && gs.guesses && gs.guesses[p.id] !== undefined)
        .map(p => ({ val: gs.guesses[p.id], avatar: avEmoji(p.avatar), color: p.color }));
      const sorted = [...room.players].sort((a, b) => b.score - a.score);
      const zoneLabel = (z, pts) => z === 'bullseye' ? t('wlBullseye') : z === 'close' ? t('wlClose') : z === 'near' ? t('wlNear') : z === 'psychic' ? t('wlPsychicPts')(pts) : t('wlMiss');

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          ${gs.clue ? `<span class="pill pill-static pill-pink">“${esc(gs.clue)}”</span>` : ''}
        </div>

        <div class="wl-dial-wrap">
          ${buildWavelengthSvg({ target: res.target, showTarget: true, needleVal: res.target, showNeedle: false, pins, animateShutter: true })}
          ${endpointsHtml}
        </div>

        <div class="score-list">
          ${sorted.map((p, idx) => {
            const b = res.breakdown[p.id] || { pts: 0, zone: 'miss', guess: null };
            const bCls = b.zone === 'bullseye' ? 'pink' : b.zone === 'close' ? 'gold' : b.zone === 'psychic' ? 'sky' : '';
            return `
              <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
                <div class="score-left">
                  <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                  <div>
                    <div class="p-name">${esc(playerName(p))} ${b.guess !== null ? `<span style="font-size:12px;color:#64748B;">(${b.guess})</span>` : ''}</div>
                    <span class="mini-badge ${bCls}">${esc(zoneLabel(b.zone, b.pts))}</span>
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:900;font-size:18px;font-family:var(--font-display);" data-count-from="${prevScores[p.id] ?? p.score}" data-count-to="${p.score}">${p.score}</div>
                  ${b.pts > 0 ? `<div style="font-size:12px;font-weight:900;color:#16A34A;">+${b.pts}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <button id="wl-next" class="btn btn-primary btn-full">
            ${gs.round >= gs.totalRounds ? '🏆 ' + esc(t('viewFinal')) : esc(t('nextBombRound')) + ' →'}
          </button>
        ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
        ${renderReactionBar()}
      `;

      bindReactionButtons();
      document.getElementById('wl-next')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('wl_next'); });
      return;
    }

    // GAME_OVER
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const aw = gs.awards || {};
    $app.innerHTML = `
      <h1 class="sheet-title" style="text-align:center;">${esc(t('gameOverTitle'))}</h1>
      <div class="tag-row" style="justify-content:center;margin-bottom:16px;">
        ${aw.mvpId ? `<span class="pill pill-static pill-yellow">${esc(t('awardMvp'))}: ${esc(avEmoji(getPlayer(aw.mvpId)?.avatar))} ${esc(playerName(getPlayer(aw.mvpId)))}</span>` : ''}
        ${aw.telepathId ? `<span class="pill pill-static pill-pink">${esc(t('wlAwardTelepath'))}: ${esc(playerName(getPlayer(aw.telepathId)))}</span>` : ''}
        ${aw.psychicId ? `<span class="pill pill-static pill-mint">${esc(t('wlAwardPsychic'))}: ${esc(playerName(getPlayer(aw.psychicId)))}</span>` : ''}
      </div>

      <div class="score-list">
        ${sorted.map((p, idx) => `
          <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
            <div class="score-left">
              <strong style="width:24px;font-size:18px;">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1)}</strong>
              <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
              <div class="p-name">${esc(playerName(p))}</div>
            </div>
            <div style="font-weight:900;font-size:20px;">${p.score} pts</div>
          </div>
        `).join('')}
      </div>

      ${isHost ? `
        <div class="btn-row">
          <button id="btn-again" class="btn btn-primary">🔄 ${esc(t('playAgain'))}</button>
          <button id="btn-to-lobby" class="btn btn-yellow">🎲 ${esc(t('backLobby'))}</button>
        </div>
      ` : `<div style="text-align:center;color:#64748B;font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      ${renderReactionBar()}
    `;
    bindReactionButtons();
    document.getElementById('btn-again')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('start_game'); });
    document.getElementById('btn-to-lobby')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('back_to_lobby'); });
  }

  // ==========================================
  // GAME 5 VIEW: QUIZ SHOW (v6 with 12 Hero Skills!)
  // ==========================================
  function quizCatMeta(cat) {
    const map = {
      anime: ['🎌', t('qsCatAnime')],
      games: ['🎮', t('qsCatGames')],
      movies: ['🎬', t('qsCatMovies')],
      celebs: ['🌟', t('qsCatCelebs')],
      music: ['🎵', t('qsCatMusic')],
      geo: ['🌍', t('qsCatGeo')],
      trivia: ['🔬', t('qsCatTrivia')],
      history: ['⚔️', t('qsCatHistory')],
      poetry: ['📜', t('qsCatPoetry')]
    };
    return map[cat] || ['🧠', cat];
  }

  function renderQuizShow() {
    const gs = room.gameState;
    const isHost = room.hostId === playerId;
    const [catIcon, catLabel] = quizCatMeta(gs.category);
    const LETTERS = ['A', 'B', 'C', 'D'];
    const hid = myHeroId();
    const hs = gs.myHeroState || {};

    if (gs.stage === 'CATEGORY_PREVIEW') {
      const canDino = gs.heroSkills && hid === 'dino' && hs.charges > 0 && !hs.meteorActive;
      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static pill-lavender">${esc(t('qsNextCategory'))}</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="qs-timer-fill" class="timer-fill" style="width:100%;"></div></div>
          <div id="qs-timer-num" class="timer-num">${gs.phaseDuration}s</div>
        </div>

        <div class="qs-cat-hero ${gs.isFinalDouble ? 'final-round' : ''}">
          ${gs.isFinalDouble ? `<div class="pill pill-static pill-red" style="margin-bottom:10px;font-size:13px;">${esc(t('qsFinalBanner'))}</div>` : ''}
          <div class="qs-cat-icon">${catIcon}</div>
          <div class="qs-cat-name">${esc(catLabel)}</div>
          ${gs.doubleActiveIds.length ? `
            <div style="margin-top:10px;font-size:13px;font-weight:800;">
              ⚡ ×2: ${gs.doubleActiveIds.map(id => `${avEmoji(getPlayer(id)?.avatar)} ${esc(playerName(getPlayer(id)))}`).join(', ')}
            </div>
          ` : ''}
        </div>

        ${gs.myDoubleActive ? `
          <div class="double-card-btn activated">${esc(t('qsDoubleActivated'))}</div>
        ` : gs.canUseDouble ? `
          <button id="qs-use-double" class="double-card-btn">${esc(t('soloDoubleLeft')(gs.doubleCardsLeft || 1))}</button>
        ` : room.settings.doubleCard ? `
          <div style="text-align:center;font-size:13px;font-weight:700;color:var(--muted);margin-bottom:10px;">${esc(t('qsDoubleAlreadyUsed'))}</div>
        ` : ''}

        ${hs.meteorActive ? `
          <div class="hero-skill-btn armed">${esc(t('qsDinoArmed'))}</div>
        ` : canDino ? `
          <button id="qs-use-skill" type="button" class="hero-skill-btn dino-btn">${esc(t('qsUseDinoBtn'))}</button>
        ` : ''}

        ${isHost ? `<button id="qs-skip" class="btn btn-sm btn-yellow btn-full">${esc(t('qsSkipPreview'))}</button>` : ''}
      `;

      document.getElementById('qs-use-double')?.addEventListener('click', () => {
        window.SoundFX.fanfare();
        socket.emit('qs_use_double');
      });
      document.getElementById('qs-use-skill')?.addEventListener('click', () => {
        window.SoundFX.fanfare();
        socket.emit('qs_use_skill', {});
      });
      document.getElementById('qs-skip')?.addEventListener('click', () => {
        window.SoundFX.click();
        socket.emit('qs_skip_phase');
      });
      return;
    }

    if (gs.stage === 'QUESTION') {
      const q = gs.question;
      const qText = q[`q_${lang}`] || q.q_en;
      const opts = q[`opts_${lang}`] || q.opts_en;
      const myStreak = gs.streaks?.[playerId] || 0;
      const myPicks = gs.myPicks || [];
      const locked = Boolean(gs.myLocked);
      const elimIdx = hs.eliminatedOpt;

      const canFox = gs.heroSkills && hid === 'fox' && !locked && hs.cd === 0 && elimIdx === null;
      const canOcto = gs.heroSkills && hid === 'octopus' && !locked && !hs.twinActive && hs.charges > 0 && myPicks.length === 0;
      const canDino = gs.heroSkills && hid === 'dino' && !locked && !hs.meteorActive && hs.charges > 0 && myPicks.length === 0;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
            <span class="pill pill-static pill-mint">${esc(catLabel)}</span>
            ${gs.isFinalDouble ? `<span class="pill pill-static pill-red">×2 FINAL</span>` : ''}
            ${gs.myDoubleActive ? `<span class="pill pill-static pill-pink">⚡ ×2 ON</span>` : ''}
            ${hs.meteorActive ? `<span class="pill pill-static pill-red">🦖 ×3 ON</span>` : ''}
            ${myStreak >= 2 ? `<span class="streak-badge">🔥 ${myStreak}</span>` : ''}
          </div>
          <span class="pill pill-static pill-sky">${gs.answeredIds.length} / ${room.players.filter(p => p.connected).length} ✓</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="qs-timer-fill" class="timer-fill" style="width:100%;"></div></div>
          <div id="qs-timer-num" class="timer-num">${gs.phaseDuration}s</div>
        </div>

        <div class="question-card">
          <div class="question-text" style="margin:2px 0;">${esc(qText)}</div>
        </div>

        ${canFox ? `<button id="qs-use-skill" type="button" class="hero-skill-btn">${esc(t('qsUseFoxBtn'))}</button>` : ''}
        ${canOcto ? `<button id="qs-use-skill" type="button" class="hero-skill-btn">${esc(t('qsUseOctoBtn')(hs.charges))}</button>` : ''}
        ${hs.twinActive && !locked ? `<div class="peek-intel-box">${esc(t('qsOctoPickSecond'))} (${myPicks.length}/2)</div>` : ''}
        ${canDino ? `<button id="qs-use-skill" type="button" class="hero-skill-btn dino-btn">${esc(t('qsUseDinoBtn'))}</button>` : ''}
        ${hs.meteorActive && !locked ? `<div class="hero-skill-btn armed">${esc(t('qsDinoArmed'))}</div>` : ''}

        <div class="qs-options-grid">
          ${opts.map((optText, i) => {
            const isElim = i === elimIdx;
            const isPicked = myPicks.includes(i);
            const isDisabled = locked || isElim || isPicked;
            return `
              <button type="button" class="qs-opt-btn opt-${i} ${isPicked ? 'picked' : ''} ${isElim ? 'eliminated-opt' : ''} ${locked && !isPicked ? 'dimmed' : ''}" data-qs-opt="${i}" ${isDisabled ? 'disabled' : ''}>
                <span class="qs-letter">${isElim ? '✕' : LETTERS[i]}</span>
                <span>${esc(optText)}</span>
              </button>`;
          }).join('')}
        </div>

        ${locked ? `<div style="text-align:center;font-weight:800;color:#16A34A;margin:6px 0 10px;">✅ ${esc(t('qsAnsweredWait'))}</div>` : ''}
        ${isHost ? `<button id="qs-skip" class="btn btn-sm btn-yellow btn-full">${esc(t('skipTimerBtn'))}</button>` : ''}
      `;

      document.getElementById('qs-use-skill')?.addEventListener('click', () => {
        window.SoundFX.fanfare();
        socket.emit('qs_use_skill', {});
      });

      $app.querySelectorAll('[data-qs-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SoundFX.pop();
          socket.emit('qs_answer', { optIdx: Number(btn.dataset.qsOpt) });
        });
      });
      document.getElementById('qs-skip')?.addEventListener('click', () => {
        window.SoundFX.click();
        socket.emit('qs_skip_phase');
      });
      return;
    }

    if (gs.stage === 'ANSWER_REVEAL') {
      const q = gs.question;
      const rev = gs.reveal;
      const qText = q[`q_${lang}`] || q.q_en;
      const opts = q[`opts_${lang}`] || q.opts_en;
      const note = rev[`note_${lang}`] || rev.note_en;
      const myB = rev.breakdown[playerId];
      const myPicks = myB?.picks || [];
      const sorted = [...room.players].sort((a, b) => b.score - a.score);

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill pill-static pill-yellow">${esc(t('roundOf')(gs.round, gs.totalRounds))}</span>
          <span class="pill pill-static ${myB?.correct ? 'pill-mint' : 'pill-pink'}">${esc(myB?.correct ? t('qsCorrectNote') : t('qsWrongNote'))}</span>
        </div>

        <div style="font-size:15.5px;font-weight:800;margin-bottom:10px;">${esc(qText)}</div>

        <div class="qs-options-grid">
          ${opts.map((optText, i) => {
            const isCorrect = i === rev.correctIdx;
            const isMyWrong = myPicks.includes(i) && !isCorrect;
            const pickers = (rev.optionPicks[i] || []).map(id => avEmoji(getPlayer(id)?.avatar)).join(' ');
            return `
              <div class="qs-opt-btn opt-${i} ${isCorrect ? 'correct' : isMyWrong ? 'wrong-pick' : 'dimmed'}" style="cursor:default;flex-direction:column;align-items:flex-start;gap:4px;">
                <div style="display:flex;align-items:center;gap:8px;width:100%;">
                  <span class="qs-letter">${isCorrect ? '✓' : LETTERS[i]}</span>
                  <span>${esc(optText)}</span>
                </div>
                ${pickers ? `<div class="qs-pick-avatars">${pickers}</div>` : ''}
              </div>`;
          }).join('')}
        </div>

        <div class="fact-box" style="margin-bottom:14px;">💡 ${esc(note)}</div>

        <div class="score-list">
          ${sorted.map((p, idx) => {
            const b = rev.breakdown[p.id] || { pts: 0, correct: false, speedBonus: 0, streak: 0, usedDouble: false, heroTags: [] };
            return `
              <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
                <div class="score-left">
                  <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
                  <div>
                    <div class="p-name">${esc(playerName(p))}</div>
                    <div class="score-badges">
                      ${b.correct && b.speedBonus >= 15 ? `<span class="mini-badge sky">${esc(t('qsSpeedBonus')(b.speedBonus))}</span>` : ''}
                      ${b.streak >= 2 ? `<span class="mini-badge gold">${esc(t('qsStreakBonus')(b.streak))}</span>` : ''}
                      ${b.usedDouble ? `<span class="mini-badge pink">⚡ ×2</span>` : ''}
                      ${(b.heroTags || []).map(ht => `<span class="mini-badge ${ht.val < 0 ? 'hero-neg' : 'hero-tag'}">${esc(formatHeroTag(ht))}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:900;font-size:18px;font-family:var(--font-display);" data-count-from="${prevScores[p.id] ?? p.score}" data-count-to="${p.score}">${p.score}</div>
                  ${b.pts > 0 ? `<div style="font-size:12px;font-weight:900;color:#16A34A;">+${b.pts}</div>` : b.pts < 0 ? `<div style="font-size:12px;font-weight:900;color:#EF4444;">${b.pts}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        ${isHost ? `
          <button id="qs-next" class="btn btn-primary btn-full">
            ${gs.round >= gs.totalRounds ? '🏆 ' + esc(t('viewFinal')) : esc(t('nextQuestion')) + ' →'}
          </button>
        ` : `<div style="text-align:center;color:var(--muted);font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
        ${renderReactionBar()}
      `;

      bindReactionButtons();
      document.getElementById('qs-next')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('qs_next'); });
      return;
    }

    // GAME_OVER
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const aw = gs.awards || {};
    $app.innerHTML = `
      <h1 class="sheet-title" style="text-align:center;">${esc(t('gameOverTitle'))}</h1>
      <div class="tag-row" style="justify-content:center;margin-bottom:16px;">
        ${aw.mvpId ? `<span class="pill pill-static pill-yellow">${esc(t('awardMvp'))}: ${esc(avEmoji(getPlayer(aw.mvpId)?.avatar))} ${esc(playerName(getPlayer(aw.mvpId)))}</span>` : ''}
        ${aw.fastestId ? `<span class="pill pill-static pill-sky">${esc(t('qsAwardFast'))}: ${esc(playerName(getPlayer(aw.fastestId)))}</span>` : ''}
        ${aw.streakerId ? `<span class="pill pill-static pill-pink">${esc(t('qsAwardStreak')(aw.maxStreakVal))}: ${esc(playerName(getPlayer(aw.streakerId)))}</span>` : ''}
      </div>

      <div class="score-list">
        ${sorted.map((p, idx) => `
          <div class="score-row ${idx === 0 ? 'rank-1' : ''}">
            <div class="score-left">
              <strong style="width:24px;font-size:18px;">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '#' + (idx + 1)}</strong>
              <div class="p-avatar" style="background:${p.color};">${avHtml(p.avatar, 32)}</div>
              <div class="p-name">${esc(playerName(p))}</div>
            </div>
            <div style="font-weight:900;font-size:20px;">${p.score} pts</div>
          </div>
        `).join('')}
      </div>

      ${isHost ? `
        <div class="btn-row">
          <button id="btn-again" class="btn btn-primary">🔄 ${esc(t('playAgain'))}</button>
          <button id="btn-to-lobby" class="btn btn-yellow">🎲 ${esc(t('backLobby'))}</button>
        </div>
      ` : `<div style="text-align:center;color:var(--muted);font-weight:800;">⏳ ${esc(t('waitingHost'))}</div>`}
      ${renderReactionBar()}
    `;
    bindReactionButtons();
    document.getElementById('btn-again')?.addEventListener('click', () => { window.SoundFX.pop(); socket.emit('start_game'); });
    document.getElementById('btn-to-lobby')?.addEventListener('click', () => { window.SoundFX.click(); socket.emit('back_to_lobby'); });
  }

  // ==========================================
  // QUIZ SHOW SOLO MODE ENGINE & VIEW (v6 with ALL 12 Hero Skills!)
  // ==========================================
  function clearSoloTimer() {
    if (soloState && soloState.timer) {
      clearTimeout(soloState.timer);
      soloState.timer = null;
    }
  }

  function getSoloSeenIds() {
    try {
      const raw = JSON.parse(storeGet('pb_solo_seen_qs') || '[]');
      return Array.isArray(raw) ? raw.map(Number).filter(Number.isInteger) : [];
    } catch (_) {
      return [];
    }
  }
  function saveSoloSeenIds(arr) {
    try {
      const uniq = Array.from(new Set(arr.map(Number).filter(Number.isInteger))).slice(-600);
      storeSet('pb_solo_seen_qs', JSON.stringify(uniq));
    } catch (_) {}
  }
  function markSoloQuestionSeen(qid) {
    if (!Number.isInteger(qid)) return;
    const cur = getSoloSeenIds();
    if (!cur.includes(qid)) {
      cur.push(qid);
      saveSoloSeenIds(cur);
    }
  }

  async function startSoloQuiz() {
    clearSoloTimer();
    const cats = Array.isArray(setupSettings.categories) && setupSettings.categories.length ? setupSettings.categories : ['all'];
    const limit = soloFormat === 'sprint' ? 10 : 999;
    const seenIds = getSoloSeenIds();
    try {
      const res = await fetch('/api/quiz/solo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: cats, limit, exclude: seenIds, lang })
      });
      if (!res.ok) throw new Error('Failed to load questions');
      const data = await res.json();
      if (!data.questions || !data.questions.length) throw new Error('Empty pool');

      // If the selected pool was completely exhausted and cycled, clear those IDs so next cycle tracks cleanly
      if (data.poolReset && Array.isArray(data.poolIds)) {
        const dropSet = new Set(data.poolIds);
        saveSoloSeenIds(seenIds.filter(id => !dropSet.has(id)));
      }

      const hid = profile.heroId;
      const heroSkills = setupSettings.heroSkills !== false;

      soloState = {
        format: soloFormat,
        heroId: hid,
        heroSkills,
        heroState: {
          cd: 0,
          charges: hid === 'octopus' ? 2 : (hid === 'dino' ? 1 : 0),
          shieldLeft: hid === 'panda' ? 1 : 0,
          eliminatedOpt: null,
          twinActive: false,
          meteorActive: false,
          comebackGranted: false
        },
        answerTime: Number(setupSettings.answerTime) || 18,
        questions: data.questions,
        index: -1,
        stage: 'PREVIEW',
        score: 0,
        prevScore: 0,
        hearts: 3,
        maxHearts: 3,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        doubleCardsLeft: 1,
        doubleActive: false,
        isFinalDouble: false,
        myPicks: [],
        lastResult: null,
        history: [],
        clearedAll: false,
        isNewRecord: false,
        phaseDuration: 4,
        phaseEndsAt: 0,
        questionStartedAt: 0,
        timer: null
      };
      view = 'SOLO_QUIZ';
      nextSoloQuestion();
    } catch (err) {
      window.SoundFX.error();
      toast('Error loading quiz pool');
    }
  }

  function nextSoloQuestion() {
    clearSoloTimer();
    if (!soloState) return;
    soloState.index += 1;

    if (soloState.index >= soloState.questions.length) {
      soloState.clearedAll = true;
      finishSoloQuiz();
      return;
    }

    const hs = soloState.heroState;
    if (hs.cd > 0) hs.cd -= 1;
    hs.eliminatedOpt = null;
    hs.twinActive = false;
    hs.meteorActive = false;

    soloState.doubleActive = false;
    soloState.myPicks = [];
    soloState.lastResult = null;
    soloState.isFinalDouble = (soloState.format === 'sprint' && soloState.index === soloState.questions.length - 1);

    const dinoReady = soloState.heroSkills && soloState.heroId === 'dino' && hs.charges > 0;
    if (soloState.doubleCardsLeft > 0 || dinoReady || soloState.isFinalDouble) {
      soloState.stage = 'PREVIEW';
      soloState.phaseDuration = 4;
      soloState.phaseEndsAt = Date.now() + 4000;
      window.SoundFX.pop();
      render();
      soloState.timer = setTimeout(() => beginSoloQuestion(), 4100);
    } else {
      beginSoloQuestion();
    }
  }

  function beginSoloQuestion() {
    clearSoloTimer();
    if (!soloState) return;
    const curQ = soloState.questions[soloState.index];
    if (curQ && Number.isInteger(curQ.id)) markSoloQuestionSeen(curQ.id);
    soloState.stage = 'QUESTION';
    soloState.phaseDuration = soloState.answerTime;
    soloState.questionStartedAt = Date.now();
    soloState.phaseEndsAt = soloState.questionStartedAt + soloState.answerTime * 1000;
    lastBeepSec = -1;
    window.SoundFX.pop();
    render();
    soloState.timer = setTimeout(() => finalizeSoloAnswer(true), soloState.answerTime * 1000 + 150);
  }

  function useSoloHeroSkill() {
    const s = soloState;
    if (!s || !s.heroSkills) return;
    const hs = s.heroState;
    const q = s.questions[s.index];

    if (s.heroId === 'fox' && s.stage === 'QUESTION' && hs.cd === 0 && hs.eliminatedOpt === null) {
      const wrongs = [0, 1, 2, 3].filter(i => i !== q.correctIdx);
      hs.eliminatedOpt = wrongs[Math.floor(Math.random() * wrongs.length)];
      hs.cd = 3;
      window.SoundFX.fanfare();
      render();
      return;
    }
    if (s.heroId === 'octopus' && s.stage === 'QUESTION' && hs.charges > 0 && !hs.twinActive && s.myPicks.length === 0) {
      hs.charges -= 1;
      hs.twinActive = true;
      window.SoundFX.fanfare();
      render();
      return;
    }
    if (s.heroId === 'dino' && (s.stage === 'PREVIEW' || (s.stage === 'QUESTION' && s.myPicks.length === 0)) && hs.charges > 0 && !hs.meteorActive) {
      hs.charges -= 1;
      hs.meteorActive = true;
      window.SoundFX.fanfare();
      render();
    }
  }

  function pickSoloOption(optIdx) {
    const s = soloState;
    if (!s || s.stage !== 'QUESTION') return;
    const hs = s.heroState;
    if (optIdx === hs.eliminatedOpt || s.myPicks.includes(optIdx)) return;

    s.myPicks.push(optIdx);
    if (s.heroSkills && hs.twinActive && s.myPicks.length < 2) {
      window.SoundFX.pop();
      render();
      return;
    }
    finalizeSoloAnswer(false);
  }

  function finalizeSoloAnswer(timedOut) {
    clearSoloTimer();
    const s = soloState;
    if (!s || s.stage !== 'QUESTION') return;

    const q = s.questions[s.index];
    const hs = s.heroState;
    const hid = s.heroId;
    const heroSkills = Boolean(s.heroSkills);
    const picks = s.myPicks;
    const correct = picks.includes(q.correctIdx);
    s.prevScore = s.score;

    let pts = 0;
    let speedBonus = 0;
    let boostRecharged = false;
    const heroTags = [];
    const roundNum = s.index + 1;

    if (correct) {
      s.correctCount += 1;
      s.streak += 1;
      if (s.streak > s.maxStreak) s.maxStreak = s.streak;

      const totalMs = s.answerTime * 1000;
      const elapsed = Math.max(0, Date.now() - s.questionStartedAt);
      const remainMs = Math.max(0, totalMs - elapsed);
      const remainRatio = Math.max(0, Math.min(1, remainMs / totalMs));

      let flatExtra = 0;
      if (heroSkills && hid === 'panda') {
        flatExtra += 35;
        heroTags.push({ key: 'qs_panda_zen', val: 35 });
      } else {
        speedBonus = Math.round(remainRatio * 50);
        if (heroSkills && hid === 'bunny') {
          if (elapsed <= 4000) {
            speedBonus *= 2;
            heroTags.push({ key: 'qs_bunny_1', val: speedBonus });
          } else if (elapsed <= 7000) {
            speedBonus = Math.round(speedBonus * 1.5);
            heroTags.push({ key: 'qs_bunny_solo_2', val: speedBonus });
          }
        }
      }

      let streakBonus = 0;
      if (heroSkills && hid === 'unicorn' && s.streak >= 3) {
        streakBonus = (s.streak - 1) * 35;
        heroTags.push({ key: 'qs_unicorn', val: streakBonus });
      } else if (s.streak >= 2) {
        streakBonus = Math.min(s.streak - 1, 3) * 25;
      }

      pts = 100 + speedBonus + streakBonus + flatExtra;

      if (heroSkills) {
        if (hid === 'cat' && picks.includes(2)) {
          pts += 90;
          heroTags.push({ key: 'qs_cat', val: 90 });
        }
        if (hid === 'shiba' && elapsed <= totalMs * 0.5) {
          pts += 30;
          heroTags.push({ key: 'qs_shiba_solo', val: 30 });
        }
        if (hid === 'penguin' && remainMs <= 5000) {
          pts += 90;
          heroTags.push({ key: 'qs_penguin_solo_t', val: 90 });
        }
        if (hid === 'bear' && ((s.format === 'survival' && s.hearts === 1) || (s.format === 'sprint' && roundNum >= 7))) {
          pts += 65;
          heroTags.push({ key: 'qs_bear', val: 65 });
        }
        if (hid === 'lion' && s.streak >= 3) {
          pts += 30;
          heroTags.push({ key: 'qs_lion_solo', val: 30 });
        }
        if (hid === 'octopus' && hs.twinActive && picks.length >= 2) {
          pts = Math.round(pts * 0.85);
          heroTags.push({ key: 'qs_octopus', val: 85 });
        }
        if (hid === 'frog') {
          if (roundNum % 2 === 0) {
            pts = Math.round(pts * 1.35);
            heroTags.push({ key: 'qs_frog_up', val: 135 });
          } else {
            pts = Math.round(pts * 0.85);
            heroTags.push({ key: 'qs_frog_down', val: 85 });
          }
        }
        if (hid === 'dino' && hs.meteorActive) {
          pts *= 3;
          heroTags.push({ key: 'qs_dino_hit', val: 3 });
        }
      }

      if (s.doubleActive) pts *= 2;
      if (s.isFinalDouble) pts *= 2;

      s.score += pts;
      s.history.push(s.doubleActive || s.streak >= 3 ? 'streak' : 'hit');

      if (s.format === 'survival' && s.streak > 0 && s.streak % 5 === 0) {
        s.doubleCardsLeft += 1;
        boostRecharged = true;
      }

      window.SoundFX.success();
      window.FX.edgeFlash('success');
      if (s.streak >= 3 || s.doubleActive || boostRecharged || (hid === 'dino' && hs.meteorActive)) window.FX.miniPop();
    } else {
      const hadHighStreak = s.streak >= 3;
      if (heroSkills && hid === 'panda' && s.streak > 0 && hs.shieldLeft > 0) {
        hs.shieldLeft -= 1;
        heroTags.push({ key: 'qs_panda_shield', val: 0 });
      } else {
        s.streak = 0;
        if (heroSkills && hid === 'lion' && hadHighStreak && !hs.comebackGranted) {
          hs.comebackGranted = true;
          s.doubleCardsLeft += 1;
          heroTags.push({ key: 'qs_lion_roar', val: 1 });
        }
      }

      if (heroSkills && hid === 'cat' && picks.includes(2)) {
        s.score += 20;
        pts += 20;
        heroTags.push({ key: 'qs_cat_solo_miss', val: 20 });
      }
      if (heroSkills && hid === 'dino' && hs.meteorActive) {
        const loss = Math.min(s.score, 100);
        s.score -= loss;
        pts = -loss;
        heroTags.push({ key: 'qs_dino_miss', val: -loss });
      }

      s.history.push('miss');
      if (s.format === 'survival') {
        s.hearts = Math.max(0, s.hearts - 1);
      }
      window.SoundFX.error();
      window.FX.edgeFlash('danger');
      window.FX.shakeSheet();
    }

    s.lastResult = {
      correct,
      timedOut: timedOut && picks.length === 0,
      pts,
      speedBonus,
      streak: s.streak,
      usedDouble: s.doubleActive,
      boostRecharged,
      heroTags
    };
    s.stage = 'REVEAL';
    s.phaseEndsAt = 0;
    render();
    window.FX.animateCounters($app);
  }

  function finishSoloQuiz() {
    clearSoloTimer();
    if (!soloState) return;
    soloState.stage = 'GAME_OVER';
    soloState.phaseEndsAt = 0;

    const bestKey = soloState.format === 'sprint' ? 'pb_solo_best_sprint' : 'pb_solo_best_survival';
    const prevBest = Number(storeGet(bestKey) || 0);
    if (soloState.score > prevBest) {
      storeSet(bestKey, String(soloState.score));
      soloState.isNewRecord = true;
    }
    const prevBestStreak = Number(storeGet('pb_solo_best_streak') || 0);
    if (soloState.maxStreak > prevBestStreak) {
      storeSet('pb_solo_best_streak', String(soloState.maxStreak));
    }

    window.SoundFX.fanfare();
    if (soloState.isNewRecord || soloState.clearedAll || soloState.correctCount >= 7) {
      window.FX.confetti(100);
    }
    render();
  }

  function renderSoloHearts(hearts, maxHearts = 3) {
    let html = '<span class="hearts-row">';
    for (let i = 0; i < maxHearts; i++) {
      html += `<span class="heart-pip ${i >= hearts ? 'lost' : ''}">${Ico.get('heart', 15)}</span>`;
    }
    html += '</span>';
    return html;
  }

  function getSoloRank(score, accuracy, format) {
    if (format === 'sprint') {
      if (score >= 1650 || accuracy >= 95) return { letter: 'S+', cls: 'tier-s' };
      if (score >= 1200 || accuracy >= 80) return { letter: 'S', cls: 'tier-s' };
      if (score >= 850 || accuracy >= 65) return { letter: 'A', cls: 'tier-a' };
      if (score >= 500 || accuracy >= 45) return { letter: 'B', cls: 'tier-b' };
      return { letter: 'C', cls: 'tier-c' };
    }
    if (score >= 2800) return { letter: 'S+', cls: 'tier-s' };
    if (score >= 1800) return { letter: 'S', cls: 'tier-s' };
    if (score >= 1000) return { letter: 'A', cls: 'tier-a' };
    if (score >= 500) return { letter: 'B', cls: 'tier-b' };
    return { letter: 'C', cls: 'tier-c' };
  }

  function renderSoloQuiz() {
    const s = soloState;
    if (!s) { view = 'HOME'; render(); return; }

    const LETTERS = ['A', 'B', 'C', 'D'];
    const q = s.questions[s.index];
    const [catIcon, catLabel] = q ? quizCatMeta(q.cat) : ['🧠', ''];
    const qCounterText = s.format === 'sprint'
      ? t('roundOf')(s.index + 1, s.questions.length)
      : `#${s.index + 1}`;
    const hs = s.heroState;

    if (s.stage === 'PREVIEW') {
      const canDino = s.heroSkills && s.heroId === 'dino' && hs.charges > 0 && !hs.meteorActive;
      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="pill pill-static pill-yellow">${esc(qCounterText)}</span>
            ${s.format === 'survival' ? renderSoloHearts(s.hearts, s.maxHearts) : ''}
          </div>
          <span class="pill pill-static pill-mint" style="font-family:var(--font-display);">${formatNum(s.score)} pts</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="solo-timer-fill" class="timer-fill" style="width:100%;"></div></div>
          <div id="solo-timer-num" class="timer-num">${s.phaseDuration}s</div>
        </div>

        <div class="qs-cat-hero ${s.isFinalDouble ? 'final-round' : ''}">
          ${s.isFinalDouble ? `<div class="pill pill-static pill-red" style="margin-bottom:10px;font-size:13px;">${esc(t('qsFinalBanner'))}</div>` : ''}
          <div class="qs-cat-icon">${catIcon}</div>
          <div class="qs-cat-name">${esc(catLabel)}</div>
        </div>

        ${s.doubleActive ? `
          <div class="double-card-btn activated">${esc(t('qsDoubleActivated'))}</div>
        ` : s.doubleCardsLeft > 0 ? `
          <button id="solo-use-double" class="double-card-btn">${esc(t('soloDoubleLeft')(s.doubleCardsLeft))}</button>
        ` : `
          <div style="text-align:center;font-size:13px;font-weight:700;color:var(--muted);margin-bottom:10px;">
            ${esc(s.format === 'survival' ? t('soloDoubleNone') : t('soloDoubleNoneSprint'))}
          </div>
        `}

        ${hs.meteorActive ? `
          <div class="hero-skill-btn armed">${esc(t('qsDinoArmed'))}</div>
        ` : canDino ? `
          <button id="solo-use-skill" type="button" class="hero-skill-btn dino-btn">${esc(t('qsUseDinoBtn'))}</button>
        ` : ''}

        <button id="solo-skip-preview" class="btn btn-sm btn-yellow btn-full">${esc(t('qsSkipPreview'))}</button>
      `;

      document.getElementById('solo-use-double')?.addEventListener('click', () => {
        if (s.doubleCardsLeft <= 0 || s.doubleActive) return;
        s.doubleCardsLeft -= 1;
        s.doubleActive = true;
        window.SoundFX.fanfare();
        render();
      });
      document.getElementById('solo-use-skill')?.addEventListener('click', useSoloHeroSkill);
      document.getElementById('solo-skip-preview')?.addEventListener('click', () => {
        window.SoundFX.click();
        beginSoloQuestion();
      });
      return;
    }

    if (s.stage === 'QUESTION') {
      const qText = q[`q_${lang}`] || q.q_en;
      const opts = q[`opts_${lang}`] || q.opts_en;
      const elimIdx = hs.eliminatedOpt;

      const canFox = s.heroSkills && s.heroId === 'fox' && hs.cd === 0 && elimIdx === null;
      const canOcto = s.heroSkills && s.heroId === 'octopus' && !hs.twinActive && hs.charges > 0 && s.myPicks.length === 0;
      const canDino = s.heroSkills && s.heroId === 'dino' && !hs.meteorActive && hs.charges > 0 && s.myPicks.length === 0;

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <span class="pill pill-static pill-yellow">${esc(qCounterText)}</span>
            <span class="pill pill-static pill-mint">${esc(catLabel)}</span>
            ${s.format === 'survival' ? renderSoloHearts(s.hearts, s.maxHearts) : ''}
            ${s.isFinalDouble ? `<span class="pill pill-static pill-red">×2 FINAL</span>` : ''}
            ${s.doubleActive ? `<span class="pill pill-static pill-pink">⚡ ×2 ON</span>` : ''}
            ${hs.meteorActive ? `<span class="pill pill-static pill-red">🦖 ×3 ON</span>` : ''}
            ${s.streak >= 2 ? `<span class="streak-badge">🔥 ${s.streak}</span>` : ''}
          </div>
          <span class="pill pill-static pill-sky" style="font-family:var(--font-display);">${formatNum(s.score)} pts</span>
        </div>

        <div class="timer-bar-wrap">
          <div class="timer-track"><div id="solo-timer-fill" class="timer-fill" style="width:100%;"></div></div>
          <div id="solo-timer-num" class="timer-num">${s.phaseDuration}s</div>
        </div>

        <div class="question-card">
          <div class="question-text" style="margin:2px 0;">${esc(qText)}</div>
        </div>

        ${canFox ? `<button id="solo-use-skill" type="button" class="hero-skill-btn">${esc(t('qsUseFoxBtn'))}</button>` : ''}
        ${canOcto ? `<button id="solo-use-skill" type="button" class="hero-skill-btn">${esc(t('qsUseOctoBtn')(hs.charges))}</button>` : ''}
        ${hs.twinActive ? `<div class="peek-intel-box">${esc(t('qsOctoPickSecond'))} (${s.myPicks.length}/2)</div>` : ''}
        ${canDino ? `<button id="solo-use-skill" type="button" class="hero-skill-btn dino-btn">${esc(t('qsUseDinoBtn'))}</button>` : ''}
        ${hs.meteorActive ? `<div class="hero-skill-btn armed">${esc(t('qsDinoArmed'))}</div>` : ''}

        <div class="qs-options-grid">
          ${opts.map((optText, i) => {
            const isElim = i === elimIdx;
            const isPicked = s.myPicks.includes(i);
            return `
              <button type="button" class="qs-opt-btn opt-${i} ${isPicked ? 'picked' : ''} ${isElim ? 'eliminated-opt' : ''}" data-solo-opt="${i}" ${(isElim || isPicked) ? 'disabled' : ''}>
                <span class="qs-letter">${isElim ? '✕' : LETTERS[i]}</span>
                <span>${esc(optText)}</span>
              </button>`;
          }).join('')}
        </div>
      `;

      document.getElementById('solo-use-skill')?.addEventListener('click', useSoloHeroSkill);
      $app.querySelectorAll('[data-solo-opt]').forEach(btn => {
        btn.addEventListener('click', () => {
          pickSoloOption(Number(btn.dataset.soloOpt));
        });
      });
      return;
    }

    if (s.stage === 'REVEAL') {
      const r = s.lastResult;
      const qText = q[`q_${lang}`] || q.q_en;
      const opts = q[`opts_${lang}`] || q.opts_en;
      const note = q[`note_${lang}`] || q.note_en;
      const isRunEnded = (s.format === 'survival' && s.hearts <= 0) || (s.index >= s.questions.length - 1);

      $app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="pill pill-static pill-yellow">${esc(qCounterText)}</span>
            ${s.format === 'survival' ? renderSoloHearts(s.hearts, s.maxHearts) : ''}
            <span class="pill pill-static ${r.correct ? 'pill-mint' : 'pill-pink'}">
              ${esc(r.correct ? t('qsCorrectNote') : (r.timedOut ? t('soloNoTime') : t('qsWrongNote')))}
            </span>
          </div>
          <div style="text-align:right;">
            <span style="font-family:var(--font-display);font-size:20px;font-weight:700;" data-count-from="${s.prevScore}" data-count-to="${s.score}">${s.score}</span>
            <span style="font-size:12px;font-weight:800;color:var(--muted);"> pts</span>
            ${r.pts > 0 ? `<span style="font-size:13px;font-weight:900;color:#16A34A;margin-left:4px;">+${r.pts}</span>` : r.pts < 0 ? `<span style="font-size:13px;font-weight:900;color:#EF4444;margin-left:4px;">${r.pts}</span>` : ''}
          </div>
        </div>

        <div class="tag-row" style="margin-top:0;margin-bottom:10px;">
          ${r.correct && r.speedBonus >= 15 ? `<span class="mini-badge sky">${esc(t('qsSpeedBonus')(r.speedBonus))}</span>` : ''}
          ${r.streak >= 2 ? `<span class="mini-badge gold">${esc(t('qsStreakBonus')(r.streak))}</span>` : ''}
          ${r.usedDouble ? `<span class="mini-badge pink">⚡ ×2</span>` : ''}
          ${(r.heroTags || []).map(ht => `<span class="mini-badge ${ht.val < 0 ? 'hero-neg' : 'hero-tag'}">${esc(formatHeroTag(ht))}</span>`).join('')}
          ${!r.correct && s.format === 'survival' ? `<span class="mini-badge pink">${esc(t('soloHeartLost'))}</span>` : ''}
        </div>

        ${r.boostRecharged ? `
          <div class="question-card" style="padding:10px 14px;background:var(--mint-soft);font-size:13.5px;font-weight:900;margin-bottom:10px;">
            ${esc(t('soloBoostRecharged'))}
          </div>
        ` : ''}

        <div style="font-size:15.5px;font-weight:800;margin-bottom:10px;">${esc(qText)}</div>

        <div class="qs-options-grid">
          ${opts.map((optText, i) => {
            const isCorrect = i === q.correctIdx;
            const isMyWrong = s.myPicks.includes(i) && !isCorrect;
            return `
              <div class="qs-opt-btn opt-${i} ${isCorrect ? 'correct' : isMyWrong ? 'wrong-pick' : 'dimmed'}" style="cursor:default;">
                <span class="qs-letter">${isCorrect ? '✓' : LETTERS[i]}</span>
                <span>${esc(optText)}</span>
              </div>`;
          }).join('')}
        </div>

        <div class="fact-box" style="margin-bottom:16px;">💡 ${esc(note)}</div>

        <button id="solo-next" class="btn btn-primary btn-full">
          ${isRunEnded ? '🏆 ' + esc(t('viewFinal')) : esc(t('nextQuestion')) + ' →'}
        </button>
      `;

      document.getElementById('solo-next')?.addEventListener('click', () => {
        window.SoundFX.click();
        if (isRunEnded) {
          if (s.index >= s.questions.length - 1 && (s.format !== 'survival' || s.hearts > 0)) {
            s.clearedAll = (s.format === 'survival');
          }
          finishSoloQuiz();
        } else {
          nextSoloQuestion();
        }
      });
      return;
    }

    // GAME_OVER
    const answeredTotal = s.history.length;
    const accuracy = answeredTotal > 0 ? Math.round((s.correctCount / answeredTotal) * 100) : 0;
    const rank = getSoloRank(s.score, accuracy, s.format);
    const emojiBlocks = s.history.map(h => h === 'streak' ? '🔥' : h === 'hit' ? '🟩' : '🟥').join('');
    const bestScore = getSoloBest(s.format);
    const heroNameStr = Hero.getName(s.heroId, lang);

    $app.innerHTML = `
      <div class="solo-rank-hero">
        <div class="solo-rank-badge ${rank.cls}">${rank.letter}</div>
        <h2 style="margin:4px 0 4px;font-family:var(--font-display);font-size:24px;">
          ${esc(s.clearedAll ? t('soloClearedTitle') : t('soloGameOverTitle'))}
        </h2>
        <div style="font-size:13.5px;font-weight:800;opacity:0.8;margin-bottom:4px;">${Hero.get(s.heroId).emoji} ${esc(heroNameStr)}</div>
        <div style="font-family:var(--font-display);font-size:40px;font-weight:700;line-height:1.1;">${formatNum(s.score)} <span style="font-size:16px;">pts</span></div>
        ${s.isNewRecord ? `<div style="margin-top:8px;"><span class="pill pill-static pill-red">${esc(t('soloNewRecord'))}</span></div>` : `<div style="margin-top:6px;font-size:12.5px;font-weight:800;opacity:0.75;">🏆 ${esc(t('soloBestScore'))}: ${formatNum(bestScore)}</div>`}
      </div>

      <div class="solo-summary-grid">
        <div class="solo-stat-card">
          <div class="solo-stat-label">${esc(t('soloAnswered'))}</div>
          <div class="solo-stat-val">${s.correctCount}/${answeredTotal}</div>
        </div>
        <div class="solo-stat-card">
          <div class="solo-stat-label">${esc(t('soloAccuracy'))}</div>
          <div class="solo-stat-val">${accuracy}%</div>
        </div>
        <div class="solo-stat-card">
          <div class="solo-stat-label">${esc(t('soloMaxStreak'))}</div>
          <div class="solo-stat-val">🔥 ${s.maxStreak}</div>
        </div>
      </div>

      ${emojiBlocks ? `<div class="solo-emoji-grid">${emojiBlocks}</div>` : ''}

      <button id="solo-share" class="btn btn-mint btn-full" style="margin-bottom:10px;">
        ${Ico.get('share', 17)} ${esc(t('soloShareBtn'))}
      </button>

      <div class="btn-row">
        <button id="solo-again" class="btn btn-primary">${Ico.get('refresh', 17)} ${esc(t('soloPlayAgain'))}</button>
        <button id="solo-setup" class="btn btn-yellow">${esc(t('soloChangeSetup'))}</button>
      </div>
    `;

    document.getElementById('solo-share')?.addEventListener('click', () => {
      window.SoundFX.pop();
      const modeName = s.format === 'sprint' ? t('soloSprint') : t('soloSurvival');
      const shareText = `🎲 Party Box · ${t('games').quiz_show.name} (${modeName})\n${Hero.get(s.heroId).emoji} ${heroNameStr}\n🏆 ${s.score} pts [${rank.letter}] | ${s.correctCount}/${answeredTotal} (${accuracy}%) | 🔥${s.maxStreak}\n${emojiBlocks}\n${location.origin}`;
      navigator.clipboard?.writeText(shareText).then(() => toast(t('soloShareCopied'))).catch(() => toast(shareText));
    });
    document.getElementById('solo-again')?.addEventListener('click', () => {
      window.SoundFX.pop();
      startSoloQuiz();
    });
    document.getElementById('solo-setup')?.addEventListener('click', () => {
      window.SoundFX.click();
      soloState = null;
      selectedGame = 'quiz_show';
      quizPlayMode = 'solo';
      view = 'SETUP';
      render();
    });
  }

  // ==========================================
  // BOOTSTRAP (With Bugfix for QR Scan Room Override!)
  // ==========================================
  async function boot() {
    await Promise.all([window.GameCovers.init(), window.Heroes.init()]);
    try {
      const [netRes, stRes] = await Promise.all([fetch('/api/network'), fetch('/api/stats')]);
      if (netRes.ok) networkInfo = await netRes.json();
      if (stRes.ok) statsInfo = await stRes.json();
    } catch (_) {}

    const params = new URLSearchParams(location.search);
    const urlRoom = (params.get('room') || '').trim().toUpperCase();
    let savedRoom = '';
    try { savedRoom = (sessionStorage.getItem('pb_room') || '').trim().toUpperCase(); } catch (_) {}

    if (urlRoom && urlRoom.length >= 4) {
      if (savedRoom && savedRoom !== urlRoom) {
        try { sessionStorage.removeItem('pb_room'); } catch (_) {}
      }
      socket.emit('rejoin_room', { code: urlRoom, playerId, lang }, (res) => {
        if (!res || !res.ok) {
          quickJoinCode = urlRoom;
          view = 'QUICK_JOIN';
          render();
          loadQuickJoinRoomMeta(urlRoom);
        }
      });
    } else {
      render();
    }
  }

  boot();
})();
