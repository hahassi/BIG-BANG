import Matter from 'matter-js';
import { getPlanet, PLANET_PHYSICS } from './planets.js';

const { Engine, Bodies, Composite, Body } = Matter;

// 고정 논리 좌표계 (화면 크기와 무관)
export const WORLD = {
  width: 480,
  height: 720,
  dropY: 70,        // 낙하 대기 위치
  dangerY: 140,     // 위험 제한선
  wall: 100,        // 벽 두께 (화면 밖)
};

export function createPhysics() {
  const engine = Engine.create({
    gravity: { x: 0, y: 1, scale: 0.0011 },
    positionIterations: 10,
    velocityIterations: 8,
    enableSleeping: false,
  });
  addWalls(engine);
  return engine;
}

export function addWalls(engine) {
  const { width: W, height: H, wall: T } = WORLD;
  const opts = { isStatic: true, friction: 0.4, restitution: 0.05, label: 'wall' };
  Composite.add(engine.world, [
    Bodies.rectangle(W / 2, H + T / 2, W + T * 2, T, opts),            // 바닥
    Bodies.rectangle(-T / 2, H / 2 - 400, T, H + 800, opts),           // 좌
    Bodies.rectangle(W + T / 2, H / 2 - 400, T, H + 800, opts),        // 우
  ]);
}

export function createPlanetBody(level, x, y, now) {
  const p = getPlanet(level);
  const body = Bodies.circle(x, y, p.radius, {
    ...PLANET_PHYSICS,
    ...(p.physics || {}),
    label: 'planet',
  });
  // 게임 데이터 (물리와 분리된 메타)
  body.plugin.planet = {
    level,
    merging: false,
    bornAt: now,
    overTime: 0,
  };
  return body;
}

export function resetWorld(engine) {
  Composite.clear(engine.world, false, true);
  engine.timing.timestamp = 0;
  addWalls(engine);
}

export function planetBodies(engine) {
  return Composite.allBodies(engine.world).filter((b) => b.label === 'planet');
}

export { Matter, Engine, Composite, Body };
