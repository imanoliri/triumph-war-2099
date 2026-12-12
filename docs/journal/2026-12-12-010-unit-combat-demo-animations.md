# 2026-12-12 / 010 — unit-combat-demo-animations

- Task: [unit-combat-demo-animations](../tasks/unit-combat-demo-animations.md)
- Date: 2026-12-12 (Europe/Berlin); session 010 across all features that day
- Branch: `feature/unit-combat-demo-animations`
- Starting commit: `c69cf2cbd7231e71c758075b9b1490f0474605ff`
- Status: ready for Review

## Starting context

Starting from commit `c69cf2c` on `feature/unit-combat-demo-animations` in worktree `triumph-war-2099-tri-115`. Baseline checks (`dev.cjs check`, `check-campaign-menu.cjs`, `check-unit-guide.cjs`) passed cleanly prior to edits.

## Work performed

1. **Created `src/unit-demos.js` (`window.TriumphUnitDemos`)**:
   - Implemented deterministic `288×128` 4.8s looping tactical combat scenes for all 45 units (`DEMO_IDS`: all 35 `TROOPER_DOSSIERS` + all 8 `ENEMY_DOSSIERS` + `krate-bug` & `queen`).
   - Uses `ctx.imageSmoothingEnabled = false`, biome-tinted grid arenas, bottom-left action phase captions, 2px bottom timeline bar, HP/shield bars, projectiles, cones, beams, lightning arcs, mines, and explosions.
   - Delegates actor rendering to `TriumphRendering.sprite` + `variantMark` (with crisp vector/pixel fallback when `ORIGINAL` or sprite images are unloaded), `TriumphEnemyPixelArt.drawEnemy` (for the 6 custom enemies), `TriumphDesertWorm.draw` (for `desert-worm`), and `TriumphDesertRiders.draw` (for `convoy-crawler`).
   - Zero `Math.random`, zero network calls, zero `document.` references or canvas allocations inside `renderFrame`.
   - Exported `W`, `H`, `DURATION`, `DEMO_IDS`, `hasDemo`, `getMeta`, `renderFrame`, `mount`, `unmount`, `unmountAll`, `togglePause`, and `activeCount` backed by a shared `requestAnimationFrame` scheduler that auto-cancels when `activeCount() === 0` and supports click-to-pause (`PAUSED` badge).
2. **Registered `src/unit-demos.js` in load order**:
   - Inserted after `src/rendering.js` and before `game.js` in `index.html`, `tools/check-recreation.cjs`, and `tools/check-project.cjs` (asserting load order after `src/rendering.js`).
   - Updated `tools/check-world-animations.cjs` fixture anchor (`'src/support-lifecycle.js','src/rendering.js'`) so `src/unit-demos.js` stays preserved in its VM fixture.
3. **Wired Campaign Menus (`src/campaign-menu.js`, `style.css`)**:
   - Embedded `.cm-demo-wrap` + `<canvas class="cm-demo-canvas" width="288" height="128" data-demo-unit="...">` inside `buildTrooperCard(...)` and `buildEnemyCard(...)` with `TriumphUnitDemos.mount`.
   - Converted Shared Forces (`.cm-core-mini`) and Hostile Signatures (`.cm-enemy-mini`) into `<button type="button">` controls toggling an inline `.cm-strip-preview` demo panel right beneath each strip.
   - Called `TriumphUnitDemos.unmountAll(shell)` in `render()` before `shell.innerHTML = ''`, in `close()`, and in `deploySelected()`.
4. **Wired `#unit-guide` click-to-play demos (`game.js`, `style.css`)**:
   - Added `<button type="button" class="unit-demo-btn" data-demo-unit="${demoId}">▶ Watch combat demo</button><div class="unit-demo-slot" hidden></div>` below `<p>${behavior}</p>` for every mapped unit (`Commander1`, `Troop` Infantry/Commando, `Tank`, `ground bot`, `Krate Ground Bug`, `Advanced Krate Bug`, `redbug`, `desert-worm`, plus all custom troopers & custom enemies).
   - Added delegated click toggling on `#unit-cards` keeping at most 1 demo active in `#unit-guide` at a time, and called `TriumphUnitDemos.unmountAll` on `showUnits()` and `#unit-guide.onclose`.
   - Preserved `#unit-guide` cold-load portrait behavior (zero demo canvases mounted or images loaded on modal open).
5. **Added & extended tests (`tools/check-unit-demos.cjs`, `tools/dev.cjs`, `tools/check-campaign-menu.cjs`)**:
   - `tools/check-unit-demos.cjs` (registered in `tools/dev.cjs`) validates 45-unit `DEMO_IDS` coverage, static/runtime traps against `Math.random`/`fetch`/`document.`, 4-phase (`0.3, 1.4, 2.7, 4.1`) `renderFrame` execution across all 45 units (balanced `save`/`restore`, finite coordinates, distinct phases & units, plus `ORIGINAL = null` fallback rendering), and `mount`/`togglePause`/`unmount`/`unmountAll` rAF lifecycle.
   - `tools/check-campaign-menu.cjs` verifies Planet Hub & Mission Briefing `.cm-demo-canvas` mounts, `activeCount()` drop to `0` on deploy/close, `.cm-core-mini` & `.cm-enemy-mini` strip preview toggles, `#unit-guide` `.unit-demo-btn` markup, cold-open `activeCount() === 0`, and interactive `#unit-guide` toggle/unmount.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-unit-demos.cjs` | Passed | 45 units × 4 phases + `ORIGINAL = null` fallback + lifecycle verified |
| `node tools/check-campaign-menu.cjs` | Passed | Planet Hub, Mission Briefing, strip previews, unmount, `#unit-guide` toggles verified |
| `node tools/check-unit-guide.cjs` | Passed | Cold-load portrait listener parity (`portraitTypes.length`) preserved |
| `node tools/check-project.cjs` | Passed | Script load order & immutable asset counts verified (`995` sprites, `9` maps, `76` audio) |
| `node tools/audit-fidelity.cjs` | Passed | Fidelity evidence verified (`805` groups, `28` source objects) |
| `node tools/dev.cjs check` | Passed | Syntax checked `140` scripts + project checks |
| `node tools/dev.cjs test` | Passed (`exit 0`) | Full suite including `check-windows-exe.cjs` (`src=39`) passed |
| Live browser playtest | Not run | Headless environment; browser rendering/animation pacing unverified |

## Unresolved issues and risks

- Live browser rendering and visual polish of all 45 `288×128` scenes and CSS layout were not visually inspected in an interactive browser.
- Awaiting `fidelity-auditor` review sign-off on `feature/unit-combat-demo-animations`.

## Next action / handoff

1. Review `feature/unit-combat-demo-animations` (including `fidelity-auditor` check and optional browser visual check via `docs/PLAYTEST.md`).
2. Director squash-merges `feature/unit-combat-demo-animations` into `main` once approved.
