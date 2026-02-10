/*
  Valentine Proposal — JS
  - Floating hearts background
  - Reveal-on-scroll
  - NO button dodge (mouse + touch)
  - YES confetti + heart burst + sweet message

  No external frameworks.
*/

(() => {
  const heartsRoot = document.getElementById('hearts');
  const confettiCanvas = document.getElementById('confetti');
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const finalButtons = document.getElementById('finalButtons');
  const result = document.getElementById('result');
  const againLink = document.getElementById('againLink');

  const NO_BASE_LABEL = 'NO';
  const SAD_EMOJIS = ['💔', '😿', '🥲', '😢', '😭', '', '😔', '😩', '😫', '☹️', '🫠'];

  // -----------------------------
  // Reveal-on-scroll
  // -----------------------------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.classList.add('is-visible');
      }
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => io.observe(el));

  // -----------------------------
  // Floating hearts background
  // -----------------------------
  // Keep it lightweight: a fixed number of elements, CSS animation does the rest.
  const HEART_COUNT = 18;
  const rand = (min, max) => Math.random() * (max - min) + min;

  function makeHeart() {
    const heart = document.createElement('span');
    heart.className = 'heart';

    // A child element to form the top lobes.
    const i = document.createElement('i');
    heart.appendChild(i);

    const size = rand(12, 34);
    heart.style.setProperty('--size', `${size}px`);
    heart.style.setProperty('--x', `${rand(0, 100)}vw`);
    heart.style.setProperty('--alpha', `${rand(0.22, 0.56)}`);
    heart.style.setProperty('--dur', `${rand(10, 22)}s`);
    heart.style.setProperty('--drift', `${rand(-40, 40)}px`);
    heart.style.setProperty('--spin', `${rand(-22, 22)}deg`);

    // Randomize animation start so they don't sync.
    heart.style.animationDelay = `${rand(-22, 0)}s`;
    return heart;
  }

  function initHearts() {
    if (!heartsRoot) return;
    heartsRoot.innerHTML = '';

    for (let k = 0; k < HEART_COUNT; k++) {
      heartsRoot.appendChild(makeHeart());
    }
  }

  initHearts();

  // -----------------------------
  // NO button dodge
  // -----------------------------
  // Bound to the finalButtons container so it's always visible.

  let noIsFree = false;
  let noStartRect = null;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function spawnSadPop(e) {
    if (!finalButtons) return;

    const emoji = SAD_EMOJIS[(Math.random() * SAD_EMOJIS.length) | 0];
    const pop = document.createElement('span');
    pop.className = 'sad-pop';
    pop.textContent = emoji;

    const rect = finalButtons.getBoundingClientRect();
    const px = e?.clientX ?? rect.left + rect.width / 2;
    const py = e?.clientY ?? rect.top + rect.height / 2;

    const x = px - rect.left;
    const y = py - rect.top;

    pop.style.setProperty('--x', `${x}px`);
    pop.style.setProperty('--y', `${y}px`);
    pop.style.setProperty('--size', `${rand(18, 28)}px`);
    pop.style.setProperty('--dx', `${rand(-60, 60)}px`);
    pop.style.setProperty('--dy', `${rand(-70, -30)}px`);

    finalButtons.appendChild(pop);
    window.setTimeout(() => pop.remove(), 950);
  }

  function ensureNoIsMovable() {
    if (noIsFree) return;
    noIsFree = true;

    if (!finalButtons) return;

    const containerRect = finalButtons.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    noStartRect = btnRect;

    // Rebind to the container so it never disappears off-screen.
    // We'll use absolute positioning inside finalButtons.
    noBtn.style.position = 'absolute';
    noBtn.style.margin = '0';
    noBtn.style.zIndex = '2';
    noBtn.style.transform = 'none';

    const left = btnRect.left - containerRect.left;
    const top = btnRect.top - containerRect.top;
    noBtn.style.left = `${left}px`;
    noBtn.style.top = `${top}px`;
  }

  function keepNoInBounds(pad = 8) {
    if (!noIsFree || !finalButtons) return;
    const containerRect = finalButtons.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();

    const maxLeft = Math.max(pad, containerRect.width - btnRect.width - pad);
    const maxTop = Math.max(pad, containerRect.height - btnRect.height - pad);

    const currentLeft = parseFloat(noBtn.style.left || '0');
    const currentTop = parseFloat(noBtn.style.top || '0');

    const nextLeft = clamp(currentLeft, pad, maxLeft);
    const nextTop = clamp(currentTop, pad, maxTop);

    noBtn.style.left = `${nextLeft}px`;
    noBtn.style.top = `${nextTop}px`;
  }

  function dodgeNo(aggressive = false) {
    if (!noBtn) return;
    ensureNoIsMovable();
    // Emoji effect instead of changing the label.

    if (!finalButtons) return;

    const containerRect = finalButtons.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const pad = aggressive ? 6 : 10;
    const maxLeft = Math.max(pad, containerRect.width - btnRect.width - pad);
    const maxTop = Math.max(pad, containerRect.height - btnRect.height - pad);

    noBtn.style.left = `${rand(pad, maxLeft)}px`;
    noBtn.style.top = `${rand(pad, maxTop)}px`;

    requestAnimationFrame(() => keepNoInBounds(pad));
  }

  window.addEventListener('resize', () => keepNoInBounds(10));

  // Mouse: dodge when you get close.
  noBtn.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      if (Math.random() < 0.7) spawnSadPop(e);
      dodgeNo(false);
    }
  });

  noBtn.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') dodgeNo(false);
  });

  // Touch/pen: dodge as soon as you try to press it.
  noBtn.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      spawnSadPop(e);
      dodgeNo(true);
    },
    { passive: false }
  );

  // Click fallback (desktop + older mobile browsers).
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    spawnSadPop(e);
    dodgeNo(true);
  });

  // -----------------------------
  // YES acceptance + effects
  // -----------------------------
  let accepted = false;

  // Confetti engine (simple particle system on a canvas)
  const ctx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiRaf = 0;

  function resizeCanvas() {
    // Handle devicePixelRatio so it looks crisp.
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    confettiCanvas.style.width = `${window.innerWidth}px`;
    confettiCanvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnConfettiBurst(x, y) {
    const colors = ['#ff2f55', '#ff4d86', '#ff7aa7', '#ffd1df', '#fff7ea'];
    const count = 140;

    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(3.2, 9.2);
      confettiParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(1, 5),
        g: rand(0.10, 0.22),
        size: rand(3, 7),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.18, 0.18),
        life: rand(70, 120),
        color: colors[(Math.random() * colors.length) | 0],
        shape: Math.random() < 0.18 ? 'heart' : 'rect',
      });
    }
  }

  function drawTinyHeart(x, y, size, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;

    // Tiny heart path
    const s = size;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.30);
    ctx.bezierCurveTo(s * 0.55, -s * 0.25, s * 1.05, s * 0.25, 0, s * 1.05);
    ctx.bezierCurveTo(-s * 1.05, s * 0.25, -s * 0.55, -s * 0.25, 0, s * 0.30);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confettiParticles = confettiParticles.filter((p) => p.life > 0);

    for (const p of confettiParticles) {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;

      // Slight air drag
      p.vx *= 0.992;
      p.vy *= 0.992;

      if (p.shape === 'heart') {
        drawTinyHeart(p.x, p.y, p.size, p.color, p.rot);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
    }

    // Stop animation when particles are gone.
    if (confettiParticles.length > 0) {
      confettiRaf = requestAnimationFrame(tickConfetti);
    } else {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function addLocalHeartBurst(targetEl) {
    // Create a quick DOM heart burst around the button.
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const burstCount = 18;
    for (let i = 0; i < burstCount; i++) {
      const el = document.createElement('span');
      el.textContent = Math.random() < 0.5 ? '❤' : '💗';
      el.style.position = 'fixed';
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.zIndex = '3';
      el.style.pointerEvents = 'none';
      el.style.fontSize = `${rand(14, 22)}px`;
      el.style.transform = 'translate(-50%, -50%)';
      el.style.filter = 'drop-shadow(0 10px 16px rgba(255, 47, 85, 0.18))';
      el.style.transition = 'transform 900ms cubic-bezier(.2,.8,.2,1), opacity 900ms ease';
      document.body.appendChild(el);

      const dx = rand(-140, 140);
      const dy = rand(-160, -50);
      const rot = rand(-30, 30);
      requestAnimationFrame(() => {
        el.style.opacity = '0';
        el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg)`;
      });

      window.setTimeout(() => el.remove(), 980);
    }
  }

  function acceptYes() {
    if (accepted) return;
    accepted = true;

    // UI state
    yesBtn.disabled = true;
    noBtn.disabled = true;
    yesBtn.style.filter = 'saturate(1.1)';

    // Show result message
    result.hidden = false;

    // Effects
    const yRect = yesBtn.getBoundingClientRect();
    const burstX = yRect.left + yRect.width / 2;
    const burstY = yRect.top + yRect.height / 2;

    addLocalHeartBurst(yesBtn);
    spawnConfettiBurst(burstX, burstY);

    // Kick off canvas animation loop if not running.
    if (!confettiRaf) tickConfetti();

    // Make background hearts a little more enthusiastic.
    heartsRoot?.style.setProperty('filter', 'saturate(1.08)');
  }

  yesBtn.addEventListener('click', acceptYes);

  // Reset state if user scrolls back and clicks "again".
  againLink?.addEventListener('click', () => {
    accepted = false;
    yesBtn.disabled = false;
    noBtn.disabled = false;
    result.hidden = true;

    noIsFree = false;
    noStartRect = null;
    noBtn.textContent = `${NO_BASE_LABEL} 💔`;
    noBtn.style.position = '';
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.margin = '';
    noBtn.style.zIndex = '';
    noBtn.style.transform = '';

    confettiParticles = [];
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = 0;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  });
})();
