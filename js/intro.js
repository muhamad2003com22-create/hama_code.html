(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.CodeRekIntro = factory(root);
  }
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const PHASES = {
    ckb: [
      [35, 'بەگەڕخستنی مۆشن گرافیک...'],
      [70, 'ئامادەکردنی ٩ زمانە پرۆگرامسازی...'],
      [96, 'پەیوەستکردنی ئەوتۆکۆمپلیت و ڕەن...'],
      [101, 'سیستەم ئامادەیە!']
    ],
    en: [
      [35, 'Initializing Motion Core...'],
      [70, 'Loading 9 Language Engines...'],
      [96, 'Syncing Smart IntelliSense & Run...'],
      [101, 'System Ready!']
    ]
  };

  const DURATION_MS = 2700;
  let splash = null;
  let canvas = null;
  let ctx = null;
  let barFill = null;
  let phaseEl = null;
  let pctEl = null;
  let skipBtn = null;
  let appShell = null;

  let rafId = null;
  let holdTimer = null;
  let exitTimer = null;
  let active = false;
  let particles = [];
  let cw = 0;
  let ch = 0;
  let dpr = 1;

  function raf(cb) {
    return typeof root.requestAnimationFrame === 'function'
      ? root.requestAnimationFrame(cb)
      : setTimeout(() => cb(Date.now()), 16);
  }

  function cancelRaf(id) {
    if (id == null) return;
    if (typeof root.cancelAnimationFrame === 'function') {
      root.cancelAnimationFrame(id);
    } else {
      clearTimeout(id);
    }
  }

  function currentUiLang() {
    const lang = document.documentElement && document.documentElement.getAttribute('lang');
    return lang === 'en' ? 'en' : 'ckb';
  }

  function getPhaseLabel(pct) {
    const list = PHASES[currentUiLang()] || PHASES.ckb;
    for (const [limit, label] of list) {
      if (pct < limit) return label;
    }
    return list[list.length - 1][1];
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    cw = root.innerWidth || 390;
    ch = root.innerHeight || 844;
    dpr = Math.min(root.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedParticles() {
    const count = (cw || 390) <= 768 ? 30 : 46;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * (cw || 400),
        y: Math.random() * (ch || 800),
        vx: (Math.random() - 0.5) * 0.42,
        vy: -0.25 - Math.random() * 0.6,
        r: 1.1 + Math.random() * 2.1,
        alpha: 0.35 + Math.random() * 0.55,
        hue: Math.random() > 0.25 ? '56, 189, 248' : '129, 140, 248',
        orbit: i < 10,
        angle: (Math.PI * 2 * i) / 10,
        speed: 0.015 + Math.random() * 0.016
      });
    }
  }

  function drawParticles(progressNorm) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    const cx = cw * 0.5;
    const cy = ch * 0.42;
    const portalRadius = Math.min(cw, ch * 0.55) * 0.46;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.orbit) {
        p.angle += p.speed * (1 + progressNorm * 0.6);
        const rPulse = portalRadius * (0.94 + 0.08 * Math.sin(p.angle * 2));
        p.x = cx + Math.cos(p.angle) * rPulse;
        p.y = cy + Math.sin(p.angle) * rPulse;
      } else {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = ch + 10;
        if (p.x < -10) p.x = cw + 10;
        if (p.x > cw + 10) p.x = -10;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
      ctx.fill();

      // Subtle neural constellation connections
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 9200) {
          const lineAlpha = (1 - distSq / 9200) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${lineAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function easeTelemetry(t) {
    // Smooth acceleration with subtle anticipation near 72%
    if (t < 0.72) {
      return 0.82 * (1 - Math.pow(1 - t / 0.72, 2.2));
    }
    const sub = (t - 0.72) / 0.28;
    return 0.82 + 0.18 * (sub * sub * (3 - 2 * sub));
  }

  function updateProgress(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (barFill) barFill.style.width = `${clamped}%`;
    if (pctEl) pctEl.textContent = `${clamped}%`;
    if (phaseEl) phaseEl.textContent = getPhaseLabel(clamped);
  }

  function cleanupTimers() {
    cancelRaf(rafId);
    rafId = null;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    if (exitTimer) { clearTimeout(exitTimer); exitTimer = null; }
  }

  function dismiss(immediate = false) {
    if (!splash || !active) return;
    active = false;
    cleanupTimers();
    updateProgress(100);
    if (appShell) appShell.classList.remove('app-pre-reveal');

    if (immediate) {
      splash.classList.remove('is-exiting');
      splash.hidden = true;
      return;
    }

    splash.classList.add('is-exiting');
    exitTimer = setTimeout(() => {
      if (splash) {
        splash.hidden = true;
        splash.classList.remove('is-exiting');
      }
      exitTimer = null;
    }, 560);
  }

  function play() {
    if (!splash) return;
    cleanupTimers();
    active = true;
    splash.classList.remove('is-exiting');
    splash.hidden = false;
    if (appShell) appShell.classList.add('app-pre-reveal');

    // Restart CSS entrance animations cleanly on replay
    const heroImg = splash.querySelector ? splash.querySelector('.intro-hero-img') : null;
    if (heroImg && heroImg.style) {
      heroImg.style.animation = 'none';
      void heroImg.offsetWidth;
      heroImg.style.animation = '';
    }

    resizeCanvas();
    seedParticles();
    updateProgress(0);

    const startTime = Date.now();
    let reachedDone = false;

    function tick() {
      if (!active) return;
      const elapsed = Date.now() - startTime;
      const rawT = Math.min(1, elapsed / DURATION_MS);
      const eased = easeTelemetry(rawT);

      updateProgress(eased * 100);
      drawParticles(eased);

      if (rawT < 1) {
        rafId = raf(tick);
      } else if (!reachedDone) {
        reachedDone = true;
        holdTimer = setTimeout(() => dismiss(false), 260);
        // Keep subtle ambient sparks spinning during final hold
        const idleTick = () => {
          if (!active) return;
          drawParticles(1);
          rafId = raf(idleTick);
        };
        rafId = raf(idleTick);
      }
    }

    rafId = raf(tick);
  }

  function init() {
    splash = document.getElementById('intro-splash');
    if (!splash) return;

    canvas = document.getElementById('intro-canvas');
    ctx = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    barFill = document.getElementById('intro-bar-fill');
    phaseEl = document.getElementById('intro-phase');
    pctEl = document.getElementById('intro-pct');
    skipBtn = document.getElementById('btn-intro-skip');
    appShell = document.querySelector ? document.querySelector('.app-shell') : null;

    if (skipBtn) {
      skipBtn.addEventListener('click', () => dismiss(false));
    }

    document.addEventListener('keydown', (e) => {
      if (!active) return;
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismiss(false);
      }
    });

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('resize', () => {
        if (active) resizeCanvas();
      });
    }

    play();
  }

  init();

  return {
    play,
    dismiss,
    isActive: () => active
  };
});
