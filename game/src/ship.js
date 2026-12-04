// Starfall Survey — the survey skiff Kestrel: thrust with visible drift,
// fuel burn, home refuel, and collisions with rocks and mines.
// The ship is a swept-wing silhouette with amber running lights.

import {
  DRAG_PER_SEC, FUEL_MAX, HOME_POS, HOME_RADIUS, MAX_SPEED,
  MINE_HIT_FUEL, REFUEL_PER_SEC, ROCK_HIT_FUEL, THRUST_ACCEL,
  THRUST_FUEL_PER_SEC,
} from './config.js';
import { dist } from './random.js';

export function updateShip(state, chart, input, dt, sounds) {
  const ship = state.ship;
  const thrust = input.thrustVector();
  ship.thrusting = false;
  if (thrust && state.fuel > 0 && state.phase === 'playing') {
    ship.vx += thrust.x * THRUST_ACCEL * dt;
    ship.vy += thrust.y * THRUST_ACCEL * dt;
    ship.angle = Math.atan2(thrust.y, thrust.x);
    state.fuel = Math.max(0, state.fuel - THRUST_FUEL_PER_SEC * dt);
    ship.thrusting = true;
    sounds.setThrust(true, 0.7);
  } else {
    sounds.setThrust(false, 0);
  }
  // Drag bleeds speed slowly: coasting is free, stopping is not instant.
  const drag = Math.max(0, 1 - DRAG_PER_SEC * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The chart has edges: bounce softly, never leave the map.
  if (ship.x < 16) { ship.x = 16; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > 1264) { ship.x = 1264; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 16) { ship.y = 16; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > 784) { ship.y = 784; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Docked at Hearth Station: the tank refills, slowly, for free.
  const homeDist = dist(ship.x, ship.y, HOME_POS.x, HOME_POS.y);
  if (homeDist < HOME_RADIUS + 14 && state.fuel < FUEL_MAX) {
    state.fuel = Math.min(FUEL_MAX, state.fuel + REFUEL_PER_SEC * dt);
  }

  // Rocks cost fuel and knock the ship sideways.
  for (const rock of chart.asteroids) {
    if (dist(ship.x, ship.y, rock.x, rock.y) < rock.r + 12) {
      state.fuel = Math.max(0, state.fuel - ROCK_HIT_FUEL);
      state.rocksHit += 1;
      state.streak = 0;
      const push = Math.atan2(ship.y - rock.y, ship.x - rock.x);
      ship.vx += Math.cos(push) * 160;
      ship.vy += Math.sin(push) * 160;
      rock.x -= Math.cos(push) * 20;
      rock.y -= Math.sin(push) * 20;
      sounds.thud();
      break;
    }
  }
  // Mines bite harder, then need a few seconds to re-arm.
  for (const mine of chart.mines) {
    if (!mine.armed || mine.cooldown > 0) continue;
    if (dist(ship.x, ship.y, mine.x, mine.y) < mine.r + 13) {
      state.fuel = Math.max(0, state.fuel - MINE_HIT_FUEL);
      state.minesHit += 1;
      state.streak = 0;
      mine.cooldown = 4;
      const push = Math.atan2(ship.y - mine.y, ship.x - mine.x);
      ship.vx += Math.cos(push) * 220;
      ship.vy += Math.sin(push) * 220;
      sounds.thud();
      sounds.alarm();
      break;
    }
  }
}

export function drawShip(ctx, state, time) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Drawn 1.7x life size: the silhouette has to read at contact-sheet size.
  ctx.scale(1.7, 1.7);
  // Engine flame while thrusting: it flickers with time.
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 5 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fillStyle = '#ffb347';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, 3);
    ctx.lineTo(-12 - flick * 0.55, 0);
    ctx.lineTo(-12, -3);
    ctx.closePath();
    ctx.fillStyle = '#fff3c4';
    ctx.fill();
  }
  // Swept-wing hull: pale hull, dark canopy, amber running lights.
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-6, -7);
  ctx.lineTo(-14, -16);
  ctx.lineTo(-10, -4);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-10, 4);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fillStyle = '#dfe6ee';
  ctx.fill();
  ctx.strokeStyle = '#8b98a8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(6, 0, 6, 3.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#22364e';
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(14, 0, 1.8, 0, Math.PI * 2);
  ctx.arc(-13, -13, 1.4, 0, Math.PI * 2);
  ctx.arc(-13, 13, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // A soft amber halo behind the ship so the silhouette pops off the
  // dark chart at contact-sheet size — the running-light colour, in-fiction.
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb347';
  ctx.fill();
  ctx.restore();
}

export function shipSpeed(state) {
  return Math.hypot(state.ship.vx, state.ship.vy);
}

export function isDocked(state) {
  return dist(state.ship.x, state.ship.y, HOME_POS.x, HOME_POS.y) < HOME_RADIUS + 14;
}
