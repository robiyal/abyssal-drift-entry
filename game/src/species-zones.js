// ABYSSAL DRIFT — species-zones.js
// Outline: the four depth zones of the cross-section, the twelve species that
// live in them (rarity, weight, coin value, fight pattern, neon palette), the
// baits that attract them, and the seeded random source every other module
// shares so a seed always replays the same sea.

export const VIEW = { width: 1280, height: 720, surfaceY: 148, bottomY: 692 };

/** Depth zones top to bottom; y0/y1 are canvas rows, depth is metres. */
export const ZONES = [
  { id: 'surface', name: 'SURFACE', depth: 0, y0: 148, y1: 262, top: '#0b4a6e', bottom: '#083a63', label: '#9fe8ff' },
  { id: 'reef', name: 'REEF', depth: 40, y0: 262, y1: 408, top: '#083a63', bottom: '#062c56', label: '#7dffd4' },
  { id: 'twilight', name: 'TWILIGHT', depth: 120, y0: 408, y1: 556, top: '#062c56', bottom: '#041c42', label: '#c39bff' },
  { id: 'abyss', name: 'ABYSS', depth: 300, y0: 556, y1: 692, top: '#041c42', bottom: '#020a24', label: '#ff9de2' },
];

export const MAX_DEPTH = 520;

/** Metres at a canvas row (piecewise linear through the zone boundaries). */
export function depthAtY(y) {
  const stops = [[VIEW.surfaceY, 0], [262, 40], [408, 120], [556, 300], [VIEW.bottomY, MAX_DEPTH]];
  for (let i = 1; i < stops.length; i += 1) {
    if (y <= stops[i][0]) {
      const [yA, dA] = stops[i - 1];
      const [yB, dB] = stops[i];
      return dA + ((y - yA) / (yB - yA)) * (dB - dA);
    }
  }
  return MAX_DEPTH;
}

/** Canvas row for a depth in metres (inverse of depthAtY). */
export function yAtDepth(depth) {
  const stops = [[0, VIEW.surfaceY], [40, 262], [120, 408], [300, 556], [MAX_DEPTH, VIEW.bottomY]];
  for (let i = 1; i < stops.length; i += 1) {
    if (depth <= stops[i][0]) {
      const [dA, yA] = stops[i - 1];
      const [dB, yB] = stops[i];
      return yA + ((depth - dA) / (dB - dA)) * (yB - yA);
    }
  }
  return VIEW.bottomY;
}

export function zoneAtDepth(depth) {
  let zone = ZONES[0];
  for (const z of ZONES) if (depth >= z.depth) zone = z;
  return zone;
}

/**
 * Twelve species, three per zone. pattern drives the fight in
 * tension-physics.js: calm, dash (burst runs), heavy (constant downward
 * pull), electric (periodic shock spikes that lock the reel).
 */
export const SPECIES = [
  { id: 'sprat', name: 'Silver Sprat', zone: 'surface', rarity: 'Common', kg: [0.3, 0.9], coins: 14, pattern: 'calm', size: 46, body: '#bfe9ff', glow: '#5fd4ff', shape: 'fish', note: 'Darts in silver schools at dawn.' },
  { id: 'sardine', name: 'Lantern Sardine', zone: 'surface', rarity: 'Common', kg: [0.5, 1.4], coins: 22, pattern: 'dash', size: 54, body: '#8ff5d2', glow: '#2effb2', shape: 'fish', note: 'Its flank lights blink like harbour lamps.' },
  { id: 'mackerel', name: 'Moon Mackerel', zone: 'surface', rarity: 'Rare', kg: [1.8, 4.2], coins: 58, pattern: 'dash', size: 78, body: '#d8c8ff', glow: '#9d7bff', shape: 'fish', note: 'Only surfaces under a full moon.' },
  { id: 'grouper', name: 'Coral Grouper', zone: 'reef', rarity: 'Common', kg: [2.5, 6.5], coins: 46, pattern: 'heavy', size: 92, body: '#ffb37d', glow: '#ff8a3d', shape: 'fish', note: 'Sulks in coral heads and pulls like a stone.' },
  { id: 'moray', name: 'Violet Moray', zone: 'reef', rarity: 'Rare', kg: [3.0, 7.5], coins: 86, pattern: 'electric', size: 104, body: '#c99bff', glow: '#a64dff', shape: 'eel', note: 'Crackles when cornered. Mind the reel.' },
  { id: 'glass-squid', name: 'Glass Squid', zone: 'reef', rarity: 'Rare', kg: [1.2, 3.6], coins: 74, pattern: 'dash', size: 84, body: '#a8f0ff', glow: '#38e1ff', shape: 'squid', note: 'Transparent until it flashes and jets away.' },
  { id: 'angler', name: 'Lantern Angler', zone: 'twilight', rarity: 'Epic', kg: [6, 14], coins: 130, pattern: 'heavy', size: 118, body: '#7d9bff', glow: '#ffe45e', shape: 'angler', note: 'Fishes for fish with its own glowing lure.' },
  { id: 'oarfish', name: 'Ribbon Oarfish', zone: 'twilight', rarity: 'Epic', kg: [9, 22], coins: 150, pattern: 'dash', size: 150, body: '#ffb3d9', glow: '#ff5fa2', shape: 'eel', note: 'A living ribbon, longer than the boat.' },
  { id: 'vampire-squid', name: 'Vampire Squid', zone: 'twilight', rarity: 'Epic', kg: [4, 10], coins: 145, pattern: 'electric', size: 108, body: '#ff8f8f', glow: '#ff3d5e', shape: 'squid', note: 'Turns itself inside out when threatened.' },
  { id: 'abyss-angler', name: 'Abyssal Anglerfish', zone: 'abyss', rarity: 'Legendary', kg: [14, 30], coins: 280, pattern: 'heavy', size: 148, body: '#5e7bff', glow: '#ffe45e', shape: 'angler', note: 'Teeth like glass needles, light like a star.' },
  { id: 'giant-squid', name: 'Giant Squid', zone: 'abyss', rarity: 'Legendary', kg: [18, 42], coins: 340, pattern: 'dash', size: 168, body: '#ff9d7d', glow: '#ff6a3d', shape: 'squid', note: 'Eyes the size of dinner plates.' },
  { id: 'leviathan', name: 'Crown Leviathan', zone: 'abyss', rarity: 'Mythic', kg: [35, 80], coins: 750, pattern: 'electric', size: 205, body: '#8ff5ff', glow: '#2effd4', shape: 'leviathan', note: 'The crown of the deep. One in a thousand casts.' },
];

export const RARITY_COLORS = {
  Common: '#bfe9ff', Rare: '#4dc3ff', Epic: '#c39bff', Legendary: '#ffb84d', Mythic: '#ff5fa2',
};

/** Baits: each cast spends one; better bait pulls rarer, deeper fish. */
export const BAITS = [
  { id: 'shrimp', name: 'Glow Shrimp', price: 4, rareBoost: 0 },
  { id: 'krill', name: 'Ember Krill', price: 9, rareBoost: 1 },
  { id: 'eel', name: 'Phantom Eel', price: 18, rareBoost: 2 },
];

/** Mulberry32: tiny deterministic random source, seeded per session. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Spawn one free-swimming fish inside its zone band. */
export function spawnFish(random, species) {
  const zone = ZONES.find((z) => z.id === species.zone);
  const dir = random() < 0.5 ? -1 : 1;
  return {
    species,
    x: 240 + random() * 960,
    y: zone.y0 + 34 + random() * Math.max(20, zone.y1 - zone.y0 - 68),
    dir,
    speed: 14 + random() * 26 + species.size * 0.08,
    phase: random() * Math.PI * 2,
    scale: 0.8 + random() * 0.45,
    interest: 0,
  };
}

/** The opening sea: one of every species plus extra small fry up top. */
export function spawnSea(random) {
  const fish = SPECIES.map((species) => spawnFish(random, species));
  for (const id of ['sprat', 'sardine', 'grouper', 'glass-squid']) {
    fish.push(spawnFish(random, SPECIES.find((s) => s.id === id)));
  }
  return fish;
}
