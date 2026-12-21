window.FX = (() => {
  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  const PALETTE = ['#E54D2E', '#FCD34D', '#6EE7B7', '#7DD3FC', '#A5B4FC', '#F9A8D4', '#FB923C'];

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('fx-canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'fx-canvas';
        canvas.className = 'fx-canvas';
        document.body.appendChild(canvas);
      }
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tick() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.g;
      p.vx *= 0.988;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 1.2;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
        ctx.strokeRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function confetti(count = 75) {
    ensureCanvas();
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      particles.push({
        x: fromLeft ? w * 0.15 + Math.random() * 40 : w * 0.85 - Math.random() * 40,
        y: h * 0.32 + Math.random() * 60,
        vx: (fromLeft ? 1 : -1) * (3.5 + Math.random() * 7.5) + (Math.random() - 0.5) * 4,
        vy: -7.5 - Math.random() * 8.5,
        g: 0.28 + Math.random() * 0.12,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        size: 8 + Math.random() * 6,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        shape: Math.random() < 0.72 ? 'rect' : 'dot',
        life: 1.0,
        decay: 0.008 + Math.random() * 0.006
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function miniPop() {
    confetti(28);
  }

  function edgeFlash(type = 'danger') {
    const el = document.getElementById('edge-flash');
    if (!el) return;
    el.className = 'edge-flash ' + type;
    void el.offsetWidth;
    el.classList.add('active');
    setTimeout(() => el.classList.remove('active'), 460);
  }

  function shakeSheet() {
    const el = document.getElementById('app');
    if (!el) return;
    el.classList.remove('sheet-shake');
    void el.offsetWidth;
    el.classList.add('sheet-shake');
    setTimeout(() => el.classList.remove('sheet-shake'), 480);
  }

  function animateCounters(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-count-to]').forEach(el => {
      const target = Number(el.dataset.countTo);
      if (!Number.isFinite(target)) return;
      const start = Math.max(0, Number(el.dataset.countFrom || 0));
      if (start === target) return;
      const t0 = performance.now();
      const dur = 520;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = Math.round(start + (target - start) * eased);
        el.textContent = cur;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  return { confetti, miniPop, edgeFlash, shakeSheet, animateCounters };
})();
