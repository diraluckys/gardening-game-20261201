// Sunpetal Acres — a tiny seeded random generator.
// One clear job: deterministic dice. The game uses it for weather,
// weeds and butterflies, and the screenshot scenes use a fixed seed so
// every staged picture comes out the same every time.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an index 0..n-1 from the generator.
export function pickIndex(rng, n) {
  return Math.floor(rng() * n);
}

// Shuffle a copy of an array with the generator (Fisher-Yates).
export function shuffled(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = pickIndex(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
