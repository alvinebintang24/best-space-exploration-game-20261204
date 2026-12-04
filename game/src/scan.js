// Starfall Survey — the scan pulse: hold Space near a world to reveal
// what it hides. Every scan writes a line to the discovery log, pays
// credits, and can change the next move: a beacon reveals a hidden world,
// a derelict refills the tank.

import {
  ANOMALIES, SCAN_FUEL_COST, SCAN_RANGE, SCAN_SECONDS, WORLDS,
} from './config.js';
import { addLog, isWorldScannable, sectorUnlocked, setBanner, worldById } from './state.js';
import { dist } from './random.js';

export function tryStartScan(state, sounds) {
  if (state.phase !== 'playing' || state.scan) return false;
  const ship = state.ship;
  let target = null;
  let targetDist = Infinity;
  for (const world of WORLDS) {
    if (!isWorldScannable(state, world)) continue;
    const d = dist(ship.x, ship.y, world.x, world.y) - world.radius;
    if (d < SCAN_RANGE && d < targetDist) {
      target = world;
      targetDist = d;
    }
  }
  if (!target) return false;
  if (state.fuel < SCAN_FUEL_COST) return false;
  state.fuel -= SCAN_FUEL_COST;
  state.scan = { worldId: target.id, progress: 0 };
  sounds.scanPing();
  return true;
}

export function updateScan(state, dt, sounds) {
  if (!state.scan) return;
  state.scan.progress += dt / SCAN_SECONDS;
  if (state.scan.progress >= 1) {
    const world = worldById(state.scan.worldId);
    state.scan = null;
    if (world) completeScan(state, world, sounds);
  }
}

export function completeScan(state, world, sounds) {
  state.scanned.add(world.id);
  state.credits += world.credits;
  state.scansDone += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const label = ANOMALIES[world.anomaly] || world.anomaly.toUpperCase();
  addLog(state, `+${world.credits} ${world.name} — ${label}`);
  setBanner(state, `+${world.credits} ${world.name} — NEW DISCOVERY`, `${label} · ${world.blurb}`, 3.2);
  sounds.discoveryChime();
  // A beacon reveals the hidden seventh world; a derelict refills the tank.
  if (world.anomaly === 'beacon' && !state.umbraRevealed) {
    state.umbraRevealed = true;
    addLog(state, 'BEACON: a 7th world unmasked — UMBRA');
    setBanner(state, 'BEACON DECODED — UMBRA REVEALED', 'A seventh world hides north of the chart.', 4);
  }
  if (world.anomaly === 'derelict' && !state.durnCacheTaken) {
    state.durnCacheTaken = true;
    state.fuel = Math.min(100, state.fuel + 35);
    addLog(state, 'DURN cache: +35 FUEL siphoned');
  }
  sectorUnlocked(state);
}

export function drawScanPulse(ctx, state) {
  if (!state.scan) return;
  const world = worldById(state.scan.worldId);
  if (!world) return;
  const p = state.scan.progress;
  const radius = world.radius + 10 + p * 130;
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - p * 0.55);
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(world.x, world.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.5 * (1 - p);
  ctx.beginPath();
  ctx.arc(world.x, world.y, radius * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // Progress ring around the world being scanned.
  ctx.save();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(world.x, world.y, world.radius + 8, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
