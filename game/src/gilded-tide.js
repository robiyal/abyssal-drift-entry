// Gilded Tide loop: input, state machine, seeded autopilot that plays real casts for screenshots.
import { createRun } from './run-state.js';
import { spawnSchool, spawnFish, updateSchool } from './fish-behaviour.js';
import { releaseCast, updateLure, depthCapFor } from './cast-and-lure.js';
import { nearestBiter, startBiteTell } from './bite-reading.js';
import { hookFish, updateFight } from './tension-fight.js';
import { recordCatch } from './catch-ledger.js';
import { buyUpgrade, UPGRADE_TRACKS } from './harbour-shop.js';
import { tideAt, spotByKey } from './tide-clock.js';
import { drawSea } from './deco-sea-art.js';
import { drawHud } from './harbour-hud.js';
import { createSoundBank } from './harbour-sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const state = createRun(seed);
const sound = createSoundBank();
spawnSchool(state);
state.banner = tideAt(2).banner;
const keys = { w: false, s: false, a: false, d: false, space: false };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
window.__gilded = state;

function pressSpace() {
  if (state.shopOpen) return;
  if (state.mode === 'catch') { state.mode = 'ready'; state.message = 'Hold SPACE to charge a cast'; return; }
  if (state.bite) {
    const fish = state.bite.fish;
    hookFish(state, fish);
    state.mode = 'fight';
    sound.hook();
    return;
  }
  if (state.mode === 'ready') { state.charging = true; state.charge = 0; }
}
function releaseSpace() {
  if (state.mode === 'ready' && state.charging) {
    state.charging = false;
    releaseCast(state);
    sound.cast();
  }
}
function endCast(message) {
  state.lure.active = false;
  state.hooked = null;
  state.bite = null;
  state.mode = 'ready';
  state.message = message;
}
function landFish() {
  const fish = state.hooked.fish;
  recordCatch(state, fish.species, fish.kg);
  state.fish = state.fish.filter((f) => f !== fish);
  state.fish.push(spawnFish(state, state.ledger.catches));
  state.hooked = null;
  state.lure.active = false;
  state.mode = 'catch';
  state.banner = tideAt(state.ledger.catches).banner;
  state.bannerUntil = state.time + 4;
  state.message = 'Caught ' + fish.species.name + ' - SPACE to cast again, B for shop';
  sound.catch();
}
export function stepGame(dt, input) {
  state.time += dt;
  if (state.splash > 0) state.splash = Math.max(0, state.splash - dt * 1.4);
  if (state.charging) state.charge = Math.min(100, state.charge + dt * 62);
  updateSchool(state, dt);
  if (state.mode === 'lure') {
    updateLure(state, dt, input);
    if (!state.bite) {
      const biter = nearestBiter(state);
      if (biter && state.random() < dt * 1.9) { startBiteTell(state, biter); sound.bite(); }
    } else if (state.time > state.bite.until) {
      state.bite = null;
      state.message = 'It slipped away - watch for the ! and press SPACE';
    }
  }
  if (state.mode === 'fight') {
    const result = updateFight(state, dt, input.space);
    if (result === 'landed') landFish();
    else if (result === 'snapped') { endCast('Line snapped! Ease off before the cap'); sound.snap(); }
  }
}
function botInput() {
  const input = { w: false, s: false, a: false, d: false, space: false };
  if (state.mode === 'ready') {
    if (!state.charging) pressSpace();
    input.space = true;
    if (state.charge >= 72) { releaseSpace(); }
  } else if (state.mode === 'lure') {
    let prey = null;
    for (const fish of state.fish) {
      if (fish.depth > depthCapFor(state)) continue;
      const score = Math.abs(fish.x - state.lure.x) + Math.abs(fish.depth - state.lure.depth) * 2 - fish.species.rarity * 160 - fish.kg * 6;
      if (!prey || score < prey.score) prey = { fish, score };
    }
    if (prey) {
      if (state.lure.depth < prey.fish.depth - 6) input.s = true;
      if (state.lure.depth > prey.fish.depth + 6) input.w = true;
      if (prey.fish.x < state.lure.x - 8) input.a = true;
      if (prey.fish.x > state.lure.x + 8) input.d = true;
    }
    if (state.bite) pressSpace();
  } else if (state.mode === 'fight') {
    input.space = state.hooked.tension < 62;
  } else if (state.mode === 'catch') {
    pressSpace();
  }
  return input;
}
function runAutopilot(target) {
  let guard = 0;
  while (guard < 30000) {
    guard += 1;
    const input = botInput();
    stepGame(1 / 30, input);
    if (target === 'cover' && state.mode === 'fight' && state.ledger.catches >= 3 && state.hooked.tension > 48 && state.hooked.fish.kg >= 3 && state.hooked.fish.x < 760) break;
    if (target === 'casting' && state.mode === 'lure' && state.ledger.catches >= 2 && state.lure.depth > 55) break;
    if (target === 'catch' && state.mode === 'catch' && state.ledger.catches >= 4 && state.lastCatch.kg >= 2) break;
    if (target === 'shop' && state.ledger.catches >= 5 && state.mode === 'ready') { state.shopOpen = true; break; }
  }
  window.__shotReady = true;
}
function draw() { drawSea(ctx, state); drawHud(ctx, state); }
if (shot) {
  runAutopilot(shot);
  draw();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(dt, keys);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ') { event.preventDefault(); if (!keys.space) pressSpace(); keys.space = true; }
  if (key in keys) keys[key] = true;
  if (key === 'q') state.baitIndex = (state.baitIndex + 3) % 4;
  if (key === 'e') state.baitIndex = (state.baitIndex + 1) % 4;
  if (key === 'b') state.shopOpen = !state.shopOpen;
  if (state.shopOpen && ['1', '2', '3', '4', '5'].includes(key)) buyUpgrade(state, UPGRADE_TRACKS[Number(key) - 1].id);
  else {
    const spot = spotByKey(key);
    if (spot && state.mode === 'ready') { state.spot = spot; spawnSchool(state); state.message = 'Spot: ' + spot.name + ' - ' + spot.note; }
  }
  if (key === 'h') state.message = 'Hold SPACE cast/reel - W/S depth - ! means hook now - B shop';
});
addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ') { keys.space = false; releaseSpace(); }
  if (key in keys) keys[key] = false;
});
canvas.addEventListener('pointerdown', () => { if (!keys.space) pressSpace(); keys.space = true; });
canvas.addEventListener('pointerup', () => { keys.space = false; releaseSpace(); });
