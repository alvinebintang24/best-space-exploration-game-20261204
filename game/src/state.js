// Starfall Survey — the game state: one plain object, created fresh
// on every start or restart. Nothing here draws or listens; it only
// holds what the game is right now.

import { FUEL_MAX, HOME_POS, SECTOR_UNLOCKS, WORLDS } from './config.js';

export function createState() {
  return {
    phase: 'playing', // 'playing' | 'won' | 'lost'
    clock: 0,
    fuel: FUEL_MAX,
    credits: 0,
    scanned: new Set(),
    log: [],
    sector: 1,
    ship: {
      x: HOME_POS.x + 70,
      y: HOME_POS.y - 30,
      vx: 0,
      vy: 0,
      angle: -0.6,
      thrusting: false,
    },
    navTarget: 'vireo',
    scan: null, // { worldId, progress }
    banner: null, // { text, sub, until }
    storm: { active: false, timer: 0, warning: false },
    stormCount: 0,
    minesHit: 0,
    rocksHit: 0,
    streak: 0,
    bestStreak: 0,
    scansDone: 0,
    umbraRevealed: false,
    durnCacheTaken: false,
    endStats: null,
    objective: 'Scan all 7 worlds, then return home.',
  };
}

export function scannedCount(state) {
  return state.scanned.size;
}

export function worldById(id) {
  return WORLDS.find((w) => w.id === id) || null;
}

export function isWorldVisible(state, world) {
  if (world.hidden && !state.umbraRevealed) return false;
  return true;
}

export function isWorldScannable(state, world) {
  if (!isWorldVisible(state, world)) return false;
  if (state.scanned.has(world.id)) return false;
  return world.sector <= state.sector;
}

export function addLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}

export function setBanner(state, text, sub, seconds) {
  state.banner = { text, sub: sub || '', until: state.clock + (seconds || 3) };
}

export function sectorUnlocked(state) {
  // Sectors open on scan count, from the config table: 2 worlds scanned
  // opens sector 2, 4 opens sector 3.
  if (state.scanned.size >= SECTOR_UNLOCKS[2] && state.sector < 3) {
    state.sector = 3;
    setBanner(state, 'SECTOR 3 OPEN — STORMWARD', 'Solar storms ahead. Mind the mines.', 4);
    return true;
  }
  if (state.scanned.size >= SECTOR_UNLOCKS[1] && state.sector < 2) {
    state.sector = 2;
    setBanner(state, 'SECTOR 2 OPEN — CRYSTAL REACH', 'Richer worlds, longer burns.', 4);
    return true;
  }
  return false;
}
