# Add live combat demo animations for all trooper and enemy types

- Ticket: TRI-115; state in [local board](../BOARD.md).
- Branch: `feature/unit-combat-demo-animations`

## Goal and user-visible outcome

Create a deterministic looping tactical combat demo engine (`src/unit-demos.js`, `window.TriumphUnitDemos`) showing every trooper type (`35`) and every enemy type (`10`: 8 new/variant enemies + `krate-bug` & `queen`) demonstrating their real combat mechanics, abilities, and counterplay against opponents, embedded automatically in Planet Hub & Mission Briefing dossier cards (`src/campaign-menu.js`), toggleable on compact shared-unit/hostile strips, and playable on-demand inside `#unit-guide` (`game.js`).

## Acceptance criteria

- [x] `src/unit-demos.js` (`window.TriumphUnitDemos`) defines deterministic `288x128` 4.8s looping combat scenes for all 45 units (`35` troopers + `10` enemies), uses real sprite/pixel renderers (`TriumphRendering`, `TriumphEnemyPixelArt`, `TriumphDesertWorm`), zero `Math.random`, zero network calls, zero `document.createElement('canvas')` inside `renderFrame`, and manages a shared `requestAnimationFrame` scheduler (`mount`, `unmount`, `unmountAll`, click-to-pause).
- [x] `src/unit-demos.js` is registered after `src/rendering.js` and before `game.js` in `index.html`, `tools/check-recreation.cjs`, and `tools/check-project.cjs`.
- [x] `src/campaign-menu.js` + `style.css` mount live inline demos inside Planet Hub & Mission Briefing trooper/enemy dossier cards, add click-to-preview inline demos on Shared Forces & Hostile Signatures strips, and cleanly call `TriumphUnitDemos.unmountAll` on view transitions, menu close, and deploy.
- [x] `game.js` + `style.css` add click-to-play `▶ Watch combat demo` toggles inside `#unit-guide` cards (at most 1 active at a time, unmounted on modal close) while preserving `#unit-portrait-<trooper>` cold-load & draw parity (`tools/check-unit-guide.cjs` passes unchanged).
- [x] `tools/check-unit-demos.cjs` (wired into `tools/dev.cjs`) and `tools/check-campaign-menu.cjs` verify all 45 units across multiple phases, balanced `save`/`restore`, distinct rendering, clean unmounting, and `#unit-guide` toggles; `node tools/dev.cjs test` passes (`exit 0`) and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- User requested on 2026-12-12: "I also think that each trooper type and each enemy type should get a small video or animation showing what they do, even against enemies and stuff."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, or `assets/audio/*`.

## Sessions

- [2026-12-12 / 010](../journal/2026-12-12-010-unit-combat-demo-animations.md)
