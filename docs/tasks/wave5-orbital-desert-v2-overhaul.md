# Wave 5 v2 Overhaul: Station-Sigma (Orbital Scrapyard) & Khora Prime (Desert Variant B)

- Ticket: TRI-129; state in [local board](../BOARD.md).
- Branch: `feature/wave5-orbital-desert-v2-overhaul`

## Goal and user-visible outcome

Complete Wave 5 (final wave) of the 14-planet v2 2.5D pixel-art and non-linear tactical overhaul across Station-Sigma (Orbital Scrapyard M1-M3) and Khora Prime (Beneath the Dunes Proposal B), plus project documentation sync:
1. Rebuild 3 terrains onto `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, `98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`, deterministic SHA256):
   - Orbital M2 (`orbital-boarding-zigzag`, `BIOMES['orbital']`, `base_solid=True`, `arch-quadrant-vault`, `flow-uturn-escape`, `loop-vault-heist`)
   - Orbital M3 (`orbital-parallel-derelicts`, `BIOMES['orbital']`, `base_solid=True`, `arch-archipelago-bridges`, `flow-split-pincer`, `loop-two-stage-boss-siege`)
   - Desert Variant B (`beneath-dunes-variant-b`, `BIOMES['desert']`, reading `docs/planning/campaigns/maps/beneath-dunes/geometry.json` `maps[1].routes` and carving `>=52px`-radius sandstone canyon corridors along every route segment so `check-beneath-dunes-variant-b.cjs` 49px crawler envelope, `c[0].x === 470`, `(510, 675)` extraction, guards, mechanics, worms & support stay 100% clear)
2. Strictly preserve immutable contracts:
   - **NEVER touch `custom-desert-beneath-dunes` (Proposal A) or `assets/custom/beneath-dunes/`** (`tools/check-rendering.cjs` byte-identical baseline).
   - **Preserve `assets/custom/orbital-scrapyard/` immutable terrain/collision/geometry** (`enrich-bespoke`; `tools/check-orbital-scrapyard.cjs` exact `geometry.json` & firing/route contract intact).
3. Wire Wave 5 missions & `wave3Profiles` in `src/custom-missions.js` (`orbital` M1 enriched with unlocked bulkhead doors / secondary off-spine canister + `301` flank keeping `17px` actor envelopes, `(440,620)->(490,620)`, `(440,390)->(500,390)`, and `(150,300)->(230,300)` clear; `orbitalM2` with locked airlocks, laser barriers, overhead `vents` & `alarmReversal`; `orbitalM3` with umbilical `bridges`, `telepads`, plasma-leak `floorHazards` & `drum` traps vs Dreadnought Core / Void Hull Behemoth; `dunesB` enriched with non-blocking off-route canisters + breakable sandstone flank).
4. Add `geom.schemaVersion === 2` branch to `tools/check-orbital-atlas-terrains.cjs`, update `tools/check-wave3-campaign.cjs`, sync `docs/design/level-design-catalogue/` (`planet-matrix.cjs`, `build.cjs`, `check.cjs`), and append `TRI-124..TRI-129` overhaul summary to `docs/STATUS.md`.

## Acceptance criteria

- [x] `orbital-boarding-zigzag`, `orbital-parallel-derelicts`, and `beneath-dunes-variant-b` build cleanly via `tools/pixel_terrain_engine.py` (`schemaVersion: 2`), export deterministic `terrain.png`, `collision.png`, `geometry.json`, `terrain.js` (`98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`), and pass visual `terrain.png` inspection; `assets/custom/orbital-scrapyard/` and `assets/custom/beneath-dunes/` remain untouched.
- [x] `src/custom-missions.js` wires Orbital M1-M3 (`orbital`, `orbitalM2`, `orbitalM3`) and `dunesB` with distinct non-linear flows, dynamic v2 mechanics, pre-gate `support`, and connected landings while keeping `check-orbital-scrapyard.cjs` and `check-beneath-dunes-variant-b.cjs` invariants intact, synced with `docs/design/level-design-catalogue/` and `docs/STATUS.md`.
- [x] `tools/check-orbital-atlas-terrains.cjs`, `tools/check-orbital-scrapyard.cjs`, `tools/check-beneath-dunes-variant-b.cjs`, `tools/check-wave3-campaign.cjs`, `tools/check-custom-support.cjs`, `tools/check-rendering.cjs`, `docs/design/level-design-catalogue/check.cjs`, and full `node tools/dev.cjs test` pass.

## Scope and decisions

- `tools/check-orbital-atlas-terrains.cjs` receives the same `geom.schemaVersion === 2` branch as Wave 1/2/3 terrain checkers (`schemaVersion === 2` + `zones >= 3` + `clearCheckpoints` `>= 18px` + temp-dir SHA256 reproducibility) and adds `beneath-dunes-variant-b` determinism checks (`optionId: null`).
- `custom-desert-beneath-dunes` (Proposal A) and immutable original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`) are untouched.

## Implementation plan

1. Write & run `tools/build-orbital-boarding-zigzag.py`, `tools/build-orbital-parallel-derelicts.py`, and `tools/build-beneath-dunes-variant-b.py`; visually inspect all 3 `terrain.png`s via `read_file`.
2. Wire `orbital`, `orbitalM2`, `orbitalM3`, `wave3Profiles`, and `dunesB` in `src/custom-missions.js`; update `check-orbital-atlas-terrains.cjs`, `check-wave3-campaign.cjs`, `planet-matrix.cjs` + catalogue, and `docs/STATUS.md`.
3. Pass full `node tools/dev.cjs test`, get `fidelity-auditor` sign-off, squash-merge, mark Done, sync GitHub Project #6.

## Verification plan

- `node tools/check-orbital-atlas-terrains.cjs`
- `node tools/check-orbital-scrapyard.cjs`
- `node tools/check-beneath-dunes-variant-b.cjs`
- `node tools/check-wave3-campaign.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/check-rendering.cjs`
- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/dev.cjs test`

## Sessions
- [2026-12-15 / 006](../journal/2026-12-15-006-wave5-orbital-desert-v2-overhaul.md)
