# Include each planet's full new trooper roster in every planet mission squad and display full enemy bug cards everywhere trooper cards appear

- Ticket: TRI-118; state in [local board](../BOARD.md).
- Branch: `feature/planet-squads-and-enemy-cards`

## Goal and user-visible outcome

1. **Full planet specialist squads on every planet level:** Update `resolve(id, difficulty)` in `src/custom-missions.js` so EVERY planet mission (except Stealth `custom-flash-silent-return` and original Missions 1–9) deploys every new specialist trooper introduced on that planet while preserving exact difficulty headcounts (`Jungle M1`: Recon + Field Medic; `Undercity M1`: Corner Ambusher + Flamethrower Trooper; `Airless Moon M1`: Heavy Trooper + Drone Operator + Jetpack Infantry; `Floating Habitats M1`: Mobile Skirmisher + Platform Defender + Jetpack Infantry; `Capital` Relay Breaker & Last Convoy: Shield Trooper + Laser Cannon).
2. **Full enemy bug cards everywhere trooper cards appear (`src/campaign-menu.js`, `style.css`):**
   - Star-Map Intel Panel shows painted thumbnail cards for every enemy bug on the selected planet (`HOSTILE BUGS ON THIS PLANET`) alongside the trooper specialist thumbnails.
   - Planet Hub renders full `buildEnemyCard(e)` cards (portrait, stats, summary, live auto-playing combat demo, and counterplay) matching the full trooper cards right above them instead of collapsed mini-buttons.
   - Mission Briefing renders full `buildEnemyCard(e)` cards on ALL missions (falling back to `data.getPlanetEnemies(planet.id)` when `missionEnemies` has no mission-specific custom spawns on M1 / Capital bonus missions).

## Acceptance criteria

- [x] `src/custom-missions.js` (`resolve`) deploys all specialists from each planet's `PLANETS[].roster` across every custom mission on that planet (Jungle M1 `+ Field Medic`, Undercity M1 `+ Flamethrower Trooper`, Airless Moon M1 `+ Jetpack Infantry`, Floating Habitats M1 `+ Jetpack Infantry`, Capital Relay Breaker & Last Convoy `+ Shield Trooper + Laser Cannon`), preserving starting headcounts across all 5 difficulties and keeping `custom-flash-silent-return`, `worldRosters`, and Original Missions 1–9 intact.
- [x] `src/campaign-menu.js` + `style.css` render `HOSTILE BUGS ON THIS PLANET` painted thumbnails on the Star-Map Intel Panel, full `.cm-enemy-card` cards (with mounted `cm-demo-canvas` demos) in Planet Hub, and full `.cm-enemy-card` cards in every Mission Briefing (using `data.getPlanetEnemies(planet.id)` fallback when `missionEnemies` is empty) while keeping `data.getMissionEnemies(missionId)` unchanged.
- [x] Impacted regression suites (`tools/check-recon.cjs`, `tools/check-corner-ambusher.cjs`, `tools/check-wave3-campaign.cjs`, `tools/check-campaign-menu.cjs`, plus baseline/layout checks `tools/check-difficulty-profiles.cjs`, `tools/check-custom-support.cjs`, `tools/check-custom-pressure.cjs`, `tools/check-rendering.cjs`, `tools/check-split-ridge.cjs`, `tools/check-relay-basin.cjs`, `tools/check-switchback-mesa.cjs`) are updated cleanly and a new assertion in `tools/check-campaign-menu.cjs` verifies every non-stealth custom mission spawns all specialists from its planet's `PLANETS[].roster`.
- [x] `node tools/dev.cjs test` passes (`exit 0`), `fidelity-auditor` approves, `dist/TriumphWar2099.exe` rebuilds & passes `--self-check`, and `main` is pushed to `origin/main` cleanly with immutable original assets untouched. (`node tools/dev.cjs test` passed `exit 0` on `main`; `TriumphWar2099.exe --self-check` exited `0`.)

## Scope and decisions

- User requested on 2026-12-13:
  - "Did you push all of this, bitch? I'm so tired of telling you to push things." (Pushed immediately before starting TRI-118; push again after TRI-118.)
  - "Also, I think when playing, each level should have a squad that incorporates the new soldiers from that planet."
  - "And also, I see the cards of the troopers but not the cards of the enemy bug types."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`, or Original Missions 1–9.

## Sessions

- [2026-12-13 / 001](../journal/2026-12-13-001-planet-squads-and-enemy-cards.md)
