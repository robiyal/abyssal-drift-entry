// ABYSSAL DRIFT — progression-bestiary.js
// Outline: the economy that locks the systems together — five upgrade tracks
// (rod, line, reel depth, bait, sonar) bought with catch coins, the bestiary
// that records every species, and the day log that shows what the day was
// worth. Deeper zones and rarer species are earned, never given.
import { BAITS } from './species-zones.js';

export const MAX_LEVEL = 4;

/** Reel level sets how deep the lure may sink, in metres. */
export const REEL_DEPTHS = [0, 110, 290, 430, 520]; // Lv1 reef only; twilight opens at Lv2

export const UPGRADES = [
  {
    id: 'rod', name: 'ROD', prices: [70, 150, 300],
    effect: (lv) => `Reel speed +${(lv - 1) * 22}% — land fish before they tire you`,
  },
  {
    id: 'line', name: 'LINE', prices: [80, 170, 340],
    effect: (lv) => `Tension cap ${100 + (lv - 1) * 14}% — survive heavier pulls`,
  },
  {
    id: 'reel', name: 'REEL', prices: [90, 200, 380],
    effect: (lv) => `Max depth ${REEL_DEPTHS[lv]}m${lv < MAX_LEVEL ? ` → ${REEL_DEPTHS[lv + 1]}m next` : ' — the whole abyss'}`,
  },
  {
    id: 'bait', name: 'BAIT', prices: [50, 110, 220],
    effect: (lv) => `${BAITS[Math.min(2, lv - 1)].name} +10 bait — rarer fish bite`,
  },
  {
    id: 'sonar', name: 'SONAR', prices: [60, 140, 280],
    effect: (lv) => (lv === 1 ? 'Zone bands lit — upgrade to tag species' : lv === 2 ? 'Species name tags on big fish' : 'Name + depth tags on big fish'),
  },
];

/** Coin price of the next level, or null at max level. */
export function priceFor(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  const lv = state.levels[id];
  return lv >= MAX_LEVEL ? null : up.prices[lv - 1];
}

/** Buy one upgrade level if affordable; returns a message for the HUD. */
export function buyUpgrade(state, id) {
  const price = priceFor(state, id);
  const up = UPGRADES.find((u) => u.id === id);
  if (price === null) return `${up.name} is already max level.`;
  if (state.coins < price) return `Need ${price} coins for ${up.name} Lv${state.levels[id] + 1}.`;
  state.coins -= price;
  state.levels[id] += 1;
  if (id === 'bait') {
    state.baitIndex = Math.min(2, state.levels.bait - 1);
    state.baitStock += 10;
  }
  if (id === 'reel') state.maxDepth = REEL_DEPTHS[state.levels.reel];
  return `${up.name} upgraded to Lv${state.levels[id]}!`;
}

/** Coin value of a caught fish: species base scaled by its actual weight. */
export function catchValue(species, kg) {
  const mid = (species.kg[0] + species.kg[1]) / 2;
  return Math.max(4, Math.round(species.coins * (0.65 + 0.7 * (kg / mid)) / 1.35));
}

/**
 * Record a landed fish everywhere it counts: coins, day totals, the log,
 * the bestiary (with record detection) and the specimen card data.
 */
export function recordCatch(state, species, kg) {
  const coins = catchValue(species, kg);
  state.coins += coins;
  state.dayCoins += coins;
  state.catches += 1;
  state.dayKg += kg;
  state.log.push({ name: species.name, rarity: species.rarity, kg, coins });
  const entry = state.bestiary[species.id] ?? { count: 0, best: 0 };
  entry.count += 1;
  const record = kg > entry.best;
  if (record) entry.best = kg;
  state.bestiary[species.id] = entry;
  // Completing a zone's trio pays a bestiary bonus once per species set.
  let bonus = 0;
  if (entry.count === 1) {
    const zoneIds = Object.keys(state.bestiary).filter((id) => state.bestiary[id].count > 0);
    if (zoneIds.length % 3 === 0) bonus = 60;
  }
  if (bonus > 0) {
    state.coins += bonus;
    state.dayCoins += bonus;
  }
  state.lastCatch = { species, kg, coins: coins + bonus, count: entry.count, record, bonus };
  return state.lastCatch;
}
