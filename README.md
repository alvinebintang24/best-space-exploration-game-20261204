# Starfall Survey: 7 Worlds, 1 Tank of Fuel

A complete, original space exploration game for the make.fun bounty
**"Make the best space exploration game"** (`best-space-exploration-game-20261204-1200`).

You pilot the survey skiff **Kestrel** across a hand-drawn star chart.
Thrust between planets, scan what you find, and get home before the
fuel runs out. One tank, seven worlds, every burn a decision.

## How to play

- **WASD / arrows** — thrust (drift and inertia are real; coasting is free)
- **SPACE** — scan pulse: hold near a world to reveal its anomaly
- **CLICK a world** — lock the nav line on it
- **R** — instant restart

Scan all 7 signature worlds, then return to **Hearth Station**.
Run out of fuel adrift and the survey ends in the dark. A perfect
survey pays **2,990 credits**.

## The decision

Every burn costs fuel. A far rich world versus two near poor ones on
one tank is the whole game. Fuel refills only at Hearth Station and at
the rare derelict cache. Three sectors open as you scan: each adds
hazards — asteroid belts, drifting mines, and a solar storm in sector 3
that drains the tank while it rages. Scanning the signal beacon reveals
a seventh world the chart never showed.

## What is in the game

- 7 hand-drawn worlds with distinct anomalies (garden world, ice vents,
  crystal fields, derelict hulk, signal beacon, storm world, black monolith)
- A discovery log that records every find, with credits for each scan
- A big fuel gauge, credits, scan streaks, and a sector clock in the HUD
- Synthesised Web Audio: engine hum, scan ping, discovery chime
- Seeded screenshot scenes: `?scene=midflight|discovery|storm|complete`

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tuning and the seven worlds
- `game/src/random.js` — seeded random
- `game/src/audio.js` — synthesised sound
- `game/src/input.js` — keyboard and mouse
- `game/src/state.js` — game state
- `game/src/chart.js` — stars, belt, mines
- `game/src/ship.js` — the Kestrel: physics and drawing
- `game/src/scan.js` — the scan pulse and discoveries
- `game/src/render.js` — chart, planets, HUD, log, overlays
- `game/src/scenes.js` — seeded screenshot scenes
- `game/src/main.js` — the loop
- `main.ts` — hands the game in (`MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `vendor/makefun-game.ts` — the kit's library, unchanged

## License

MIT — see `LICENSE`.
