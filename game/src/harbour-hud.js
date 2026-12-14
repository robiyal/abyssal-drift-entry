// Harbour HUD: boxed counters, catch log panel, tension/stamina bars, shop and catch card.
import { PALETTE } from './deco-sea-art.js';
import { tideAt } from './tide-clock.js';
import { baitByIndex } from './bait-box.js';
import { UPGRADE_TRACKS, upgradeCost, tensionCapPercent } from './harbour-shop.js';
import { bestiaryFound } from './catch-ledger.js';
import { rarityName } from './species-catalog.js';
import { biteForecastPercent } from './bite-reading.js';
export function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.ink; ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = PALETTE.paper; ctx.textAlign = 'left';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillText('GILDED TIDE', 18, 43);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = PALETTE.gold;
  ctx.fillText('read the bite, land the day', 252, 42);
  const tide = tideAt(state.ledger.catches);
  const bait = baitByIndex(state.baitIndex);
  const boxes = [
    ['COINS', String(state.coins)], ['CATCHES', String(state.ledger.catches)],
    ['DAY KG', state.ledger.totalKg.toFixed(1)], ['TIDE', tide.name],
    ['BAIT', bait.name.replace('Glow ', '') + ' x' + state.baitStock[bait.id]],
  ];
  let x = 498;
  for (const [label, value] of boxes) {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; ctx.strokeRect(x, 10, 146, 44);
    ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 13px Georgia, serif'; ctx.fillText(label, x + 9, 27);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 19px Georgia, serif'; ctx.fillText(value, x + 9, 49);
    x += 154;
  }
  drawLedgerPanel(ctx, state);
  if (state.time < state.bannerUntil && !state.hooked) {
    ctx.fillStyle = PALETTE.coral; ctx.fillRect(250, 74, 620, 38);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 560, 100);
  }
  if (state.hooked) drawFightPanel(ctx, state);
  else if (state.mode === 'ready' && state.charging) drawCharge(ctx, state);
  else if (state.lure.active) drawForecast(ctx, state);
  ctx.fillStyle = 'rgba(18,51,61,0.88)'; ctx.fillRect(190, 668, 730, 40);
  ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(state.message, 555, 694);
  if (state.mode === 'catch' && state.lastCatch) drawCatchCard(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
}
function drawLedgerPanel(ctx, state) {
  ctx.fillStyle = PALETTE.paper; ctx.fillRect(940, 64, 340, 656);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4; ctx.strokeRect(940, 64, 340, 656);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = 'left';
  ctx.font = 'bold 25px Georgia, serif'; ctx.fillText('CATCH LOG', 964, 102);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(state.ledger.catches + ' catches - ' + state.ledger.totalKg.toFixed(1) + ' kg', 964, 132);
  ctx.fillStyle = '#a63d2a';
  ctx.fillText('Day worth +' + state.ledger.dayCoins + ' coins', 964, 160);
  ctx.fillStyle = PALETTE.ink; ctx.font = '17px Georgia, serif';
  const shown = state.ledger.log.slice(0, 7);
  const rowGap = shown.length > 5 ? 23 : 27;
  let y = 190;
  for (const entry of shown) {
    ctx.fillText(entry.name, 964, y);
    ctx.textAlign = 'right'; ctx.fillText(entry.kg.toFixed(1) + 'kg +' + entry.coins, 1256, y); ctx.textAlign = 'left';
    y += rowGap;
  }
  if (state.ledger.log.length > shown.length) {
    const subKg = shown.reduce((sum, e) => sum + e.kg, 0);
    const subCoins = shown.reduce((sum, e) => sum + e.coins, 0);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('latest ' + shown.length + ' of ' + state.ledger.log.length + ' - subtotal ' + subKg.toFixed(1) + 'kg +' + subCoins, 964, y);
  }
  if (state.ledger.log.length === 0) ctx.fillText('No catches yet today', 964, y);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('BESTIARY ' + bestiaryFound(state.ledger) + '/12', 964, 372);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Spot: ' + state.spot.name + ' (keys 1-4)', 964, 400);
  ctx.fillText(state.spot.note, 964, 424);
  ctx.fillText('Rod Lv' + state.gear.rod + ' - Line Lv' + state.gear.line + ' - Reel Lv' + state.gear.reel, 964, 456);
  ctx.fillText('Bait Lv' + state.gear.bait + ' - Sonar Lv' + state.gear.sonar, 964, 480);
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = PALETTE.teal;
  ctx.fillText('B shop - Q/E bait - H help', 964, 522);
  ctx.fillStyle = PALETTE.ink; ctx.font = '16px Georgia, serif';
  ctx.fillText('Hold SPACE cast / reel', 964, 552);
  ctx.fillText('W/S depth - A/D drift', 964, 576);
  ctx.fillText('Press SPACE on the ! to hook', 964, 600);
}
function drawFightPanel(ctx, state) {
  const fight = state.hooked;
  const fish = fight.fish;
  ctx.fillStyle = 'rgba(255,247,230,0.96)'; ctx.fillRect(300, 78, 560, 130);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.strokeRect(300, 78, 560, 130);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = 'left';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(fish.species.name + ' ~' + fish.kg.toFixed(1) + 'kg - ' + fish.species.pattern.toUpperCase(), 322, 108);
  bar(ctx, 322, 118, 496, 18, fight.tension / 118, fight.tension > tensionCapPercent(state.gear) ? '#a63d2a' : '#3aa99e');
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = PALETTE.ink;
  ctx.fillText('TENSION ' + Math.round(fight.tension) + '% / cap ' + tensionCapPercent(state.gear) + '%', 322, 156);
  bar(ctx, 322, 162, 496, 14, fight.stamina / 100, PALETTE.gold);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('STAMINA ' + Math.round(fight.stamina) + '%', 322, 194);
}
function bar(ctx, x, y, w, h, frac, colour) {
  ctx.fillStyle = '#d8c9a8'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
function drawCharge(ctx, state) {
  ctx.fillStyle = 'rgba(255,247,230,0.95)'; ctx.fillRect(330, 92, 460, 64);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.strokeRect(330, 92, 460, 64);
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('CAST POWER ' + Math.round(state.charge) + '%', 352, 120);
  bar(ctx, 352, 128, 410, 16, state.charge / 100, PALETTE.coral);
}
function drawForecast(ctx, state) {
  const percent = biteForecastPercent(state);
  if (percent <= 0) return;
  ctx.fillStyle = 'rgba(255,247,230,0.95)'; ctx.fillRect(330, 92, 460, 52);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.strokeRect(330, 92, 460, 52);
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Bite forecast ' + percent + '% - watch for the !', 560, 125);
}
function drawCatchCard(ctx, state) {
  const caught = state.lastCatch;
  ctx.fillStyle = 'rgba(18,51,61,0.55)'; ctx.fillRect(0, 64, 940, 656);
  ctx.fillStyle = PALETTE.paper; ctx.fillRect(270, 190, 520, 300);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 6; ctx.strokeRect(270, 190, 520, 300);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillText('CATCH #' + state.ledger.catches + ' LANDED', 530, 238);
  ctx.font = 'bold 40px Georgia, serif'; ctx.fillText(caught.species.name, 530, 292);
  ctx.font = 'bold 28px Georgia, serif'; ctx.fillStyle = '#a63d2a';
  ctx.fillText(rarityName(caught.species.rarity) + ' - ' + caught.kg.toFixed(1) + ' kg', 530, 338);
  ctx.fillStyle = PALETTE.teal;
  ctx.fillText('Sold for +' + caught.coins + ' coins', 530, 382);
  ctx.fillStyle = PALETTE.ink; ctx.font = '20px Georgia, serif';
  ctx.fillText('Day: ' + state.ledger.catches + ' catches, ' + state.ledger.totalKg.toFixed(1) + ' kg, +' + state.ledger.dayCoins + ' coins', 530, 426);
  ctx.fillText('Bestiary ' + bestiaryFound(state.ledger) + '/12 - SPACE to cast again', 530, 458);
}
function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(18,51,61,0.72)'; ctx.fillRect(0, 64, 940, 656);
  ctx.fillStyle = PALETTE.paper; ctx.fillRect(150, 104, 660, 520);
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 6; ctx.strokeRect(150, 104, 660, 520);
  ctx.fillStyle = PALETTE.ink; ctx.textAlign = 'left';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillText('HARBOUR SHOP', 186, 156);
  ctx.font = 'bold 21px Georgia, serif'; ctx.fillStyle = '#a63d2a';
  ctx.fillText('Coins ' + state.coins + ' - day worth +' + state.ledger.dayCoins, 560, 156);
  let y = 206;
  UPGRADE_TRACKS.forEach((track, i) => {
    const level = state.gear[track.id];
    const cost = upgradeCost(track, level);
    ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText((i + 1) + ' ' + track.name + ' Lv' + level, 186, y);
    ctx.font = '19px Georgia, serif';
    ctx.fillText(track.effect(level) + (cost === null ? ' - MAX' : ' - next ' + cost + ' coins'), 360, y);
    y += 58;
  });
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = PALETTE.teal;
  ctx.fillText('Press 1-5 to buy - B to close - bait restocks with BAIT levels', 186, y + 22);
  ctx.fillStyle = PALETTE.ink; ctx.font = '18px Georgia, serif';
  ctx.fillText('Log: ' + state.ledger.catches + ' catches, ' + state.ledger.totalKg.toFixed(1) + ' kg today', 186, y + 58);
}
