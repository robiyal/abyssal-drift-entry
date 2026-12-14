// Depth zones: four locked bands, SURFACE 0m to ABYSS 300m, each gated by reel level.
export const ZONE_COUNT = 4;
export const MAX_DEPTH_METRES = 520;
export const DEPTH_ZONES = [
  { id: 'surface', name: 'SURFACE', topMetres: 0, bottomMetres: 40, reelLevel: 1, bandTop: 168, bandBottom: 292, colour: '#2e8b8b' },
  { id: 'reef', name: 'REEF', topMetres: 40, bottomMetres: 120, reelLevel: 1, bandTop: 292, bandBottom: 420, colour: '#1f6f7a' },
  { id: 'twilight', name: 'TWILIGHT', topMetres: 120, bottomMetres: 300, reelLevel: 2, bandTop: 420, bandBottom: 552, colour: '#175263' },
  { id: 'abyss', name: 'ABYSS', topMetres: 300, bottomMetres: 520, reelLevel: 3, bandTop: 552, bandBottom: 692, colour: '#0e3748' },
];
export function zoneAtDepth(metres) {
  for (const zone of DEPTH_ZONES) if (metres < zone.bottomMetres) return zone;
  return DEPTH_ZONES[ZONE_COUNT - 1];
}
export function depthToY(metres) {
  const zone = zoneAtDepth(metres);
  const span = zone.bottomMetres - zone.topMetres;
  const frac = Math.min(1, Math.max(0, (metres - zone.topMetres) / span));
  return zone.bandTop + frac * (zone.bandBottom - zone.bandTop);
}
export function yToDepth(y) {
  for (const zone of DEPTH_ZONES) {
    if (y <= zone.bandBottom) {
      const frac = Math.min(1, Math.max(0, (y - zone.bandTop) / (zone.bandBottom - zone.bandTop)));
      return zone.topMetres + frac * (zone.bottomMetres - zone.topMetres);
    }
  }
  return MAX_DEPTH_METRES;
}
export function zoneUnlocked(zone, reelLevel) { return reelLevel >= zone.reelLevel; }
