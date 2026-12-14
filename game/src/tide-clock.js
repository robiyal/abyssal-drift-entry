// Tide clock: 4 times of day, each catch advances the tide, rare-bite multiplier x1 to x2.
export const TIDE_PHASES = [
  { id: 'dawn', name: 'DAWN', rareMultiplier: 1.4, banner: 'DAWN TIDE - reef fish wake hungry' },
  { id: 'noon', name: 'NOON', rareMultiplier: 1.0, banner: 'NOON CALM - surface schools rise' },
  { id: 'golden', name: 'GOLDEN', rareMultiplier: 2.0, banner: 'GOLDEN TIDE - rare bites x2' },
  { id: 'dusk', name: 'DUSK', rareMultiplier: 1.6, banner: 'DUSK TIDE - twilight hunters stir' },
];
export const SPOTS = [
  { id: 'pier', name: 'OLD PIER', key: '1', depthCap: 120, bonusZone: 'surface', note: 'safe water, small fish' },
  { id: 'buoy', name: 'REEF BUOY', key: '2', depthCap: 300, bonusZone: 'reef', note: 'grouper and rays' },
  { id: 'wreck', name: 'SUNKEN WRECK', key: '3', depthCap: 420, bonusZone: 'twilight', note: 'squid in the rigging' },
  { id: 'trench', name: 'TRENCH GATE', key: '4', depthCap: 520, bonusZone: 'abyss', note: 'leviathan country' },
];
export function tideAt(catches) { return TIDE_PHASES[catches % TIDE_PHASES.length]; }
export function spotByKey(key) { return SPOTS.find((s) => s.key === key) || null; }
