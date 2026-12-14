// Species catalog: 12 species, 3 per zone, rarity Common to Mythic, 4 fight patterns.
export const SPECIES_COUNT = 12;
export const RARITY_TIERS = ['Common', 'Uncommon', 'Rare', 'Epic', 'Mythic'];
export const FIGHT_PATTERNS = ['calm', 'dash', 'heavy', 'electric'];
export const SPECIES_CATALOG = [
  { id: 'sprat', name: 'Silver Sprat', zone: 'surface', rarity: 0, pattern: 'calm', minKg: 0.4, maxKg: 1.6, coinsPerKg: 6, shape: 'round', colour: '#e8dcc0', accent: '#c96f4a' },
  { id: 'mackerel', name: 'Copper Mackerel', zone: 'surface', rarity: 1, pattern: 'dash', minKg: 1.2, maxKg: 3.8, coinsPerKg: 9, shape: 'long', colour: '#d98e4a', accent: '#175263' },
  { id: 'sunfish', name: 'Golden Sunfish', zone: 'surface', rarity: 2, pattern: 'heavy', minKg: 4, maxKg: 11, coinsPerKg: 13, shape: 'disc', colour: '#e9b44c', accent: '#a63d2a' },
  { id: 'parrot', name: 'Teal Parrotfish', zone: 'reef', rarity: 1, pattern: 'calm', minKg: 1.5, maxKg: 4.5, coinsPerKg: 11, shape: 'round', colour: '#3aa99e', accent: '#e9b44c' },
  { id: 'grouper', name: 'Coral Grouper', zone: 'reef', rarity: 2, pattern: 'heavy', minKg: 5, maxKg: 14, coinsPerKg: 15, shape: 'round', colour: '#c96f4a', accent: '#f2e3c6' },
  { id: 'ray', name: 'Harbour Ray', zone: 'reef', rarity: 3, pattern: 'dash', minKg: 7, maxKg: 19, coinsPerKg: 20, shape: 'ray', colour: '#7a6aa8', accent: '#e9b44c' },
  { id: 'squid', name: 'Lantern Squid', zone: 'twilight', rarity: 2, pattern: 'dash', minKg: 3, maxKg: 9, coinsPerKg: 18, shape: 'squid', colour: '#e07a5f', accent: '#f2e3c6' },
  { id: 'oarfish', name: 'Ribbon Oarfish', zone: 'twilight', rarity: 3, pattern: 'electric', minKg: 9, maxKg: 24, coinsPerKg: 24, shape: 'eel', colour: '#c9c3e8', accent: '#a63d2a' },
  { id: 'angler', name: 'Brass Angler', zone: 'twilight', rarity: 3, pattern: 'heavy', minKg: 8, maxKg: 21, coinsPerKg: 26, shape: 'round', colour: '#8a6d3b', accent: '#ffe9a8' },
  { id: 'vampire', name: 'Vampire Squid', zone: 'abyss', rarity: 3, pattern: 'electric', minKg: 6, maxKg: 16, coinsPerKg: 30, shape: 'squid', colour: '#a63d2a', accent: '#f2e3c6' },
  { id: 'gulper', name: 'Gulper Eel', zone: 'abyss', rarity: 3, pattern: 'heavy', minKg: 12, maxKg: 31, coinsPerKg: 32, shape: 'eel', colour: '#3d405b', accent: '#81b29a' },
  { id: 'leviathan', name: 'Crown Leviathan', zone: 'abyss', rarity: 4, pattern: 'electric', minKg: 26, maxKg: 58, coinsPerKg: 45, shape: 'long', colour: '#e9b44c', accent: '#a63d2a' },
];
export function speciesInZone(zoneId) { return SPECIES_CATALOG.filter((s) => s.zone === zoneId); }
export function rarityName(tier) { return RARITY_TIERS[tier]; }
export function catchValueCoins(species, kg) { return Math.round(kg * species.coinsPerKg * (1 + species.rarity * 0.35)); }
