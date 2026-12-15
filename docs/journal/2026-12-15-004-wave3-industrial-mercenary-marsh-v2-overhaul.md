# 2026-12-15 / 004 — wave3-industrial-mercenary-marsh-v2-overhaul

- Task: [wave3-industrial-mercenary-marsh-v2-overhaul](../tasks/wave3-industrial-mercenary-marsh-v2-overhaul.md)
- Date: 2026-12-15 (Europe/Berlin); session 004
- Branch: `feature/wave3-industrial-mercenary-marsh-v2-overhaul`
- Starting commit: `8bdad95261eb55f2e737948440703a9c3e3856a7`
- Status: ready for Review

## Starting context

Starting TRI-127 after TRI-126 (`213599a`). Overhauled Wave 3 terrains and missions across Ferrum (Industrial M1-M3), Vanguard (Mercenary M1-M3), and Vexmire (Toxic Marsh M1-M3) onto the v2 2.5D pixel-art engine (`schemaVersion: 2`) and dynamic map mechanics.

## Work performed

1. Created and executed all 9 Wave 3 v2 builders on `tools/pixel_terrain_engine.py` (`512x384` -> `2x` `1024x768`, `98,304`-byte LSB mask, solid `y < 32` HUD strip, `>=18px` `clearCheckpoints`, deterministic SHA256, NW carrier `(92, 200)` clear & connected, zero intra-planet trilogy flow duplicates): `tools/build-industrial-assembly.py`, `tools/build-industrial-conveyor-braid.py`, `tools/build-industrial-horseshoe-foundry.py`, `tools/build-mercenary-outpost.py`, `tools/build-mercenary-broken-escarpment.py`, `tools/build-mercenary-landing-pincer.py`, `tools/build-toxic-marsh.py`, `tools/build-toxic-marsh-reed-fan.py`, and `tools/build-toxic-marsh-sluice-diamonds.py`.
2. Visually inspected all 9 rebuilt `terrain.png` images via `read_file` (+ re-inspected `industrial-assembly`, `toxic-marsh-reed-fan`, `toxic-marsh`, and `mercenary-outpost` after slag draw-order, conduit, and west-flank fixes).
3. Wired all 9 Wave 3 missions plus `wave2Profiles` (`industrialM2/M3`, `mercenaryM2/M3`) and `wave3Profiles` (`marshM2/M3`) in `src/custom-missions.js` with `powerTurrets`, `bridges`, `laserGates`, locked/unlocked `doors`, overlapped 4-strip `301` walls + barrels/canisters, `floorHazards`, `telepads`, `cannons`, `alarmReversal`, pre-gate `support`, and connected NW carrier landings.
4. Upgraded `tools/check-wave3-terrains.cjs` (`schemaVersion === 2` + `industrial-assembly`/`mercenary-outpost`/`toxic-marsh` + temp-dir SHA256 reproducibility), `tools/check-industrial-assembly.cjs` (including `301` pre-blast seam & drum breach), `tools/check-mercenary-outpost.cjs`, `tools/check-toxic-marsh-mission.cjs` (`bridges` pre/post-gate checks), `tools/check-wave2-campaign.cjs`, and `tools/check-wave3-campaign.cjs`.
5. Synced `docs/design/level-design-catalogue/planet-matrix.cjs` and rebuilt `docs/design/level-design-catalogue/catalogue.json` + `catalogue.html`.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node docs/design/level-design-catalogue/check.cjs` | Pass | 40 entries checked, 0 intra-planet duplicates |
| `node tools/check-wave2-terrains.cjs` | Pass | 9 terrains checked + temp-dir SHA256 reproducibility |
| `node tools/check-wave3-terrains.cjs` | Pass | 11 terrains checked (`schemaVersion: 2` builders) + temp-dir SHA256 reproducibility |
| `node tools/check-industrial-assembly.cjs`, `check-mercenary-outpost.cjs`, `check-toxic-marsh-mission.cjs` | Pass | All three Wave 3 M1 suites green (`301` pre-blast seam & drum breach, `bridges` gate) |
| `node tools/check-wave2-campaign.cjs`, `node tools/check-wave3-campaign.cjs`, `node tools/check-custom-support.cjs` | Pass | Wave 2/3 M2/M3 x 5 difficulties, `isGated`, `301` breaches, `alarmReversal`, and all 55 custom missions x 5 diff support checks green |
| `node tools/dev.cjs test` | Pass | Full suite exited 0 (`145` scripts syntax-checked, `files=1398 sprites=995 maps=9 customTerrains=44 src=40`) |
| Provenance (`ORIGINAL_MUSIC` SHA256 & original assets) | Pass | `ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c`, zero diff under `assets/images/`, `assets/maps/`, `assets/audio/catalog.json` |
| Live browser playtest & audio playback | Not executed | Verified via Node VM simulation & static PNG inspection only; live browser visual combat and audible playback unverified |

## Unresolved issues and risks

None for TRI-127; Waves 4-5 follow in TRI-128 and TRI-129.

## Next action / handoff

Submit for `fidelity-auditor` sign-off and squash-merge `feature/wave3-industrial-mercenary-marsh-v2-overhaul` into `main`.
