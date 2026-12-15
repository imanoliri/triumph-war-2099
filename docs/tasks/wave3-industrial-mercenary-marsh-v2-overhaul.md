# Wave 3 v2 Overhaul: Ferrum (Industrial), Vanguard (Mercenary), Vex-Mire (Toxic Marsh)

- Ticket: TRI-127; state in [local board](../BOARD.md).
- Branch: `feature/wave3-industrial-mercenary-marsh-v2-overhaul`

## Goal and user-visible outcome

Complete Wave 3 of the 14-planet v2 2.5D pixel-art and non-linear tactical overhaul across Ferrum (Industrial M1-M3), Vanguard (Mercenary M1-M3), and Vex-Mire (Toxic Marsh M1-M3):
1. Rebuild all 9 Wave 3 terrains onto `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, zero intra-planet trilogy duplicates, NW carrier `(92, 200)` clear & connected, all `support` pickups pre-gate/pre-bridge):
   - Industrial M1 (`industrial-assembly`, `BIOMES['industrial']`, `arch-compound-breach`, `flow-south-north`, `loop-outbreak-purge`)
   - Industrial M2 (`industrial-conveyor-braid`, `BIOMES['industrial']`, `arch-quadrant-vault`, `flow-split-pincer`, `loop-vault-heist`)
   - Industrial M3 (`industrial-horseshoe-foundry`, `BIOMES['industrial']`, `arch-concentric-citadel`, `flow-uturn-escape`, `loop-two-stage-boss-siege`)
   - Mercenary M1 (`mercenary-outpost`, `BIOMES['mercenary']`, `arch-canyon-outpost`, `flow-center-siege`, `loop-outbreak-purge`)
   - Mercenary M2 (`mercenary-broken-escarpment`, `BIOMES['mercenary']`, `arch-tiered-bastion`, `flow-diagonal-sw-ne`, `loop-split-front-assault`)
   - Mercenary M3 (`mercenary-landing-pincer`, `BIOMES['mercenary']`, `arch-pier-grid`, `flow-east-west-counter`, `loop-two-stage-boss-siege`)
   - Toxic Marsh M1 (`toxic-marsh`, `BIOMES['toxic_marsh']`, `arch-archipelago-bridges`, `flow-diagonal-nw-se`, `loop-outbreak-purge`)
   - Toxic Marsh M2 (`toxic-marsh-reed-fan`, `BIOMES['toxic_marsh']`, `arch-warren-atrium`, `flow-north-cqb-south`, `loop-split-front-assault`)
   - Toxic Marsh M3 (`toxic-marsh-sluice-diamonds`, `BIOMES['toxic_marsh']`, `arch-quadrant-vault`, `flow-split-pincer`, `loop-two-stage-boss-siege`)
2. Wire all v2 interactive mechanics across `src/custom-missions.js` (`powerTurrets`, `bridges`, `laserGates`, locked/unlocked `doors`, overlapped `301` breach chains + `drum`/`canister`, `floorHazards`, `telepads`, `cannons`, `flowers`, `alarmReversal`, pre-gate `support`).
3. Upgrade `tools/check-wave3-terrains.cjs` (`schemaVersion === 2` + `industrial-assembly`/`mercenary-outpost`/`toxic-marsh`), `tools/check-wave2-campaign.cjs` (Industrial & Mercenary M2/M3 profiles/breach tests), `tools/check-wave3-campaign.cjs` (`isGated`, `humanBlocked`, `bridges`, `laserGates`), M1 checks (`check-industrial-assembly.cjs`, `check-mercenary-outpost.cjs`, `check-toxic-marsh-mission.cjs`), and sync `docs/design/level-design-catalogue/`.

## Acceptance criteria

- [x] All 9 Wave 3 terrains build via `tools/pixel_terrain_engine.py` (`schemaVersion: 2`), export deterministic `terrain.png`, `collision.png`, `geometry.json`, `terrain.js` (`98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`), pass visual `terrain.png` inspection, and pass `check-wave2-terrains.cjs` + `check-wave3-terrains.cjs` with SHA256 reproducibility.
- [x] All 9 Wave 3 missions in `src/custom-missions.js` wire distinct non-linear flows, dynamic v2 mechanics (`powerTurrets`, `bridges`, `laserGates`, locked/unlocked `doors`, overlapped `301` walls + barrels, `floorHazards`, `telepads`, `cannons`, `flowers`, `alarmReversal`), pre-gate `support`, and connected `(92, 200)` NW carrier landings, synced with `docs/design/level-design-catalogue/`.
- [x] `tools/check-industrial-assembly.cjs`, `tools/check-mercenary-outpost.cjs`, `tools/check-toxic-marsh-mission.cjs`, `tools/check-wave2-terrains.cjs`, `tools/check-wave3-terrains.cjs`, `tools/check-wave2-campaign.cjs`, `tools/check-wave3-campaign.cjs`, `tools/check-custom-support.cjs`, `tools/check-rendering.cjs`, `docs/design/level-design-catalogue/check.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- `tools/check-wave3-terrains.cjs` receives the same `geom.schemaVersion === 2` branch used in Wave 1 and Wave 2 plus `industrial-assembly`, `mercenary-outpost`, and `toxic-marsh`.
- `tools/check-wave3-campaign.cjs` is upgraded with `isGated` (`laserGates`, `bridges`, locked `doors`, `bossGateTerminal`), `humanBlocked` support checks, and locked-door/301 breach verification.
- Preserve immutable original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. Write & run all 9 v2 Python builders and visually inspect every `terrain.png` via `read_file`.
2. Update `src/custom-missions.js`, `check-industrial-assembly.cjs`, `check-mercenary-outpost.cjs`, `check-toxic-marsh-mission.cjs`, `check-wave3-terrains.cjs`, `check-wave2-campaign.cjs`, `check-wave3-campaign.cjs`, and `planet-matrix.cjs`.
3. Verify full `node tools/dev.cjs test`, get `fidelity-auditor` sign-off, squash-merge, mark Done, sync GitHub Project #6.

## Verification plan

- `node tools/check-wave2-terrains.cjs`
- `node tools/check-wave3-terrains.cjs`
- `node tools/check-industrial-assembly.cjs`
- `node tools/check-mercenary-outpost.cjs`
- `node tools/check-toxic-marsh-mission.cjs`
- `node tools/check-wave2-campaign.cjs`
- `node tools/check-wave3-campaign.cjs`
- `node tools/check-custom-support.cjs`
- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-15 / 004](../journal/2026-12-15-004-wave3-industrial-mercenary-marsh-v2-overhaul.md)
