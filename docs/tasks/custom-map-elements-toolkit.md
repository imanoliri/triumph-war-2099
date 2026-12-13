# Custom Mission Interactive Level Toolkit

- Ticket: TRI-122; state in [local board](../BOARD.md).
- Branch: `feature/custom-map-elements-toolkit`

## Goal and user-visible outcome

Unlock the engine's interactive map-element toolkit (`doors`, `props` [canisters, drums, breakable walls], `cannons`, `flowers`/growplants, `crystal`, full `pickups`) for custom missions and add 3 new interactive mechanics (`laserGates`, `telepads`, `floorHazards` [cryo/acid/slag]) via a new `src/map-elements.js` module wired cleanly into `game.js`, `src/missions.js`, `src/rendering.js`, and `index.html`, with zero regression to the 9 original missions or untouched custom missions.

## Acceptance criteria

- [x] `src/map-elements.js` (`window.TriumphMapElements`, zero-dependency IIFE) implements `initialize(s, m, helpers)`, `blocksPoint(s, x, y)`, `revision(s)`, `onTerminalActivated(s, terminal, helpers)`, `speedMultiplier(s, u)`, `update(s, dt, helpers)`, and `draw(ctx, s, helpers)`.
- [x] `loadCustomMission()` in `game.js` initializes declarative `m.doors`, `m.props` (`canister`/`drum`/`wall` with enemy-only barrel damage preserved), `m.cannons`, `m.flowers`, `m.crystal`, `m.pickups`, `m.laserGates`, `m.telepads`, and `m.floorHazards`, leaving arrays empty/null when absent so existing custom missions stay unchanged.
- [x] `interact()` in `game.js` unlocks custom terminal-linked doors (`unlocksDoors` / `terminalKey`) and drops linked `s.laserGates`, updating `navigationRevision()` immediately.
- [x] `blocked()`, `navigationRevision()`, `moveUnit()`, `update()` in `game.js` integrate `TriumphMapElements` cleanly; `src/missions.js` supports optional `protectCrystal`, `purgeGrowplants`, and `bossGateTerminal` objective clauses without altering any existing mission labels.
- [x] `src/rendering.js` calls `TriumphMapElements.draw(ctx, s, { sprite })`, and `TriumphMapElements.draw` early-returns BEFORE any `ctx.save()` or property setter when `floorHazards`, `telepads`, and `laserGates` are empty so `tools/check-rendering.cjs` stays 100% byte-identical.
- [x] `index.html`, `tools/check-recreation.cjs`, `tools/check-project.cjs`, and `tools/dev.cjs` register `src/map-elements.js` before `game.js`, `src/combat.js`, `src/orders.js`, and `src/rendering.js`.
- [x] `tools/check-map-elements.cjs` proves all unlocked existing elements (doors, breakable walls, enemy-only barrels, 16-dir cannons, growplants, crystal, diverse pickups) and all 3 new mechanics (laser gate block/drop/navigationRevision, paired telepad warp+cooldown+fallback+air/crawler/drone exclusion, cryo/acid/slag floor hazards) in full production Node VM.
- [x] `node tools/check-map-elements.cjs`, `node tools/check-rendering.cjs`, `node tools/check-project.cjs`, `node tools/check-recreation.cjs`, and `node tools/check-custom-support.cjs` all pass; recovered original assets remain untouched.

## Scope and decisions

- Approved 2026-12-13: unlock existing engine toolkit + add `laserGates`, `telepads`, and `floorHazards` (`cryo`/`acid`/`slag`).
- Preserve enemy-only barrel damage, asymmetric aiming rules, German QWERTZ physical-key bindings, and immutable original assets.
- Exclusions: do not modify existing custom mission layouts or `assets/custom/` terrains in TRI-122 (pilot Snow overhaul belongs to TRI-123).

## Implementation plan

1. Create `src/map-elements.js` with clean modular helpers and `check-rendering.cjs`-safe early-return draw guard.
2. Register `src/map-elements.js` in `index.html`, `tools/check-recreation.cjs`, `tools/check-project.cjs`, and `tools/dev.cjs`.
3. Wire `TriumphMapElements` hooks into `game.js`, `src/missions.js`, and `src/rendering.js`.
4. Author `tools/check-map-elements.cjs` and run all targeted suites + `node tools/dev.cjs test`.

## Verification plan

- `node tools/check-map-elements.cjs`
- `node tools/check-rendering.cjs`
- `node tools/check-project.cjs`
- `node tools/check-recreation.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-13 / 006](../journal/2026-12-13-006-custom-map-elements-toolkit.md)
