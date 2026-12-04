// Starfall Survey — the star chart itself: background stars, nebulae,
// the asteroid belt, the drifting mines of sector 3, and the fuel cache
// tucked into Durn's derelict hulk. Built once from a fixed seed.

import { makeRng, range } from './random.js';
import { VIEW_W, VIEW_H } from './config.js';

export function buildChart() {
  const rng = makeRng(20261204);
  const stars = [];
  for (let i = 0; i < 240; i++) {
    stars.push({
      x: rng() * VIEW_W,
      y: rng() * VIEW_H,
      r: range(rng, 0.5, 1.9),
      tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.22,
    });
  }
  const nebulae = [
    { x: 300, y: 180, r: 260, color: 'rgba(64, 48, 140, 0.20)' },
    { x: 980, y: 130, r: 220, color: 'rgba(20, 90, 110, 0.18)' },
    { x: 640, y: 700, r: 240, color: 'rgba(120, 40, 70, 0.14)' },
    { x: 1150, y: 560, r: 200, color: 'rgba(40, 70, 130, 0.16)' },
  ];
  // The asteroid belt: a diagonal band between sector 1 and sector 2.
  const asteroids = [];
  for (let i = 0; i < 26; i++) {
    const t = rng();
    asteroids.push({
      x: 560 + t * 260 + range(rng, -40, 40),
      y: 700 - t * 260 + range(rng, -46, 46),
      r: range(rng, 7, 17),
      vx: range(rng, -9, 9),
      vy: range(rng, -7, 7),
      rot: range(rng, 0, Math.PI * 2),
      spin: range(rng, -0.5, 0.5),
    });
  }
  // Drifting mines guard the far worlds of sector 3. A mine that bites
  // needs a few seconds to re-arm (see updateChart's cooldown tick).
  const mines = [];
  const mineSpots = [
    [1010, 330], [1080, 420], [940, 180], [1180, 380],
    [700, 260], [820, 130], [560, 260], [1230, 130],
  ];
  for (const [x, y] of mineSpots) {
    mines.push({
      x: x + range(rng, -14, 14),
      y: y + range(rng, -14, 14),
      r: 11,
      phase: range(rng, 0, Math.PI * 2),
      armed: true,
      cooldown: 0,
    });
  }
  return { stars, nebulae, asteroids, mines };
}

export function updateChart(chart, dt) {
  for (const rock of chart.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.spin * dt;
    if (rock.x < -30) rock.x = VIEW_W + 30;
    if (rock.x > VIEW_W + 30) rock.x = -30;
    if (rock.y < -30) rock.y = VIEW_H + 30;
    if (rock.y > VIEW_H + 30) rock.y = -30;
  }
  for (const mine of chart.mines) {
    mine.phase += dt * 2.2;
    if (mine.cooldown > 0) mine.cooldown -= dt;
  }
}
