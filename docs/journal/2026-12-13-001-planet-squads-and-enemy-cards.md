# 2026-12-13 / 001 — planet-squads-and-enemy-cards

- Task: [planet-squads-and-enemy-cards](../tasks/planet-squads-and-enemy-cards.md)
- Date: 2026-12-13 (Europe/Berlin); session 001 across all features that day
- Branch: `feature/planet-squads-and-enemy-cards`
- Starting commit: `e28b70ec2126ce7455c2c7d04d1c96f5d1772157`
- Status: ready for review

## Starting context

Starting from `e28b70ec2126ce7455c2c7d04d1c96f5d1772157` on `feature/planet-squads-and-enemy-cards`. Implemented Part A (every non-stealth planet mission deploys all new specialist soldiers from its planet) and Part B (full enemy bug cards everywhere trooper cards appear across Star-Map, Planet Hub, and Mission Briefings).

## Work performed

- `src/custom-missions.js` (`resolve(id, difficulty)`):
  - Jungle M1 (`custom-jungle-canopy-recon`): deploys `recons: [base.soldiers[0]]`, `medics: [base.soldiers[1]]`, `soldiers: base.soldiers.slice(2, p.soldiers)` with updated brief while preserving exact difficulty headcounts.
  - Undercity M1 (`custom-undercity-tunnels-breach`): deploys `ambushers: [base.soldiers[0]]`, `flamers: [base.soldiers[1]]`, `soldiers: base.soldiers.slice(2, p.soldiers)` with updated brief.
  - Airless Moon M1 (`custom-airless-moon-outpost-strike`): deploys `heavies: [base.soldiers[0]]`, `droneOperators: [base.soldiers[1]]`, `jetpacks: [base.soldiers[2]]`, `soldiers: base.soldiers.slice(3, p.soldiers)`, `extraRoster: ['jetpack-infantry']` with updated brief; `worldRosters['Airless Moon']` left unchanged.
  - Floating Habitats M1 (`custom-floating-habitats-station-strike`): deploys `skirmishers: [base.soldiers[0]]`, `platformDefenders: [base.soldiers[1]]`, `jetpacks: [base.soldiers[2]]`, `soldiers: base.soldiers.slice(3, p.soldiers)`, `extraRoster: ['jetpack-infantry']` with updated brief; `worldRosters['Floating Habitats']` left unchanged.
  - Capital Bonus Missions (`custom-rocks-relay`, `custom-rocks-relay-basin`, `custom-rocks-switchback-mesa`, `custom-base-last-convoy`): deploys `shields: [base.soldiers[0]]`, `lasers: [base.soldiers[1]]`, `soldiers: base.soldiers.slice(2, solCount)` across all 5 difficulties (handling undefined `p` on `convoy` `veryeasy`/`easy`/`normal`), preserving required `Hard assault profile:` / `Very hard assault profile:` prefixes and keeping `custom-flash-silent-return` and Original Missions 1–9 untouched.
- `src/campaign-menu.js` & `style.css`:
  - `renderStarMap()`: added `HOSTILE BUGS ON THIS PLANET` section (`.cm-starmap-enemies`) with `.cm-thumb-card.cm-thumb-card-enemy` cards displaying `assets/menu/enemies/<id>.png`, enemy name, threat badge (`.cm-enemy-thumb-badge`), and role.
  - `renderPlanetHub()`: replaced collapsed `buildEnemyStrip()` mini-buttons with full `buildEnemyCard(e)` cards inside `<div class="cm-trooper-grid cm-enemy-grid">` (portraits, stats, summary, auto-playing `cm-demo-canvas` combat demos, and counterplay banners) and removed dead `buildEnemyStrip`.
  - `renderMissionMenu()`: uses `displayEnemies = missionEnemies.length ? missionEnemies : data.getPlanetEnemies(planet.id)` so M1 and Capital bonus mission briefings show regional enemy cards while keeping `data.getMissionEnemies(missionId)` in `src/campaign-menu-data.js` untouched.
- Updated and extended regression checks:
  - `tools/check-recon.cjs`, `tools/check-corner-ambusher.cjs`, `tools/check-wave3-campaign.cjs`, `tools/check-campaign-menu.cjs` (including Star-Map enemy thumbnails, Planet Hub full `.cm-enemy-card` cards & 5 Khora demos, M1 planet-fallback enemy cards, and end-to-end check verifying every non-stealth custom mission on all 14 planets across all 5 difficulties deploys every specialist in `PLANETS[].roster`).
  - Updated impacted baseline/layout assertions in `tools/check-difficulty-profiles.cjs`, `tools/check-custom-support.cjs`, `tools/check-custom-pressure.cjs`, `tools/check-rendering.cjs`, `tools/check-split-ridge.cjs`, `tools/check-relay-basin.cjs`, `tools/check-switchback-mesa.cjs`.

## Chronological log

- Implemented Part A (`src/custom-missions.js`), Part B (`src/campaign-menu.js`, `style.css`), and Part C regression updates.
- Ran `node tools/dev.cjs test` after final code edits; all 141 syntax checks and all regression suites exited `0`.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Automated checks | passed | `node tools/dev.cjs test` exited `0` (12m50s, 141 scripts syntax-checked, all suites including `check-windows-exe.cjs` `self-check ok: files=1397 sprites=995 maps=9 customTerrains=44 src=39` passed). |
| Live browser playtest | not run | No interactive browser session in headless worker; live visual layout and audio playback unverified. |

## Unresolved issues and risks

- Live browser visual inspection of `.cm-starmap-enemies` and Planet Hub `.cm-enemy-grid` layout at 1280x920 not performed in headless worker.
- Director review/squash-merge, `fidelity-auditor` check, `dist/TriumphWar2099.exe` rebuild on `main`, and push to `origin/main` remain with the director.

## Next action / handoff

Review branch `feature/planet-squads-and-enemy-cards` in worktree `C:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099-tri-118`, run any desired visual playtest / `fidelity-auditor` check, squash-merge into `main`, rebuild `dist/TriumphWar2099.exe`, and push `origin/main`.
