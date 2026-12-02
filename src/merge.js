import Matter from 'matter-js';
import { MAX_LEVEL, getPlanet } from './planets.js';
import { createPlanetBody } from './physics.js';

const { Events, Composite, Body } = Matter;

// 충돌 이벤트에서는 대기열에만 넣고, 실제 제거/생성은 Engine.update 이후 처리한다.
// merging 플래그로 같은 Body가 두 번 합성(중복 점수)되는 것을 막는다.
export function createMergeSystem(engine) {
  let queue = [];

  const onCollision = (event) => {
    for (const pair of event.pairs) {
      const a = pair.bodyA, b = pair.bodyB;
      const pa = a.plugin.planet, pb = b.plugin.planet;
      if (!pa || !pb) continue;
      if (pa.merging || pb.merging) continue;
      if (pa.level !== pb.level || pa.level >= MAX_LEVEL) continue;
      pa.merging = true;
      pb.merging = true;
      queue.push([a, b]);
    }
  };

  Events.on(engine, 'collisionStart', onCollision);
  Events.on(engine, 'collisionActive', onCollision);

  // 반환: 이번 프레임에 일어난 합성 결과 목록
  function process(now) {
    if (!queue.length) return [];
    const results = [];
    const pending = queue;
    queue = [];
    for (const [a, b] of pending) {
      const level = a.plugin.planet.level + 1;
      const x = (a.position.x + b.position.x) / 2;
      const y = (a.position.y + b.position.y) / 2;
      const vx = (a.velocity.x + b.velocity.x) / 2;
      const vy = (a.velocity.y + b.velocity.y) / 2;

      Composite.remove(engine.world, [a, b]);

      const body = createPlanetBody(level, x, y, now);
      body.plugin.planet.spawnAnim = now;
      Body.setVelocity(body, { x: vx * 0.5, y: Math.min(vy, 0) * 0.5 });
      Composite.add(engine.world, body);

      results.push({ level, x, y, score: getPlanet(level).score, body });
    }
    return results;
  }

  function reset() {
    queue = [];
  }

  return { process, reset };
}
