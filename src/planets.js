// 천체 데이터 — 크기·점수·이미지·물리 속성은 여기서만 수정한다.
// radius: 물리 Collider 반지름(px, 논리 좌표)
// imageScale: 이미지 표시 지름 / Collider 지름 (이미지 여백 보정용)
//   = 1 / (이미지 속 천체 지름 ÷ 이미지 폭). 실측값으로 설정됨
// color: Fallback 원형 그래픽 색상 [하이라이트, 기본, 음영]
// glow: Canvas로 그리는 외곽 광채 (충돌 영역과 무관)

export const PLANETS = [
  {
    level: 1, id: 'meteor', name: 'Meteor', nameKo: '운석',
    radius: 16, score: 10, image: '/assets/planets/meteor.png', imageScale: 1.21,
    color: ['#9CA3AF', '#4B5563', '#1F2937'], glow: null,
  },
  {
    level: 2, id: 'asteroid', name: 'Asteroid', nameKo: '소행성',
    radius: 24, score: 20, image: '/assets/planets/asteroid.png', imageScale: 1.13,
    color: ['#E0B07A', '#A86B34', '#4A2C14'], glow: null,
  },
  {
    level: 3, id: 'moon', name: 'Moon', nameKo: '위성',
    radius: 34, score: 40, image: '/assets/planets/moon.png', imageScale: 1.11,
    color: ['#F1F5F9', '#A3AEC2', '#4B5568'], glow: null,
  },
  {
    level: 4, id: 'planet', name: 'Planet', nameKo: '행성',
    radius: 48, score: 80, image: '/assets/planets/planet.png', imageScale: 1.09,
    color: ['#67E8F9', '#0E9FBF', '#1E3A8A'], glow: { color: '56,189,248', size: 1.25, alpha: 0.25 },
  },
  {
    level: 5, id: 'star', name: 'Star', nameKo: '항성',
    radius: 65, score: 160, image: '/assets/planets/star.png', imageScale: 1.06,
    color: ['#FFF3C4', '#F5B53B', '#D9480F'], glow: { color: '245,199,107', size: 1.5, alpha: 0.45 },
  },
  {
    level: 6, id: 'blackhole', name: 'Black Hole', nameKo: '블랙홀',
    radius: 86, score: 320, image: '/assets/planets/blackhole.png', imageScale: 1.08,
    color: ['#2A1748', '#07050D', '#000000'], glow: { color: '168,85,247', size: 1.45, alpha: 0.5 },
  },
];

export const MAX_LEVEL = PLANETS.length;
export const DROP_LEVELS = [1, 2, 3]; // 낙하 천체 후보

// 공통 물리 속성 (천체별로 덮어쓰려면 PLANETS 항목에 physics 추가)
export const PLANET_PHYSICS = {
  restitution: 0.12,
  friction: 0.25,
  frictionStatic: 0.5,
  frictionAir: 0.012,
  density: 0.0012,
  slop: 0.02,
};

export function getPlanet(level) {
  return PLANETS[level - 1];
}

export function randomDropLevel() {
  return DROP_LEVELS[Math.floor(Math.random() * DROP_LEVELS.length)];
}

// ---- 이미지 로딩 ----
// 1순위: 웹 최적화 사본(planets/web/, npm run optimize로 생성)
// 2순위: 원본(planets/) → 둘 다 없으면 원형 그래픽 Fallback
const images = new Map(); // level -> { img, ok }

function webPath(src) {
  return src.replace(/\/planets\/([^/]+)$/, '/planets/web/$1');
}

export function loadPlanetImages(onUpdate) {
  for (const p of PLANETS) {
    const img = new Image();
    const entry = { img, ok: false };
    images.set(p.level, entry);
    const sources = [webPath(p.image), p.image];
    img.onload = () => {
      entry.ok = img.naturalWidth > 0;
      onUpdate?.(p.level, entry.ok);
    };
    img.onerror = () => {
      if (sources.length) { img.src = sources.shift(); return; }
      entry.ok = false;
      onUpdate?.(p.level, false);
    };
    img.src = sources.shift();
  }
}

export function getPlanetImage(level) {
  const e = images.get(level);
  return e && e.ok ? e.img : null;
}

// ---- 천체 그리기 (게임 화면·미리보기·가이드 공용) ----
export function drawPlanet(ctx, level, x, y, angle = 0, scale = 1, time = 0) {
  const p = getPlanet(level);
  const r = p.radius * scale;

  // 외곽 광채 (시각 효과 전용)
  if (p.glow) {
    const gr = r * p.glow.size;
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, gr);
    g.addColorStop(0, `rgba(${p.glow.color},${p.glow.alpha})`);
    g.addColorStop(1, `rgba(${p.glow.color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, gr, 0, Math.PI * 2);
    ctx.fill();
  }
  const img = getPlanetImage(level);
  if (p.id === 'blackhole' && !img) drawAccretion(ctx, x, y, r, time);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (img) {
    const d = r * 2 * p.imageScale;
    ctx.drawImage(img, -d / 2, -d / 2, d, d);
  } else {
    drawFallback(ctx, p, r);
  }
  ctx.restore();
}

function drawFallback(ctx, p, r) {
  const [hi, base, shade] = p.color;
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, hi);
  g.addColorStop(0.55, base);
  g.addColorStop(1, shade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // 회전이 보이도록 표면 무늬
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = p.color[2];
  if (p.level <= 3) {
    ctx.beginPath(); ctx.arc(r * 0.3, r * 0.15, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-r * 0.25, r * 0.45, r * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-r * 0.05, -r * 0.4, r * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (p.level === 4) {
    ctx.fillStyle = '#E0F2FE';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(-r, -r * 0.3, r * 2, r * 0.14);
    ctx.fillRect(-r, r * 0.2, r * 2, r * 0.1);
  } else if (p.level === 5) {
    ctx.fillStyle = '#FFF7D6';
    ctx.globalAlpha = 0.25;
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.2, r * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // 림 라이트
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = Math.max(1, r * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, r - ctx.lineWidth / 2, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAccretion(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.0006);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(${i === 1 ? '236,72,153' : '168,85,247'},${0.35 - i * 0.08})`;
    ctx.lineWidth = r * (0.12 - i * 0.025);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * (1.08 + i * 0.1), r * (1.08 + i * 0.1), 0, i, i + Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
}
