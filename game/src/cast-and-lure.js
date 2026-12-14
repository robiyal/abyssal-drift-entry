// Cast and lure: charge power 0-100 sets distance, W/S steer depth, A/D drift, gear caps depth.
import { reelDepthCap } from './harbour-shop.js';
import { spendBait } from './bait-box.js';
export const ROD_TIP = { x: 252, y: 128 };
export function releaseCast(state) {
  const bait = spendBait(state);
  state.castCount += 1;
  state.lure.active = true;
  state.lure.x = 360 + state.charge * 5.2;
  state.lure.depth = 6;
  state.mode = 'lure';
  state.message = 'Cast with ' + bait.name + ' - W/S steer the lure down';
  state.splash = 1;
}
export function updateLure(state, dt, keys) {
  if (!state.lure.active || state.hooked) return;
  const cap = Math.min(state.spot.depthCap, reelDepthCap(state.gear));
  if (keys.w) state.lure.depth -= 68 * dt;
  if (keys.s) state.lure.depth += 82 * dt;
  if (!keys.w && !keys.s) state.lure.depth += 16 * dt;
  if (keys.a) state.lure.x -= 150 * dt;
  if (keys.d) state.lure.x += 150 * dt;
  state.lure.depth = Math.max(2, Math.min(cap, state.lure.depth));
  state.lure.x = Math.max(285, Math.min(845, state.lure.x));
}
export function depthCapFor(state) { return Math.min(state.spot.depthCap, reelDepthCap(state.gear)); }
