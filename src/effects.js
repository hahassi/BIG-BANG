// 시각 효과 전용 — 물리 Body와 완전히 분리되어 충돌 판정에 영향을 주지 않는다.
import { getPlanet } from './planets.js';

const GLOW = {
  1: '203,213,225', 2: '245,199,107', 3: '226,232,240',
  4: '56,189,248', 5: '245,199,107', 6: '168,85,247',
};

export function createEffects() {
  let particles = [];
  let rings = [];
  let popups = [];
  let shake = 0;

  function merge(x, y, level, score, chain) {
    const r = getPlanet(level).radius;
    const c = GLOW[level];
    rings.push({ x, y, r: r * 0.6, maxR: r * (1.9 + chain * 0.15), life: 1, color: c, width: 3 + level });
    if (chain >= 2) rings.push({ x, y, r: r, maxR: r * 2.8, life: 1, color: '245,199,107', width: 2 });
    const n = 10 + level * 5 + chain * 4;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.5 + Math.random() * (2 + level * 0.6);
      particles.push({
        x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 1, decay: 0.018 + Math.random() * 0.025,
        size: 1 + Math.random() * (1.5 + level * 0.3), color: Math.random() < 0.3 ? '255,255,255' : c,
      });
    }
    popups.push({ x, y: y - r * 0.3, text: `+${score}`, life: 1, size: 18 + level * 2, color: c });
    if (chain >= 2) popups.push({ x, y: y - r - 18, text: `CHAIN ×${chain}`, life: 1.2, size: 16 + chain * 2, color: '245,199,107' });
    shake = Math.min(10, shake + level * (level >= 5 ? 1.6 : 0.6) + chain);
  }

  function update(dt) {
    const k = dt / 16.67;
    for (const p of particles) {
      p.x += p.vx * k; p.y += p.vy * k;
      p.vx *= 0.96; p.vy *= 0.96;
      p.life -= p.decay * k;
    }
    particles = particles.filter((p) => p.life > 0);
    for (const r of rings) { r.r += (r.maxR - r.r) * 0.14 * k; r.life -= 0.04 * k; }
    rings = rings.filter((r) => r.life > 0);
    for (const p of popups) { p.y -= 0.7 * k; p.life -= 0.018 * k; }
    popups = popups.filter((p) => p.life > 0);
    shake *= Math.pow(0.85, k);
    if (shake < 0.1) shake = 0;
  }

  function draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const r of rings) {
      ctx.strokeStyle = `rgba(${r.color},${r.life * 0.8})`;
      ctx.lineWidth = r.width * r.life;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      const g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, r.r);
      g.addColorStop(0, `rgba(${r.color},${r.life * 0.35})`);
      g.addColorStop(1, `rgba(${r.color},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const p of particles) {
      ctx.fillStyle = `rgba(${p.color},${Math.max(0, p.life)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of popups) {
      const a = Math.min(1, p.life);
      ctx.font = `700 ${p.size}px "Space Grotesk", system-ui, sans-serif`;
      ctx.shadowColor = `rgba(${p.color},${a})`;
      ctx.shadowBlur = 12;
      ctx.fillStyle = `rgba(241,245,249,${a})`;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }

  function shakeOffset() {
    if (!shake) return { x: 0, y: 0 };
    return { x: (Math.random() - 0.5) * shake, y: (Math.random() - 0.5) * shake };
  }

  function reset() { particles = []; rings = []; popups = []; shake = 0; }

  return { merge, update, draw, shakeOffset, reset };
}

// ---- 페이지 배경: 별빛 + 우주 먼지 ----
export function startStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  let stars = [];
  let dust = [];
  let w = 0, h = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((w * h) / 5000);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() < 0.9 ? Math.random() * 0.9 + 0.2 : Math.random() * 1.4 + 0.8,
      t: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 1.2,
    }));
    dust = Array.from({ length: 40 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.08, vy: -0.03 - Math.random() * 0.08,
      r: 0.6 + Math.random() * 1.2, a: 0.1 + Math.random() * 0.25,
    }));
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.s + s.t));
      ctx.fillStyle = `rgba(226,232,240,${a * (s.r > 1 ? 0.9 : 0.55)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const d of dust) {
      d.x += d.vx; d.y += d.vy;
      if (d.y < -5) { d.y = h + 5; d.x = Math.random() * w; }
      if (d.x < -5) d.x = w + 5; else if (d.x > w + 5) d.x = -5;
      ctx.fillStyle = `rgba(129,140,248,${d.a})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
