# GILDED TIDE — harbour fishing at dawn

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/robiyal/abyssal-drift-entry/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/robiyal/abyssal-drift-entry/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Read the bite, land the day. From a harbour pier at dawn you cast into a
cross-section of four depth zones — **SURFACE 0m, REEF 40m, TWILIGHT 120m,
ABYSS 300m** — where twelve species patrol, from Silver Sprat to the mythic
Crown Leviathan. The catch log never leaves the screen: every fish counted,
weighed and priced, so the day's worth is always visible.

## How to play

- **Hold SPACE / click** to charge a cast, release to throw. **W/S** steer
  lure depth, **A/D** drift. **Q/E** change bait (stock spent per cast).
- Fish telegraph a bite with a **!** — press SPACE inside the 0.9s window to
  hook. A bite forecast percent shows while you wait.
- **Hold to reel, release to ease.** Tension climbs past the line cap and the
  line snaps; easing bleeds tension but the fish recovers stamina.
- Species fight four ways: **calm, dash, heavy, electric** (shock spikes
  tension and locks the reel).
- **Spots and times matter:** keys 1-4 pick Old Pier, Reef Buoy, Sunken
  Wreck or Trench Gate; each catch advances the tide Dawn → Noon → Golden
  (rare bites x2) → Dusk.
- Press **B** for the harbour shop: ROD, LINE, REEL, BAIT, SONAR, five
  levels each. Deeper zones and rarer fish need the gear.

## Systems

Tension fight, bite reading, tide clock, fishing spots, bait economy,
locked depth zones, twelve-species bestiary with records, catch ledger,
sonar tags, five-track shop — each in its own named module under
`game/src/` (depth-zones, species-catalog, tide-clock, bait-box,
cast-and-lure, fish-behaviour, bite-reading, tension-fight, catch-ledger,
harbour-shop, sonar-tags, deco-sea-art, harbour-hud, harbour-sound,
run-state, gilded-tide).

## Run it

Static files, no network, no dependencies. `node serve.ts`, then open
http://localhost:8080. Screenshots are real frames the seeded autopilot
reached by playing actual casts (`?shot=cover|casting|catch|shop&seed=7`).

MIT licensed. Built for the make.fun bounty
[Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).
