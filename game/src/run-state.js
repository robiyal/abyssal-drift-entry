// Run state: seeded RNG, coins, gear, lure, fish school, one harbour day.
import { startingBaitStock } from './bait-box.js';
import { startingGear } from './harbour-shop.js';
import { createLedger } from './catch-ledger.js';
import { SPOTS } from './tide-clock.js';
export const STARTING_COINS = 140;
export function seededRandom(seed) {
  let value = seed >>> 0 || 7;
  return function next() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
export function createRun(seed) {
  return {
    seed, random: seededRandom(seed), time: 0, mode: 'ready',
    coins: STARTING_COINS, gear: startingGear(), baitIndex: 1, baitStock: startingBaitStock(),
    spot: SPOTS[1], charge: 0, charging: false,
    lure: { x: 430, depth: 0, active: false, vx: 0 },
    fish: [], hooked: null, bite: null, lastCatch: null,
    ledger: createLedger(), banner: 'GOLDEN TIDE - rare bites x2', bannerUntil: 6,
    message: 'Hold SPACE to charge a cast', splash: 0, shopOpen: false, castCount: 0,
  };
}
export function range(random, low, high) { return low + random() * (high - low); }
