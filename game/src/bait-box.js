// Bait box: 4 baits, stock spent per cast, rare-bite bonus +0% to +90%.
export const BAIT_TYPES = [
  { id: 'crumb', name: 'Crumb', price: 2, rareBonus: 0, startStock: 12 },
  { id: 'shrimp', name: 'Glow Shrimp', price: 6, rareBonus: 0.3, startStock: 6 },
  { id: 'squid', name: 'Squid Strip', price: 12, rareBonus: 0.6, startStock: 3 },
  { id: 'pearl', name: 'Pearl Lure', price: 25, rareBonus: 0.9, startStock: 1 },
];
export function startingBaitStock() {
  const stock = {};
  for (const bait of BAIT_TYPES) stock[bait.id] = bait.startStock;
  return stock;
}
export function baitByIndex(index) { return BAIT_TYPES[((index % BAIT_TYPES.length) + BAIT_TYPES.length) % BAIT_TYPES.length]; }
export function spendBait(state) {
  const bait = baitByIndex(state.baitIndex);
  if (state.baitStock[bait.id] > 0) { state.baitStock[bait.id] -= 1; return bait; }
  state.baitIndex = 0;
  return BAIT_TYPES[0];
}
