// ABYSSAL DRIFT — renderer-abyss.js
// Outline: every pixel is procedural Canvas 2D — night sky, the boat, the
// four glowing depth zones, twelve neon species drawn from body plans, the
// line and lure, and the HUD / tension meter / specimen card / shop table
// that make the six systems readable in a single frame.
import { BAITS, RARITY_COLORS, SPECIES, VIEW, ZONES, depthAtY } from './species-zones.js';
import { UPGRADES, priceFor } from './progression-bestiary.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(3,16,38,0.88)', stroke = '#2e7fb8') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, back = 'rgba(255,255,255,0.14)') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  if (frac > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

/** One procedural fish from its species body plan, facing +x when dir=1. */
export function drawFish(ctx, species, x, y, size, dir, t, phase = 0, alpha = 1) {
  const wag = Math.sin(t * 6 + phase) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * alpha >= 0 ? dir : dir, 1);
  ctx.globalAlpha = alpha;
  const L = species.shape === 'eel' ? size * 1.45 : size;
  const H = size * (species.shape === 'eel' ? 0.13 : species.shape === 'squid' ? 0.34 : 0.42);
  ctx.shadowColor = species.glow;
  ctx.shadowBlur = 18;

  if (species.shape === 'squid') {
    // Mantle, fins and eight waving tentacles.
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.34, H * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, 0); ctx.lineTo(-L * 0.52, -H * 0.85); ctx.lineTo(-L * 0.14, -H * 0.5); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-L * 0.3, 0); ctx.lineTo(-L * 0.52, H * 0.85); ctx.lineTo(-L * 0.14, H * 0.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = species.body;
    ctx.lineWidth = Math.max(3, L * 0.045);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      const off = (i - 2.5) * H * 0.22;
      ctx.beginPath();
      ctx.moveTo(L * 0.3, off);
      ctx.quadraticCurveTo(L * 0.52, off + Math.sin(t * 5 + phase + i) * 8, L * 0.72, off * 1.5 + Math.cos(t * 4 + i) * 10);
      ctx.stroke();
    }
  } else {
    // Tail fin, body, dorsal fin.
    ctx.fillStyle = species.glow;
    ctx.beginPath();
    ctx.moveTo(-L * 0.38, 0);
    ctx.lineTo(-L * 0.62, -H * (0.85 + wag));
    ctx.lineTo(-L * 0.54, 0);
    ctx.lineTo(-L * 0.62, H * (0.85 - wag));
    ctx.closePath();
    ctx.fill();
    const grad = ctx.createLinearGradient(0, -H, 0, H);
    grad.addColorStop(0, species.body);
    grad.addColorStop(1, species.glow);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.46, H * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = species.glow;
    ctx.beginPath();
    ctx.moveTo(-L * 0.12, -H * 0.5);
    ctx.quadraticCurveTo(L * 0.08, -H * 1.15, L * 0.26, -H * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L * 0.02, H * 0.3);
    ctx.quadraticCurveTo(L * 0.2, H * 0.95, L * 0.34, H * 0.34);
    ctx.closePath();
    ctx.fill();
    // Bioluminescent spots along the flank.
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.15, Math.sin(i * 1.7 + phase) * H * 0.22, Math.max(2, L * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
    if (species.shape === 'angler' || species.shape === 'leviathan') {
      // The angler's own lure, plus needle teeth.
      ctx.strokeStyle = species.body;
      ctx.lineWidth = Math.max(3, L * 0.04);
      ctx.beginPath();
      ctx.moveTo(L * 0.18, -H * 0.55);
      ctx.quadraticCurveTo(L * 0.42, -H * 1.35, L * 0.66, -H * 0.95);
      ctx.stroke();
      ctx.fillStyle = '#ffe45e';
      ctx.shadowColor = '#ffe45e';
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.arc(L * 0.68, -H * 0.92, Math.max(5, L * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 6; i += 1) {
        const tx = L * 0.24 + i * L * 0.045;
        ctx.beginPath();
        ctx.moveTo(tx, H * 0.18); ctx.lineTo(tx + L * 0.02, H * 0.52); ctx.lineTo(tx + L * 0.04, H * 0.18); ctx.closePath(); ctx.fill();
      }
    }
    if (species.shape === 'leviathan') {
      ctx.fillStyle = '#ffe45e';
      ctx.shadowColor = '#ffe45e';
      for (let i = 0; i < 4; i += 1) {
        const cx = L * 0.05 + i * L * 0.11;
        ctx.beginPath();
        ctx.moveTo(cx, -H * 0.62); ctx.lineTo(cx + L * 0.05, -H * 1.25); ctx.lineTo(cx + L * 0.1, -H * 0.62); ctx.closePath(); ctx.fill();
      }
    }
  }
  // Eye.
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.3, -H * 0.16, Math.max(3.5, L * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#04101f';
  ctx.beginPath(); ctx.arc(L * 0.32, -H * 0.16, Math.max(2, L * 0.03), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSkyAndBoat(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.surfaceY);
  sky.addColorStop(0, '#071a3a');
  sky.addColorStop(1, '#0d3a63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.surfaceY);
  // Stars and moon.
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 173) % VIEW.width;
    const y = 66 + ((i * 97) % 72);
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(state.t * 0.8 + i));
    ctx.fillStyle = '#d9f4ff';
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.shadowColor = '#ffeeb0';
  ctx.shadowBlur = 42;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1152, 96, 30, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#0a2c52';
  ctx.beginPath(); ctx.arc(1136, 88, 26, 0, Math.PI * 2); ctx.fill();

  // The boat, fisher and rod. Rod tip is the line's anchor.
  const bob = Math.sin(state.t * 1.6) * 3;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = '#5a3421';
  ctx.beginPath();
  ctx.moveTo(96, 132); ctx.lineTo(356, 132); ctx.lineTo(322, 162); ctx.lineTo(140, 162); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(96, 124, 260, 10);
  ctx.fillStyle = '#3d2415';
  ctx.fillRect(150, 96, 8, 30);
  // Lantern.
  ctx.save();
  ctx.shadowColor = '#ffb84d';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffd27d';
  ctx.beginPath(); ctx.arc(154, 92, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Fisher silhouette with hat.
  ctx.fillStyle = '#10283f';
  ctx.beginPath(); ctx.arc(262, 88, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(238, 76, 48, 7);
  ctx.beginPath();
  ctx.moveTo(248, 100); ctx.lineTo(278, 100); ctx.lineTo(284, 132); ctx.lineTo(244, 132); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#10283f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(272, 108); ctx.lineTo(306, 98); ctx.stroke();
  // Rod, bent by tension while fighting.
  const bend = state.hooked ? state.hooked.tension * 0.35 : 6;
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(300, 100);
  ctx.quadraticCurveTo(352, 62 + bend * 0.4, 398, 78 + bend);
  ctx.stroke();
  ctx.restore();
  return { x: 398, y: 78 + bend + bob };
}

function drawSea(ctx, state) {
  for (const zone of ZONES) {
    const grad = ctx.createLinearGradient(0, zone.y0, 0, zone.y1);
    grad.addColorStop(0, zone.top);
    grad.addColorStop(1, zone.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, zone.y0, VIEW.width, zone.y1 - zone.y0);
    ctx.strokeStyle = 'rgba(160,225,255,0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(0, zone.y1); ctx.lineTo(VIEW.width, zone.y1); ctx.stroke();
    ctx.setLineDash([]);
    // Zone label with its starting depth, readable at thumbnail size.
    panel(ctx, 14, zone.y0 + 10, 196, 44, 'rgba(2,12,30,0.72)', zone.label);
    text(ctx, `${zone.name} ${zone.depth}m`, 112, zone.y0 + 33, 25, zone.label, 'center');
  }
  // God rays slanting from the surface.
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#bfeaff';
  for (let i = 0; i < 5; i += 1) {
    const x = 430 + i * 180 + Math.sin(state.t * 0.3 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.surfaceY); ctx.lineTo(x + 54, VIEW.surfaceY);
    ctx.lineTo(x - 90, 470); ctx.lineTo(x - 170, 470); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Plankton sparkle and rising bubbles.
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 149 + Math.sin(state.t + i) * 6) % VIEW.width;
    const y = VIEW.surfaceY + ((i * 211 + state.t * 9) % (VIEW.bottomY - VIEW.surfaceY));
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(state.t * 1.4 + i * 2));
    ctx.fillStyle = i % 5 === 0 ? '#8ff5ff' : '#cfeaff';
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2.6 : 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Surface waves.
  ctx.strokeStyle = '#9fe8ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 16) {
    const y = VIEW.surfaceY + Math.sin(x * 0.03 + state.t * 2.4) * 3.5;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Reef coral and abyss rocks along the floor.
  for (let i = 0; i < 16; i += 1) {
    const x = 40 + i * 80 + (i % 3) * 14;
    const h = 13 + (i % 4) * 7;
    ctx.fillStyle = i % 3 === 0 ? '#8a4a63' : i % 3 === 1 ? '#1d7a5f' : '#2c4460';
    ctx.save();
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = i % 3 === 2 ? 0 : 14;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height);
    ctx.quadraticCurveTo(x + 10, VIEW.height - h, x + 22, VIEW.height - h * 0.6);
    ctx.quadraticCurveTo(x + 34, VIEW.height - h * 1.15, x + 46, VIEW.height);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(2,12,30,0.92)';
  ctx.fillRect(0, 0, VIEW.width, 62);
  ctx.fillStyle = '#2e7fb8';
  ctx.fillRect(0, 62, VIEW.width, 3);
  text(ctx, 'ABYSSAL DRIFT', 20, 32, 31, '#8ff5ff');
  const bait = BAITS[state.baitIndex];
  const items = [
    [`COINS ${state.coins}`, '#ffd27d'],
    [`CATCHES ${state.catches}`, '#ffffff'],
    [`${state.dayKg.toFixed(1)} kg`, '#9fe8ff'],
    [`BAIT ${bait.name} x${state.baitStock}`, '#7dffd4'],
    [`ROD Lv${state.levels.rod}`, '#ffb3d9'],
  ];
  let x = 318;
  for (const [label, color] of items) {
    text(ctx, label, x, 32, 23, color);
    ctx.font = `700 23px ${FONT}`;
    x += ctx.measureText(label).width + 26;
  }
}

function drawLineAndLure(ctx, state, rodTip) {
  if (state.mode === 'catch' || state.mode === 'shop') return; // line is in
  const target = state.hooked
    ? { x: state.hooked.x, y: state.hooked.y }
    : state.lure;
  const sag = state.hooked ? 4 : 46;
  ctx.strokeStyle = state.hooked && state.hooked.tension > 78 ? '#ff5f5f' : '#ffffff';
  ctx.lineWidth = state.hooked ? 4 : 2.4;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo((rodTip.x + target.x) / 2, Math.max(rodTip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (!state.hooked) {
    // Glowing lure with a pulsing halo that draws fish in.
    const pulse = 26 + Math.sin(state.t * 5) * 7;
    const halo = ctx.createRadialGradient(state.lure.x, state.lure.y, 2, state.lure.x, state.lure.y, pulse * 2.2);
    halo.addColorStop(0, 'rgba(255,228,94,0.75)');
    halo.addColorStop(1, 'rgba(255,228,94,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y, pulse * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = '#ffe45e';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffe45e';
    ctx.beginPath(); ctx.arc(state.lure.x, state.lure.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    panel(ctx, state.lure.x + 18, state.lure.y - 20, 118, 40, 'rgba(2,12,30,0.78)', '#ffe45e');
    text(ctx, `${Math.round(depthAtY(state.lure.y))}m`, state.lure.x + 77, state.lure.y + 1, 26, '#ffe45e', 'center');
  }
}

function drawFight(ctx, state) {
  const h = state.hooked;
  if (!h) return;
  const sp = h.fish.species;
  panel(ctx, 330, 74, 620, 136, 'rgba(2,12,30,0.9)', RARITY_COLORS[sp.rarity]);
  text(ctx, `${sp.name}  ~${h.estKg.toFixed(1)} kg  •  ${sp.pattern.toUpperCase()}`, 640, 100, 29, '#ffffff', 'center');
  text(ctx, 'TENSION', 356, 136, 24, '#ffb3b3');
  // Tension track with green / yellow / red risk zones.
  const tx = 486; const tw = 360;
  ctx.fillStyle = '#1f9d55'; ctx.fillRect(tx, 124, tw * 0.55, 24);
  ctx.fillStyle = '#e8b93d'; ctx.fillRect(tx + tw * 0.55, 124, tw * 0.25, 24);
  ctx.fillStyle = '#d63d3d'; ctx.fillRect(tx + tw * 0.8, 124, tw * 0.2, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(tx + tw * Math.min(1, h.tension / 100) - 3, 118, 6, 36);
  text(ctx, `${Math.round(h.tension)}%`, 872, 136, 28, h.tension > 80 ? '#ff5f5f' : '#ffffff');
  text(ctx, 'STAMINA', 356, 170, 24, '#9fe8ff');
  bar(ctx, tx, 158, tw, 24, h.stamina / 100, '#38e1ff');
  text(ctx, `${Math.round(h.stamina)}%`, 872, 170, 28, '#ffffff');
  const warn = h.warning ? `  ${h.warning}` : '';
  text(ctx, `HOLD reel  •  RELEASE to ease${warn}`, 640, 196, 24, h.warning ? '#ff5f5f' : '#d9f4ff', 'center');
  // Distance-to-boat readout under the fish, clear of the meter panel.
  panel(ctx, h.x - 76, h.y + 52, 152, 40, 'rgba(2,12,30,0.8)', '#38e1ff');
  text(ctx, `${Math.max(0, h.distance).toFixed(0)}m LINE`, h.x, h.y + 73, 23, '#9fe8ff', 'center');
}

function drawCatch(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const sp = c.species;
  panel(ctx, 690, 150, 520, 430, 'rgba(3,18,42,0.94)', RARITY_COLORS[sp.rarity]);
  text(ctx, 'CAUGHT!', 950, 192, 42, '#ffe45e', 'center');
  drawFish(ctx, sp, 950, 300, Math.min(300, sp.size * 1.9), 1, state.t, 1.2);
  text(ctx, sp.name, 950, 392, 38, '#ffffff', 'center');
  text(ctx, `${sp.rarity.toUpperCase()}  •  ${c.kg.toFixed(1)} kg  •  +${c.coins} COINS`, 950, 436, 27, RARITY_COLORS[sp.rarity], 'center');
  text(ctx, `${sp.zone.toUpperCase()} zone  •  ${sp.pattern.toUpperCase()} fighter`, 950, 462, 22, '#9fc6e8', 'center');
  text(ctx, `Bestiary #${c.count}  •  Day total: ${state.catches} catches, ${state.dayKg.toFixed(1)} kg`, 950, 492, 24, '#d9f4ff', 'center');
  text(ctx, c.record ? 'NEW RECORD for this species!' : sp.note, 950, 524, 22, c.record ? '#ffe45e' : '#9fc6e8', 'center');
  text(ctx, 'SPACE: cast again    B: shop & log', 950, 550, 23, '#7dffd4', 'center');
}

function drawShop(ctx, state) {
  panel(ctx, 90, 92, 1100, 540, 'rgba(3,18,42,0.95)', '#2e7fb8');
  text(ctx, 'SHOP — upgrade the hunt', 130, 132, 36, '#8ff5ff');
  text(ctx, `COINS ${state.coins}`, 1150, 132, 32, '#ffd27d', 'right');
  let y = 196;
  UPGRADES.forEach((up, i) => {
    const lv = state.levels[up.id];
    const price = priceFor(state, up.id);
    panel(ctx, 126, y - 34, 620, 68, 'rgba(10,42,80,0.85)', '#2e7fb8');
    text(ctx, `${i + 1}  ${up.name}  Lv${lv}`, 148, y - 12, 27, '#ffffff');
    text(ctx, up.effect(lv), 148, y + 18, 22, '#9fc6e8');
    text(ctx, price === null ? 'MAX' : `${price} coins`, 724, y, 27, price !== null && state.coins >= price ? '#ffd27d' : '#ff8f8f', 'right');
    y += 82;
  });
  // Day log: what the day was worth.
  text(ctx, "TODAY'S LOG", 790, 176, 30, '#7dffd4');
  let ly = 216;
  const rows = state.log.slice(-6);
  if (rows.length === 0) text(ctx, 'No catches yet — cast!', 790, ly, 23, '#9fc6e8');
  for (const entry of rows) {
    text(ctx, `${entry.name}`, 790, ly, 23, RARITY_COLORS[entry.rarity]);
    text(ctx, `${entry.kg.toFixed(1)}kg  +${entry.coins}`, 1150, ly, 23, '#ffffff', 'right');
    ly += 36;
  }
  const found = SPECIES.filter((s) => state.bestiary[s.id]?.count > 0).length;
  text(ctx, `Day: ${state.catches} catches • ${state.dayKg.toFixed(1)} kg • +${state.dayCoins} coins`, 790, 452, 24, '#ffffff');
  text(ctx, `Bestiary: ${found}/12 species found`, 790, 492, 26, '#c39bff');
  const best = state.log.reduce((a, b) => (b.coins > (a?.coins ?? 0) ? b : a), null);
  text(ctx, best ? `Best catch: ${best.name} +${best.coins}` : 'Best catch: —', 790, 532, 24, '#ffe45e');
  text(ctx, 'Keys 1–5 buy  •  B / ESC back to the water', 640, 604, 25, '#d9f4ff', 'center');
}

function drawPrompt(ctx, state) {
  if (state.mode === 'aim') {
    panel(ctx, 430, 636, 640, 58, 'rgba(2,12,30,0.88)', '#ffe45e');
    text(ctx, 'HOLD SPACE / CLICK to charge the cast', 750, 656, 26, '#ffffff', 'center');
    bar(ctx, 520, 674, 460, 14, state.power, '#ffe45e');
  } else if (state.mode === 'sink') {
    panel(ctx, 400, 636, 700, 58, 'rgba(2,12,30,0.88)', '#38e1ff');
    text(ctx, `W/S steer the lure  •  max depth ${state.maxDepth}m  •  B shop`, 750, 666, 26, '#ffffff', 'center');
  }
  if (state.message && state.mode !== 'catch' && state.mode !== 'shop') {
    text(ctx, state.message, 750, 606, 27, '#ffe45e', 'center');
  }
}

/** Paint one full frame of the game state. */
export function draw(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawSea(ctx, state);
  // Free-swimming fish; sonar Lv2+ tags species, Lv3 tags depth too.
  for (const fish of state.fish) {
    if (state.hooked && state.hooked.fish === fish) continue;
    const dim = state.levels.sonar < 2 && fish.species.zone === 'abyss' ? 0.55 : 1;
    drawFish(ctx, fish.species, fish.x, fish.y, fish.species.size * fish.scale * 0.86, fish.dir, state.t, fish.phase, dim);
    if (state.levels.sonar >= 2 && fish.species.size >= 84) {
      const tag = state.levels.sonar >= 3
        ? `${fish.species.name} ${Math.round(depthAtY(fish.y))}m`
        : fish.species.name;
      text(ctx, tag, fish.x, fish.y - fish.species.size * 0.42, 20, fish.species.glow, 'center');
    }
  }
  const rodTip = drawSkyAndBoat(ctx, state);
  drawLineAndLure(ctx, state, rodTip);
  if (state.hooked) {
    const h = state.hooked;
    drawFish(ctx, h.fish.species, h.x, h.y, h.fish.species.size * 1.25, -1, state.t, h.fish.phase);
    // Splash ring where the line meets the fish.
    ctx.strokeStyle = 'rgba(180,240,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, 34 + Math.sin(state.t * 9) * 7, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, state);
  drawFight(ctx, state);
  if (state.mode === 'catch') drawCatch(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  drawPrompt(ctx, state);
  ctx.restore();
}
