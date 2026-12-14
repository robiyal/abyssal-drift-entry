// Deco sea art: art-deco harbour dawn, cream sky, gold sun, teal scalloped sea, geometric fish.
import { DEPTH_ZONES, depthToY } from './depth-zones.js';
import { ROD_TIP } from './cast-and-lure.js';
import { fishScreenY } from './fish-behaviour.js';
import { sonarTagFor } from './sonar-tags.js';
export const PALETTE = { cream: '#f6ead2', ink: '#12333d', coral: '#e07a5f', gold: '#e9b44c', teal: '#1f6f7a', paper: '#fff7e6' };
export function drawSea(ctx, state) {
  ctx.fillStyle = PALETTE.cream; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(820, 118, 58, 0, 6.29); ctx.fill();
  ctx.strokeStyle = PALETTE.coral; ctx.lineWidth = 5;
  for (let r = 74; r <= 106; r += 16) { ctx.beginPath(); ctx.arc(820, 118, r, 3.35, 6.05); ctx.stroke(); }
  for (const zone of DEPTH_ZONES) {
    ctx.fillStyle = zone.colour;
    ctx.fillRect(0, zone.bandTop, 940, zone.bandBottom - zone.bandTop);
    ctx.fillStyle = 'rgba(246,234,210,0.16)';
    for (let x = 8; x < 940; x += 46) {
      ctx.beginPath(); ctx.arc(x, zone.bandTop + 4, 17, 0.15, 3.0); ctx.fill();
    }
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(zone.name + ' ' + zone.topMetres + 'm', zone.id === 'surface' ? 700 : 16, zone.bandTop + 26);
  }
  drawPier(ctx, state);
  for (const fish of state.fish) drawFish(ctx, state, fish);
  drawLineAndLure(ctx, state);
  if (state.splash > 0) {
    ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(state.lure.x, 170, 34 * state.splash + 8, 8, 0, 0, 6.29); ctx.stroke();
  }
}
function drawPier(ctx, state) {
  ctx.fillStyle = '#8a5a3b'; ctx.fillRect(0, 150, 268, 16);
  for (let x = 18; x < 260; x += 42) ctx.fillRect(x, 166, 10, 74);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(176, 92, 12, 60);
  ctx.beginPath(); ctx.arc(182, 82, 13, 0, 6.29); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(188, 104); ctx.lineTo(ROD_TIP.x, ROD_TIP.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(182, 112); ctx.lineTo(214, 132); ctx.stroke();
  ctx.fillStyle = PALETTE.coral; ctx.fillRect(164, 76, 36, 9);
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(state.spot.name, 14, 140);
}
export function drawFish(ctx, state, fish) {
  const y = fishScreenY(fish);
  const size = 17 + Math.min(34, fish.kg * 1.5);
  const dir = fish.dir >= 0 ? 1 : -1;
  ctx.save(); ctx.translate(fish.x, y); ctx.scale(dir, 1);
  ctx.fillStyle = fish.species.colour;
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.5;
  const shape = fish.species.shape;
  ctx.beginPath();
  if (shape === 'disc') ctx.ellipse(0, 0, size * 0.72, size * 0.95, 0, 0, 6.29);
  else if (shape === 'ray') { ctx.moveTo(size * 1.2, 0); ctx.lineTo(-size * 0.4, -size * 0.75); ctx.lineTo(-size * 1.15, 0); ctx.lineTo(-size * 0.4, size * 0.75); ctx.closePath(); }
  else if (shape === 'eel') { ctx.ellipse(0, 0, size * 1.55, size * 0.34, 0, 0, 6.29); }
  else if (shape === 'squid') { ctx.moveTo(size * 1.1, 0); ctx.lineTo(-size * 0.55, -size * 0.62); ctx.lineTo(-size * 0.55, size * 0.62); ctx.closePath(); }
  else ctx.ellipse(0, 0, size * 1.15, size * 0.58, 0, 0, 6.29);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = fish.species.accent;
  ctx.beginPath(); ctx.moveTo(-size * 1.05, 0); ctx.lineTo(-size * 1.65, -size * 0.55); ctx.lineTo(-size * 1.65, size * 0.55); ctx.closePath(); ctx.fill();
  if (shape === 'squid') {
    ctx.strokeStyle = fish.species.accent; ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.moveTo(-size * 0.6, i * 5); ctx.quadraticCurveTo(-size * 1.3, i * 9, -size * 1.8, i * 6); ctx.stroke(); }
  }
  ctx.fillStyle = PALETTE.paper;
  for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(-size * 0.3 + i * size * 0.38, -size * 0.16, 3.4, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(size * 0.72, -size * 0.14, 4.2, 0, 6.29); ctx.fill();
  ctx.restore();
  const tag = sonarTagFor(state, fish);
  if (tag) {
    ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(tag).width + 14;
    ctx.fillStyle = 'rgba(18,51,61,0.82)'; ctx.fillRect(fish.x - w / 2, y - size - 30, w, 21);
    ctx.fillStyle = PALETTE.paper; ctx.fillText(tag, fish.x, y - size - 15);
  }
  if (state.bite && state.bite.fish === fish) {
    ctx.fillStyle = PALETTE.coral; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', fish.x, y - size - 34);
  }
}
function drawLineAndLure(ctx, state) {
  if (!state.lure.active) return;
  const ly = depthToY(state.lure.depth);
  ctx.strokeStyle = state.hooked ? PALETTE.coral : PALETTE.ink;
  ctx.lineWidth = state.hooked ? 3.4 : 2.2;
  ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
  const sag = state.hooked ? 8 : 44;
  ctx.quadraticCurveTo((ROD_TIP.x + state.lure.x) / 2, Math.max(ROD_TIP.y, ly) + sag, state.lure.x, ly);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(state.lure.x, ly, 8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
  const label = Math.round(state.lure.depth) + 'm';
  ctx.fillStyle = 'rgba(18,51,61,0.85)'; ctx.fillRect(state.lure.x + 13, ly - 14, 58, 25);
  ctx.fillStyle = PALETTE.paper; ctx.fillText(label, state.lure.x + 21, ly + 4);
}
