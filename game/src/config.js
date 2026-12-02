// Sunpetal Acres — tuning, crops, seasons and palette.
// One clear job: every number the game balances on lives here, so the
// rest of the code reads like rules instead of arithmetic.

export const GAME = {
  name: 'Sunpetal Acres',
  canvasWidth: 1280,
  canvasHeight: 800,
  seasonLength: 10,
  goalCoins: 150,
  startCoins: 20,
  plotsPerBed: 6,
  bedCount: 4,
  // A plot dries by this much moisture each dawn, by weather.
  drySunny: 70,
  dryCloudy: 45,
  dryRainy: 0,
  // Weeds sprout on empty plots at dawn, up to this many a day.
  weedsPerDay: 2,
  // A watered plot keeps its crop growing; an unwatered one stalls.
  growthNeedsWater: true,
};

// Every crop is an original Sunpetal Acres plant: its own name, colours,
// schedule and payoff. daysToGrow counts watered dawns, not calendar days.
export const CROPS = [
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    blurb: 'Quick and cheerful',
    seedCost: 3,
    sellPrice: 8,
    daysToGrow: 2,
    season: 'spring',
    // Petal, centre, leaf, stem colours, drawn at every growth stage.
    petal: '#ffd23e',
    centre: '#8a5a2b',
    leaf: '#3f9d4e',
    stem: '#2e7d32',
  },
  {
    id: 'starcarrot',
    name: 'Starcarrot',
    blurb: 'Sweet orange root',
    seedCost: 4,
    sellPrice: 11,
    daysToGrow: 2,
    season: 'spring',
    petal: '#ff8c42',
    centre: '#e85d04',
    leaf: '#43aa5b',
    stem: '#2e7d32',
  },
  {
    id: 'cloudberry',
    name: 'Cloudberry',
    blurb: 'Soft pink clusters',
    seedCost: 5,
    sellPrice: 15,
    daysToGrow: 3,
    season: 'spring',
    petal: '#f7a8c4',
    centre: '#d6336c',
    leaf: '#4c9a52',
    stem: '#2e7d32',
  },
  {
    id: 'emberpepper',
    name: 'Emberpepper',
    blurb: 'Summer heat, big flavour',
    seedCost: 6,
    sellPrice: 18,
    daysToGrow: 3,
    season: 'summer',
    petal: '#e5383b',
    centre: '#ffb703',
    leaf: '#2f8f46',
    stem: '#2e7d32',
  },
  {
    id: 'moonmelon',
    name: 'Moonmelon',
    blurb: 'Slow, heavy, worth it',
    seedCost: 8,
    sellPrice: 26,
    daysToGrow: 4,
    season: 'summer',
    petal: '#80ed99',
    centre: '#22577a',
    leaf: '#38b000',
    stem: '#2e7d32',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// In-season crops sell for half as much again and need one fewer watered
// dawn to mature (never fewer than one). That is the season's real choice:
// plant what Spring rewards now, or bet on slow Summer stars.
export const SEASON_BONUS = 1.5;

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    days: 10,
    sky: '#bfe8ff',
    grass: '#7ec850',
    note: 'Spring stars: Sunpetal, Starcarrot, Cloudberry',
  },
  {
    id: 'summer',
    name: 'Summer',
    days: 10,
    sky: '#ffe9a8',
    grass: '#8fce62',
    note: 'Summer stars: Emberpepper, Moonmelon',
  },
];

// Weather is a forecast, not a surprise: the calendar shows the whole
// season's sky, so watering today is a decision about tomorrow.
export const WEATHER = {
  sunny: { label: 'Sunny', icon: '☀', dry: 70, rain: false },
  cloudy: { label: 'Cloudy', icon: '☁', dry: 45, rain: false },
  rainy: { label: 'Rainy', icon: '🌧', dry: 0, rain: true },
};

// A fixed, friendly forecast for the whole Spring season. Rain waters
// every plot for free; sun dries the soil fast.
export const SEASON_FORECAST = [
  'sunny', 'cloudy', 'sunny', 'rainy', 'sunny',
  'cloudy', 'rainy', 'sunny', 'cloudy', 'sunny',
];

export const PALETTE = {
  sky: '#bfe8ff',
  skyTop: '#8fd0f2',
  grass: '#7ec850',
  grassDark: '#5da83c',
  bedWood: '#8b5e34',
  bedWoodDark: '#6e4525',
  soilDry: '#a9805a',
  soilWet: '#6b4a2f',
  soilLine: '#7a5a38',
  panel: '#fff8e7',
  panelEdge: '#d9c08a',
  ink: '#3a2a18',
  inkSoft: '#7a6a52',
  gold: '#ffb703',
  red: '#d64545',
  green: '#2e7d32',
  button: '#ffcf4d',
  buttonEdge: '#d9a400',
};
