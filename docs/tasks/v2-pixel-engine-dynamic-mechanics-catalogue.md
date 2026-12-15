# v2 2.5D Pixel-Art Terrain Engine, Dynamic Map Mechanics & Catalogue v2

- Ticket: TRI-124; state in [local board](../BOARD.md).
- Branch: `feature/v2-pixel-engine-dynamic-mechanics-catalogue`

## Goal and user-visible outcome

Promote the deterministic `512x384` to `1024x768` 2.5D pixel-art terrain engine into `tools/pixel_terrain_engine.py` with all 14 planet biome palettes, extend `src/map-elements.js` + `game.js` with Dynamic Energy Bridges (`bridges`), Power-Node Auto-Turrets (`powerTurrets`), Core-Grab Alarm Reversal (`alarmReversal`), and Chained Destructible Breaches (enemy-only barrel explosions breaching adjacent `301` walls), and upgrade `docs/design/level-design-catalogue/` to v2 with 8 non-linear directional flows and the 4 new mechanics across the 40-mission planet matrix.

## Acceptance criteria

- [x] `tools/pixel_terrain_engine.py` implements all 14 planet biome palettes (`volcanic`, `jungle`, `snow`, `capital`, `maritime`, `undercity`, `industrial`, `mercenary`, `toxic-marsh`, `airless-moon`, `floating-habitats`, `abandoned`, `orbital`, `desert`), `export_terrain(...)` producing deterministic `1024x768` `terrain.png`, binary `collision.png`, exact `98,304`-byte LSB-first `terrain.js`, `geometry.json` (`schemaVersion: 2`), solid `y < 32` HUD strip, and `18px` `clearCheckpoints` verification.
- [x] `src/map-elements.js` + `game.js` implement `bridges` (blocks when inactive, terminal activation updates `navigationRevision` and draws glowing bridge deck), `powerTurrets` (offline until linked terminal activates, fires plasma bolts at visible aliens in range), `alarmReversal` (triggers once on crystal/terminal/proximity, unlocks doors/gates/bridges, spawns finite pursuit wave, draws corner alert brackets), and chained barrel-to-wall (`301`) demolition while keeping friendlies 100% immune to barrel blast/fire and preserving `tools/check-rendering.cjs` zero-draw early-return baseline.
- [x] `docs/design/level-design-catalogue/` (`patterns.cjs`, `planet-matrix.cjs`, `build.cjs`, `template.html`, `check.cjs`, `README.md`, `catalogue.json`, `catalogue.html`) is upgraded to v2 with 8 non-linear `flow-*` patterns, the 4 new `elem-*` mechanics, zero intra-planet trilogy flow/archetype/loop duplicates across all 40 missions, and `check.cjs` passes.
- [x] `tools/check-map-elements.cjs` includes real Node VM tests for bridges, powerTurrets, alarmReversal, and chained barrel-to-wall breach; `tools/check-rendering.cjs`, `tools/check-recreation.cjs`, `tools/check-custom-support.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- Approved 2026-12-15: User approved the v2 2.5D pixel-art bar, non-linear flows, dynamic mechanics, and full 14-planet rollout ("This is much better! Continue with all!").
- Extend existing `src/map-elements.js` (no new `<script>` tag needed) and preserve `tools/check-rendering.cjs` early-return guard BEFORE `ctx.save()`.
- Preserve immutable original assets (`assets/images/*` 995, `assets/maps/*` 9, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. Director / Engineer: Promote and expand `tools/pixel_terrain_engine.py` (14 biome palettes + helpers) and implement `bridges`, `powerTurrets`, `alarmReversal`, and chained barrel-to-wall demolition in `src/map-elements.js`, `game.js`, and `tools/check-map-elements.cjs`.
2. `tactical-designer`: Upgrade `docs/design/level-design-catalogue/` to v2 (`flows`, new `elements`, v2 `planet-matrix.cjs`, `build.cjs`, `template.html`, `check.cjs`, `README.md`, regenerated `catalogue.json` & `catalogue.html`).
3. Audit (`fidelity-auditor` + director checks), full `node tools/dev.cjs test`, squash-merge to `main`, `board.cjs move TRI-124 Done`, and `node tools/github-project.cjs`.

## Verification plan

- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/check-map-elements.cjs`
- `node tools/check-rendering.cjs`
- `node tools/check-recreation.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-15 / 001](../journal/2026-12-15-001-v2-pixel-engine-dynamic-mechanics-catalogue.md)
