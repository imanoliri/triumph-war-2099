# Wave 1 v2 Overhaul: Cryon (Snow art), Ignis (Volcanic M1-M3), Verdantia (Jungle M1-M3)

- Ticket: TRI-125; state in [local board](../BOARD.md).
- Branch: `feature/wave1-cryon-ignis-verdantia-v2-overhaul`

## Goal and user-visible outcome

Complete Wave 1 of the 14-planet v2 2.5D pixel-art and non-linear tactical overhaul:
1. Upgrade Cryon (Snow) M2 (`snow-glacier-fork`) and M3 (`snow-ice-teeth`) art onto `tools/pixel_terrain_engine.py` (`BIOMES['snow']`, `schemaVersion: 2`) while preserving all TRI-123 `check-pilot-snow-trilogy.cjs` hotspots/clearances.
2. Rebuild all 3 Ignis (Volcanic) terrains (`volcanic-forge`, `volcanic-fissure-bridges`, `volcanic-quarry-trident`) and all 3 Verdantia (Jungle) terrains (`jungle-canopy`, `jungle-ruin-spiral`, `jungle-three-clearings`) from legacy `render_v2_mockups.py` showcase designs onto `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, distinct non-linear flows: `flow-center-siege`, `flow-split-pincer`, `flow-south-north`, `flow-diagonal-sw-ne`, `flow-uturn-escape`, `flow-north-cqb-south`).
3. Wire v2 dynamic mechanics (`bridges`, `powerTurrets`, `alarmReversal`, barrel-to-wall breach chains, `doors`, `laserGates`, `telepads`, `floorHazards`, `cannons`, `flowers`, `crystal`, pre-gate `support` eagles & tactical `pickups`) across Ignis M1-M3 and Verdantia M1-M3 in `src/custom-missions.js` and `src/campaign-menu-data.js`, and update `tools/check-wave1-terrains.cjs`, `tools/check-wave1-campaign.cjs`, `tools/check-volcanic-forge.cjs`, `tools/check-jungle-canopy.cjs`, and `tools/check-pilot-snow-trilogy.cjs`.

## Acceptance criteria

- [x] `tools/build-snow-glacier-fork.py` and `tools/build-snow-ice-teeth.py` render via `tools/pixel_terrain_engine.py` (`BIOMES['snow']`, `512x384` -> `1024x768`) with visually honest 2.5D masonry bulkheads and 3/4 ice cliffs, keeping `tools/check-pilot-snow-trilogy.cjs` and `tools/check-wave1-terrains.cjs` green.
- [x] All 6 Ignis (`volcanic-forge`, `volcanic-fissure-bridges`, `volcanic-quarry-trident`) and Verdantia (`jungle-canopy`, `jungle-ruin-spiral`, `jungle-three-clearings`) builders use `tools/pixel_terrain_engine.py` (`schemaVersion: 2`), export deterministic `terrain.png`, `collision.png`, `geometry.json`, and `98,304`-byte LSB `terrain.js`, and pass visual inspection + `check-wave1-terrains.cjs`.
- [x] `src/custom-missions.js` & `src/campaign-menu-data.js` implement distinct non-linear flows and v2 interactive mechanics across Ignis M1-M3 and Verdantia M1-M3 (all `support` eagles strictly pre-gate; split-squad deployment on `volcanic-fissure-bridges`; power bridge & auto-turrets; alarm reversal in `jungle-ruin-spiral`; CQB-to-glade in `jungle-three-clearings`), with updated `docs/design/level-design-catalogue/` checks green.
- [x] `tools/check-wave1-terrains.cjs`, `tools/check-wave1-campaign.cjs`, `tools/check-volcanic-forge.cjs`, `tools/check-jungle-canopy.cjs`, `tools/check-pilot-snow-trilogy.cjs`, `tools/check-custom-support.cjs`, `tools/check-map-elements.cjs`, `tools/check-rendering.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- Keep `whiteout-signal` (Snow M1) mask untouched per `enrich-bespoke` contract.
- Rebuild Volcanic M1-M3 and Jungle M1-M3 onto `schemaVersion: 2` using the approved v2 2.5D showcase compositions from `render_v2_mockups.py`.
- Keep all `troops`/`air`/`tank` support pickups on the pre-gate/reachable staging side of Commander 0 so physical routing in `check-custom-support.cjs` stays clean.
- Preserve immutable original assets (`assets/images/*` 995, `assets/maps/*` 9, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. `map-sprite-artist` / Python builders: upgrade Snow M2/M3 and build Volcanic M1-M3 & Jungle M1-M3 using `tools/pixel_terrain_engine.py`, inspect all 8 generated `terrain.png`s with `read_file`.
2. `gameplay-engineer`: wire Volcanic M1-M3 & Jungle M1-M3 in `src/custom-missions.js` and `src/campaign-menu-data.js`, update `tools/check-wave1-terrains.cjs`, `tools/check-wave1-campaign.cjs`, `tools/check-volcanic-forge.cjs`, and `tools/check-jungle-canopy.cjs` (plus `catalogue` if `flowId`s/notes sync).
3. Audit (`fidelity-auditor` + director checks), full `node tools/dev.cjs test`, squash-merge to `main`, `board.cjs move TRI-125 Done`, `node tools/github-project.cjs`.

## Verification plan

- `node tools/check-wave1-terrains.cjs`
- `node tools/check-wave1-campaign.cjs`
- `node tools/check-pilot-snow-trilogy.cjs`
- `node tools/check-volcanic-forge.cjs`
- `node tools/check-jungle-canopy.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/check-rendering.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-15 / 002](../journal/2026-12-15-002-wave1-cryon-ignis-verdantia-v2-overhaul.md)
