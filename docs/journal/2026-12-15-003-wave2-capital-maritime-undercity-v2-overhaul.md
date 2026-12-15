# 2026-12-15 / 003 — wave2-capital-maritime-undercity-v2-overhaul

- Task: [wave2-capital-maritime-undercity-v2-overhaul](../tasks/wave2-capital-maritime-undercity-v2-overhaul.md)
- Date: 2026-12-15 (Europe/Berlin); session 003
- Branch: `feature/wave2-capital-maritime-undercity-v2-overhaul`
- Starting commit: `2143af5d8783a4c1aebde385c4972aede40ead10`
- Status: ready for Review

## Starting context

Starting TRI-126 after TRI-125 (`09831d7`). Upgraded Wave 2 terrains and missions across Aurelia (Capital M1-M3), Pelagos (Maritime M1-M3), and Umbra (Undercity M1-M3) onto the v2 2.5D pixel-art engine and dynamic map mechanics.

## Work performed

1. Created `tools/build-capital-courtyard-succession.py`, `tools/build-capital-transit-loop.py`, `tools/build-maritime-breakwater-crescent.py`, `tools/build-maritime-twin-basins.py`, `tools/build-undercity-tunnels.py`, `tools/build-undercity-service-ladder.py`, and `tools/build-undercity-fan-galleries.py` on `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, NW carrier `(92, 200)` clear & connected, zero intra-planet trilogy flow duplicates).
2. Visually inspected all 7 rebuilt `terrain.png` images (plus 2 re-inspected PNGs after sump draw-order and seawall conduit routing fixes).
3. Enriched `custom-maritime-harbor-watch` and `custom-capital-district-twelve` in `src/custom-missions.js` without modifying their immutable masks/PNGs; regenerated `assets/custom/district-twelve/runtime-contract.json` and updated `tools/check-custom-support.cjs` line 8 to explicitly assert & strip the exact added fields on `harbor-watch`.
4. Rewired Capital M2/M3, Maritime M2/M3, and Undercity M1/M2/M3 in `src/custom-missions.js` with `powerTurrets`, `bridges`, `laserGates`, locked/unlocked `doors`, `crystal` + `alarmReversal`, `floorHazards`, `telepads`, overlapped `301` breach chains + canisters, `vents`, and pre-gate `support`.
5. Upgraded `tools/check-wave2-terrains.cjs` (`schemaVersion === 2` + `undercity-tunnels`), `tools/check-undercity-tunnels.cjs` (`schemaVersion: 2` + `flow-east-west-counter`), `tools/check-corner-ambusher.cjs` (`base.soldiers[0]/[1]` East->West spawn parity), and `tools/check-wave2-campaign.cjs` (`isGated`, locked-door width blockage, `bridges`, `laserGates`, `powerTurrets`, `301` seam breach chains, `crystal` `alarmReversal`).
6. Synced `docs/design/level-design-catalogue/planet-matrix.cjs` and rebuilt `catalogue.json` / `catalogue.html`.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-wave1-terrains.cjs` | Pass | 10 terrains checked including rebuilt `undercity-service-ladder` & `undercity-fan-galleries` (`schemaVersion: 2`) |
| `node tools/check-wave2-terrains.cjs` | Pass | 9 terrains checked including `undercity-tunnels`, `capital-*`, `maritime-*` (`schemaVersion: 2`) + temp-dir SHA256 reproducibility |
| `node tools/check-district-twelve.cjs`, `check-harbor-watch.cjs`, `check-undercity-tunnels.cjs` | Pass | All three Wave 2 M1 suites + manifest/contract checks green |
| `node tools/check-wave2-campaign.cjs` | Pass | 10 M2/M3 x 5 difficulties, `isGated`, locked-door widths, `301` seams & `crystal` `alarmReversal` |
| `node docs/design/level-design-catalogue/check.cjs` | Pass | 40-mission v2 catalogue verified against `src/custom-missions.js` |
| `node tools/dev.cjs test` | Pass | Full suite exited 0 (includes `check-corner-ambusher`, `check-custom-support`, `check-campaign-menu`, `check-rendering`, exe `--self-check`, director & GitHub Project mirror) |
| Live browser playtest | Not executed | Node VM & static PNG inspection only; live browser combat/audio unverified |

## Unresolved issues and risks

None for TRI-126; Waves 3-5 follow in TRI-127 through TRI-129.

## Next action / handoff

Submit for `fidelity-auditor` sign-off and squash-merge `feature/wave2-capital-maritime-undercity-v2-overhaul` into `main`.
