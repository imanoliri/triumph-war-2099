# Wave 4 v2 Overhaul: Luna-IX (Airless Moon), Aetheris (Floating Habitats), Ashen (Abandoned)

- Ticket: TRI-128; state in [local board](../BOARD.md).
- Branch: `feature/wave4-moon-floating-abandoned-v2-overhaul`

## Goal and user-visible outcome

Complete Wave 4 of the 14-planet v2 2.5D pixel-art and non-linear tactical overhaul across Luna-IX (Airless Moon M1-M3), Aetheris (Floating Habitats M1-M3), and Ashen (Abandoned M1-M3):
1. Rebuild 8 terrains onto `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, zero intra-planet trilogy duplicates, NW carrier `(92, 200)` clear & connected, all `support` pickups pre-gate/pre-bridge) and enrich bespoke Abandoned M1:
   - Airless Moon M1 (`airless-moon`, `BIOMES['airless-moon']`, `arch-canyon-outpost`, `flow-center-siege`, `loop-compound-infiltration`)
   - Airless Moon M2 (`airless-moon-crater-spokes`, `BIOMES['airless-moon']`, `arch-concentric-citadel`, `flow-split-pincer`, `loop-split-front-assault`)
   - Airless Moon M3 (`airless-moon-dome-necklace`, `BIOMES['airless-moon']`, `arch-cavern-to-sanctum`, `flow-diagonal-sw-ne`, `loop-two-stage-boss-siege`)
   - Floating Habitats M1 (`floating-habitats`, `BIOMES['floating-habitats']`, `arch-archipelago-bridges`, `flow-south-north`, `loop-outbreak-purge`)
   - Floating Habitats M2 (`floating-habitats-dock-chain`, `BIOMES['floating-habitats']`, `arch-pier-grid`, `flow-east-west-counter`, `loop-vault-heist`)
   - Floating Habitats M3 (`floating-habitats-platform-rings`, `BIOMES['floating-habitats']`, `arch-concentric-citadel`, `flow-uturn-escape`, `loop-boss-fortress-defense`)
   - Abandoned M1 (`abandoned-terraces`, `enrich-bespoke`, `arch-tiered-bastion`, `flow-south-north`, `loop-outbreak-purge` — preserve immutable collision mask/geometry/PNGs, enrich mission props/doors cleanly)
   - Abandoned M2 (`abandoned-collapsed-boulevard`, `BIOMES['abandoned']`, `arch-compound-breach`, `flow-diagonal-nw-se`, `loop-compound-infiltration`)
   - Abandoned M3 (`abandoned-enclave-spokes`, `BIOMES['abandoned']`, `arch-cavern-to-sanctum`, `flow-north-cqb-south`, `loop-two-stage-boss-siege`)
2. Wire v2 dynamic mechanics across `src/custom-missions.js` (`powerTurrets`, `bridges`, `laserGates`, locked/unlocked `doors`, overlapped `301` breach chains + `drum`/`canister`, `floorHazards`, `telepads`, `cannons`, `vents`, `crystal`, `alarmReversal`, pre-gate `support`).
3. Keep `check-abandoned-terraces.cjs` contract intact (including `robot` 24px route, `17px` actor envelopes, `(150, 620)/(150, 590)` recovery lane, `(430, 390)->(510, 390)` flame lane) and `sky-sovereign` `bossAnchors` aligned with `check-wave3-campaign.cjs`; upgrade `check-wave3-terrains.cjs`, `check-airless-moon-mission.cjs`, `check-floating-habitats-mission.cjs`, `check-wave3-campaign.cjs`, and sync `docs/design/level-design-catalogue/`.

## Acceptance criteria

- [x] All 8 rebuilt Wave 4 terrains build via `tools/pixel_terrain_engine.py` (`schemaVersion: 2`), export deterministic `terrain.png`, `collision.png`, `geometry.json`, `terrain.js` (`98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`), pass visual `terrain.png` inspection, and pass `check-wave3-terrains.cjs` (plus abandoned M2/M3 checks) with SHA256 reproducibility; `abandoned-terraces` immutable geometry/mask/PNGs remain untouched.
- [x] All 9 Wave 4 missions in `src/custom-missions.js` wire distinct non-linear flows, dynamic v2 mechanics, pre-gate `support`, and connected `(92, 200)` NW carrier landings, synced with `docs/design/level-design-catalogue/`.
- [x] `tools/check-airless-moon-mission.cjs`, `tools/check-floating-habitats-mission.cjs`, `tools/check-abandoned-terrains`/`check-abandoned-terraces.cjs`, `tools/check-wave3-terrains.cjs`, `tools/check-wave3-campaign.cjs`, `tools/check-custom-support.cjs`, `tools/check-rendering.cjs`, `docs/design/level-design-catalogue/check.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- `assets/custom/abandoned-terraces/` remains `enrich-bespoke`: mission props/doors added carefully outside `check-abandoned-terraces.cjs` clear lanes without altering `geometry.json`, `collision.png`, `terrain.png`, or `terrain.js`.
- `tools/check-wave3-terrains.cjs` adds `airless-moon` and `floating-habitats` (full 10-terrain Wave 3+4 rebuild verification) while checking `schemaVersion: 2` determinism for all 8 rebuilt Wave 4 terrains.
- Preserve immutable original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. Write & run all 8 Wave 4 v2 Python builders and visually inspect every `terrain.png` via `read_file`.
2. Update `src/custom-missions.js`, `tools/check-wave3-terrains.cjs`, `tools/check-airless-moon-mission.cjs`, `tools/check-floating-habitats-mission.cjs`, `tools/check-wave3-campaign.cjs`, and `planet-matrix.cjs`.
3. Run full `node tools/dev.cjs test`, get `fidelity-auditor` sign-off, squash-merge, mark Done, sync GitHub Project #6.

## Verification plan

- `node tools/check-wave3-terrains.cjs`
- `node tools/check-airless-moon-mission.cjs`
- `node tools/check-floating-habitats-mission.cjs`
- `node tools/check-abandoned-terraces.cjs`
- `node tools/check-wave3-campaign.cjs`
- `node tools/check-custom-support.cjs`
- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/dev.cjs test`

## Sessions
- [2026-12-15 / 005](../journal/2026-12-15-005-wave4-moon-floating-abandoned-v2-overhaul.md)
