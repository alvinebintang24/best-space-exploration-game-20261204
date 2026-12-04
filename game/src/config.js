// Starfall Survey — tuning constants and the seven signature worlds.
// One idea drives every number here: fuel is the decision. Thrust costs fuel,
// coasting is free, and the tank only refills at Hearth Station or a derelict cache.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const FUEL_MAX = 100;
export const THRUST_ACCEL = 175;
export const MAX_SPEED = 305;
export const DRAG_PER_SEC = 0.32;
export const THRUST_FUEL_PER_SEC = 7;
export const SCAN_FUEL_COST = 2;
export const SCAN_RANGE = 155;
export const SCAN_SECONDS = 1.1;
export const REFUEL_PER_SEC = 26;
export const STORM_DRAIN_PER_SEC = 2.2;
export const STORM_CYCLE_SEC = 26;
export const STORM_ACTIVE_SEC = 7;
export const MINE_HIT_FUEL = 9;
export const ROCK_HIT_FUEL = 5;

export const HOME_POS = { x: 112, y: 688 };
export const HOME_RADIUS = 48;
export const HOME_NAME = 'Hearth Station';

// Worlds scanned to open each sector: sector 1 is open at launch.
export const SECTOR_UNLOCKS = [0, 2, 4];

export const ANOMALIES = {
  garden: 'GARDEN WORLD',
  ice: 'ICE VENTS',
  crystal: 'CRYSTAL FIELDS',
  derelict: 'DERELICT HULK',
  beacon: 'SIGNAL BEACON',
  storm: 'STORM WORLD',
  monolith: 'BLACK MONOLITH',
};

// The seven signature worlds. Positions are fixed so the chart is the same
// every run: the route, not the map, is the player's decision. Their
// credits add up to 2990 for a perfect survey.
export const WORLDS = [
  {
    id: 'vireo', name: 'VIREO', x: 332, y: 556, radius: 34,
    color: '#5ec96e', dark: '#1d5c2e', anomaly: 'garden', credits: 220,
    sector: 1, ring: false, blurb: 'breathable air, open water',
  },
  {
    id: 'kess', name: 'KESS', x: 522, y: 652, radius: 28,
    color: '#a8d8e8', dark: '#3d6d80', anomaly: 'ice', credits: 260,
    sector: 1, ring: false, blurb: 'geysers venting frozen spray',
  },
  {
    id: 'halcyon', name: 'HALCYON', x: 700, y: 400, radius: 36,
    color: '#b78cff', dark: '#4a2d8f', anomaly: 'crystal', credits: 480,
    sector: 2, ring: true, blurb: 'crystal fields sing at 432 Hz',
  },
  {
    id: 'durn', name: 'DURN', x: 992, y: 622, radius: 30,
    color: '#9aa3ad', dark: '#4c545e', anomaly: 'derelict', credits: 350,
    sector: 2, ring: false, blurb: 'a dead freighter, tanks intact',
  },
  {
    id: 'tessell', name: 'TESSELL', x: 884, y: 298, radius: 26,
    color: '#ffb347', dark: '#8a5a12', anomaly: 'beacon', credits: 420,
    sector: 2, ring: false, blurb: 'a beacon repeating one number',
  },
  {
    id: 'mael', name: 'MAEL', x: 1122, y: 228, radius: 40,
    color: '#ff7a4d', dark: '#7e2f16', anomaly: 'storm', credits: 560,
    sector: 3, ring: false, blurb: 'lightning that never stops',
  },
  {
    id: 'umbra', name: 'UMBRA', x: 622, y: 148, radius: 30,
    color: '#4a4f6e', dark: '#14162a', anomaly: 'monolith', credits: 700,
    sector: 3, ring: false, hidden: true, blurb: 'a monolith older than the chart',
  },
];

export const SECTOR_NAMES = {
  1: 'SECTOR 1 · INNER DRIFT',
  2: 'SECTOR 2 · CRYSTAL REACH',
  3: 'SECTOR 3 · STORMWARD',
};

export const SECTOR_BOUNDS = {
  1: { x0: 40, y0: 430, x1: 640, y1: 760 },
  2: { x0: 660, y0: 240, x1: 1180, y1: 720 },
  3: { x0: 560, y0: 60, x1: 1240, y1: 300 },
};
