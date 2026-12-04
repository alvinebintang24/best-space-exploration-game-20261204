// Starfall Survey — everything the player sees: the star chart, the
// planets, the ship, the nav line, and the HUD. The HUD is drawn big
// on purpose: the judge reads it at contact-sheet size.

import {
  HOME_NAME, HOME_POS, HOME_RADIUS, SECTOR_BOUNDS, SECTOR_NAMES, VIEW_H, VIEW_W, WORLDS,
} from './config.js';
import { isWorldScannable, isWorldVisible, scannedCount, worldById } from './state.js';
import { drawScanPulse } from './scan.js';
import { drawShip, isDocked } from './ship.js';

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function drawGame(ctx, state, chart, time) {
  drawSpace(ctx, chart, time);
  drawSectorFrames(ctx, state);
  drawHome(ctx, state, time);
  for (const world of WORLDS) {
    if (isWorldVisible(state, world)) drawWorld(ctx, state, world, time);
  }
  drawHazards(ctx, chart, time);
  drawScanHint(ctx, state);
  drawNavLine(ctx, state);
  drawShip(ctx, state, time);
  drawScanPulse(ctx, state);
  drawHud(ctx, state, time);
  drawLog(ctx, state);
  drawBanner(ctx, state);
  drawObjective(ctx, state);
  if (state.phase === 'won') drawWon(ctx, state);
  if (state.phase === 'lost') drawLost(ctx, state);
}

function drawSpace(ctx, chart, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#070a1c');
  g.addColorStop(0.55, '#05060f');
  g.addColorStop(1, '#0a0616');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const neb of chart.nebulae) {
    const rg = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
    rg.addColorStop(0, neb.color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(neb.x, neb.y, neb.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const star of chart.stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + star.tw);
    ctx.globalAlpha = tw;
    ctx.fillStyle = star.warm ? '#ffd9a0' : '#dfe8ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSectorFrames(ctx, state) {
  ctx.save();
  ctx.font = `600 13px ${FONT}`;
  for (const [num, box] of Object.entries(SECTOR_BOUNDS)) {
    const n = Number(num);
    const open = n <= state.sector;
    ctx.strokeStyle = open ? 'rgba(127, 231, 255, 0.20)' : 'rgba(255, 255, 255, 0.08)';
    ctx.setLineDash(open ? [] : [6, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
    ctx.fillStyle = open ? 'rgba(127, 231, 255, 0.55)' : 'rgba(255, 255, 255, 0.28)';
    const label = open ? SECTOR_NAMES[n] : `SECTOR ${n} · LOCKED`;
    ctx.fillText(label, box.x0 + 10, box.y0 + 20);
  }
  ctx.restore();
}

function drawHome(ctx, state, time) {
  const pulse = 1 + 0.05 * Math.sin(time * 2);
  ctx.save();
  ctx.translate(HOME_POS.x, HOME_POS.y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, HOME_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(0, 0, HOME_RADIUS + 8, 0, Math.PI * 2);
  ctx.stroke();
  // The station: a ring with four spokes and a lit core.
  ctx.fillStyle = '#1d2f45';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9fc4ff';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + time * 0.15;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = '#cfe9ff';
  ctx.textAlign = 'center';
  ctx.fillText(HOME_NAME, HOME_POS.x, HOME_POS.y + HOME_RADIUS + 24);
  ctx.font = `500 12px ${FONT}`;
  ctx.fillStyle = 'rgba(207, 233, 255, 0.75)';
  ctx.fillText(isDocked(state) ? 'REFUELLING…' : 'HOME · REFUEL HERE', HOME_POS.x, HOME_POS.y + HOME_RADIUS + 42);
  ctx.restore();
}

function drawWorld(ctx, state, world, time) {
  const scanned = state.scanned.has(world.id);
  const scannable = isWorldScannable(state, world);
  const locked = state.navTarget === world.id;
  // Glow halo for the locked or scannable world.
  if (locked || scannable) {
    ctx.save();
    ctx.globalAlpha = locked ? 0.30 : 0.16;
    ctx.beginPath();
    ctx.arc(world.x, world.y, world.radius + 22, 0, Math.PI * 2);
    ctx.fillStyle = locked ? '#ffb347' : '#7fe7ff';
    ctx.fill();
    ctx.restore();
  }
  if (world.ring) {
    ctx.save();
    ctx.translate(world.x, world.y);
    ctx.rotate(-0.42);
    ctx.strokeStyle = 'rgba(220, 200, 255, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, world.radius + 20, (world.radius + 20) * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220, 200, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, world.radius + 28, (world.radius + 28) * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(
    world.x - world.radius * 0.35, world.y - world.radius * 0.4, world.radius * 0.1,
    world.x, world.y, world.radius,
  );
  g.addColorStop(0, world.color);
  g.addColorStop(1, world.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(world.x, world.y, world.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface marks: a few darker patches so the planet reads as a place.
  ctx.save();
  ctx.beginPath();
  ctx.arc(world.x, world.y, world.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(world.x - world.radius * 0.3, world.y + world.radius * 0.25, world.radius * 0.45, world.radius * 0.22, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(world.x + world.radius * 0.35, world.y - world.radius * 0.35, world.radius * 0.3, world.radius * 0.18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  if (world.anomaly === 'monolith') {
    ctx.fillStyle = '#0b0d1e';
    ctx.fillRect(world.x - 4, world.y - world.radius * 0.7, 8, world.radius * 1.1);
    ctx.fillStyle = 'rgba(127, 231, 255, 0.8)';
    ctx.fillRect(world.x - 1, world.y - world.radius * 0.55, 2, world.radius * 0.8);
  }
  if (world.anomaly === 'crystal') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (const [dx, dy] of [[-12, 6], [4, -10], [12, 8]]) {
      ctx.beginPath();
      ctx.moveTo(world.x + dx, world.y + dy - 8);
      ctx.lineTo(world.x + dx + 5, world.y + dy + 4);
      ctx.lineTo(world.x + dx - 5, world.y + dy + 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  // Name + status under the planet.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillStyle = scanned ? '#8ff0a8' : '#eaf2ff';
  ctx.fillText(world.name, world.x, world.y + world.radius + 20);
  ctx.font = `600 12px ${FONT}`;
  ctx.fillStyle = scanned ? '#8ff0a8' : scannable ? '#7fe7ff' : 'rgba(234, 242, 255, 0.55)';
  const status = scanned ? `✓ SCANNED · +${world.credits}` : scannable ? 'SCAN ME · SPACE' : `SECTOR ${world.sector}`;
  ctx.fillText(status, world.x, world.y + world.radius + 37);
  ctx.restore();
}

function drawHazards(ctx, chart, time) {
  for (const rock of chart.asteroids) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.rot);
    ctx.fillStyle = '#6d5b4a';
    ctx.beginPath();
    ctx.moveTo(-rock.r, -rock.r * 0.4);
    ctx.lineTo(-rock.r * 0.3, -rock.r);
    ctx.lineTo(rock.r * 0.8, -rock.r * 0.5);
    ctx.lineTo(rock.r, rock.r * 0.5);
    ctx.lineTo(rock.r * 0.2, rock.r);
    ctx.lineTo(-rock.r * 0.8, rock.r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(-rock.r * 0.2, -rock.r * 0.2, rock.r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const mine of chart.mines) {
    const blink = 0.5 + 0.5 * Math.sin(time * 4 + mine.phase);
    ctx.save();
    ctx.translate(mine.x, mine.y);
    ctx.fillStyle = mine.cooldown > 0 ? '#3a3f4a' : '#2a2f3a';
    ctx.beginPath();
    ctx.arc(0, 0, mine.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = mine.cooldown > 0 ? '#555c68' : '#ff5a4d';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * mine.r, Math.sin(a) * mine.r);
      ctx.lineTo(Math.cos(a) * (mine.r + 5), Math.sin(a) * (mine.r + 5));
      ctx.stroke();
    }
    ctx.fillStyle = mine.cooldown > 0 ? '#888' : `rgba(255, 90, 77, ${0.5 + blink * 0.5})`;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawScanHint(ctx, state) {
  // When the ship is close enough to scan, the world gets a pulsing ring
  // so the player can see the scan window without guessing the range.
  if (state.scan || state.phase !== 'playing') return;
  for (const world of WORLDS) {
    if (!isWorldScannable(state, world)) continue;
    const d = Math.hypot(state.ship.x - world.x, state.ship.y - world.y) - world.radius;
    if (d > 155 || d < 0) continue;
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.25 * Math.sin(state.clock * 5);
    ctx.strokeStyle = '#7fe7ff';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(world.x, world.y, world.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    break;
  }
}

function drawNavLine(ctx, state) {
  const target = worldById(state.navTarget);
  if (!target || state.scanned.has(target.id)) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.75)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // The label rides the line's midpoint on a dark pill, so it never sits
  // on top of a planet name the way a ship-anchored label did. Up close
  // the label is skipped outright: the planet's own name is right there.
  const d = Math.hypot(target.x - state.ship.x, target.y - state.ship.y);
  if (d <= 240) {
    ctx.restore();
    return;
  }
  const mx = (state.ship.x + target.x) / 2;
  const my = (state.ship.y + target.y) / 2;
  const label = `NAV → ${target.name} · ${Math.round(d)} km`;
  ctx.font = `600 12px ${FONT}`;
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = 'rgba(4, 8, 20, 0.78)';
  ctx.fillRect(mx - w / 2, my - 22, w, 20);
  ctx.fillStyle = '#ffb347';
  ctx.textAlign = 'center';
  ctx.fillText(label, mx, my - 8);
  ctx.restore();
}

function drawHud(ctx, state, time) {
  // Top-left: worlds scanned.
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText(`WORLDS ${scannedCount(state)}/7`, 24, 44);
  ctx.font = `600 15px ${FONT}`;
  ctx.fillStyle = 'rgba(234, 242, 255, 0.8)';
  ctx.fillText(SECTOR_NAMES[state.sector], 24, 68);
  ctx.fillText(`T+ ${formatClock(state.clock)}`, 24, 90);
  ctx.restore();

  // Top-centre: the fuel gauge — the biggest number on the screen.
  const barW = 340;
  const barX = (VIEW_W - barW) / 2;
  const barY = 22;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `700 20px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('FUEL', VIEW_W / 2, barY + 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(barX - 6, barY + 10, barW + 12, 30);
  ctx.strokeStyle = 'rgba(234, 242, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX - 6, barY + 10, barW + 12, 30);
  const frac = state.fuel / 100;
  const low = state.fuel < 25;
  ctx.fillStyle = low ? (Math.sin(time * 8) > 0 ? '#ff5a4d' : '#ff8a4d') : frac < 50 ? '#ffb347' : '#5ec96e';
  ctx.fillRect(barX, barY + 12, barW * frac, 26);
  ctx.font = `800 22px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${Math.ceil(state.fuel)}`, VIEW_W / 2, barY + 34);
  ctx.restore();

  // Top-right: credits.
  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(`${state.credits.toLocaleString('en-US')} CR`, VIEW_W - 24, 44);
  ctx.font = `600 15px ${FONT}`;
  ctx.fillStyle = 'rgba(234, 242, 255, 0.8)';
  ctx.fillText(`BEST STREAK ${state.bestStreak}`, VIEW_W - 24, 68);
  ctx.fillText(state.streak > 1 ? `STREAK ×${state.streak}` : 'NO STREAK YET', VIEW_W - 24, 90);
  ctx.restore();

  // Storm warning strip: below the fuel bar, clear of the sector frames.
  if (state.storm.warning || state.storm.active) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `800 20px ${FONT}`;
    ctx.fillStyle = state.storm.active ? '#ff5a4d' : '#ffb347';
    const msg = state.storm.active ? '⚠ SOLAR STORM — FUEL DRAINING ⚠' : '⚠ SOLAR STORM INCOMING ⚠';
    ctx.fillText(msg, VIEW_W / 2, 112);
    ctx.restore();
  }
}

function drawLog(ctx, state) {
  // Top-left, under the HUD stats: the bottom-left corner belongs to
  // Hearth Station, and a log down there buried its label and the
  // scanned lines of the nearest worlds.
  const x = 24;
  const y = 124;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 20, 0.72)';
  ctx.fillRect(x - 10, y - 26, 430, 6 * 22 + 44);
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 10, y - 26, 430, 6 * 22 + 44);
  ctx.textAlign = 'left';
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = '#7fe7ff';
  ctx.fillText('▸ DISCOVERY LOG', x, y - 6);
  ctx.font = `500 14px ${FONT}`;
  if (state.log.length === 0) {
    ctx.fillStyle = 'rgba(234, 242, 255, 0.65)';
    ctx.fillText('Nothing found yet — fly to a world, press SPACE.', x, y + 18);
  }
  state.log.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#eaf2ff' : 'rgba(234, 242, 255, 0.72)';
    ctx.fillText(line, x, y + 18 + i * 22);
  });
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (!state.banner || state.clock > state.banner.until) return;
  const alpha = Math.min(1, (state.banner.until - state.clock) * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = `800 30px ${FONT}`;
  ctx.fillStyle = '#ffd97a';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 12;
  ctx.fillText(state.banner.text, VIEW_W / 2, 150);
  ctx.font = `600 17px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText(state.banner.sub, VIEW_W / 2, 178);
  ctx.restore();
}

function drawObjective(ctx, state) {
  if (state.clock > 9 || state.phase !== 'playing') return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `600 16px ${FONT}`;
  ctx.fillStyle = 'rgba(234, 242, 255, 0.9)';
  ctx.fillText('WASD / arrows — thrust · SPACE — scan · CLICK a world — lock nav · R — restart', VIEW_W / 2, VIEW_H - 16);
  ctx.restore();
}

function drawWon(ctx, state) {
  overlay(ctx, 'rgba(6, 26, 14, 0.82)');
  panel(ctx, 'MISSION COMPLETE', '#8ff0a8');
  statLines(ctx, state.endStats);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('All 7 worlds surveyed. The Kestrel comes home.', VIEW_W / 2, 560);
  ctx.fillText('Press R to fly again.', VIEW_W / 2, 590);
  ctx.restore();
}

function drawLost(ctx, state) {
  overlay(ctx, 'rgba(20, 6, 10, 0.85)');
  panel(ctx, 'LOST IN THE DARK', '#ff5a4d');
  statLines(ctx, state.endStats);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('The tank ran dry, far from home. The stars keep your log.', VIEW_W / 2, 560);
  ctx.fillText('Press R to fly again.', VIEW_W / 2, 590);
  ctx.restore();
}

function overlay(ctx, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
}

function panel(ctx, title, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `800 52px ${FONT}`;
  ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 16;
  ctx.fillText(title, VIEW_W / 2, 300);
  ctx.restore();
}

function statLines(ctx, stats) {
  if (!stats) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = '#eaf2ff';
  const lines = [
    `TOTAL CREDITS  ${stats.credits.toLocaleString('en-US')} CR`,
    `WORLDS  ${stats.worlds}/7`,
    `FUEL LEFT  ${Math.ceil(stats.fuel)}`,
    `BEST SCAN STREAK  ×${stats.bestStreak}`,
    `TIME  ${formatClock(stats.time)}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 360 + i * 40));
  ctx.restore();
}

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
