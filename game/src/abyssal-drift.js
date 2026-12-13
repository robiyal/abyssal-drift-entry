// ABYSSAL DRIFT — abyssal-drift.js
// Outline: the game loop and state machine (aim → cast → sink → fight →
// catch → shop), keyboard + mouse input, synthesized sound, and the seeded
// autopilot that plays real casts to stage the dossier screenshots — every
// frame is a state the rules actually reached, never a posed scene.
import { BAITS, SPECIES, VIEW, createRandom, depthAtY, spawnFish, spawnSea, yAtDepth, zoneAtDepth } from './species-zones.js';
import { createFight, stepFight } from './tension-physics.js';
import { REEL_DEPTHS, buyUpgrade, recordCatch } from './progression-bestiary.js';
import { draw } from './renderer-abyss.js';

export const STEP = 1 / 60;

export function createState(seed) {
  const random = createRandom(seed);
  const state = {
    random,
    t: 0,
    mode: 'sink', // zero-second active frame: lure already in the water
    returnMode: 'aim',
    coins: 120,
    catches: 0,
    dayKg: 0,
    dayCoins: 0,
    levels: { rod: 1, line: 1, reel: 1, bait: 1, sonar: 1 },
    baitIndex: 0,
    baitStock: 11, // one Glow Shrimp already on the hook
    maxDepth: REEL_DEPTHS[1],
    power: 0,
    charging: false,
    lure: { x: 780, y: yAtDepth(86) },
    castT: 0,
    castFrom: { x: 398, y: 84 },
    castTo: { x: 780, y: VIEW.surfaceY },
    fish: spawnSea(random),
    hooked: null,
    lastCatch: null,
    log: [],
    bestiary: {},
    particles: [],
    shake: 0,
    message: 'Steer the lure with W/S — something is circling…',
    messageT: 4,
    biteT: 0,
  };
  return state;
}

function splash(state, x, y, color, n = 16) {
  for (let i = 0; i < n; i += 1) {
    const a = state.random() * Math.PI * 2;
    const v = 30 + state.random() * 90;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0.7 + state.random() * 0.5, color, size: 2 + state.random() * 3,
    });
  }
}

function say(state, message, seconds = 3.2) {
  state.message = message;
  state.messageT = seconds;
}

function replaceFish(state, fish) {
  const i = state.fish.indexOf(fish);
  if (i >= 0) state.fish[i] = spawnFish(state.random, fish.species);
}

function startCast(state) {
  if (state.baitStock <= 0) {
    say(state, 'Out of bait! Press B and buy BAIT.');
    state.mode = 'aim';
    return;
  }
  state.baitStock -= 1;
  state.mode = 'cast';
  state.castT = 0;
  state.castFrom = { x: 398, y: 84 };
  state.castTo = { x: 470 + state.power * 640, y: VIEW.surfaceY + 6 };
  state.power = 0;
}

function hookFish(state, fish) {
  const sp = fish.species;
  const kg = sp.kg[0] + state.random() * (sp.kg[1] - sp.kg[0]);
  const distance = Math.max(26, depthAtY(state.lure.y) * 0.42 + Math.abs(state.lure.x - 430) / 14);
  state.hooked = createFight(fish, kg, distance);
  state.mode = 'fight';
  state.shake = 6;
  splash(state, fish.x, fish.y, sp.glow, 22);
  say(state, `${sp.name} on the line!`, 2.4);
}

/** Advance the whole game one fixed step under `input`. Returns events. */
export function stepGame(state, input, dt = STEP) {
  const events = [];
  state.t += dt;
  state.messageT -= dt;
  if (state.messageT <= 0) state.message = '';
  state.shake = Math.max(0, state.shake - dt * 26);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  // Free fish patrol their zone; in sink mode nearby fish home on the lure.
  for (const fish of state.fish) {
    if (state.hooked && state.hooked.fish === fish) continue;
    let vx = fish.dir * fish.speed;
    let vy = Math.sin(state.t * 1.3 + fish.phase) * 7;
    if (state.mode === 'sink') {
      const dx = state.lure.x - fish.x;
      const dy = state.lure.y - fish.y;
      const dist = Math.hypot(dx, dy);
      const lureZone = zoneAtDepth(depthAtY(state.lure.y)).id;
      if (dist < 360 && fish.species.zone === lureZone) {
        const pull = 62 + BAITS[state.baitIndex].rareBoost * 16;
        vx = (dx / Math.max(1, dist)) * pull;
        vy = (dy / Math.max(1, dist)) * pull * 0.72;
        fish.dir = dx >= 0 ? 1 : -1;
        fish.interest = Math.min(1, fish.interest + dt * 0.55);
      } else {
        fish.interest = Math.max(0, fish.interest - dt * 0.3);
      }
    }
    fish.x += vx * dt;
    fish.y += vy * dt;
    if (fish.x < 245) { fish.x = 245; fish.dir = 1; }
    if (fish.x > 1235) { fish.x = 1235; fish.dir = -1; }
    const zone = { y0: 160, y1: 678 };
    fish.y = Math.max(zone.y0, Math.min(zone.y1, fish.y));
  }

  if (input.shop && (state.mode === 'aim' || state.mode === 'sink' || state.mode === 'catch')) {
    state.returnMode = state.mode === 'catch' ? 'aim' : state.mode;
    state.mode = 'shop';
    events.push('shop');
    return events;
  }

  switch (state.mode) {
    case 'aim': {
      if (input.hold) {
        state.charging = true;
        state.power = Math.min(1, state.power + dt / 1.05);
      } else if (state.charging) {
        state.charging = false;
        startCast(state);
        events.push('cast');
      }
      break;
    }
    case 'cast': {
      state.castT += dt / 0.85;
      const k = Math.min(1, state.castT);
      state.lure.x = state.castFrom.x + (state.castTo.x - state.castFrom.x) * k;
      state.lure.y = state.castFrom.y + (state.castTo.y - state.castFrom.y) * k - Math.sin(k * Math.PI) * 130;
      if (k >= 1) {
        state.mode = 'sink';
        splash(state, state.lure.x, VIEW.surfaceY + 4, '#9fe8ff', 18);
        say(state, 'Lure down. Steer with W/S, A/D.');
        events.push('splash');
      }
      break;
    }
    case 'sink': {
      const maxY = yAtDepth(state.maxDepth);
      if (input.up) state.lure.y -= 150 * dt;
      else if (input.down) state.lure.y += 170 * dt;
      else state.lure.y += 16 * dt; // slow natural sink
      if (input.left) state.lure.x -= 190 * dt;
      if (input.right) state.lure.x += 190 * dt;
      if (input.pointer) {
        state.lure.x += Math.max(-260 * dt, Math.min(260 * dt, input.pointer.x - state.lure.x));
        state.lure.y += Math.max(-220 * dt, Math.min(220 * dt, input.pointer.y - state.lure.y));
      }
      state.lure.x = Math.max(300, Math.min(1210, state.lure.x));
      state.lure.y = Math.max(VIEW.surfaceY + 14, Math.min(maxY, state.lure.y));
      // Bite check: an interested fish at the lure commits.
      state.biteT -= dt;
      for (const fish of state.fish) {
        const dist = Math.hypot(state.lure.x - fish.x, state.lure.y - fish.y);
        if (dist < 52 && fish.interest > 0.35 && state.biteT <= 0) {
          const rarityPenalty = { Common: 0, Rare: 0.18, Epic: 0.34, Legendary: 0.48, Mythic: 0.62 }[fish.species.rarity];
          const chance = 0.86 + BAITS[state.baitIndex].rareBoost * 0.22 - rarityPenalty;
          if (state.random() < chance) {
            hookFish(state, fish);
            events.push('bite');
          } else {
            state.biteT = 0.8;
            fish.interest = 0.1;
            say(state, `A ${fish.species.name} inspected the lure and veered off…`);
          }
          break;
        }
      }
      break;
    }
    case 'fight': {
      const result = stepFight(state, input, dt);
      if (result === 'caught') {
        const h = state.hooked;
        recordCatch(state, h.fish.species, h.kg);
        splash(state, 430, 190, h.fish.species.glow, 30);
        replaceFish(state, h.fish);
        state.hooked = null;
        state.lure = { x: 438, y: 176 }; // line back at the boat
        state.mode = 'catch';
        events.push('catch');
      } else if (result === 'snapped' || result === 'escaped') {
        const name = state.hooked.fish.species.name;
        replaceFish(state, state.hooked.fish);
        state.hooked = null;
        state.mode = 'aim';
        state.power = 0;
        say(state, result === 'snapped' ? `SNAP! The ${name} broke the line.` : `The ${name} escaped into the dark.`, 3.6);
        state.shake = 9;
        events.push(result);
      }
      break;
    }
    case 'catch': {
      if (input.confirm) {
        state.mode = 'aim';
        state.power = 0;
        say(state, 'Cast again — deeper water, richer fish.');
      }
      break;
    }
    case 'shop': {
      if (input.buyIndex !== null && input.buyIndex !== undefined) {
        const ids = ['rod', 'line', 'reel', 'bait', 'sonar'];
        const id = ids[input.buyIndex];
        if (id === 'bait' && state.levels.bait >= 4) {
          if (state.coins >= 30) {
            state.coins -= 30;
            state.baitStock += 10;
            say(state, 'Bought 10 Phantom Eel bait.');
            events.push('buy');
          } else say(state, 'Need 30 coins for more bait.');
        } else {
          const before = state.levels[id];
          say(state, buyUpgrade(state, id));
          if (state.levels[id] > before) events.push('buy');
        }
      }
      if (input.shop || input.confirm) {
        state.mode = state.returnMode;
        if (state.mode === 'aim') state.power = 0;
      }
      break;
    }
    default:
      break;
  }
  return events;
}

// ---- Autopilot: plays real casts so screenshots are earned states. ----
export function createBot(goal) {
  return { goal, holdLatch: false, wait: 0, bought: new Set(), casts: 0 };
}

function botTarget(state) {
  // Richest reachable fish: deeper zones once the reel allows them.
  const reachable = state.fish.filter((f) => depthAtY(f.y) <= state.maxDepth + 6);
  const pool = reachable.length ? reachable : state.fish;
  return pool.reduce((best, f) => {
    // Chase value, but favour species the bestiary still lacks: a varied log.
    const caught = state.bestiary[f.species.id]?.count ?? 0;
    const variety = caught === 0 ? 1.7 : 1 / (1 + caught * 0.9);
    const score = f.species.coins * variety * (f.species.zone === 'abyss' ? 0.55 : 1);
    return !best || score > best.score ? { fish: f, score } : best;
  }, null).fish;
}

export function botInput(bot, state) {
  const input = { hold: false, up: false, down: false, left: false, right: false, confirm: false, shop: false, buyIndex: null };
  bot.wait -= STEP;
  if (state.mode === 'aim') {
    // Open the shop to spend earnings before casting deeper.
    const wantReel = state.levels.reel < 2 && state.coins >= 90 && state.catches >= 1;
    if (wantReel && bot.wait <= 0) {
      input.shop = true;
      bot.wait = 0.4;
      return input;
    }
    if (state.power < 0.74) input.hold = true;
    else bot.casts += 1;
  } else if (state.mode === 'sink') {
    const target = botTarget(state);
    if (state.lure.y < target.y - 12) input.down = true;
    else if (state.lure.y > target.y + 12) input.up = true;
    if (state.lure.x < target.x - 26) input.right = true;
    else if (state.lure.x > target.x + 26) input.left = true;
  } else if (state.mode === 'fight') {
    const h = state.hooked;
    const big = h.fish.species.size >= 100;
    const hi = big ? 74 : 82;
    const lo = big ? 52 : 62;
    if (h.tension > hi) bot.holdLatch = false;
    else if (h.tension < lo) bot.holdLatch = true;
    input.hold = bot.holdLatch && h.shock <= 0;
  } else if (state.mode === 'catch') {
    if (bot.wait <= 0) {
      if (bot.goal === 'shop' && state.catches >= 7) input.shop = true;
      else input.confirm = true;
      bot.wait = 0.5;
    }
  } else if (state.mode === 'shop') {
    if (bot.wait > 0) return input;
    bot.wait = 0.35;
    // Priority: reel depth first, then line, sonar, rod, bait.
    const order = [2, 1, 4, 0, 3];
    for (const idx of order) {
      const ids = ['rod', 'line', 'reel', 'bait', 'sonar'];
      const id = ids[idx];
      const prices = { rod: [70, 150, 300], line: [80, 170, 340], reel: [90, 200, 380], bait: [50, 110, 220], sonar: [60, 140, 280] };
      const lv = state.levels[id];
      const price = lv >= 4 ? null : prices[id][lv - 1];
      const cap = bot.goal === 'shop' ? 3 : id === 'reel' ? 2 : 1;
      if (price !== null && lv < cap && state.coins >= price && !bot.bought.has(`${id}${lv}`)) {
        bot.bought.add(`${id}${lv}`);
        input.buyIndex = idx;
        return input;
      }
    }
    if (bot.goal !== 'shop' || state.catches < 7) input.shop = true; // close
  }
  return input;
}

/** Play the autopilot until the named frame's condition holds. */
export function stageShot(name, seed) {
  const state = createState(seed);
  const bot = createBot(name);
  const maxSteps = 60 * 300;
  for (let i = 0; i < maxSteps; i += 1) {
    stepGame(state, botInput(bot, state));
    const depth = depthAtY(state.lure.y);
    if (name === 'casting' && state.catches >= 2 && state.mode === 'sink' && depth > 130 && depth < 260) break;
    if (name === 'reeling' && state.mode === 'fight' && state.hooked.fish.species.size >= 104
      && state.hooked.tension >= 56 && state.hooked.tension <= 78
      && state.hooked.stamina >= 30 && state.hooked.stamina <= 74
      && state.hooked.y >= 245 && state.hooked.x >= 540) break;
    if (name === 'catch' && state.mode === 'catch' && state.lastCatch.coins >= 110) break;
    if (name === 'shop' && state.mode === 'shop' && state.catches >= 7
      && Object.values(state.levels).some((lv) => lv >= 2)) {
      // Let the bot finish its purchases, then freeze on the table.
      let idle = 0;
      for (let j = 0; j < 60 * 20 && idle < 90; j += 1) {
        const before = JSON.stringify(state.levels) + state.coins;
        stepGame(state, botInput(bot, state));
        idle = JSON.stringify(state.levels) + state.coins === before ? idle + 1 : 0;
      }
      break;
    }
  }
  return state;
}

// ---- Browser boot (skipped under Node, where tests import the rules). ----
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search);
  const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
  const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
  const canvas = document.getElementById('game');
  const status = document.getElementById('status');
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.width = VIEW.width;
    canvas.height = VIEW.height;
    canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  }
  window.addEventListener('resize', fit);
  fit();

  const shot = params.get('shot');
  if (shot) {
    const state = stageShot(shot, seed);
    window.__abyss = state;
    let painted = 0;
    const paint = () => {
      draw(ctx, state);
      painted += 1;
      if (painted < 2) requestAnimationFrame(paint);
      else window.__shotReady = true;
    };
    requestAnimationFrame(paint);
  } else {
    const state = createState(seed);
    window.__abyss = state;
    const keys = new Set();
    let pointer = null;
    let pointerHold = false;
    let queued = {};
    let audio = null;

    function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
      try {
        audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
        const osc = audio.createOscillator();
        const amp = audio.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        amp.gain.setValueAtTime(gain, audio.currentTime);
        amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
        osc.connect(amp).connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + dur);
      } catch { /* sound is decoration; never break the game for it */ }
    }
    const sounds = {
      cast: () => beep(520, 0.14, 'triangle'),
      splash: () => beep(240, 0.18, 'sine', 0.04),
      bite: () => { beep(880, 0.1, 'square', 0.04); setTimeout(() => beep(1174, 0.12, 'square', 0.04), 90); },
      catch: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle'), i * 95)),
      snapped: () => beep(140, 0.3, 'sawtooth', 0.05),
      escaped: () => beep(196, 0.3, 'sine', 0.05),
      buy: () => beep(988, 0.12, 'triangle'),
      shop: () => beep(392, 0.1, 'triangle', 0.04),
    };

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      keys.add(e.code);
      if (e.code === 'Space') { queued.confirm = true; e.preventDefault(); }
      if (e.code === 'KeyB' || e.code === 'Escape') queued.shop = true;
      const digit = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
      if (digit >= 0 && state.mode === 'shop') queued.buyIndex = digit;
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));
    function toGame(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
        y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
      };
    }
    canvas.addEventListener('pointermove', (e) => { pointer = toGame(e); });
    canvas.addEventListener('pointerdown', (e) => {
      pointerHold = true;
      pointer = toGame(e);
      if (state.mode === 'catch') queued.confirm = true;
      if (state.mode === 'shop') {
        const row = Math.floor((pointer.y - 162) / 82);
        if (row >= 0 && row < 5 && pointer.x > 110 && pointer.x < 770) queued.buyIndex = row;
      }
    });
    window.addEventListener('pointerup', () => { pointerHold = false; });

    let last = performance.now();
    let acc = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      acc += Math.min(0.25, (now - last) / 1000);
      last = now;
      while (acc >= STEP) {
        const input = {
          hold: keys.has('Space') || pointerHold,
          up: keys.has('KeyW') || keys.has('ArrowUp'),
          down: keys.has('KeyS') || keys.has('ArrowDown'),
          left: keys.has('KeyA') || keys.has('ArrowLeft'),
          right: keys.has('KeyD') || keys.has('ArrowRight'),
          confirm: Boolean(queued.confirm),
          shop: Boolean(queued.shop),
          buyIndex: queued.buyIndex ?? null,
          pointer: state.mode === 'sink' && pointer ? pointer : null,
        };
        queued = {};
        const events = stepGame(state, input);
        for (const ev of events) sounds[ev]?.();
        if (events.includes('catch')) status.textContent = `Caught ${state.lastCatch.species.name}, ${state.lastCatch.kg.toFixed(1)} kilograms, ${state.lastCatch.coins} coins.`;
        if (events.includes('bite')) status.textContent = `${state.hooked.fish.species.name} on the line. Hold Space to reel, release to ease tension.`;
        acc -= STEP;
      }
      draw(ctx, state);
    }
    status.textContent = 'Abyssal Drift. The lure is in the water. Steer with W and S, hold Space to reel when a fish bites, B opens the shop.';
    requestAnimationFrame(frame);
  }
}
