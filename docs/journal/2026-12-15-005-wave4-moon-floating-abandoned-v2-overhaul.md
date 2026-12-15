# 2026-12-15 / 005 — wave4-moon-floating-abandoned-v2-overhaul

- Task: [wave4-moon-floating-abandoned-v2-overhaul](../tasks/wave4-moon-floating-abandoned-v2-overhaul.md)
- Date: 2026-12-15 (Europe/Berlin); session 005
- Branch: `feature/wave4-moon-floating-abandoned-v2-overhaul`
- Starting commit: `cab143d99d6516373cb13b252c2f43a52b837f67`
- Status: ready for Review

## Starting context

Starting TRI-128 after TRI-127 (`d0edc82`). Overhauled Wave 4 terrains and missions across Luna-IX (Airless Moon M1-M3), Aetheris (Floating Habitats M1-M3), and Ashen (Abandoned M1-M3) onto the v2 2.5D pixel-art engine (`schemaVersion: 2`) and dynamic map mechanics while preserving `assets/custom/abandoned-terraces/` immutable terrain/collision/geometry.

## Work performed

1. Rebuilt 8 Wave 4 terrains via `tools/pixel_terrain_engine.py` (`schemaVersion: 2`, `512x384` -> `2x` `1024x768`, `98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`, deterministic SHA256, NW carrier `(92, 200)` / tank `(72, 136)` clear & connected, zero intra-planet trilogy duplicates): `tools/build-airless-moon.py`, `tools/build-airless-moon-crater-spokes.py`, `tools/build-airless-moon-dome-necklace.py`, `tools/build-floating-habitats.py`, `tools/build-floating-habitats-dock-chain.py`, `tools/build-floating-habitats-platform-rings.py`, `tools/build-abandoned-collapsed-boulevard.py`, and `tools/build-abandoned-enclave-spokes.py`.
2. Visually inspected all 8 rebuilt `terrain.png` images via `read_file` (+ re-inspected `floating-habitats` and `abandoned-enclave-spokes` after bridge abutment span and conduit routing polish); left `assets/custom/abandoned-terraces/` PNG/mask/geometry untouched.
3. Wired all 9 Wave 4 missions and `wave3Profiles` in `src/custom-missions.js`: enriched `custom-abandoned-ruin-terraces` with off-spine enemy-only canisters + breakable `301` flank preserving 24px `robot` routes; rewired `airlessMoon`, `moonM2`, `moonM3`, `floatingHabitats`, `floatingM2`, `floatingM3` (`sky-sovereign` anchors `[[630,390],[870,170],[870,620]]`), `abandonedM2`, and `abandonedM3` with `bridges`, `laserGates`, locked/unlocked `doors`, overlapped 4-strip `301` walls + `drum` breaches, `telepads`, `cannons`, `crystal`, `floorHazards`, `vents`, `alarmReversal`, and pre-gate `support`.
4. Upgraded `tools/check-wave3-terrains.cjs` (`13` terrains including `airless-moon` & `floating-habitats`, `schemaVersion: 2` + temp-dir SHA256 reproducibility), `tools/check-airless-moon-mission.cjs` (`lunar-power-airlock` locked/unlock check), `tools/check-floating-habitats-mission.cjs` (`east-center-skybridge` pre/post-gate check), and `tools/check-wave3-campaign.cjs` (`301` breaches on `moonM2` & `floatingM3`, `alarmTriggered`, `vents`).
5. Synced `docs/design/level-design-catalogue/planet-matrix.cjs` and rebuilt `docs/design/level-design-catalogue/catalogue.json` + `catalogue.html`.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-wave3-terrains.cjs` | Pass | `13` Wave 3+4 terrains checked (`schemaVersion: 2`) + temp-dir SHA256 reproducibility |
| `node docs/design/level-design-catalogue/check.cjs` | Pass | 40 entries checked, 0 intra-planet duplicates |
| `node tools/check-airless-moon-mission.cjs`, `check-floating-habitats-mission.cjs`, `check-abandoned-terraces.cjs` | Pass | All three Wave 4 M1 suites green (immutable `abandoned-terraces` geometry/mask & 24px `robot` envelope intact) |
| `node tools/check-wave3-campaign.cjs` | Pass | 10 M2/M3 x 5 difficulties, `isGated`, `301` breaches, `alarmTriggered`, `vents`, and `sky-sovereign` 3-anchor leap green |
| `node tools/check-custom-support.cjs` | Pass | All 55 custom missions x 5 diff support/carrier landing checks green |
| `node tools/dev.cjs test` | Pass | Full suite exited 0 (`145` scripts syntax-checked, `files=1398 sprites=995 maps=9 customTerrains=44 src=40`) |
| Provenance (`ORIGINAL_MUSIC` SHA256 & original assets) | Pass | `ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c`, zero diffs on original assets or `assets/custom/abandoned-terraces` |
| Live browser playtest & audio playback | Not executed | Verified via Node VM simulation & static PNG inspection only; live browser visual combat and audible playback unverified |

## Unresolved issues and risks

None for TRI-128; Wave 5 (Station-Sigma Orbital + Khora Prime `variant-b`) follows in TRI-129.

## Next action / handoff

Submit for `fidelity-auditor` sign-off and squash-merge `feature/wave4-moon-floating-abandoned-v2-overhaul` into `main`.
