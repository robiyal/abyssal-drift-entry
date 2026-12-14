// Bite reading: fish telegraph a bite with a tell, 0.9s hook window, forecast percent shown.
export const BITE_WINDOW_SECONDS = 0.9;
export const BITE_RANGE_PIXELS = 64;
export function nearestBiter(state) {
  if (!state.lure.active || state.hooked) return null;
  let best = null;
  for (const fish of state.fish) {
    const dx = Math.abs(fish.x - state.lure.x);
    const dy = Math.abs(fish.depth - state.lure.depth);
    if (dx < BITE_RANGE_PIXELS && dy < 34 && (!best || dx + dy < best.score)) best = { fish, score: dx + dy };
  }
  return best ? best.fish : null;
}
export function biteForecastPercent(state) {
  const fish = nearestBiter(state);
  if (!fish) return 0;
  const closeness = 1 - Math.min(1, Math.abs(fish.x - state.lure.x) / BITE_RANGE_PIXELS);
  return Math.round(35 + closeness * 60);
}
export function startBiteTell(state, fish) {
  state.bite = { fish, until: state.time + BITE_WINDOW_SECONDS };
  state.message = 'BITE! Press SPACE to hook the ' + fish.species.name;
}
