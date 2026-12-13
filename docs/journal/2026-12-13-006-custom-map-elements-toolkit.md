# 2026-12-13 / 006 — custom-map-elements-toolkit

- Task: [custom-map-elements-toolkit](../tasks/custom-map-elements-toolkit.md)
- Date: 2026-12-13 (Europe/Berlin); session 006 across all features that day
- Branch: `feature/custom-map-elements-toolkit`
- Starting commit: `d4f63c5bd7f3c5a6e5594552750191d0c73e8ee3`
- Status: review

## Starting context

Starting at `d4f63c5bd7f3c5a6e5594552750191d0c73e8ee3` on isolated branch `feature/custom-map-elements-toolkit`. Custom missions could only use terminals, support/weapon pickups, and volcanic thermal hazards; declarative doors, props (`canister`/`drum`/`wall`), cannons, flowers/growplants, crystal, full `m.pickups`, `laserGates`, `telepads`, and `floorHazards` (`cryo`/`acid`/`slag`) were not yet unlocked via a shared module.

## Work performed

- Created `src/map-elements.js` (`window.TriumphMapElements`, zero-dependency IIFE with zero `document.` or `Math.random(` calls):
  - `initialize(s, m, { original, sourceRules })` declaratively initializes `s.doors` (exact hotspot offsets, fallback 30x23), `s.props` (`canister:70`, `drum:71`, `wall:301`), `s.cannons` (`object:341`), `s.flowers` (`[x,y]` or `{x,y,object}`, default `108`), `s.crystal` (default `hp: sourceRules?.crystalHealth || 7`, `object: 547`), `s.pickups` (merging `m.support`, `m.weapons`, `m.pickups` with default object lookup), `s.laserGates`, `s.telepads` (`lastWarpAt: -10`), and `s.floorHazards` (`cryo`, `acid`, `slag` with phase/timer defaults). Preserves `s.doors`/`s.props`/`s.cannons` on legacy non-terrain custom missions (`custom-flash-silent-return`) when omitted.
  - `blocksPoint(s, x, y)` blocks active `s.laserGates` with 2px padding; `revision(s)` encodes active gate flags for `navigationRevision()`.
  - `onTerminalActivated(s, terminal, { sound, burst })` unlocks custom doors matching `terminal.unlocksDoors` or `d.terminalKey === terminal.key`, and drops linked `s.laserGates` with cyan bursts + `sound(46, 0.4)`.
  - `speedMultiplier(s, u)` applies `slowFactor ?? 0.58` (`0.85` for `winter-gunner` / `snow-sniper`) to ground units (`u.type !== 'air' && !u.jetpack?.leap`) inside active `cryo` zones.
  - `update(s, dt, { damage, sound, burst, blocked, dist })` steps interactive paired telepads (warp, 2.5s unit cooldown, 0.4s pad cooldown, 14px unblocked fallback, excluding `air`, `convoy-crawler`, `combat-drone`, and cannon occupants), `acid` periodic ground damage (`acidTimer`), and `slag` `cooldown -> warning -> active` cycle with terminal disarm.
  - `draw(ctx, s, { sprite })` distinguishes interactive telepads from `ORIGINAL_SUPPORT` spawner pads and returns immediately BEFORE `ctx.save()` or any context property writes when no `floorHazards`, interactive `telepads`, or `laserGates` exist.
- Wired `TriumphMapElements` into `game.js` (`loadCustomMission`, `interact`, `blocked` guarded by `s.laserGates?.length`, `navigationRevision`, `moveUnit`, `update` + `protectCrystal` defeat check), `src/missions.js` (optional `protectCrystal`, `purgeGrowplants`, `bossGateTerminal` objective clauses with unchanged existing labels), and `src/rendering.js`.
- Registered `src/map-elements.js` in `index.html`, `tools/check-recreation.cjs`, `tools/check-project.cjs` (preceding `game.js`, `src/combat.js`, `src/orders.js`, `src/rendering.js`), and added `'check-map-elements.cjs'` to `tools/dev.cjs`.
- Added `tools/check-map-elements.cjs` testing all unlocked existing elements, all 3 new mechanics, rendering early-return on baseline/untouched missions, and untouched custom mission isolation in the real `game.js` Node VM.

## Chronological log

- 2026-12-13: Read task/journal/skills and inspected `game.js`, `src/missions.js`, `src/rendering.js`, `src/volcanic-hazards.js`, `src/orders.js`, `src/projectiles.js`, `src/support-lifecycle.js`, and test harnesses. Discovered original Map 7 `ORIGINAL_SUPPORT` spawner pads in `s.telepads` and guarded `TriumphMapElements` telepad filtering on `id`/`targetId`/`lastWarpAt` so baseline rendering remains byte-identical.
- 2026-12-13: Implemented `src/map-elements.js`, wired `game.js`/`src/missions.js`/`src/rendering.js`/`index.html`/`tools/*`, and authored `tools/check-map-elements.cjs`.
- 2026-12-13: Guarded `blocked()` in `game.js` with `s.laserGates?.length` so tight `4.4M`-call desert rider footprint sweeps incur zero cross-module overhead when no laser gates are present.
- 2026-12-13: Verified targeted suites (`check-map-elements.cjs`, `check-rendering.cjs`, `check-project.cjs`, `check-recreation.cjs`, `check-custom-support.cjs`) and full `node tools/dev.cjs test` (144 scripts syntax-checked, all 65 test scripts passed).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-map-elements.cjs` | Passed | Verified doors, breakable walls, enemy-only barrels, 16-dir cannons, growplants, crystal, pickups, laserGates, paired telepads, cryo/acid/slag hazards, and early-return draw guard in Node VM. |
| `node tools/check-rendering.cjs` | Passed | 30 main, 64 heading/animation, 4 explicit-frame, and 3 expected sprite comparisons byte-identical against baseline `game.js`. |
| `node tools/check-project.cjs` | Passed | Verified runtime script references/load order, docs, and unchanged 995 sprites / 9 maps / 76 audio assets. |
| `node tools/check-recreation.cjs` | Passed | All 9 original mission/campaign/AI/support/specialist VM regressions passed. |
| `node tools/check-custom-support.cjs` | Passed | All custom mission support/difficulty/route/restart checks passed. |
| `node tools/dev.cjs test` | Passed | Syntax checked 144 scripts; all test suites in `tools/dev.cjs` exited with code 0 (`19m0s`). |
| Live browser playtest | Not run | Browser rendering and live audio playback remain unverified in headless Node VM. |

## Unresolved issues and risks

- Live browser rendering and audible SFX/music playback were not exercised (Node VM only).
- `node tools/check-map-elements.cjs` exercises the toolkit via a synthetic custom mission spec inside the real `game.js` VM; no shipped campaign mission in `src/custom-missions.js` was modified (by design, deferred to TRI-123).

## Next action / handoff

- Ready for Director review and squash-integration of `feature/custom-map-elements-toolkit` into `main`.
- Reviewer should verify `src/map-elements.js`, `game.js`, `src/missions.js`, `src/rendering.js`, `index.html`, `tools/check-map-elements.cjs`, and clean `git status`.
