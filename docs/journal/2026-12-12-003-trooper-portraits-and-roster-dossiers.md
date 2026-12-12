# 2026-12-12 / 003 — trooper-portraits-and-roster-dossiers

- Task: [trooper-portraits-and-roster-dossiers](../tasks/trooper-portraits-and-roster-dossiers.md)
- Date: 2026-12-12 (Europe/Berlin); session 003 across all features that day
- Branch: `feature/trooper-portraits-and-roster-dossiers`
- Starting commit: `503da6dcfd4bc95f575e1c70c942bee913abf09a`
- Status: ready for review

## Starting context

Starting commit `503da6dcfd4bc95f575e1c70c942bee913abf09a` already had all 35 `384x216` indexed PNG portraits placed untracked in `assets/menu/troopers/*.png`. Implemented `TROOPER_DOSSIERS` metadata, campaign menu UI dossiers, `#unit-guide` painted portraits, and Node VM regression checks.

## Work performed

- Verified all 35 `assets/menu/troopers/*.png` portraits have valid PNG headers and `384x216` dimensions matching `^assets/[\w./-]+\.png$`.
- Updated [src/campaign-menu-data.js](../../src/campaign-menu-data.js): added `TROOPER_DOSSIERS` covering all 35 roster units (`8` core/desert units with `mk2: null` and `27` Mk-II specialist troopers with `(Q)` special ability descriptions), plus `getTrooper(id)`, `getPlanetTroopers(planetId)`, and `getMissionTroopers(missionId, opts)` separating planet specialists from standard shared forces (`commander`, `soldier`, `commando`, `tank`, `robot`) and resolving mission-active specialists from `veteranStart`, `extraRoster`, and `customMission` troop arrays (including `jetpack-infantry` on Floating Habitats M2/M3 and Airless Moon M2/M3).
- Updated [src/campaign-menu.js](../../src/campaign-menu.js) and [style.css](../../style.css):
  - Star-Map Intel Panel: compact `NEW ON THIS PLANET` specialist portrait strip (16:9 thumbnail, name, role, `NEW` / `NEW · DESERT` badge) + `STANDARD FORCES` pill row underneath.
  - Planet Hub: `SHARED FORCES` mini-card strip in the hero column + dedicated `PLANET SPECIALIST TROOPERS · FIELD DOSSIER` `.cm-trooper-card` grid with `NEW ON <PLANET>` / `SPECIALIST` badges, 16:9 portraits, HP/RNG/DMG/RATE pills, tactical summaries, and gold `MK-II (Q)` callouts.
  - Mission Briefing: `MISSION SQUAD & SPECIALIST DOSSIERS` strip below `.cm-mission-grid` rendering active mission specialists/veterans (or core squad for Khora Prime missions 0–8) + shared forces mini-strip.
- Updated [game.js](../../game.js) and [style.css](../../style.css): mapped `showUnits()` rows (`Commander1`, `Troop` Infantry/Commando, `Tank`, `ground bot`, `combat-drone`, and all custom trooper IDs) to include `<img class="unit-card-art" src="assets/menu/troopers/<id>.png" alt="" loading="lazy">` inside `.unit-card`, preserving `<canvas id="unit-portrait-<type>">` and `TriumphRendering.guideSoldier` command parity untouched.
- Updated [tools/check-campaign-menu.cjs](../../tools/check-campaign-menu.cjs) to assert all 35 `TROOPER_DOSSIERS`, PNG signatures and `384x216` IHDR dimensions, allowlisted paths, 14-planet roster/specialist splits, mission specialist resolution (`custom-floating-habitats-dock-chain-m2`), Star-Map/Planet Hub/Mission Briefing DOM rendering, and `#unit-guide` `.unit-card-art` rendering.

## Chronological log

- Inspected `assets/menu/troopers/*.png` (35 files, all `384x216` PNG), `src/campaign-menu-data.js`, `src/campaign-menu.js`, `src/campaign-soldiers.js`, `src/custom-missions.js`, `game.js`, `style.css`, `tools/check-campaign-menu.cjs`, and `tools/check-unit-guide.cjs`.
- Implemented `src/campaign-menu-data.js`, `src/campaign-menu.js`, `game.js`, `style.css`, and `tools/check-campaign-menu.cjs`.
- Ran syntax checks (`node --check`) and focused checks (`check-campaign-menu.cjs`, `check-unit-guide.cjs`, `check-project.cjs`, `audit-fidelity.cjs`, `check-rendering.cjs`, `check-input.cjs`, `check-support.cjs`) — all passed (`exit 0`).
- Ran full `node tools/dev.cjs test` across all 137 scripts and test suites — passed (`exit 0`).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Automated checks | passed | `node --check src/campaign-menu-data.js src/campaign-menu.js game.js tools/check-campaign-menu.cjs`, `node tools/check-campaign-menu.cjs`, `node tools/check-unit-guide.cjs`, `node tools/check-project.cjs`, `node tools/audit-fidelity.cjs`, `node tools/check-rendering.cjs`, `node tools/check-input.cjs`, `node tools/check-support.cjs`, and `node tools/dev.cjs test` (137 scripts syntax checked, all suites exit 0) |
| Live browser playtest | pending | Live browser visual layout check at `1280x920` not run in headless VM session; awaiting director/fidelity-auditor review |

## Unresolved issues and risks

- Acceptance criterion 6 (`fidelity-auditor` sign-off) and live browser layout verification remain pending review.

## Next action / handoff

Review `feature/trooper-portraits-and-roster-dossiers` commit (including `assets/menu/troopers/*.png`), run `fidelity-auditor` / browser layout check if desired, and squash-merge into `main` when approved.
