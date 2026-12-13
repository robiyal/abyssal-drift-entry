// ABYSSAL DRIFT — tension-physics.js
// Outline: the risk-reward heart of the game. Holding reels the fish in but
// drives tension toward the snap point; releasing bleeds tension while the
// fish recovers stamina and takes line back. Each species pattern fights
// differently: dash bursts, heavy downward pull, electric shock spikes.

/** Start a fight: distance is line out in metres, stamina/tension in %. */
export function createFight(fish, kg, distance) {
  return {
    fish,
    kg,
    estKg: kg,
    x: fish.x,
    y: fish.y,
    distance,
    tension: 34,
    stamina: 100,
    patternT: 1.6,
    burst: 0,
    shock: 0,
    warning: '',
    warningT: 0,
  };
}

/**
 * Advance the fight one step. input.hold = reel held.
 * Returns 'fighting' | 'caught' | 'snapped' | 'escaped'.
 */
export function stepFight(state, input, dt) {
  const h = state.hooked;
  const sp = h.fish.species;
  const strength = 0.55 + h.kg / 26; // heavier fish pull harder
  const rodSpeed = 1 + (state.levels.rod - 1) * 0.22;
  const cap = 100 + (state.levels.line - 1) * 14;
  h.warningT -= dt;
  if (h.warningT <= 0) h.warning = '';

  // Species pattern timers.
  h.patternT -= dt;
  h.burst = Math.max(0, h.burst - dt);
  h.shock = Math.max(0, h.shock - dt);
  if (h.patternT <= 0) {
    if (sp.pattern === 'dash') {
      h.burst = 0.85;
      h.warning = 'DASH!';
      h.warningT = 0.85;
      h.patternT = 2.6 + (h.kg % 1.7);
    } else if (sp.pattern === 'electric') {
      h.shock = 0.7;
      h.tension += 17 * strength;
      h.warning = 'ELECTRIC SHOCK!';
      h.warningT = 0.9;
      h.patternT = 3.4;
      state.shake = Math.max(state.shake, 7);
    } else if (sp.pattern === 'heavy') {
      h.warning = 'HEAVY PULL!';
      h.warningT = 1.1;
      h.patternT = 3.0;
    } else {
      h.patternT = 2.4;
    }
  }

  const locked = h.shock > 0; // electric shock locks the reel briefly
  const reeling = input.hold && !locked;

  if (reeling) {
    // Reel in; tension climbs faster against a fresh, heavy, bursting fish.
    const gain = (13 + 15 * strength) * (h.burst > 0 ? 1.75 : 1) * (0.45 + h.stamina / 130);
    h.tension += gain * dt;
    h.distance -= (7.5 * rodSpeed * (1.25 - h.stamina / 220)) * dt;
    h.stamina -= (8.5 + h.tension / 9) * dt;
  } else {
    // Ease off: tension bleeds, the fish recovers and takes line back.
    h.tension -= 34 * dt;
    h.distance += (2.6 * strength * (h.burst > 0 ? 2.6 : 1)) * dt;
    h.stamina += 3.2 * dt;
  }
  if (sp.pattern === 'heavy') h.tension += 6.5 * strength * dt;
  if (h.burst > 0 && !reeling) h.tension += 5 * dt;

  h.tension = Math.max(4, h.tension);
  h.stamina = Math.min(100, Math.max(0, h.stamina));
  h.distance = Math.max(0, h.distance);

  // The fish is dragged toward the boat as line comes in.
  const anchorX = 430;
  const anchorY = 190;
  const frac = Math.min(1, h.distance / 130);
  const homeX = h.fish.x;
  const homeY = h.fish.y;
  h.x += ((anchorX + (homeX - anchorX) * frac) - h.x) * Math.min(1, dt * 3.2);
  h.y += ((anchorY + (homeY - anchorY) * frac) - h.y) * Math.min(1, dt * 3.2);
  h.fish.x = h.x;
  h.fish.y = h.y;

  if (h.tension >= cap) return 'snapped';
  if (h.distance <= 1.5 || h.stamina <= 0) return 'caught';
  if (h.distance > 165) return 'escaped';
  return 'fighting';
}
