// Sunpetal Acres — boot and the game loop.
// One clear job: start the world, draw every frame, and hand the pointer
// and the keyboard to input.js. A ?shot= name in the URL stages one of
// the screenshot scenes instead of a fresh game, and freezes the breeze
// so the picture is the same every time.

import { GAME } from './config.js';
import { newWorld } from './world.js';
import { render } from './render.js';
import { handleClick, handleKey, toCanvasPoint } from './input.js';
import { applyShot } from './shots.js';
import { hitPlot } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.title = `${GAME.name} — a cozy gardening game`;

const world = newWorld();
const ui = {
  mouse: null,
  hoverPlot: -1,
  butterflies: [
    { x: 200, y: 150, phase: 0.4, color: '#ffd23e' },
    { x: 620, y: 420, phase: 2.1, color: '#f7a8c4' },
    { x: 420, y: 260, phase: 4.2, color: '#a78bfa' },
  ],
};

// A staged screenshot: ?shot=cover (or morning, harvest, finale).
// The clock is frozen, so sway, sparkle and butterflies never move.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const frozen = shotName !== null && applyShot(world, ui, shotName);
const FROZEN_TIME = 1200;

canvas.addEventListener('mousemove', (event) => {
  const p = toCanvasPoint(canvas, event);
  ui.mouse = p;
  ui.hoverPlot = hitPlot(p.x, p.y);
});

canvas.addEventListener('mouseleave', () => {
  ui.mouse = null;
  ui.hoverPlot = -1;
});

canvas.addEventListener('click', (event) => {
  handleClick(world, ui, toCanvasPoint(canvas, event));
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(world, event.key);
});

let last = 0;
function frame(now) {
  const time = frozen ? FROZEN_TIME : now;
  const dt = last === 0 ? 16 : Math.min(50, now - last);
  last = now;
  if (!frozen) {
    for (const f of world.floaters) f.age += dt;
    world.floaters = world.floaters.filter((f) => f.age < 900);
  }
  render(ctx, world, ui, time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
