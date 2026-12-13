# Pilot Snow Planet Trilogy Overhaul

- Ticket: TRI-123; state in [local board](../BOARD.md).
- Branch: `feature/pilot-snow-trilogy-overhaul`

## Goal and user-visible outcome

Overhaul all three Snow (Cryon) missions (`custom-snow-whiteout-signal`, `custom-snow-glacier-fork-m2`, `custom-snow-ice-teeth-m3`) using the TRI-121 5-layer Level Design Pattern Catalogue and TRI-122 interactive map-elements toolkit: enrich bespoke `whiteout-signal` (M1) while keeping its terrain mask intact, and completely rebuild `snow-glacier-fork` (M2) and `snow-ice-teeth` (M3) from uniform `144px` tube-and-circle graphs into rich, multi-zone architectural & organic glacial terrains with distinct mission loops, interactive doors/walls/laser-gates/telepads/cannons/barrels/growplants/cryo-hazards/pickups, refreshed dossier text, and full VM + terrain reproducibility coverage.

## Acceptance criteria

- [x] `docs/design/pilot-snow-trilogy.md` documents the full 8-section contracts and exact `(x, y)` hotspot/clearance tables for all 3 Snow missions, with inspectable SVG blueprints (`docs/design/pilot-snow-m1-whiteout.svg`, `docs/design/pilot-snow-m2-polar-compound.svg`, `docs/design/pilot-snow-m3-cryo-citadel.svg`), and `docs/design/level-design-catalogue/planet-matrix.cjs` + generated `catalogue.json`/`catalogue.html` stay synchronized and pass `check.cjs`.
- [x] `tools/build-snow-glacier-fork.py` (`snow-glacier-fork`) and `tools/build-snow-ice-teeth.py` (`snow-ice-teeth`) completely replace the `144px` uniform tube-and-circle masks with multi-zone architectural + organic glacial art (`1024x768`, solid HUD `y < 32`, exact `98,304`-byte LSB-first `terrain.js` matching binary `collision.png`, `geometry.json` `schemaVersion: 2`, deterministic SHA256 reproducibility, zero baked live entities).
- [x] Snow M1 (`custom-snow-whiteout-signal`) keeps its `whiteout-signal` mask, 4 nests, 3 finite `troops` eagles, `station-relay`, 3-soldier rescue party, and extraction `(120, 390)` r=80 while adding 1 mountable plasma cannon, 3 enemy-only canisters/drums, 2 `cryo` floor hazards on the fast north ridge, and `grenade` + `flame` detour pickups.
- [x] Snow M2 (`custom-snow-glacier-fork-m2`) implements `arch-compound-breach` + `loop-vault-heist` with unlocked blast door, breakable wall flank (`301`), `sec-override` terminal + growplants unlocking a `laserGate` sealing `vault-core` + vault armory, paired telepads, explosive drums, 2 pre-gate finite `troops` eagles, 3 finite nests (`budgets: [2,3,4,5,6]`), 5 difficulty profiles, `brace-beetle` + `brood-courier`, and Mk-II `snow-sniper` & `winter-gunner`.
- [x] Snow M3 (`custom-snow-ice-teeth-m3`) implements `arch-cavern-to-sanctum` + `loop-two-stage-boss-siege` with 2 mountable plasma cannons in the outer bailey, 2 pre-gate `troops` eagles, `citadel-gate` terminal dropping the sanctum `laserGate` (`bossGateTerminal: 'citadel-gate'`), breakable ice bulkhead flank, paired telepads (`pad-bailey` <-> elevated sniper perch), `cryo` arena floor hazards, explosive canisters/drums, `brace-beetle` + `brood-courier`, 2 finite nests (`budgets: [2,3,3,4,5]`), 5 difficulty profiles, and `cryo-matriarch` boss.
- [x] `src/campaign-menu-data.js` mission descriptions reflect the upgraded Snow M1/M2/M3 layouts & interactive elements.
- [x] `tools/check-wave1-terrains.cjs` supports `schemaVersion: 2` terrains (`1024x768`, mask/collision parity, `y < 32` solid HUD, SHA256 reproducibility, `18px` disk clearance on `clearCheckpoints`) while preserving v1 checks; `tools/check-wave1-campaign.cjs`, `tools/check-custom-support.cjs`, `tools/check-whiteout-signal.cjs`, `tools/check-campaign-menu.cjs`, and new `tools/check-pilot-snow-trilogy.cjs` (wired into `tools/dev.cjs`) all pass.
- [x] `tools/check-rendering.cjs`, `tools/check-project.cjs`, and full `node tools/dev.cjs test` pass; recovered original assets remain completely untouched.

## Scope and decisions

- Approved 2026-12-13: Pilot Snow Trilogy first before rolling across the remaining 12 expedition planets.
- Keep `whiteout-signal` terrain mask untouched; rebuild `snow-glacier-fork` and `snow-ice-teeth`.
- Place pre-gate `troops` support eagles on the player/staging side of any locked doors or laser gates so physical commander routing in `check-custom-support.cjs` stays unbroken.
- Preserve immutable original assets (`assets/images/*` 995, `assets/maps/*` 9, `assets/original-*`, `assets/audio/*`).

## Implementation plan

1. `tactical-designer`: author `docs/design/pilot-snow-trilogy.md`, 3 SVG blueprints, and sync `docs/design/level-design-catalogue/planet-matrix.cjs` + rebuild/check catalogue.
2. `map-sprite-artist` & `gameplay-engineer` (sequentially or cleanly coordinated inside `../triumph-war-2099-tri-123` on disjoint paths): rebuild `snow-glacier-fork` & `snow-ice-teeth` terrains, visually inspect both PNGs, then wire `src/custom-missions.js`, `src/campaign-menu-data.js`, and test suites (`check-wave1-terrains.cjs`, `check-wave1-campaign.cjs`, `check-custom-support.cjs`, `check-pilot-snow-trilogy.cjs`, `dev.cjs`).
3. Audit (`fidelity-auditor` + director checks), squash-merge to `main`, run full `node tools/dev.cjs test`, rebuild `dist/TriumphWar2099.exe`, update `docs/STATUS.md`, and sync GitHub Project `#6`.

## Verification plan

- `node docs/design/level-design-catalogue/check.cjs`
- `node tools/check-wave1-terrains.cjs`
- `node tools/check-wave1-campaign.cjs`
- `node tools/check-pilot-snow-trilogy.cjs`
- `node tools/check-whiteout-signal.cjs`
- `node tools/check-custom-support.cjs`
- `node tools/check-campaign-menu.cjs`
- `node tools/check-rendering.cjs`
- `node tools/dev.cjs test`

## Sessions

- [2026-12-13 / 007](../journal/2026-12-13-007-pilot-snow-trilogy-overhaul.md)
