# 2026-12-13 / 003 — battle-inspector-dock-planet-missions-dossier-order-and-rally

- Task: [battle-inspector-dock-planet-missions-dossier-order-and-rally](../tasks/battle-inspector-dock-planet-missions-dossier-order-and-rally.md)
- Date: 2026-12-13 (Europe/Berlin); session 003 across all features that day
- Branch: `feature/battle-inspector-dock-planet-missions-dossier-order-and-rally`
- Starting commit: `c286adf7c400400f86f43fdf9889fb3e4037ffeb`
- Status: done (squash-merged into `main` at `0fc546aa1c1846237315ace8cd30430d452103d5`)

## Starting context

Prepared worktree `triumph-war-2099-tri-119` on `feature/battle-inspector-dock-planet-missions-dossier-order-and-rally` for TRI-119:
1. Dock `#unit-inspector` off-canvas in `.inspector-dock` beside `.battlefield` and remove on-canvas inspection ring + floating `HP ` label.
2. Group `<select id="mission">` by the 14 planets in `index.html` and dynamically scope it to only the active planet's missions + `__switch_planet__`.
3. Unify Planet Hub and Mission Briefing soldier/hostile bug dossier ordering (`Allied Troopers` -> `Hostile Bugs`) via shared `buildDossierOverview()`.
4. Fix rally point assignment, configured Air drops, cache revisions, and corner/wall `field(goal)` cell selection so planet specialists and non-commando reinforcements march to rally flags reliably.

## Work performed

1. **Off-canvas docked Unit Inspector (`src/rendering.js`, `index.html`, `style.css`, `game.js`, `tools/check-battle-inspector.cjs`):**
   - Removed the `inputState.inspected` inspection ring (`#6ee7ff` / `#ffaa44` / `#ff6e6e`) and floating boxed `HP ` label pill from `drawSelection()`, plus unused `inspectedLabel` and `inspectedMaxHp` helpers in `src/rendering.js`. Preserved green troop selection ellipses, commander ring, and red focus-attack ring.
   - Wrapped `.battlefield` and `<aside class="inspector-dock" aria-label="Unit inspector">` (with `UNIT INTEL` header, `#unit-inspector-empty`, and `#unit-inspector`) inside `<div class="battle-stage">` in `index.html`, removing `#unit-inspector` from `<nav class="command-panel">`.
   - Updated `style.css` (`main` width `min(100vw,1340px);padding:12px 14px`, `.battle-stage` 2-column grid `minmax(0,1fr) 280px` collapsing to `1fr` at `<=1020px`, vertical dossier styling for `.unit-inspector`, `.inspector-dock*`) while preserving all CSS invariants checked by `tools/check-campaign-menu.cjs`.
   - Updated `updateCommandPanel()` in `game.js` to toggle `#unit-inspector-empty` (`emptyEl.hidden = !inspector.hidden`) alongside `#unit-inspector`.
   - Updated `tools/check-battle-inspector.cjs` to assert `#unit-inspector` + `#unit-inspector-empty` behavior and verify `draw()` emits no inspection rings (`#6ee7ff`, `#ffaa44`, `#ff6e6e`) or floating `HP ` labels.

2. **Planet-scoped Mission Selector (`index.html`, `src/campaign-menu.js`, `game.js`, `tools/check-campaign-menu.cjs`):**
   - Replaced the flat 2-optgroup `<select id="mission">` in `index.html` with 14 per-planet `<optgroup>`s matching `TriumphCampaignMenuData.PLANETS` order across all 55 missions.
   - Added `syncMissionSelect(missionId)` in `src/campaign-menu.js` (exposed on `window.TriumphCampaignMenu` and returned on the controller instance, safely no-oping on mock DOM objects without `appendChild`). Rebuilds `#mission` to contain only the active planet's `<optgroup>` plus `<optgroup label="Switch planet"><option value="__switch_planet__">Change planet (Star-Map)…</option></optgroup>`, updates `#open-menu` `title` with the current planet name, syncs on `init()` and `deploySelected()`, and restores the active mission value + opens Star-Map when `__switch_planet__` is selected.
   - Guarded `if (value === '__switch_planet__') return;` in `#mission.onchange` and called `window.TriumphCampaignMenu?.syncMissionSelect?.(...)` before setting `#mission.value` in `originalBegin` and `loadCustomMission` in `game.js`.

3. **Unified Allied Troopers -> Hostile Bugs Dossier Order (`src/campaign-menu.js`, `style.css`, `tools/check-campaign-menu.cjs`):**
   - Extracted shared `buildDossierOverview({ scope, planet, troopers, coreTroopers, veterans, enemies, hasMissionSpecificEnemies, isCoreFallback })` in `src/campaign-menu.js`, used identically by `renderPlanetHub()` and `renderMissionMenu()`.
   - Removed the detached `buildCoreStrip` from `leftCol` in `renderPlanetHub()` and reversed sections in `renderMissionMenu()` so both render `.cm-dossier-summary`, `.cm-allied-dossiers` (+ shared forces strip when specialists are shown), and `.cm-enemy-dossiers` in canonical Star-Map order.
   - Tightened `.cm-hub-hero .cm-hero-tall img` (`max-height:210px;object-fit:cover`) and `.cm-hub-track` (`max-height:360px`), and styled `.cm-dossier-overview` and `.cm-dossier-summary` in `style.css`.
   - Added static optgroup, dynamic `syncMissionSelect`, and document-order assertions across Star-Map, Planet Hub, and Mission Briefings in `tools/check-campaign-menu.cjs`.

4. **Specialist & Configured Reinforcement Rally Points (`src/input.js`, `src/support-lifecycle.js`, `src/rally.js`, `game.js`, `navigation.js`, `tools/check-rally-specialists.cjs`, `tools/dev.cjs`):**
   - Updated `assignRally()` in `src/input.js` from `['soldier','tank','robot'].includes(u.type)` to `!selectable(u)||u.type==='commando'`, enabling all 30 selectable planet specialists while keeping `commando`, `commander`, `combat-drone`, and `convoy-crawler` excluded.
   - Updated `s.drops` in `src/support-lifecycle.js` to pass `Boolean(d.compositionSlot && d.troopType && d.troopType !== 'commando')` as `rallyEligible` to `addTroop(...)`.
   - Included `(state.customId||state.level)+':'+(state.terrainId||'')` in `src/rally.js` `revision` and `game.js` `navigationRevision()`.
   - Updated `navigation.js` `field(goal)` to prefer the closest passable cell within `d <= 1024` (32 px) with `line(p, goal) === true`, falling back to overall closest passable cell only if none has direct line-of-sight.
   - Created `tools/check-rally-specialists.cjs` and wired it into `tools/dev.cjs`.

## Chronological log

- 2026-12-13: Read `AGENTS.md`, `docs/WORKER.md`, `SKILL.md`, task, and journal; inspected target source and test files.
- 2026-12-13: Implemented items 1–4 across `src/rendering.js`, `index.html`, `style.css`, `game.js`, `src/campaign-menu.js`, `src/input.js`, `src/support-lifecycle.js`, `src/rally.js`, `navigation.js`.
- 2026-12-13: Updated `tools/check-battle-inspector.cjs`, `tools/check-campaign-menu.cjs`, added `tools/check-rally-specialists.cjs`, and wired into `tools/dev.cjs`.
- 2026-12-13: Verified targeted checks and full `node tools/dev.cjs test` (`exit 0`). Updated task and journal records before committing.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-battle-inspector.cjs` | passed | Docked `#unit-inspector` + `#unit-inspector-empty` toggle, zero `#6ee7ff`/`#ffaa44`/`#ff6e6e` ring or `HP ` label on canvas |
| `node tools/check-campaign-menu.cjs` | passed | 14 static optgroups (55 missions), dynamic `syncMissionSelect` + `__switch_planet__`, unified Allied -> Hostile order across Star-Map, Planet Hub, and Briefings |
| `node tools/check-rally-specialists.cjs` | passed | 12 specialist types + `combat-drone` + `platform-defender` rally & arrive; configured non-commando Air drops rally while commandos stay excluded; corner/wall finite `routeDistance`; `customId`/`terrainId` cache invalidation |
| `node tools/check-rendering.cjs` | passed | 30 main, 64 heading/animation, 4 explicit-frame, 3 sprite cases matched immutable baseline |
| `node tools/check-input.cjs` | passed | 4 immutable pre/post input sequences matched baseline |
| `node tools/dev.cjs test` | passed | Exit 0; syntax checked 142 scripts and all regression suites passed |
| Live browser playtest | not run | Headless Node VM environment only; live browser layout at `1280x920` / `<=1020px` and interactive pointer/audio feel unverified |

## Unresolved issues and risks

- Visual layout of `.battle-stage` (`1280x920` desktop and `<=1020px` collapse), `#mission` dropdown interaction, and specialist rally pathing in a live browser were not visually rendered (Node VM verification only).

## Next action / handoff

- Integrated onto `main` at squash commit `0fc546aa1c1846237315ace8cd30430d452103d5` (from worker commit `26a328ac1108c1919929c338dfd984e301f6daa5`), rebuilt `dist/TriumphWar2099.exe` (`38,181,376` bytes, `--self-check` `files=1397 sprites=995 maps=9 customTerrains=44 src=39`), and verified targeted suites + `dev.cjs check` + `check-windows-exe` on `main`. Ready for player playtesting in `dist/TriumphWar2099.exe` or `node serve.cjs`.
