// Sonar tags: level 2 names big fish, level 3 adds depth, level 4 adds weight, level 5 forecast.
export function sonarTagFor(state, fish) {
  const level = state.gear.sonar;
  if (level < 2 || fish.kg < 6) return '';
  let tag = fish.species.name;
  if (level >= 3) tag += ' ' + Math.round(fish.depth) + 'm';
  if (level >= 4) tag += ' ' + fish.kg.toFixed(1) + 'kg';
  return tag;
}
export function sonarForecastLine(state, percent) {
  if (state.gear.sonar < 5 || percent <= 0) return '';
  return 'SONAR bite forecast ' + percent + '%';
}
