// Catch ledger: day log, bestiary 12 species, record weights, completion bonus 500 coins.
import { SPECIES_CATALOG, catchValueCoins } from './species-catalog.js';
export const BESTIARY_COMPLETION_BONUS = 500;
export function createLedger() {
  return { catches: 0, totalKg: 0, dayCoins: 0, log: [], bestiary: {}, bonusPaid: false };
}
export function recordCatch(state, species, kg) {
  const coins = catchValueCoins(species, kg);
  const entry = { name: species.name, kg: Math.round(kg * 10) / 10, coins, rarity: species.rarity };
  state.ledger.catches += 1;
  state.ledger.totalKg = Math.round((state.ledger.totalKg + entry.kg) * 10) / 10;
  state.ledger.dayCoins += coins;
  state.ledger.log.unshift(entry);
  state.coins += coins;
  const seen = state.ledger.bestiary[species.id] || { count: 0, recordKg: 0 };
  seen.count += 1;
  seen.recordKg = Math.max(seen.recordKg, entry.kg);
  state.ledger.bestiary[species.id] = seen;
  const found = Object.keys(state.ledger.bestiary).length;
  if (found >= SPECIES_CATALOG.length && !state.ledger.bonusPaid) {
    state.ledger.bonusPaid = true;
    state.coins += BESTIARY_COMPLETION_BONUS;
    state.ledger.dayCoins += BESTIARY_COMPLETION_BONUS;
  }
  state.lastCatch = { species, kg: entry.kg, coins };
  return entry;
}
export function bestiaryFound(ledger) { return Object.keys(ledger.bestiary).length; }
