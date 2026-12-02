// Sunpetal Acres — mouse and keyboard.
// One clear job: turn clicks and keys into world actions. It reads the
// rectangles render.js draws, calls the rules in world.js, and plays the
// matching sound. It never draws anything itself.

import { CROPS } from './config.js';
import { actOnPlot, buySeed, endDay, sellBasket, startNewSeason } from './world.js';
import { endDayRect, hitPlot, hitPouchRow, hitToolbar, sellRect, soundRect } from './render.js';
import { sounds } from './audio.js';

// Where the pointer is, in canvas pixels (the canvas is scaled by CSS,
// so client coordinates are mapped back to the 1280x800 game space).
export function toCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function playFor(world, action) {
  if (action === 'plant') sounds.plant(world.muted);
  else if (action === 'water') sounds.water(world.muted);
  else if (action === 'harvest') sounds.harvest(world.muted);
  else if (action === 'weed') sounds.weed(world.muted);
}

// A click anywhere. Returns true when the click did something.
export function handleClick(world, ui, p) {
  // Title screen: any click starts the game.
  if (world.screen === 'title') {
    world.screen = 'play';
    sounds.dawn(world.muted);
    return true;
  }
  // Night report: the button (or anywhere) starts the next day.
  if (world.screen === 'night') {
    world.screen = 'play';
    sounds.dawn(world.muted);
    return true;
  }
  // Season report: any click starts a fresh season.
  if (world.screen === 'done') {
    const fresh = startNewSeason(world);
    fresh.screen = 'play';
    Object.assign(world, fresh);
    sounds.dawn(world.muted);
    return true;
  }

  // Sound toggle, top right.
  if (inRect(p, soundRect())) {
    world.muted = !world.muted;
    return true;
  }
  // End Day button.
  if (inRect(p, endDayRect())) {
    endDay(world);
    if (world.screen === 'done') sounds.win(world.muted);
    return true;
  }
  // Sell the basket.
  if (inRect(p, sellRect())) {
    const value = sellBasket(world);
    if (value > 0) {
      sounds.coin(world.muted);
      const r = sellRect();
      world.floaters.push({ label: `+${value}c`, x: r.x + r.w / 2, y: r.y - 6, age: 0 });
    } else sounds.error(world.muted);
    return true;
  }
  // Buy a seed from the pouch.
  const pouchRow = hitPouchRow(p.x, p.y);
  if (pouchRow >= 0) {
    if (buySeed(world, CROPS[pouchRow].id)) sounds.coin(world.muted);
    else sounds.error(world.muted);
    return true;
  }
  // Pick a tool from the bottom toolbar.
  const card = hitToolbar(p.x, p.y);
  if (card >= 0) {
    if (card < CROPS.length) {
      world.selectedSeed = CROPS[card].id;
      world.tool = 'seed';
      world.message = `Selected ${CROPS[card].name} seeds — click a bed to plant.`;
    } else {
      world.tool = 'water';
      world.message = 'Watering can in hand — click a bed to water it.';
    }
    return true;
  }
  // Use the tool (or the obvious action) on a garden plot.
  const plot = hitPlot(p.x, p.y);
  if (plot >= 0) {
    const before = world.message;
    const action = actOnPlot(world, plot);
    if (action !== 'none') {
      playFor(world, action);
      if (action === 'harvest') {
        world.floaters.push({ label: '+1 🧺', x: p.x, y: p.y - 10, age: 0 });
      }
    } else if (world.message === before) {
      sounds.error(world.muted);
    }
    return true;
  }
  return false;
}

// Keys: 1-5 pick a seed, W the can, Space ends the day, M mutes.
export function handleKey(world, key) {
  if (key === 'm' || key === 'M') {
    world.muted = !world.muted;
    return true;
  }
  if (world.screen === 'title' || world.screen === 'night' || world.screen === 'done') {
    if (key === ' ' || key === 'Enter') {
      return handleClick(world, {}, { x: -1, y: -1 });
    }
    return false;
  }
  if (key >= '1' && key <= '5') {
    const crop = CROPS[Number(key) - 1];
    world.selectedSeed = crop.id;
    world.tool = 'seed';
    world.message = `Selected ${crop.name} seeds — click a bed to plant.`;
    return true;
  }
  if (key === 'w' || key === 'W') {
    world.tool = 'water';
    world.message = 'Watering can in hand — click a bed to water it.';
    return true;
  }
  if (key === ' ') {
    endDay(world);
    if (world.screen === 'done') sounds.win(world.muted);
    return true;
  }
  return false;
}
