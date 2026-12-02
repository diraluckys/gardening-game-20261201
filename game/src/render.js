// Sunpetal Acres — everything the eye sees, drawn on one canvas.
// One clear job: turn the world into pixels. It never changes the world;
// input.js and main.js do that. Layout numbers live here too, so the
// click handling in input.js measures the same rectangles render draws.

import { CROPS, CROP_BY_ID, GAME, PALETTE, SEASONS, WEATHER } from './config.js';
import { STAGE_SEED, STAGE_SPROUT, STAGE_GROWING, STAGE_READY, basketCount, basketValue, cropById, readyCount, seasonOf, sellPriceOf } from './world.js';

// --- layout: every rectangle the game draws, in canvas pixels -----------

export const LAYOUT = {
  plot: 110,
  gap: 12,
  bedPad: 16,
  bedW: 386,
  bedH: 264,
  bedX0: 24,
  bedY0: 84,
  bedGapX: 28,
  bedGapY: 28,
  panelX: 900,
  panelW: 364,
  toolbarY: 688,
  toolbarH: 92,
  messageY: 648,
};

export function bedOrigin(bed) {
  const col = bed % 2;
  const row = Math.floor(bed / 2);
  return {
    x: LAYOUT.bedX0 + col * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.bedY0 + row * (LAYOUT.bedH + LAYOUT.bedGapY),
  };
}

export function plotRect(plotIndex) {
  const bed = Math.floor(plotIndex / GAME.plotsPerBed);
  const within = plotIndex % GAME.plotsPerBed;
  const pc = within % 3;
  const pr = Math.floor(within / 3);
  const o = bedOrigin(bed);
  return {
    x: o.x + LAYOUT.bedPad + pc * (LAYOUT.plot + LAYOUT.gap),
    y: o.y + LAYOUT.bedPad + pr * (LAYOUT.plot + LAYOUT.gap),
    w: LAYOUT.plot,
    h: LAYOUT.plot,
    bed,
  };
}

export function toolbarCardRect(i) {
  // Six cards: five seeds, then the watering can.
  return { x: 16 + i * (132 + 12), y: LAYOUT.toolbarY, w: 132, h: LAYOUT.toolbarH };
}

export function endDayRect() {
  return { x: 1064, y: 12, w: 150, h: 40 };
}

export function soundRect() {
  return { x: 1224, y: 12, w: 40, h: 40 };
}

export function sellRect() {
  return { x: 1124, y: 636, w: 124, h: 36 };
}

export function pouchBuyRect(row) {
  return { x: 1184, y: 340 + row * 28, w: 64, h: 24 };
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function hitPlot(px, py) {
  for (let i = 0; i < GAME.bedCount * GAME.plotsPerBed; i++) {
    if (pointInRect(px, py, plotRect(i))) return i;
  }
  return -1;
}

export function hitToolbar(px, py) {
  for (let i = 0; i < 6; i++) {
    if (pointInRect(px, py, toolbarCardRect(i))) return i;
  }
  return -1;
}

export function hitPouchRow(px, py) {
  for (let i = 0; i < CROPS.length; i++) {
    if (pointInRect(px, py, pouchBuyRect(i))) return i;
  }
  return -1;
}

// --- small drawing helpers ----------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 400} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function soilColor(moisture) {
  // Dry soil is pale; wet soil is dark. Moisture carries between days,
  // and the beds show it, so a glance says what still needs the can.
  const t = Math.max(0, Math.min(1, moisture / 100));
  const dry = [169, 128, 90];
  const wet = [107, 74, 47];
  const c = dry.map((d, i) => Math.round(d + (wet[i] - d) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function sway(time, phase) {
  // Plants lean gently in the breeze; frozen when a screenshot is staged.
  return Math.sin(time * 0.0016 + phase) * 2.5;
}

// --- plants: one recognisable drawing per crop, per stage ---------------

function drawSprout(ctx, cx, baseY, s, crop, time, phase) {
  const lean = sway(time, phase);
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + lean, baseY - 14 * s, cx + lean, baseY - 22 * s);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 7 * s + lean * 0.5, baseY - 12 * s, 8 * s, 4 * s, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + 7 * s + lean * 0.5, baseY - 12 * s, 8 * s, 4 * s, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawGrowing(ctx, cx, baseY, s, crop, time, phase) {
  const lean = sway(time, phase);
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + lean, baseY - 24 * s, cx + lean, baseY - 38 * s);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 12 * s + lean * 0.5, baseY - 22 * s, 11 * s, 5 * s, side * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small bud in the crop's own colour: the plant is on its way.
  ctx.fillStyle = crop.petal;
  ctx.beginPath();
  ctx.arc(cx + lean, baseY - 42 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawReady(ctx, cx, baseY, s, crop, time, phase) {
  const lean = sway(time, phase);
  if (crop.id === 'sunpetal') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + lean, baseY - 30 * s, cx + lean, baseY - 52 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 13 * s, baseY - 24 * s, 12 * s, 5 * s, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 13 * s, baseY - 24 * s, 12 * s, 5 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();
    const hx = cx + lean;
    const hy = baseY - 58 * s;
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * 15 * s, hy + Math.sin(a) * 15 * s, 8 * s, 5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(hx, hy, 10 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'starcarrot') {
    ctx.fillStyle = crop.leaf;
    for (const a of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(a) * 12 * s, baseY - 34 * s, 5 * s, 18 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, baseY - 22 * s);
    ctx.lineTo(cx + 12 * s, baseY - 22 * s);
    ctx.lineTo(cx, baseY - 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = crop.centre;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 6 * s, baseY - 14 * s);
    ctx.lineTo(cx + 6 * s, baseY - 14 * s);
    ctx.moveTo(cx - 4 * s, baseY - 8 * s);
    ctx.lineTo(cx + 4 * s, baseY - 8 * s);
    ctx.stroke();
  } else if (crop.id === 'cloudberry') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 30 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, baseY - 30 * s, 20 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-10, -34], [8, -40], [0, -26], [12, -28], [-4, -42]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY + dy * s, 5.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(cx + 8 * s, baseY - 40 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'emberpepper') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 40 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 12 * s, baseY - 26 * s, 12 * s, 6 * s, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 12 * s, baseY - 26 * s, 12 * s, 6 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-9, -38], [9, -44], [0, -34]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, baseY + dy * s);
      ctx.quadraticCurveTo(cx + (dx - 6) * s, baseY + (dy + 14) * s, cx + dx * s, baseY + (dy + 20) * s);
      ctx.quadraticCurveTo(cx + (dx + 6) * s, baseY + (dy + 14) * s, cx + dx * s, baseY + dy * s);
      ctx.fill();
    }
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(cx, baseY - 40 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'moonmelon') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 18 * s, baseY);
    ctx.quadraticCurveTo(cx, baseY - 14 * s, cx + 18 * s, baseY - 4 * s);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 8 * s, baseY - 12 * s, 10 * s, 5 * s, -0.3, 0, Math.PI * 2);
    ctx.ellipse(cx + 12 * s, baseY - 10 * s, 9 * s, 5 * s, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(cx, baseY - 18 * s, 17 * s, 0, Math.PI * 2);
    ctx.fill();
    // Dark rind stripes down the melon.
    ctx.strokeStyle = crop.centre;
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, baseY - 33 * s);
      ctx.quadraticCurveTo(cx + dx * 1.4 * s, baseY - 18 * s, cx + dx * s, baseY - 3 * s);
      ctx.stroke();
    }
  }
}

function drawPlant(ctx, plot, rect, time) {
  const crop = CROP_BY_ID[plot.crop];
  if (!crop) return;
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 16;
  const phase = (plot.x || rect.x) * 0.05;
  if (plot.stage === STAGE_SEED) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-8, -4], [6, -8], [0, -2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.stage === STAGE_SPROUT) {
    drawSprout(ctx, cx, baseY, 1, crop, time, phase);
  } else if (plot.stage === STAGE_GROWING) {
    drawGrowing(ctx, cx, baseY, 1, crop, time, phase);
  } else {
    drawReady(ctx, cx, baseY, 1, crop, time, phase);
    // A ready crop sparkles: harvest it.
    const tw = 0.5 + 0.5 * Math.sin(time * 0.004 + phase);
    ctx.fillStyle = `rgba(255, 215, 0, ${0.5 + 0.4 * tw})`;
    drawStar(ctx, rect.x + rect.w - 16, rect.y + 16, 7 + 2 * tw);
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawWeed(ctx, rect, time) {
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 14;
  ctx.strokeStyle = '#2f7d32';
  ctx.lineWidth = 3;
  for (const [dx, h, lean] of [[-14, 26, -4], [-5, 34, -1], [5, 30, 2], [14, 24, 5]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY);
    ctx.quadraticCurveTo(cx + dx + lean, baseY - h * 0.6, cx + dx + lean * 1.6, baseY - h);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(cx, baseY - 6, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || -0.15);
  ctx.scale(s, s);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -12, 34, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#3570ad';
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(34, -16);
  ctx.lineTo(36, -10);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(36, -14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 1, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

// --- panels ----------------------------------------------------------------

function drawPanel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, title, x + 14, y + 26, 17, PALETTE.ink, 'left', 700);
}

function drawCalendar(ctx, world) {
  const x = LAYOUT.panelX;
  const y = 76;
  const w = LAYOUT.panelW;
  const h = 196;
  drawPanel(ctx, x, y, w, h, `${seasonOf(world).name} — Season Calendar`);
  const season = seasonOf(world);
  const cellW = 64;
  const cellH = 40;
  const gap = 8;
  for (let d = 1; d <= GAME.seasonLength; d++) {
    const col = (d - 1) % 5;
    const row = Math.floor((d - 1) / 5);
    const cx = x + 14 + col * (cellW + gap);
    const cy = y + 40 + row * (cellH + 6);
    const isToday = d === world.day;
    const isPast = d < world.day;
    const weather = WEATHER[world.forecast[d - 1]];
    ctx.fillStyle = isToday ? '#ffe9a8' : isPast ? '#e8f5d8' : '#ffffff';
    roundRect(ctx, cx, cy, cellW, cellH, 8);
    ctx.fill();
    ctx.strokeStyle = isToday ? PALETTE.gold : '#d8cdb4';
    ctx.lineWidth = isToday ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `Day ${d}`, cx + 8, cy + 16, 12, PALETTE.inkSoft, 'left', 700);
    text(ctx, weather.icon, cx + 8, cy + 34, 16, PALETTE.ink, 'left');
    if (isPast) text(ctx, '✓', cx + cellW - 10, cy + 34, 14, PALETTE.green, 'right', 700);
    if (isToday) text(ctx, 'today', cx + cellW - 8, cy + 34, 11, '#b8860b', 'right', 700);
  }
  const next = SEASONS[(world.seasonIndex + 1) % SEASONS.length];
  text(ctx, `Next: ${next.name} — ${next.note}`, x + 14, y + 140, 12, PALETTE.inkSoft);
  text(ctx, season.note, x + 14, y + h - 12, 13, PALETTE.inkSoft);
}

function drawSeedPouch(ctx, world) {
  const x = LAYOUT.panelX;
  const y = 284;
  const w = LAYOUT.panelW;
  const h = 216;
  drawPanel(ctx, x, y, w, h, 'Seed Pouch');
  text(ctx, 'Click a seed, then a bed. Buy more with coins.', x + 14, y + 44, 12, PALETTE.inkSoft);
  CROPS.forEach((crop, i) => {
    const ry = y + 58 + i * 28;
    const selected = world.selectedSeed === crop.id && world.tool === 'seed';
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      roundRect(ctx, x + 8, ry - 2, w - 16, 26, 8);
      ctx.fill();
    }
    // Mini plant badge: the crop's colour, so seeds read at a glance.
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(x + 28, ry + 9, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(x + 28, ry + 9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    const star = isSeasonStarText(crop, world);
    text(ctx, `${crop.name} ${star}`, x + 44, ry + 14, 13, PALETTE.ink, 'left', 600);
    text(ctx, `×${world.seeds[crop.id]}`, x + 168, ry + 14, 13, PALETTE.ink, 'left', 700);
    text(ctx, `${crop.daysToGrow}d · ${crop.sellPrice}c`, x + 208, ry + 14, 12, PALETTE.inkSoft);
    const buy = pouchBuyRect(i);
    ctx.fillStyle = world.coins >= crop.seedCost ? PALETTE.button : '#e8e0cc';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.buttonEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, `Buy ${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + 17, 12, PALETTE.ink, 'center', 700);
  });
  text(ctx, '★ = in season: sells +50%, grows a day faster', x + 14, y + h - 10, 12, PALETTE.inkSoft);
}

function isSeasonStarText(crop, world) {
  return crop.season === seasonOf(world).id ? '★' : '';
}

function drawBasket(ctx, world) {
  const x = LAYOUT.panelX;
  const y = 512;
  const w = LAYOUT.panelW;
  const h = 164;
  drawPanel(ctx, x, y, w, h, 'Harvest Basket');
  const seasonId = seasonOf(world).id;
  const items = CROPS.filter((crop) => world.basket[crop.id] > 0);
  if (items.length === 0) {
    text(ctx, 'Nothing yet — harvest a ripe crop (it sparkles).', x + 14, y + 58, 13, PALETTE.inkSoft);
  } else {
    // Two columns, so all five crops fit without crowding the total.
    items.forEach((crop, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ix = x + 14 + col * 176;
      const iy = y + 50 + row * 22;
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(ix + 8, iy, 6, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name} ×${world.basket[crop.id]}`, ix + 20, iy + 4, 13, PALETTE.ink, 'left', 600);
      text(ctx, `${sellPriceOf(crop, seasonId)}c`, ix + 158, iy + 4, 12, PALETTE.inkSoft, 'right');
    });
  }
  const value = basketValue(world);
  text(ctx, `Basket value: ${value}c`, x + 14, y + h - 16, 15, PALETTE.ink, 'left', 700);
  const sell = sellRect();
  ctx.fillStyle = value > 0 ? PALETTE.button : '#e8e0cc';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `Sell all (${value}c)`, sell.x + sell.w / 2, sell.y + 24, 14, PALETTE.ink, 'center', 700);
}

function drawHelp(ctx) {
  const x = LAYOUT.panelX;
  const y = 688;
  const w = LAYOUT.panelW;
  const h = 96;
  drawPanel(ctx, x, y, w, h, 'How to play');
  const lines = [
    '1–5 pick a seed · W watering can · click a bed to use it',
    'Click a ripe crop to harvest · click a weed to pull it',
    'Space ends the day · rain waters for free · M mutes sound',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 14, y + 50 + i * 18, 13, PALETTE.inkSoft));
}

// --- toolbar ---------------------------------------------------------------

function drawToolbar(ctx, world) {
  CROPS.forEach((crop, i) => {
    const r = toolbarCardRect(i);
    const selected = world.selectedSeed === crop.id && world.tool === 'seed';
    ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.panel;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `${i + 1}`, r.x + 10, r.y + 20, 12, PALETTE.inkSoft, 'left', 700);
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 30, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 30, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + r.w / 2, r.y + 58, 14, PALETTE.ink, 'center', 700);
    text(ctx, `${crop.seedCost}c · ${crop.daysToGrow}d · ${crop.sellPrice}c`, r.x + r.w / 2, r.y + 78, 11, PALETTE.inkSoft, 'center');
  });
  const r = toolbarCardRect(5);
  const selected = world.tool === 'water';
  ctx.fillStyle = selected ? '#d6ecff' : PALETTE.panel;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#4a90d9' : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 3 : 1.5;
  ctx.stroke();
  drawWateringCan(ctx, r.x + r.w / 2, r.y + 30, 1.1, -0.15);
  text(ctx, 'Watering can', r.x + r.w / 2, r.y + 58, 14, PALETTE.ink, 'center', 700);
  text(ctx, 'W · waters a bed', r.x + r.w / 2, r.y + 78, 11, PALETTE.inkSoft, 'center');
}

// --- top bar ----------------------------------------------------------------

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, GAME.canvasWidth, 64);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 64, GAME.canvasWidth, 2);
  text(ctx, '🌻 Sunpetal Acres', 16, 40, 26, PALETTE.ink, 'left', 800);
  const season = seasonOf(world);
  const weather = WEATHER[world.weather];
  text(ctx, `${season.name} · Day ${world.day}/${GAME.seasonLength}`, 400, 30, 18, PALETTE.ink, 'left', 700);
  text(ctx, `${weather.icon} ${weather.label}${weather.rain ? ' — free watering!' : ''}`, 400, 52, 14, PALETTE.inkSoft);
  text(ctx, `🪙 ${world.coins}c`, 700, 40, 22, PALETTE.ink, 'left', 800);
  const goalW = 150;
  const gx = 790;
  ctx.fillStyle = '#e8e0cc';
  roundRect(ctx, gx, 26, goalW, 14, 7);
  ctx.fill();
  const fill = Math.min(1, world.coins / GAME.goalCoins);
  ctx.fillStyle = fill >= 1 ? PALETTE.green : PALETTE.gold;
  roundRect(ctx, gx, 26, Math.max(14, goalW * fill), 14, 7);
  ctx.fill();
  text(ctx, `Goal ${GAME.goalCoins}c`, gx + goalW / 2, 56, 12, PALETTE.inkSoft, 'center', 700);
  const end = endDayRect();
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, end.x, end.y, end.w, end.h, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'End Day →', end.x + end.w / 2, end.y + 26, 16, PALETTE.ink, 'center', 800);
  const snd = soundRect();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, snd.x, snd.y, snd.w, snd.h, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, world.muted ? '🔇' : '🔊', snd.x + snd.w / 2, snd.y + 27, 18, PALETTE.ink, 'center');
}

// --- overlays ----------------------------------------------------------------

function drawOverlayBackdrop(ctx) {
  ctx.fillStyle = 'rgba(40, 30, 10, 0.55)';
  ctx.fillRect(0, 0, GAME.canvasWidth, GAME.canvasHeight);
}

function drawTitleScreen(ctx, world) {
  drawOverlayBackdrop(ctx);
  const x = 290;
  const y = 130;
  const w = 700;
  const h = 520;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '🌻', x + w / 2, y + 92, 64, PALETTE.ink, 'center');
  text(ctx, 'Sunpetal Acres', x + w / 2, y + 150, 46, PALETTE.ink, 'center', 800);
  text(ctx, 'A cozy little gardening game', x + w / 2, y + 184, 19, PALETTE.inkSoft, 'center');
  const steps = [
    '🌱  Plant seeds in the beds — each crop pays off on its own schedule.',
    '💧  Water them so they grow overnight. Rain waters for free.',
    '🌻  Harvest ripe crops, sell the basket, and reach 150 coins',
    '     before Spring ends on Day 10. Spring stars sell for +50%!',
  ];
  steps.forEach((s, i) => text(ctx, s, x + 60, y + 240 + i * 34, 17, PALETTE.ink));
  text(ctx, 'Mouse to plant, water and harvest · keys 1–5, W, Space', x + w / 2, y + 400, 15, PALETTE.inkSoft, 'center');
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, x + w / 2 - 130, y + 430, 260, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Start gardening →', x + w / 2, y + 466, 22, PALETTE.ink, 'center', 800);
}

function drawNightScreen(ctx, world) {
  const rep = world.nightReport;
  if (!rep) return;
  drawOverlayBackdrop(ctx);
  const x = 340;
  const y = 180;
  const w = 600;
  const h = 400;
  ctx.fillStyle = '#2c3e50';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#7f9fb5';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `🌙  Night ${rep.day} — the garden rests`, x + w / 2, y + 56, 26, '#fdf6d8', 'center', 800);
  const lines = [
    `🌱  ${rep.grown} crop${rep.grown === 1 ? '' : 's'} grew overnight`,
    rep.stalled > 0 ? `🥀  ${rep.stalled} crop${rep.stalled === 1 ? '' : 's'} stalled — dry soil, water them` : '💧  Every crop had water to drink',
    rep.weeds > 0 ? `🌿  ${rep.weeds} weed${rep.weeds === 1 ? '' : 's'} sprouted — click to pull` : '🌿  No new weeds',
  ];
  lines.forEach((s, i) => text(ctx, s, x + 60, y + 120 + i * 38, 18, '#eaf2f8'));
  const tomorrow = rep.weatherTomorrow ? WEATHER[rep.weatherTomorrow] : null;
  if (tomorrow) {
    text(ctx, `Tomorrow: ${tomorrow.icon} ${tomorrow.label}${tomorrow.rain ? ' — the rain will water everything!' : ''}`, x + 60, y + 250, 18, '#ffe9a8', 'left', 700);
  }
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, x + w / 2 - 130, y + 300, 260, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `Start Day ${world.day} →`, x + w / 2, y + 336, 20, PALETTE.ink, 'center', 800);
}

function drawDoneScreen(ctx, world) {
  const rep = world.seasonReport;
  if (!rep) return;
  drawOverlayBackdrop(ctx);
  const x = 290;
  const y = 130;
  const w = 700;
  const h = 520;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, rep.won ? '🎉  Spring complete!' : '🌱  Spring is over', x + w / 2, y + 80, 36, PALETTE.ink, 'center', 800);
  const stars = '★'.repeat(rep.stars) + '☆'.repeat(3 - rep.stars);
  text(ctx, stars, x + w / 2, y + 140, 44, PALETTE.gold, 'center');
  text(ctx, rep.won ? `You reached the goal with ${rep.coins} coins!` : `You earned ${rep.coins} coins — the goal was ${rep.goal}.`, x + w / 2, y + 190, 19, PALETTE.ink, 'center');
  const lines = [
    `🌱  Planted: ${rep.planted} seeds`,
    `🌻  Harvested: ${rep.harvested} crops`,
    `🪙  Earned from sales: ${rep.earned}c`,
  ];
  if (rep.autoSold) lines.push(`🧺  Basket auto-sold at season's end: +${rep.autoSold}c`);
  lines.forEach((s, i) => text(ctx, s, x + 90, y + 250 + i * 36, 18, PALETTE.ink));
  const closing = rep.stars === 3
    ? 'Three stars — a perfect Spring!'
    : rep.won
      ? 'The garden thrives. Play again for three stars!'
      : 'Try again — plant Spring stars early and keep them watered.';
  text(ctx, closing, x + w / 2, y + 420, 16, PALETTE.inkSoft, 'center');
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, x + w / 2 - 130, y + 448, 260, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Play again ↺', x + w / 2, y + 484, 22, PALETTE.ink, 'center', 800);
}

// --- the whole frame ---------------------------------------------------------

export function render(ctx, world, ui, time) {
  const season = seasonOf(world);
  // Sky and grass: the beds are the hero, so the background stays calm.
  const grad = ctx.createLinearGradient(0, 0, 0, GAME.canvasHeight);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.5, season.sky);
  grad.addColorStop(0.5, PALETTE.grass);
  grad.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME.canvasWidth, GAME.canvasHeight);

  drawTopBar(ctx, world);

  // Beds, in rows, with a little label each.
  const bedNames = ['Bed A — Sunny Corner', 'Bed B — Herb Row', 'Bed C — Berry Patch', 'Bed D — Melon Field'];
  for (let b = 0; b < GAME.bedCount; b++) {
    const o = bedOrigin(b);
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, o.x, o.y, LAYOUT.bedW, LAYOUT.bedH, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    roundRect(ctx, o.x + 6, o.y + 6, LAYOUT.bedW - 12, LAYOUT.bedH - 12, 9);
    ctx.fill();
    text(ctx, bedNames[b], o.x + 16, o.y - 6, 13, '#ffffff', 'left', 700);
  }
  for (let i = 0; i < world.plots.length; i++) {
    const plot = world.plots[i];
    const r = plotRect(i);
    ctx.fillStyle = soilColor(plot.moisture);
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Furrows, so the soil reads as soil.
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    for (let f = 1; f < 4; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
      ctx.stroke();
    }
    if (plot.weed) drawWeed(ctx, r, time);
    else if (plot.crop) drawPlant(ctx, plot, r, time);
    if (plot.moisture > 70) {
      ctx.fillStyle = '#7ec8f7';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 14, r.y + r.h - 14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16, r.y + r.h - 16, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ui.hoverPlot === i) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
      ctx.stroke();
    }
  }

  // Butterflies drift over the garden (frozen in staged screenshots).
  for (const b of ui.butterflies) {
    const bx = b.x + Math.sin(time * 0.0006 + b.phase) * 26;
    const by = b.y + Math.cos(time * 0.0009 + b.phase) * 12;
    const flap = Math.sin(time * 0.02 + b.phase) * 0.5;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(bx - 5, by, 6, 4 + flap * 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(bx + 5, by, 6, 4 - flap * 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCalendar(ctx, world);
  drawSeedPouch(ctx, world);
  drawBasket(ctx, world);
  drawHelp(ctx);
  drawToolbar(ctx, world);

  // Message line under the beds.
  text(ctx, world.message, 24, LAYOUT.messageY + 18, 15, '#3a2a18', 'left', 600);

  // Floating "+8c" notes.
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 900);
    text(ctx, f.label, f.x, f.y - f.age * 0.04, 18, '#1a5c1a', 'center', 800);
  }
  ctx.globalAlpha = 1;

  // Hover tooltip: what is in this plot, and what a click will do.
  if (ui.hoverPlot >= 0 && ui.mouse) {
    const plot = world.plots[ui.hoverPlot];
    const r = plotRect(ui.hoverPlot);
    let lines = [];
    if (plot.weed) lines = ['A weed!', 'Click to pull it.'];
    else if (plot.crop) {
      const crop = cropById(plot.crop);
      const need = plot.stage === STAGE_READY ? 'Ready to harvest!' : `Grows in ${Math.max(0, (crop.daysToGrow - plot.wateredDays))} more watered day(s)`;
      lines = [`${crop.name} — ${['seed', 'sprout', 'growing', 'ready'][plot.stage]}`, need, plot.moisture > 50 ? 'Soil is wet 💧' : 'Soil is dry — water it!'];
    } else {
      lines = ['Empty bed', world.tool === 'water' ? 'Click to water the soil.' : `Click to plant ${cropById(world.selectedSeed).name}.`];
    }
    const tw = 240;
    const th = lines.length * 20 + 16;
    let tx = Math.min(ui.mouse.x + 16, GAME.canvasWidth - tw - 8);
    let ty = Math.min(ui.mouse.y + 16, GAME.canvasHeight - th - 8);
    ctx.fillStyle = 'rgba(40, 28, 12, 0.92)';
    roundRect(ctx, tx, ty, tw, th, 8);
    ctx.fill();
    lines.forEach((line, i) => text(ctx, line, tx + 12, ty + 22 + i * 20, 13, '#fff8e7'));
  }

  // The tool in hand follows the mouse: a watering can, or a seed packet.
  if (ui.mouse && world.screen === 'play') {
    const mx = ui.mouse.x;
    const my = ui.mouse.y;
    if (world.tool === 'water') {
      drawWateringCan(ctx, mx, my - 6, 1.15, -0.2);
      if (ui.hoverPlot >= 0) {
        ctx.fillStyle = '#7ec8f7';
        for (const [dx, dy] of [[18, 8], [26, 16], [12, 20]]) {
          ctx.beginPath();
          ctx.arc(mx + dx, my + dy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      const crop = cropById(world.selectedSeed);
      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, mx - 14, my - 26, 28, 20, 4);
      ctx.fill();
      ctx.strokeStyle = crop.petal;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(mx, my - 16, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (world.screen === 'title') drawTitleScreen(ctx, world);
  else if (world.screen === 'night') drawNightScreen(ctx, world);
  else if (world.screen === 'done') drawDoneScreen(ctx, world);
}
