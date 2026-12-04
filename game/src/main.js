// Starfall Survey — the entry point: wires the modules together and runs
// the game loop. The game starts playing immediately: no title screen,
// no menu — the first frame is already a space exploration game.

import { STORM_ACTIVE_SEC, STORM_CYCLE_SEC, STORM_DRAIN_PER_SEC, WORLDS } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { buildChart, updateChart } from './chart.js';
import { createState, isWorldVisible, scannedCount, setBanner, worldById } from './state.js';
import { updateShip, isDocked } from './ship.js';
import { tryStartScan, updateScan } from './scan.js';
import { drawGame } from './render.js';
import { applyScene } from './scenes.js';
import { dist } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = createState();
let chart = buildChart();
const input = new Input(canvas);
const sounds = new SoundBank();
let lastTime = performance.now();
let sceneApplied = false;

function reset() {
  state = createState();
  chart = buildChart();
  const params = new URLSearchParams(window.location.search);
  applyScene(state, params.get('scene'));
  sceneApplied = true;
}

function update(dt) {
  state.clock += dt;
  updateChart(chart, dt);
  if (state.phase !== 'playing') return;

  // Solar storm cycle, sector 3 only: warning, then drain + push.
  if (state.sector >= 3) {
    state.storm.timer += dt;
    if (!state.storm.active && state.storm.timer > STORM_CYCLE_SEC - 3) {
      state.storm.warning = true;
    }
    if (!state.storm.active && state.storm.timer >= STORM_CYCLE_SEC) {
      state.storm.active = true;
      state.storm.warning = false;
      state.storm.timer = 0;
      state.stormCount += 1;
      sounds.alarm();
    }
    if (state.storm.active) {
      state.fuel = Math.max(0, state.fuel - STORM_DRAIN_PER_SEC * dt);
      state.ship.vx += 26 * dt;
      state.ship.vy += 10 * dt;
      if (state.storm.timer >= STORM_ACTIVE_SEC) {
        state.storm.active = false;
        state.storm.timer = 0;
        state.storm.warning = false;
      }
    }
  }

  // Click a world to lock the nav line on it.
  const click = input.consumeClick();
  if (click) {
    sounds.ensure();
    let best = null;
    let bestDist = Infinity;
    for (const world of WORLDS) {
      if (!isWorldVisible(state, world)) continue;
      const d = dist(click.x, click.y, world.x, world.y);
      if (d < world.radius + 26 && d < bestDist) {
        best = world;
        bestDist = d;
      }
    }
    if (best) {
      state.navTarget = best.id;
      sounds.scanPing();
    }
  }

  if (input.consumeScan()) {
    sounds.ensure();
    tryStartScan(state, sounds);
  }
  updateScan(state, dt, sounds);
  updateShip(state, chart, input, dt, sounds);

  // Win: all seven scanned and back inside Hearth Station's ring.
  if (scannedCount(state) === 7 && isDocked(state)) {
    state.phase = 'won';
    state.endStats = {
      credits: state.credits,
      worlds: 7,
      fuel: state.fuel,
      bestStreak: state.bestStreak,
      time: state.clock,
    };
    sounds.discoveryChime();
    setBanner(state, 'SURVEY COMPLETE', '', 3);
  }
  // Lose: the tank hits zero anywhere but home.
  if (state.fuel <= 0 && !isDocked(state)) {
    state.phase = 'lost';
    state.endStats = {
      credits: state.credits,
      worlds: scannedCount(state),
      fuel: 0,
      bestStreak: state.bestStreak,
      time: state.clock,
    };
    sounds.setThrust(false, 0);
  }

  // Keep the nav line on the nearest unscanned world in the open sector.
  const target = worldById(state.navTarget);
  if (!target || state.scanned.has(target.id) || target.sector > state.sector) {
    let nearest = null;
    let nearestDist = Infinity;
    for (const world of WORLDS) {
      if (!isWorldVisible(state, world)) continue;
      if (state.scanned.has(world.id) || world.sector > state.sector) continue;
      const d = dist(state.ship.x, state.ship.y, world.x, world.y);
      if (d < nearestDist) {
        nearest = world;
        nearestDist = d;
      }
    }
    if (nearest) state.navTarget = nearest.id;
  }

  // Screen-reader status, updated sparingly.
  if (Math.floor(state.clock * 2) !== Math.floor((state.clock - dt) * 2)) {
    statusEl.textContent = `Fuel ${Math.ceil(state.fuel)}, ${scannedCount(state)} of 7 worlds scanned, ${state.credits} credits.`;
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!sceneApplied) {
    const params = new URLSearchParams(window.location.search);
    applyScene(state, params.get('scene'));
    sceneApplied = true;
  }
  if (input.consumeRestart()) {
    reset();
  }
  update(dt);
  drawGame(ctx, state, chart, now / 1000);
  requestAnimationFrame(frame);
}

// Debug handle for play-testing: read-only view of the live state.
// It ships in the game but changes nothing about how it plays.
window.__starfall = {
  state: () => state,
  reset: () => reset(),
};

// First gesture wakes the audio; the game itself needs none.
window.addEventListener('pointerdown', () => sounds.ensure(), { once: true });
window.addEventListener('keydown', () => sounds.ensure(), { once: true });

requestAnimationFrame(frame);
