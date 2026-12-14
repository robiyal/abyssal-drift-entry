// Tension fight: hold to reel, release to ease, 4 species patterns, snap past the line cap.
import { tensionCapPercent } from './harbour-shop.js';
export const SNAP_GRACE_SECONDS = 0.45;
export function hookFish(state, fish) {
  state.hooked = {
    fish, tension: 34, stamina: 100, lineMetres: Math.max(18, state.lure.depth),
    overCapFor: 0, patternClock: 0, shockedUntil: 0,
  };
  state.bite = null;
  state.message = 'Hooked ' + fish.species.name + ' - hold to reel, release to ease';
}
export function updateFight(state, dt, holding) {
  const fight = state.hooked;
  if (!fight) return 'none';
  const fish = fight.fish;
  fight.patternClock += dt;
  const shocked = state.time < fight.shockedUntil;
  const reelPower = (holding && !shocked) ? 15 + state.gear.rod * 3.4 : 0;
  let pull = 4 + fish.species.rarity * 2.2;
  if (fish.species.pattern === 'dash' && fight.patternClock % 2.6 < 0.7) pull += 13;
  if (fish.species.pattern === 'heavy') pull += 7;
  if (fish.species.pattern === 'electric' && fight.patternClock % 3.4 < dt) {
    fight.tension += 17;
    fight.shockedUntil = state.time + 0.55;
    state.banner = 'ELECTRIC SHOCK - reel locked';
    state.bannerUntil = state.time + 1.6;
  }
  if (reelPower > 0) {
    fight.tension += (pull + 9) * dt;
    fight.stamina -= (7 + state.gear.rod * 1.6) * dt;
    fight.lineMetres -= reelPower * dt * (fight.stamina > 55 ? 0.55 : 1);
  } else {
    fight.tension -= 26 * dt;
    fight.stamina = Math.min(100, fight.stamina + 5.5 * dt);
    fight.lineMetres += pull * 0.55 * dt;
  }
  fight.tension = Math.max(4, Math.min(118, fight.tension));
  fight.stamina = Math.max(0, fight.stamina);
  fish.depth = Math.max(2, fight.lineMetres);
  fish.x += Math.sin(state.time * 2.4) * 26 * dt + (state.lure.x - fish.x) * dt * 0.7;
  state.lure.depth = fish.depth;
  state.lure.x = fish.x;
  if (fight.tension > tensionCapPercent(state.gear)) {
    fight.overCapFor += dt;
    if (fight.overCapFor > SNAP_GRACE_SECONDS) return 'snapped';
  } else fight.overCapFor = 0;
  if (fight.lineMetres <= 4 || fight.stamina <= 0) return 'landed';
  return 'fighting';
}
