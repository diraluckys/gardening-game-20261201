// Sunpetal Acres — the garden itself: state and rules.
// One clear job: what a plot holds, what a day does, and what coins do.
// It knows nothing about pixels or clicks; render.js draws it, input.js
// drives it, and main.js wires the two together.

import { CROPS, CROP_BY_ID, GAME, SEASONS, SEASON_FORECAST, SEASON_BONUS, WEATHER } from './config.js';
import { mulberry32, shuffled, pickIndex } from './random.js';

// Growth stages every crop walks through, drawn differently each time:
// 0 seed in the soil, 1 sprout, 2 growing, 3 ready to harvest.
export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_READY = 3;

export function cropById(id) {
  return CROP_BY_ID[id];
}

// How many watered dawns this crop needs in this season.
export function daysNeeded(crop, seasonId) {
  if (crop.season === seasonId) return Math.max(1, crop.daysToGrow - 1);
  return crop.daysToGrow;
}

// What one harvested crop sells for, with the season bonus applied.
export function sellPriceOf(crop, seasonId) {
  const base = crop.sellPrice;
  if (crop.season === seasonId) return Math.round(base * SEASON_BONUS);
  return base;
}

export function newPlot() {
  return { crop: null, stage: STAGE_SEED, wateredDays: 0, moisture: 40, weed: false };
}

export function newWorld() {
  const plots = [];
  for (let i = 0; i < GAME.bedCount * GAME.plotsPerBed; i++) plots.push(newPlot());
  return {
    screen: 'title', // title | play | night | done
    day: 1,
    seasonIndex: 0,
    coins: GAME.startCoins,
    plots,
    seeds: { sunpetal: 2, starcarrot: 1, cloudberry: 1, emberpepper: 0, moonmelon: 0 },
    basket: { sunpetal: 0, starcarrot: 0, cloudberry: 0, emberpepper: 0, moonmelon: 0 },
    selectedSeed: 'sunpetal',
    tool: 'seed', // seed | water
    weather: SEASON_FORECAST[0],
    forecast: SEASON_FORECAST.slice(),
    message: 'Welcome to Sunpetal Acres! Pick a seed, plant it, water it.',
    nightReport: null,
    seasonReport: null,
    rng: mulberry32(20261201),
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0 },
    muted: false,
    // Floating "+8" style notes, drawn by render.js, drained by main.js.
    floaters: [],
  };
}

export function seasonOf(world) {
  return SEASONS[world.seasonIndex];
}

export function seasonIdOf(world) {
  return SEASONS[world.seasonIndex].id;
}

export function isSeasonStar(crop, world) {
  return crop.season === seasonIdOf(world);
}

export function emptyPlotCount(world) {
  return world.plots.filter((p) => !p.crop && !p.weed).length;
}

export function readyCount(world) {
  return world.plots.filter((p) => p.crop && p.stage === STAGE_READY).length;
}

export function basketCount(world) {
  return Object.values(world.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(world) {
  const seasonId = seasonIdOf(world);
  return CROPS.reduce((sum, c) => sum + world.basket[c.id] * sellPriceOf(c, seasonId), 0);
}

// --- actions the player takes -------------------------------------------

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (world.coins < crop.seedCost) {
    world.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Sell your harvest!`;
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[cropId] += 1;
  world.selectedSeed = cropId;
  world.tool = 'seed';
  world.message = `Bought 1 ${crop.name} seed for ${crop.seedCost}c. Click a bed to plant it.`;
  return true;
}

export function plantSeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.crop || plot.weed) return false;
  const cropId = world.selectedSeed;
  if (world.seeds[cropId] <= 0) {
    world.message = `No ${cropById(cropId).name} seeds left — buy more below.`;
    return false;
  }
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = STAGE_SEED;
  plot.wateredDays = 0;
  plot.moisture = Math.max(plot.moisture, 30);
  world.stats.planted += 1;
  world.message = `Planted ${cropById(cropId).name}. Water it so it can grow!`;
  return true;
}

export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || plot.weed) return false;
  const wasDry = plot.moisture < 100;
  plot.moisture = 100;
  if (wasDry) world.stats.watered += 1;
  if (plot.crop) {
    world.message = `Watered the ${cropById(plot.crop).name}. It will grow overnight.`;
  } else {
    world.message = 'Watered the soil. Plant a seed here and it will thrive.';
  }
  return true;
}

export function pullWeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  world.message = 'Pulled a weed. The bed is clear again.';
  return true;
}

export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !plot.crop || plot.stage !== STAGE_READY) return false;
  const crop = cropById(plot.crop);
  world.basket[crop.id] += 1;
  world.stats.harvested += 1;
  plot.crop = null;
  plot.stage = STAGE_SEED;
  plot.wateredDays = 0;
  plot.moisture = 50;
  world.message = `Harvested a ${crop.name}! It is in your basket — sell it when ready.`;
  return true;
}

export function sellBasket(world) {
  const value = basketValue(world);
  if (value <= 0) {
    world.message = 'Your basket is empty — harvest something first.';
    return 0;
  }
  const count = basketCount(world);
  for (const crop of CROPS) world.basket[crop.id] = 0;
  world.coins += value;
  world.stats.sold += count;
  world.stats.earned += value;
  world.message = `Sold ${count} harvest for ${value}c. Coins: ${world.coins}c.`;
  return value;
}

// --- the day turns -------------------------------------------------------

// What one dawn does: crops grow if they were watered, soil dries or the
// rain soaks it, weeds sprout on empty beds. Water carries between days:
// moisture is a number on the plot, not a flag, so a well-soaked bed can
// carry a crop through a sunny day.
export function endDay(world) {
  const seasonId = seasonIdOf(world);
  const weather = WEATHER[world.weather];
  let grown = 0;
  let stalled = 0;
  let withered = 0;
  for (const plot of world.plots) {
    if (weather.rain) plot.moisture = 100;
    else plot.moisture = Math.max(0, plot.moisture - weather.dry);
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    const wet = plot.moisture > 0 || weather.rain;
    if (plot.stage >= STAGE_READY) continue;
    if (wet) {
      plot.wateredDays += 1;
      const need = daysNeeded(crop, seasonId);
      // Stage 1 after the first watered dawn, stage 2 past halfway,
      // ready once the crop has had its days.
      if (plot.wateredDays >= need) plot.stage = STAGE_READY;
      else if (plot.wateredDays >= Math.ceil(need / 2)) plot.stage = STAGE_GROWING;
      else plot.stage = STAGE_SPROUT;
      grown += 1;
    } else {
      stalled += 1;
      if (plot.stage === STAGE_SEED) withered += 1;
    }
  }
  // Weeds: up to two, on random empty plots, never on a planted one.
  const rng = world.rng;
  const empties = world.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => !p.crop && !p.weed)
    .map(({ i }) => i);
  const weeds = [];
  for (const i of shuffled(rng, empties).slice(0, GAME.weedsPerDay)) {
    world.plots[i].weed = true;
    weeds.push(i);
  }

  const lastDay = world.day >= GAME.seasonLength;
  const report = {
    grown,
    stalled,
    withered,
    weeds: weeds.length,
    weatherToday: world.weather,
    weatherTomorrow: lastDay ? null : world.forecast[world.day],
    day: world.day,
    lastDay,
  };

  if (lastDay) {
    world.seasonReport = {
      coins: world.coins,
      goal: GAME.goalCoins,
      won: world.coins >= GAME.goalCoins,
      stars: world.coins >= GAME.goalCoins * 1.6 ? 3 : world.coins >= GAME.goalCoins * 1.2 ? 2 : world.coins >= GAME.goalCoins ? 1 : 0,
      planted: world.stats.planted,
      harvested: world.stats.harvested,
      earned: world.stats.earned,
    };
    // Auto-sell whatever is left in the basket at season's end.
    if (basketCount(world) > 0) {
      const value = basketValue(world);
      for (const crop of CROPS) world.basket[crop.id] = 0;
      world.coins += value;
      world.seasonReport.coins = world.coins;
      world.seasonReport.autoSold = value;
      world.seasonReport.won = world.coins >= GAME.goalCoins;
      world.seasonReport.stars = world.coins >= GAME.goalCoins * 1.6 ? 3 : world.coins >= GAME.goalCoins * 1.2 ? 2 : world.coins >= GAME.goalCoins ? 1 : 0;
    }
    world.screen = 'done';
    world.nightReport = null;
  } else {
    world.day += 1;
    world.weather = world.forecast[world.day - 1];
    world.nightReport = report;
    world.screen = 'night';
  }
  return report;
}

export function startNewSeason(world) {
  const fresh = newWorld();
  fresh.muted = world.muted;
  return fresh;
}

// A click on a plot does the obvious thing for what is there: a weed gets
// pulled, a ready crop gets harvested, otherwise the selected tool acts.
export function actOnPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return 'none';
  if (plot.weed) return pullWeed(world, plotIndex) ? 'weed' : 'none';
  if (plot.crop && plot.stage === STAGE_READY) return harvestPlot(world, plotIndex) ? 'harvest' : 'none';
  if (world.tool === 'water') return waterPlot(world, plotIndex) ? 'water' : 'none';
  return plantSeed(world, plotIndex) ? 'plant' : 'none';
}

// Coins still needed to reach the season goal.
export function coinsToGoal(world) {
  return Math.max(0, GAME.goalCoins - world.coins);
}
