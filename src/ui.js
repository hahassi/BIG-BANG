import { PLANETS, drawPlanet } from './planets.js';

const BEST_KEY = 'bigbang.bestScore';

export function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
export function saveBest(v) {
  try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* storage unavailable */ }
}

export function createUI() {
  const $ = (id) => document.getElementById(id);
  const el = {
    score: $('score'), best: $('best'), next: $('next-canvas'), nextName: $('next-name'),
    guide: $('guide'), overlay: $('gameover'), finalScore: $('final-score'),
    finalBest: $('final-best'), newBest: $('new-best'), stage: $('stage'),
  };

  // 성장 단계 가이드
  const guideCanvases = PLANETS.map((p) => {
    const li = document.createElement('li');
    const c = document.createElement('canvas');
    c.width = 88; c.height = 88;
    const label = document.createElement('div');
    label.className = 'guide-label';
    label.innerHTML = `<span class="lv">${String(p.level).padStart(2, '0')}</span><span class="nm">${p.name}</span><span class="pt">${p.score}</span>`;
    li.append(c, label);
    el.guide.append(li);
    return c;
  });

  function drawThumb(canvas, level, time = 0) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    const p = PLANETS[level - 1];
    const glow = p.glow ? p.glow.size : 1.15;
    const scale = (size / 2 - 2) / (p.radius * glow);
    drawPlanet(ctx, level, size / 2, size / 2, 0, scale, time);
  }

  function refreshGuide() {
    guideCanvases.forEach((c, i) => drawThumb(c, i + 1));
  }

  let lastScore = -1;
  function setScore(score, best) {
    if (score !== lastScore) {
      el.score.textContent = score.toLocaleString();
      if (score > lastScore && lastScore >= 0) {
        el.score.classList.remove('bump'); void el.score.offsetWidth; el.score.classList.add('bump');
      }
      lastScore = score;
    }
    el.best.textContent = best.toLocaleString();
  }

  let nextLevel = 0;
  function setNext(level) {
    nextLevel = level;
    drawThumb(el.next, level);
    el.nextName.textContent = PLANETS[level - 1].name;
  }

  function showGameOver(score, best, isNewBest) {
    el.finalScore.textContent = score.toLocaleString();
    el.finalBest.textContent = best.toLocaleString();
    el.newBest.hidden = !isNewBest;
    el.overlay.hidden = false;
    requestAnimationFrame(() => el.overlay.classList.add('show'));
  }
  function hideGameOver() {
    el.overlay.classList.remove('show');
    el.overlay.hidden = true;
  }

  function setDanger(on) {
    el.stage.classList.toggle('danger', on);
  }

  function onImagesChanged() {
    refreshGuide();
    if (nextLevel) setNext(nextLevel);
  }

  refreshGuide();
  return { setScore, setNext, showGameOver, hideGameOver, setDanger, onImagesChanged };
}
