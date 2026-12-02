import './style.css';
import { WORLD, createPhysics, createPlanetBody, resetWorld, planetBodies, Engine, Composite } from './physics.js';
import { getPlanet, randomDropLevel, loadPlanetImages, drawPlanet } from './planets.js';
import { createMergeSystem } from './merge.js';
import { createEffects, startStarfield } from './effects.js';
import { createUI, loadBest, saveBest } from './ui.js';

const STEP = 1000 / 60;          // 고정 물리 스텝
const DROP_COOLDOWN = 550;        // 연속 클릭 방지 (ms)
const SPAWN_GRACE = 1200;         // 생성 직후 게임오버 판정 제외 시간
const OVER_LIMIT = 2200;          // 제한선 초과 허용 시간
const CHAIN_WINDOW = 800;         // 연쇄 합성 판정 간격

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ui = createUI();
const effects = createEffects();
const engine = createPhysics();
const merges = createMergeSystem(engine);

startStarfield(document.getElementById('bg'));
loadPlanetImages(() => ui.onImagesChanged());

const state = {
  mode: 'playing',
  clock: 0,               // 게임 시간 (ms, 탭 비활성 시 정지)
  score: 0,
  best: loadBest(),
  current: randomDropLevel(),
  next: randomDropLevel(),
  aimX: WORLD.width / 2,
  lastDrop: -Infinity,
  chain: 0,
  lastMergeAt: -Infinity,
  danger: 0,              // 0~1 경고 강도
};

// ---------- 화면 크기 / 좌표 변환 ----------
let viewScale = 1;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  viewScale = canvas.width / WORLD.width;
}
new ResizeObserver(resize).observe(canvas);
resize();

function toWorldX(clientX) {
  const rect = canvas.getBoundingClientRect();
  return ((clientX - rect.left) / rect.width) * WORLD.width;
}

function clampAim(x, level) {
  const r = getPlanet(level).radius;
  return Math.max(r + 1, Math.min(WORLD.width - r - 1, x));
}

// ---------- 입력 ----------
const stageEl = document.getElementById('stage');
stageEl.addEventListener('pointermove', (e) => { state.aimX = toWorldX(e.clientX); });
stageEl.addEventListener('pointerdown', (e) => {
  state.aimX = toWorldX(e.clientX);
  if (e.pointerType === 'mouse') { if (e.button === 0) drop(); }
  else stageEl.setPointerCapture?.(e.pointerId);
});
stageEl.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse') { state.aimX = toWorldX(e.clientX); drop(); }
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); drop(); }
  if (e.code === 'KeyR' && state.mode === 'over') restart();
});
document.getElementById('restart').addEventListener('click', restart);
document.getElementById('restart-overlay').addEventListener('click', restart);

function canDrop() {
  return state.mode === 'playing' && state.clock - state.lastDrop >= DROP_COOLDOWN;
}

function drop() {
  if (!canDrop()) return;
  const x = clampAim(state.aimX, state.current);
  const body = createPlanetBody(state.current, x, WORLD.dropY, state.clock);
  Composite.add(engine.world, body);
  state.lastDrop = state.clock;
  state.current = state.next;
  state.next = randomDropLevel();
  ui.setNext(state.next);
}

// ---------- 게임 흐름 ----------
function handleMerges() {
  const results = merges.process(state.clock);
  for (const m of results) {
    state.chain = state.clock - state.lastMergeAt < CHAIN_WINDOW ? state.chain + 1 : 1;
    state.lastMergeAt = state.clock;
    state.score += m.score;
    effects.merge(m.x, m.y, m.level, m.score, state.chain);
  }
  if (state.score > state.best) { state.best = state.score; saveBest(state.best); }
}

function checkGameOver(dt) {
  let warn = 0;
  for (const b of planetBodies(engine)) {
    const info = b.plugin.planet;
    if (state.clock - info.bornAt < SPAWN_GRACE) { info.overTime = 0; continue; }
    const top = b.position.y - b.circleRadius;
    if (top < WORLD.dangerY) {
      info.overTime += dt;
      warn = Math.max(warn, 0.5 + 0.5 * Math.min(1, info.overTime / OVER_LIMIT));
      if (info.overTime >= OVER_LIMIT) return gameOver();
    } else {
      info.overTime = 0;
      if (top < WORLD.dangerY + 50) warn = Math.max(warn, 0.3 * (1 - (top - WORLD.dangerY) / 50));
    }
  }
  state.danger += (warn - state.danger) * 0.15;
  ui.setDanger(warn >= 0.5);
}

let startBest = state.best;
function gameOver() {
  state.mode = 'over';
  ui.setDanger(false);
  ui.showGameOver(state.score, state.best, state.score > startBest && state.score > 0);
}

function restart() {
  resetWorld(engine);
  merges.reset();
  effects.reset();
  Object.assign(state, {
    mode: 'playing', clock: 0, score: 0, current: randomDropLevel(), next: randomDropLevel(),
    lastDrop: -Infinity, chain: 0, lastMergeAt: -Infinity, danger: 0,
  });
  startBest = state.best;
  ui.hideGameOver();
  ui.setDanger(false);
  ui.setNext(state.next);
  ui.setScore(state.score, state.best);
}

// ---------- 렌더링 ----------
function easeOutBack(t) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function landingY(x, r) {
  let y = WORLD.height - r;
  for (const b of planetBodies(engine)) {
    const R = b.circleRadius + r;
    const dx = Math.abs(b.position.x - x);
    if (dx < R && b.position.y > WORLD.dropY) y = Math.min(y, b.position.y - Math.sqrt(R * R - dx * dx));
  }
  return y;
}

function render(time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const sh = effects.shakeOffset();
  ctx.setTransform(viewScale, 0, 0, viewScale, sh.x * viewScale, sh.y * viewScale);

  // 위험 제한선
  const pulse = state.danger > 0.05 ? 0.5 + 0.5 * Math.sin(time * 0.012) : 0;
  ctx.save();
  if (state.danger > 0.05) {
    const g = ctx.createLinearGradient(0, 0, 0, WORLD.dangerY + 30);
    g.addColorStop(0, `rgba(244,63,94,${0.16 * state.danger * (0.6 + 0.4 * pulse)})`);
    g.addColorStop(1, 'rgba(244,63,94,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.width, WORLD.dangerY + 30);
  }
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = state.danger > 0.05
    ? `rgba(251,113,133,${0.5 + 0.5 * pulse * state.danger})`
    : 'rgba(241,245,249,0.18)';
  ctx.beginPath(); ctx.moveTo(0, WORLD.dangerY); ctx.lineTo(WORLD.width, WORLD.dangerY); ctx.stroke();
  ctx.restore();

  // 낙하 가이드
  if (state.mode === 'playing') {
    const r = getPlanet(state.current).radius;
    const x = clampAim(state.aimX, state.current);
    const ready = canDrop();
    const ly = landingY(x, r);
    ctx.save();
    ctx.setLineDash([4, 8]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(129,140,248,${ready ? 0.55 : 0.2})`;
    ctx.beginPath(); ctx.moveTo(x, WORLD.dropY + r); ctx.lineTo(x, ly); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(129,140,248,${ready ? 0.35 : 0.12})`;
    ctx.beginPath(); ctx.arc(x, ly, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // 천체
  for (const b of planetBodies(engine)) {
    const info = b.plugin.planet;
    let s = 1;
    if (info.spawnAnim != null) {
      const t = (state.clock - info.spawnAnim) / 260;
      s = t >= 1 ? 1 : 0.55 + 0.45 * easeOutBack(Math.max(0, t));
    }
    drawPlanet(ctx, info.level, b.position.x, b.position.y, b.angle, s, time);
  }

  // 낙하 대기 천체
  if (state.mode === 'playing') {
    const t = Math.min(1, (state.clock - state.lastDrop) / DROP_COOLDOWN);
    const x = clampAim(state.aimX, state.current);
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.65 * t;
    drawPlanet(ctx, state.current, x, WORLD.dropY, 0, 0.6 + 0.4 * easeOutBack(t), time);
    ctx.restore();
  }

  effects.draw(ctx);
}

// ---------- 메인 루프 ----------
let last = performance.now();
let acc = 0;
function loop(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (state.mode === 'playing') {
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 4) {
      Engine.update(engine, STEP);
      state.clock += STEP;
      handleMerges();
      acc -= STEP;
      steps++;
    }
    if (steps === 4) acc = 0;
    checkGameOver(dt);
  }
  effects.update(dt);
  ui.setScore(state.score, state.best);
  render(now);
  requestAnimationFrame(loop);
}

ui.setNext(state.next);
ui.setScore(state.score, state.best);
requestAnimationFrame(loop);

// 개발용 테스트 훅 (빌드에서는 제거됨)
if (import.meta.env.DEV) {
  window.__BIGBANG = {
    state, engine, WORLD,
    spawn(level, x, y) { Composite.add(engine.world, createPlanetBody(level, x, y, state.clock)); },
    count: () => planetBodies(engine).length,
    levels: () => planetBodies(engine).map((b) => b.plugin.planet.level),
    drop, restart,
  };
}
