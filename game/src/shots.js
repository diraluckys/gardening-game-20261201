// Sunpetal Acres — staged scenes for the screenshots.
// One clear job: put the garden in an exact, repeatable state for each
// picture the maker takes (?shot=cover and friends). No randomness here:
// every plot, coin and basket is written out by hand, so the same shot
// always shows the same garden. These scenes are only for pictures;
// normal play never calls them.

import { STAGE_SEED, STAGE_SPROUT, STAGE_GROWING, STAGE_READY } from './world.js';
import { mulberry32 } from './random.js';

function setPlot(world, i, crop, stage, moisture, weed) {
  const plot = world.plots[i];
  plot.crop = crop || null;
  plot.stage = stage || STAGE_SEED;
  plot.moisture = moisture === undefined ? 60 : moisture;
  plot.weed = !!weed;
  plot.wateredDays = stage === STAGE_READY ? 4 : stage === STAGE_GROWING ? 2 : stage === STAGE_SPROUT ? 1 : 0;
}

function setButterflies(ui, seed) {
  const rng = mulberry32(seed);
  ui.butterflies = [];
  const colors = ['#ffd23e', '#f7a8c4', '#a78bfa'];
  for (let i = 0; i < 3; i++) {
    ui.butterflies.push({
      x: 120 + rng() * 700,
      y: 120 + rng() * 380,
      phase: rng() * 6,
      color: colors[i % colors.length],
    });
  }
}

function baseScene(world, ui, day, coins, weather) {
  world.screen = 'play';
  world.day = day;
  world.coins = coins;
  world.weather = weather;
  world.floaters = [];
  setButterflies(ui, 7);
}

// The cover: a garden in full swing — beds with crops at every stage,
// the watering can in hand over a thirsty bed, a full seed pouch, a
// basket with harvest, and the Spring calendar on screen.
export function shotCover(world, ui) {
  baseScene(world, ui, 4, 64, 'sunny');
  world.message = 'Day 4 — the Sunpetals are ready! Water the dry beds, then harvest.';
  world.tool = 'water';
  world.selectedSeed = 'sunpetal';
  world.seeds = { sunpetal: 3, starcarrot: 2, cloudberry: 2, emberpepper: 1, moonmelon: 1 };
  world.basket = { sunpetal: 2, starcarrot: 1, cloudberry: 1, emberpepper: 0, moonmelon: 0 };
  setPlot(world, 0, 'sunpetal', STAGE_READY, 45);
  setPlot(world, 1, 'sunpetal', STAGE_GROWING, 80);
  setPlot(world, 2, 'starcarrot', STAGE_SPROUT, 90);
  setPlot(world, 3, 'cloudberry', STAGE_SEED, 60);
  setPlot(world, 4, null, STAGE_SEED, 100);
  setPlot(world, 5, null, STAGE_SEED, 30, true);
  setPlot(world, 6, 'moonmelon', STAGE_GROWING, 70);
  setPlot(world, 7, 'emberpepper', STAGE_GROWING, 55);
  setPlot(world, 8, 'sunpetal', STAGE_READY, 40);
  setPlot(world, 9, 'starcarrot', STAGE_READY, 35);
  setPlot(world, 10, 'cloudberry', STAGE_GROWING, 85);
  setPlot(world, 11, null, STAGE_SEED, 95);
  setPlot(world, 12, 'cloudberry', STAGE_READY, 50);
  setPlot(world, 13, 'moonmelon', STAGE_SPROUT, 75);
  setPlot(world, 14, 'sunpetal', STAGE_SPROUT, 65);
  setPlot(world, 15, 'starcarrot', STAGE_GROWING, 45);
  setPlot(world, 16, 'emberpepper', STAGE_SEED, 60);
  setPlot(world, 17, null, STAGE_SEED, 100);
  setPlot(world, 18, 'moonmelon', STAGE_READY, 30);
  setPlot(world, 19, 'emberpepper', STAGE_READY, 42);
  setPlot(world, 20, 'sunpetal', STAGE_GROWING, 88);
  setPlot(world, 21, 'cloudberry', STAGE_SPROUT, 72);
  setPlot(world, 22, 'starcarrot', STAGE_SEED, 58);
  setPlot(world, 23, null, STAGE_SEED, 25, true);
  // The can hovers over a dry, ready Sunpetal: the picture shows the
  // tool in hand, the tooltip, and the sparkle of a ripe crop.
  ui.mouse = { x: 120, y: 190 };
  ui.hoverPlot = 0;
}

// A fresh morning: Day 2, seeds and sprouts, a cloudy sky, the player
// about to plant the next Sunpetal.
export function shotMorning(world, ui) {
  baseScene(world, ui, 2, 24, 'cloudy');
  world.message = 'Day 2 — the first sprouts are up! Keep them watered.';
  world.tool = 'seed';
  world.selectedSeed = 'sunpetal';
  world.seeds = { sunpetal: 3, starcarrot: 2, cloudberry: 1, emberpepper: 0, moonmelon: 0 };
  world.basket = { sunpetal: 0, starcarrot: 0, cloudberry: 0, emberpepper: 0, moonmelon: 0 };
  setPlot(world, 0, 'sunpetal', STAGE_SPROUT, 80);
  setPlot(world, 1, 'sunpetal', STAGE_SPROUT, 75);
  setPlot(world, 2, 'starcarrot', STAGE_SEED, 70);
  setPlot(world, 3, 'cloudberry', STAGE_SEED, 65);
  setPlot(world, 4, null, STAGE_SEED, 90);
  setPlot(world, 5, null, STAGE_SEED, 60);
  setPlot(world, 6, 'sunpetal', STAGE_GROWING, 85);
  setPlot(world, 7, 'starcarrot', STAGE_SPROUT, 70);
  setPlot(world, 8, null, STAGE_SEED, 95);
  setPlot(world, 9, null, STAGE_SEED, 55);
  setPlot(world, 10, 'cloudberry', STAGE_SPROUT, 72);
  setPlot(world, 11, null, STAGE_SEED, 88);
  setPlot(world, 12, 'sunpetal', STAGE_SEED, 68);
  setPlot(world, 13, null, STAGE_SEED, 92);
  setPlot(world, 14, null, STAGE_SEED, 50);
  setPlot(world, 15, 'starcarrot', STAGE_SEED, 66);
  setPlot(world, 16, null, STAGE_SEED, 84);
  setPlot(world, 17, null, STAGE_SEED, 74);
  setPlot(world, 18, 'moonmelon', STAGE_SEED, 62);
  setPlot(world, 19, null, STAGE_SEED, 90);
  setPlot(world, 20, null, STAGE_SEED, 58);
  setPlot(world, 21, null, STAGE_SEED, 80);
  setPlot(world, 22, null, STAGE_SEED, 70);
  setPlot(world, 23, null, STAGE_SEED, 45, true);
  ui.mouse = { x: 640, y: 200 };
  ui.hoverPlot = 1;
}

// Harvest time: Day 7, ripe crops sparkling across the beds, a full
// basket, and a Moonmelon ready under the cursor.
export function shotHarvest(world, ui) {
  baseScene(world, ui, 7, 118, 'sunny');
  world.message = 'Day 7 — so much is ripe! Harvest, then sell the basket.';
  world.tool = 'seed';
  world.selectedSeed = 'moonmelon';
  world.seeds = { sunpetal: 1, starcarrot: 2, cloudberry: 1, emberpepper: 2, moonmelon: 1 };
  world.basket = { sunpetal: 4, starcarrot: 3, cloudberry: 2, emberpepper: 1, moonmelon: 0 };
  setPlot(world, 0, 'sunpetal', STAGE_READY, 40);
  setPlot(world, 1, 'starcarrot', STAGE_READY, 38);
  setPlot(world, 2, 'cloudberry', STAGE_READY, 44);
  setPlot(world, 3, 'emberpepper', STAGE_GROWING, 78);
  setPlot(world, 4, 'sunpetal', STAGE_GROWING, 82);
  setPlot(world, 5, null, STAGE_SEED, 95);
  setPlot(world, 6, 'moonmelon', STAGE_READY, 35);
  setPlot(world, 7, 'sunpetal', STAGE_READY, 42);
  setPlot(world, 8, 'starcarrot', STAGE_GROWING, 70);
  setPlot(world, 9, 'cloudberry', STAGE_GROWING, 66);
  setPlot(world, 10, 'emberpepper', STAGE_READY, 48);
  setPlot(world, 11, null, STAGE_SEED, 90);
  setPlot(world, 12, 'sunpetal', STAGE_READY, 36);
  setPlot(world, 13, 'moonmelon', STAGE_GROWING, 74);
  setPlot(world, 14, 'starcarrot', STAGE_READY, 41);
  setPlot(world, 15, 'cloudberry', STAGE_SPROUT, 80);
  setPlot(world, 16, 'emberpepper', STAGE_SPROUT, 68);
  setPlot(world, 17, null, STAGE_SEED, 100);
  setPlot(world, 18, 'moonmelon', STAGE_GROWING, 72);
  setPlot(world, 19, 'sunpetal', STAGE_GROWING, 76);
  setPlot(world, 20, 'starcarrot', STAGE_READY, 39);
  setPlot(world, 21, 'cloudberry', STAGE_READY, 43);
  setPlot(world, 22, 'emberpepper', STAGE_GROWING, 64);
  setPlot(world, 23, null, STAGE_SEED, 30, true);
  ui.mouse = { x: 470, y: 300 };
  ui.hoverPlot = 6;
}

// The season's end: three stars, the goal beaten, the report card.
export function shotFinale(world, ui) {
  baseScene(world, ui, 10, 214, 'sunny');
  world.seasonReport = {
    coins: 214,
    goal: 150,
    won: true,
    stars: 3,
    planted: 28,
    harvested: 22,
    earned: 198,
    autoSold: 12,
  };
  world.screen = 'done';
  world.seeds = { sunpetal: 0, starcarrot: 1, cloudberry: 0, emberpepper: 1, moonmelon: 0 };
  world.basket = { sunpetal: 0, starcarrot: 0, cloudberry: 0, emberpepper: 0, moonmelon: 0 };
  setPlot(world, 0, 'sunpetal', STAGE_READY, 40);
  setPlot(world, 1, 'starcarrot', STAGE_GROWING, 70);
  setPlot(world, 2, 'cloudberry', STAGE_READY, 44);
  setPlot(world, 3, null, STAGE_SEED, 90);
  setPlot(world, 4, null, STAGE_SEED, 60);
  setPlot(world, 5, null, STAGE_SEED, 55);
  setPlot(world, 6, 'moonmelon', STAGE_GROWING, 66);
  setPlot(world, 7, 'emberpepper', STAGE_READY, 48);
  setPlot(world, 8, 'sunpetal', STAGE_GROWING, 74);
  setPlot(world, 9, null, STAGE_SEED, 88);
  setPlot(world, 10, 'cloudberry', STAGE_GROWING, 62);
  setPlot(world, 11, null, STAGE_SEED, 92);
  setPlot(world, 12, 'sunpetal', STAGE_READY, 38);
  setPlot(world, 13, null, STAGE_SEED, 80);
  setPlot(world, 14, 'starcarrot', STAGE_READY, 41);
  setPlot(world, 15, null, STAGE_SEED, 70);
  setPlot(world, 16, 'emberpepper', STAGE_GROWING, 64);
  setPlot(world, 17, null, STAGE_SEED, 95);
  setPlot(world, 18, 'moonmelon', STAGE_READY, 36);
  setPlot(world, 19, 'sunpetal', STAGE_GROWING, 72);
  setPlot(world, 20, null, STAGE_SEED, 85);
  setPlot(world, 21, 'cloudberry', STAGE_SPROUT, 78);
  setPlot(world, 22, null, STAGE_SEED, 66);
  setPlot(world, 23, null, STAGE_SEED, 50);
  ui.mouse = null;
  ui.hoverPlot = -1;
}

export const SHOTS = {
  cover: shotCover,
  morning: shotMorning,
  harvest: shotHarvest,
  finale: shotFinale,
};

export function applyShot(world, ui, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(world, ui);
  return true;
}
