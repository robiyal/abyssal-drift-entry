// Harbour shop: 5 upgrade tracks, ROD/LINE/REEL/BAIT/SONAR, levels 1-5, priced in coins.
export const UPGRADE_TRACKS = [
  { id: 'rod', name: 'ROD', maxLevel: 5, baseCost: 60, effect: (lv) => 'reel speed +' + (lv - 1) * 18 + '%' },
  { id: 'line', name: 'LINE', maxLevel: 5, baseCost: 55, effect: (lv) => 'tension cap ' + (70 + lv * 10) + '%' },
  { id: 'reel', name: 'REEL', maxLevel: 5, baseCost: 80, effect: (lv) => 'max depth ' + [120, 300, 520, 520, 520][lv - 1] + 'm' },
  { id: 'bait', name: 'BAIT', maxLevel: 5, baseCost: 40, effect: (lv) => '+' + lv * 3 + ' shrimp per restock' },
  { id: 'sonar', name: 'SONAR', maxLevel: 5, baseCost: 70, effect: (lv) => ['no tags', 'big fish named', 'names + depth', 'names + kg', 'full forecast'][lv - 1] },
];
export function startingGear() { return { rod: 1, line: 1, reel: 2, bait: 1, sonar: 2 }; }
export function upgradeCost(track, level) { return level >= track.maxLevel ? null : Math.round(track.baseCost * Math.pow(1.7, level - 1)); }
export function buyUpgrade(state, trackId) {
  const track = UPGRADE_TRACKS.find((t) => t.id === trackId);
  const level = state.gear[trackId];
  const cost = upgradeCost(track, level);
  if (cost === null || state.coins < cost) return false;
  state.coins -= cost;
  state.gear[trackId] += 1;
  if (trackId === 'bait') state.baitStock.shrimp += 3 + state.gear.bait * 3;
  state.banner = track.name + ' upgraded to Lv' + state.gear[trackId];
  return true;
}
export function tensionCapPercent(gear) { return 70 + gear.line * 10; }
export function reelDepthCap(gear) { return [120, 300, 520, 520, 520][gear.reel - 1]; }
