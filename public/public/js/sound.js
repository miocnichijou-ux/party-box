window.SoundFX = (() => {
  let ctx = null;
  let muted = localStorage.getItem('pb_muted') === '1';

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur = 0.08, type = 'sine', gainVal = 0.14, delay = 0) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(gainVal, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function vibrate(pattern) {
    if (muted) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      localStorage.setItem('pb_muted', muted ? '1' : '0');
      if (!muted) tone(520, 0.07, 'triangle', 0.12);
      return muted;
    },
    click: () => tone(560, 0.05, 'triangle', 0.1),
    pop: () => { tone(420, 0.06, 'sine', 0.12); tone(660, 0.08, 'sine', 0.12, 0.05); },
    flip: () => { tone(300, 0.05, 'triangle', 0.09); tone(460, 0.06, 'triangle', 0.09, 0.04); },
    tick: () => tone(800, 0.03, 'square', 0.05),
    urgentTick: () => { tone(1020, 0.05, 'sawtooth', 0.09); vibrate(25); },
    error: () => { tone(220, 0.12, 'sawtooth', 0.12); tone(180, 0.16, 'sawtooth', 0.12, 0.1); vibrate([40, 30, 40]); },
    success: () => {
      tone(523, 0.09, 'triangle', 0.14, 0);
      tone(659, 0.09, 'triangle', 0.14, 0.08);
      tone(784, 0.16, 'triangle', 0.15, 0.16);
      vibrate(40);
    },
    fanfare: () => {
      tone(523, 0.1, 'triangle', 0.14, 0);
      tone(659, 0.1, 'triangle', 0.14, 0.1);
      tone(784, 0.1, 'triangle', 0.14, 0.2);
      tone(1046, 0.28, 'triangle', 0.16, 0.3);
      vibrate([50, 40, 120]);
    },
    boom: () => {
      if (!muted) {
        const ac = ensureCtx();
        if (ac) {
          const bufSize = ac.sampleRate * 0.45;
          const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.12));
          }
          const src = ac.createBufferSource();
          src.buffer = buf;
          const filt = ac.createBiquadFilter();
          filt.type = 'lowpass';
          filt.frequency.setValueAtTime(520, ac.currentTime);
          const g = ac.createGain();
          g.gain.setValueAtTime(0.35, ac.currentTime);
          src.connect(filt);
          filt.connect(g);
          g.connect(ac.destination);
          src.start();
        }
        tone(110, 0.35, 'sawtooth', 0.18, 0);
      }
      vibrate([120, 50, 180]);
    }
  };
})();
