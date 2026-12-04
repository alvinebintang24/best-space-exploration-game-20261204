// Starfall Survey — seeded screenshot scenes. `?scene=<name>` puts the
// live game into a fixed, reproducible state so the screenshots are real
// renders of the game's own code, not staged pictures.
//   midflight  — cover: mid-flight, HUD full, nav locked on Halcyon
//   discovery  — scan pulse landing on Halcyon, banner up, half a tank
//   storm      — sector 3, storm raging, mines, one bar of fuel
//   complete   — a real finished run: mission-complete overlay
//   adrift     — fuel-out game over, for the play-test only

import { WORLDS } from './config.js';
import { addLog, setBanner, worldById } from './state.js';

function finishRun(state, fuelLeft) {
  state.phase = 'won';
  state.scanned = new Set(WORLDS.map((w) => w.id));
  state.credits = 2990;
  state.fuel = fuelLeft;
  state.sector = 3;
  state.umbraRevealed = true;
  state.bestStreak = 4;
  state.streak = 4;
  state.scansDone = 7;
  state.clock = 342;
  state.endStats = {
    credits: 2990, worlds: 7, fuel: fuelLeft, bestStreak: 4, time: 342,
  };
  state.ship.x = 180;
  state.ship.y = 640;
  state.ship.vx = 0;
  state.ship.vy = 0;
}

export function applyScene(state, name) {
  if (!name) return false;
  if (name === 'midflight') {
    state.ship.x = 520;
    state.ship.y = 540;
    state.ship.vx = 70;
    state.ship.vy = -30;
    state.ship.angle = -0.42;
    state.ship.thrusting = true;
    state.fuel = 62;
    state.credits = 480;
    state.sector = 2;
    state.scanned = new Set(['vireo', 'kess']);
    state.navTarget = 'halcyon';
    state.clock = 96;
    state.streak = 2;
    state.bestStreak = 2;
    state.scansDone = 2;
    addLog(state, '+260 KESS — ICE VENTS');
    addLog(state, '+220 VIREO — GARDEN WORLD');
    addLog(state, 'Left Hearth Station — tank full');
    return true;
  }
  if (name === 'discovery') {
    const world = worldById('halcyon');
    state.ship.x = world.x - 90;
    state.ship.y = world.y + 70;
    state.ship.vx = 20;
    state.ship.vy = -10;
    state.ship.angle = -0.7;
    state.fuel = 51;
    state.credits = 480;
    state.sector = 2;
    state.scanned = new Set(['vireo', 'kess']);
    state.navTarget = 'halcyon';
    state.clock = 148;
    state.streak = 2;
    state.bestStreak = 2;
    state.scansDone = 2;
    state.scan = { worldId: 'halcyon', progress: 0.35 };
    addLog(state, '+260 KESS — ICE VENTS');
    addLog(state, '+220 VIREO — GARDEN WORLD');
    addLog(state, 'Left Hearth Station — tank full');
    setBanner(state, '+480 HALCYON — NEW DISCOVERY', 'CRYSTAL FIELDS · crystal fields sing at 432 Hz', 999);
    return true;
  }
  if (name === 'storm') {
    state.ship.x = 980;
    state.ship.y = 300;
    state.ship.vx = -60;
    state.ship.vy = 30;
    state.ship.angle = 2.6;
    state.fuel = 12;
    state.credits = 2210;
    state.sector = 3;
    state.scanned = new Set(['vireo', 'kess', 'halcyon', 'durn', 'tessell']);
    state.navTarget = 'mael';
    state.clock = 298;
    state.streak = 5;
    state.bestStreak = 5;
    state.scansDone = 5;
    state.umbraRevealed = true;
    state.storm = { active: true, timer: 4, warning: false };
    state.stormCount = 2;
    addLog(state, '+420 TESSELL — SIGNAL BEACON');
    addLog(state, 'BEACON: a 7th world unmasked — UMBRA');
    addLog(state, '+350 DURN — DERELICT HULK');
    addLog(state, 'DURN cache: +35 FUEL siphoned');
    addLog(state, '+480 HALCYON — CRYSTAL FIELDS');
    return true;
  }
  if (name === 'complete') {
    finishRun(state, 18);
    addLog(state, '+700 UMBRA — BLACK MONOLITH');
    addLog(state, '+560 MAEL — STORM WORLD');
    addLog(state, '+420 TESSELL — SIGNAL BEACON');
    return true;
  }
  if (name === 'adrift') {
    state.phase = 'lost';
    state.fuel = 0;
    state.credits = 960;
    state.sector = 2;
    state.scanned = new Set(['vireo', 'kess', 'halcyon']);
    state.clock = 210;
    state.bestStreak = 3;
    state.ship.x = 900;
    state.ship.y = 500;
    state.ship.vx = 0;
    state.ship.vy = 0;
    state.endStats = { credits: 960, worlds: 3, fuel: 0, bestStreak: 3, time: 210 };
    addLog(state, '+480 HALCYON — CRYSTAL FIELDS');
    addLog(state, '+260 KESS — ICE VENTS');
    return true;
  }
  return false;
}
