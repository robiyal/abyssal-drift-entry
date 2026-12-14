// Fish behaviour: 14 fish patrol 4 zones, home on the lure, rarity weighted by tide+bait+spot.
import { SPECIES_CATALOG } from './species-catalog.js';
import { DEPTH_ZONES, depthToY } from './depth-zones.js';
import { tideAt } from './tide-clock.js';
import { baitByIndex } from './bait-box.js';
import { range } from './run-state.js';
export const SCHOOL_SIZE = 14;
export function spawnSchool(state) {
  state.fish = [];
  for (let i = 0; i < SCHOOL_SIZE; i += 1) state.fish.push(spawnFish(state, i));
}
export function spawnFish(state, index) {
  const zone = DEPTH_ZONES[index % DEPTH_ZONES.length];
  const pool = SPECIES_CATALOG.filter((s) => s.zone === zone.id);
  const tide = tideAt(state.ledger.catches);
  const bait = baitByIndex(state.baitIndex);
  const weights = pool.map((s) => {
    let w = Math.pow(0.42, s.rarity);
    if (s.rarity >= 2) w *= tide.rareMultiplier * (1 + bait.rareBonus);
    if (state.spot.bonusZone === zone.id) w *= 1.6;
    return w;
  });
  let roll = state.random() * weights.reduce((a, b) => a + b, 0);
  let species = pool[0];
  for (let i = 0; i < pool.length; i += 1) { roll -= weights[i]; if (roll <= 0) { species = pool[i]; break; } }
  const kg = range(state.random, species.minKg, species.maxKg);
  return {
    species, kg, zone: zone.id,
    x: range(state.random, 300, 830), depth: range(state.random, zone.topMetres + 6, zone.topMetres + (zone.bottomMetres - zone.topMetres) * 0.6),
    dir: state.random() < 0.5 ? -1 : 1, speed: range(state.random, 14, 34), wobble: state.random() * 6.28,
  };
}
export function updateSchool(state, dt) {
  for (const fish of state.fish) {
    if (state.hooked && state.hooked.fish === fish) continue;
    fish.wobble += dt * 3;
    let vx = fish.dir * fish.speed;
    if (state.lure.active && !state.hooked) {
      const dy = Math.abs(fish.depth - state.lure.depth);
      const dx = state.lure.x - fish.x;
      if (dy < 55 && Math.abs(dx) < 260) vx = Math.sign(dx) * (46 + fish.species.rarity * 8);
    }
    fish.x += vx * dt;
    if (fish.x < 270) { fish.x = 270; fish.dir = 1; }
    if (fish.x > 845) { fish.x = 845; fish.dir = -1; }
    if (vx !== 0) fish.dir = Math.sign(vx);
  }
}
export function fishScreenY(fish) { return depthToY(fish.depth) + Math.sin(fish.wobble) * 4; }
