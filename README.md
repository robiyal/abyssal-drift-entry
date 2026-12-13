# ABYSSAL DRIFT — deep-sea fishing

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/robiyal/abyssal-drift-entry/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/robiyal/abyssal-drift-entry/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Fish the dark. From a lantern-lit boat you cast a glowing lure down a
cross-section of four depth zones — **SURFACE 0m, REEF 40m, TWILIGHT 120m,
ABYSS 300m** — where twelve bioluminescent species patrol, from Silver Sprat
to the mythic Crown Leviathan. Every system locks into the next: deeper
zones hold richer fish that fight harder, so catch coins buy the reel, line,
bait and sonar that let you survive down there.

## How to play

- **Hold SPACE / click** to charge a cast, release to throw the lure.
- **W/S** (or mouse) steer the lure's depth, **A/D** its drift. Fish in the
  lure's zone home in on its glow; better bait tempts rarer species.
- When a fish bites, **hold to reel, release to ease**. Tension climbs while
  reeling — past the line's cap it snaps. Easing bleeds tension but the fish
  recovers stamina and takes line back.
- Each species fights its own way: **dash** bursts, **heavy** downward pull,
  **electric** shocks that spike tension and lock the reel.
- Landed fish pay coins by weight and rarity, fill the **bestiary**, and join
  **today's log**. Press **B** for the shop: ROD (reel speed), LINE (tension
  cap), REEL (max depth 110m → 520m), BAIT (rarer bites + stock), SONAR
  (species and depth tags).

## The six interlocking systems

1. **Tension risk-reward** — reel fast and risk the snap, or ease and lose line.
2. **Species fight patterns** — calm, dash, heavy and electric, with stamina.
3. **Locked depth zones** — twilight and abyss species need reel + bait upgrades.
4. **Economy** — catches (kg × rarity) fund five upgrade tracks; bait is spent per cast.
5. **Bestiary** — 12 species with counts, record weights and completion bonuses.
6. **Sonar** — upgrades tag big fish with names, then depths, in the cross-section.

## Run it

Static files, no network, no dependencies. Serve the folder and open the game:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
the judge dossier. Screenshots are real frames the seeded autopilot reached by
playing actual casts (`?shot=casting|reeling|catch|shop&seed=7`, see
`shots.json`).

## Layout

- `game/src/species-zones.js` — zones, twelve species, baits, seeded random
- `game/src/tension-physics.js` — the hold/release fight and species patterns
- `game/src/progression-bestiary.js` — upgrades, economy, bestiary, day log
- `game/src/renderer-abyss.js` — procedural Canvas 2D art and HUD
- `game/src/abyssal-drift.js` — state machine, input, sound, autopilot
- `vendor/makefun-game.ts` — make.fun kit library, unchanged

MIT licensed. Built for the make.fun bounty
[Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).
