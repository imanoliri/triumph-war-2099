# Wave 2 v2 Overhaul: Aurelia (Capital), Pelagos (Maritime), Umbra (Undercity)

- Ticket: TRI-126; state in [local board](../BOARD.md).
- Branch: `feature/wave2-capital-maritime-undercity-v2-overhaul`

## Goal and user-visible outcome

Complete Wave 2 of the 14-planet v2 2.5D pixel-art and non-linear tactical overhaul across Aurelia (Capital), Pelagos (Maritime), and Umbra (Undercity):
1. Preserve immutable terrain masks/PNGs for `district-twelve` (Capital M1) and `harbor-watch` (Maritime M1) while enriching both missions (`enrich-bespoke`) with automated guardhouse/warehouse doors (`locked: false`), mountable plasma cannons, energized plaza/seawall power turrets (`powerTurrets`), tactical barrels/canisters, and tactical pickups (`assets/custom/district-twelve/runtime-contract.json` synced; `tools/check-custom-support.cjs` explicitly stripping/asserting only the exact added fields on `custom-maritime-harbor-watch`).
2. Rebuild all 7 remaining Wave 2 terrains onto `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, 0 intra-planet trilogy flow/archetype/loop duplicates):
   - Capital M2 (`capital-courtyard-succession`, `BIOMES['capital']`, `flow-north-cqb-south`, `arch-quadrant-vault`, `loop-vault-heist`)
   - Capital M3 (`capital-transit-loop`, `BIOMES['capital']`, `flow-uturn-escape`, `arch-concentric-citadel`, `loop-boss-fortress-defense`)
   - Maritime M2 (`maritime-breakwater-crescent`, `BIOMES['maritime']`, `flow-diagonal-nw-se`, `arch-archipelago-bridges`, `loop-split-front-assault`)
   - Maritime M3 (`maritime-twin-basins`, `BIOMES['maritime']`, `flow-split-pincer`, `arch-quadrant-vault`, `loop-two-stage-boss-siege`)
   - Undercity M1 (`undercity-tunnels`, `BIOMES['undercity']`, `flow-east-west-counter`, `arch-warren-atrium`, `loop-compound-infiltration`)
   - Undercity M2 (`undercity-service-ladder`, `BIOMES['undercity']`, `flow-south-north`, `arch-tiered-bastion`, `loop-split-front-assault`)
   - Undercity M3 (`undercity-fan-galleries`, `BIOMES['undercity']`, `flow-center-siege`, `arch-cavern-to-sanctum`, `loop-two-stage-boss-siege`)
3. Wire all v2 interactive mechanics across `src/custom-missions.js` and `src/campaign-menu-data.js`, keeping NW carrier drop `(92, 200)` clear & connected on all `baseMapIndex: 7` maps and all `support` eagles strictly pre-gate/pre-bridge.

## Acceptance criteria

- [x] All 7 rebuilt terrains (`capital-courtyard-succession`, `capital-transit-loop`, `maritime-breakwater-crescent`, `maritime-twin-basins`, `undercity-tunnels`, `undercity-service-ladder`, `undercity-fan-galleries`) build via `tools/pixel_terrain_engine.py` (`schemaVersion: 2`), pass visual `terrain.png` inspection, pass `check-wave1-terrains.cjs` (for Undercity M2/M3) and `check-wave2-terrains.cjs` (`schemaVersion === 2` + SHA256 reproducibility).
- [x] `district-twelve` and `harbor-watch` are enriched cleanly without breaking `manifest.json` terrain/mask hashes; `assets/custom/district-twelve/runtime-contract.json` is updated and `tools/check-custom-support.cjs` passes while verifying all `69e4f9af` invariants.
- [x] All 9 Wave 2 missions wire bespoke non-linear flows, dynamic mechanics (`powerTurrets`, `bridges`, `laserGates`, `doors`, `alarmReversal`, `crystal`, `floorHazards`, `telepads`, overlapped `301` wall breach chains, `cannons`, `vents`), pre-gate `support`, and connected `(92, 200)` NW carrier drops, with `docs/design/level-design-catalogue/` synced and green.
- [x] `tools/check-district-twelve.cjs`, `tools/check-harbor-watch.cjs`, `tools/check-undercity-tunnels.cjs`, `tools/check-wave1-terrains.cjs`, `tools/check-wave2-terrains.cjs`, `tools/check-wave2-campaign.cjs`, `tools/check-custom-support.cjs`, `tools/check-campaign-menu.cjs`, `tools/check-rendering.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- `tools/check-wave2-terrains.cjs` receives the same `geom.schemaVersion === 2` validation branch used in `tools/check-wave1-terrains.cjs`.
- `tools/check-wave2-campaign.cjs` is upgraded with `isGated` (`laserGates`, `bridges`, locked `doors`), `powerTurrets`, `alarmReversal`, and `humanBlocked` support checks matching `check-wave1-campaign.cjs`.
- Preserve all immutable original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. Build all 7 v2 Python terrain scripts via `tools/pixel_terrain_engine.py` and visually inspect every `terrain.png`.
2. Enrich `district-twelve` and `harbor-watch`, rewire Capital M2/M3, Maritime M2/M3, Undercity M1/M2/M3 in `src/custom-missions.js` and `src/campaign-menu-data.js`.
3. Update `runtime-contract.json`, `check-custom-support.cjs`, `check-wave2-terrains.cjs`, `check-wave2-campaign.cjs`, `check-undercity-tunnels.cjs`, and `planet-matrix.cjs`.
4. Verify full suite (`node tools/dev.cjs test`), get `fidelity-auditor` sign-off, squash-merge, mark Done, sync GitHub Project #6.

## Verification plan

- `node tools/check-wave1-terrains.cjs`
- `node tools/check-wave2-terrains.cjs`
- `node tools/check-wave2-campaign.cjs`
- `node tools/check-district-twelve.cjs`
- `node tools/check-harbor-watch.cjs`
- `node tools/check-undercity-tunnels.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/check-campaign-menu.cjs`
- `node tools/check-rendering.cjs`
- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-15 / 003](../journal/2026-12-15-003-wave2-capital-maritime-undercity-v2-overhaul.md)
