# 2026-12-13 / 004 — planet-tuned-default-reinforcements

- Task: [planet-tuned-default-reinforcements](../tasks/planet-tuned-default-reinforcements.md)
- Date: 2026-12-13 (Europe/Berlin); session 004 across all features that day
- Branch: `feature/planet-tuned-default-reinforcements`
- Starting commit: `928fdf47f17f54ac0d448a21906881a6f9d0b9ba`
- Status: done (squash-merged into `main` at `b719761777ddc8abad612aaeb692bb400a46a259`)

## Starting context

- Checked out `feature/planet-tuned-default-reinforcements` at `928fdf4` in isolated worktree `C:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099-tri-120`.
- Before changes, `src/support-lifecycle.js` defaulted `composition(type)` to `Array(5).fill('soldier'|'commando')` and `reinforce(type, option)` left `payload` as `null` whenever `s.reinforcementCompositions` was unset, dropping plain `soldier`s even on custom planet missions with planet-specific specialist rosters.

## Work performed

1. **`src/support-lifecycle.js`:**
   - Added `defaultPlanetComposition(type)` returning a 5-slot specialist squad containing every non-`soldier`/`commando` specialist from `compositionRoster()` first, filling remaining air slots with `commando` (if in roster) then cycling specialists, and filling remaining ground slots by cycling specialists up to 4 and placing `soldier` (if in roster) in slot 5. Original missions (`!s.customMission`) and `custom-flash-silent-return` `air` return `Array(5).fill(fallback)`.
   - Updated `composition(type)` to return `[...(getState().reinforcementCompositions?.[type] || defaultPlanetComposition(type))]` without mutating `s.reinforcementCompositions` until Save.
   - Updated `reinforce(type, option)` to resolve `payload` with strict precedence `configured || explicitOption || customSupportPayload || planetDefault || null` and `usesCompositionSlots = Boolean(configured || planetDefault)`, passing `usesCompositionSlots` to `addTroop(...)` and setting `compositionSlot: true` (plus `repeatPayload: true` for `air`) on spawned carriers/aircraft/ziplines.
2. **`src/airless-moon-troopers.js`:**
   - Updated `attach(u, s, { unit, blocked, line })` to check `line(u, p, blocked)` (via `window.TriumphNavigation?.line`) across cardinal offsets (`-16x, +16x, +16y, -16y, same`) so a carrier-delivered `drone-operator` on `custom-airless-moon-outpost-strike` never spawns its `combat-drone` across a thin wall from the operator.
3. **Regression tests (`tools/check-custom-support.cjs`, `tools/check-reinforcement-menu.cjs`):**
   - Updated `tools/check-custom-support.cjs` Dunes `maxAliens = 1` cap check to count `u.reinforcementCapSlot || ['soldier', 'commando'].includes(u.type)` and assert that Dunes carrier delivery stops at 1 unit and delivers Desert specialist `rider-scout`.
   - Added a comprehensive verification block to `tools/check-reinforcement-menu.cjs` covering Original Missions 1–9 (`soldier`/`commando` defaults and `payload: null`), all 46 custom missions across all 14 worlds (pre-selected `#reinforcement-menu` slots, unmutated `{ troops: null, air: null }` without Save, unconfigured `reinforce('troops')` specialist carrier delivery, and M2/M3 Mk-II veteran promotion), and `custom-flash-silent-return` `air` isolation (`commando` default and `payload: null`).

## Chronological log

- 2026-12-13: Read `AGENTS.md`, `docs/WORKER.md`, task spec, journal, `src/support-lifecycle.js`, `tools/check-custom-support.cjs`, and `tools/check-reinforcement-menu.cjs`.
- 2026-12-13: Implemented `defaultPlanetComposition(type)`, `composition(type)`, and `reinforce(type, option)` in `src/support-lifecycle.js`.
- 2026-12-13: Ran `tools/check-custom-support.cjs`; diagnosed `custom-airless-moon-outpost-strike` `combat-drone` spawning across a wall via `{x: u.x - 16, y: u.y}` when `drone-operator` arrived at `(92.97, 199.50)`. Fixed `attach()` in `src/airless-moon-troopers.js` to require clear `line(u, p, blocked)` and updated Dunes cap assertion in `tools/check-custom-support.cjs`.
- 2026-12-13: Re-ran `tools/check-airless-moon-troopers.cjs` and `tools/check-custom-support.cjs` (both passed).
- 2026-12-13: Added comprehensive TRI-120 verification block to `tools/check-reinforcement-menu.cjs` and ran `check-reinforcement-menu.cjs`, `check-rally-specialists.cjs`, `check-input.cjs` (all passed).
- 2026-12-13: Ran full `node tools/dev.cjs test` across 142 scripts and all suites (`exit 0`).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node tools/check-airless-moon-troopers.cjs` | passed | Exit 0; Heavy/Drone/Operator checks + wall-aware `attach` passed |
| `node tools/check-custom-support.cjs` | passed | Exit 0; all 7+ custom mission support/route/cap checks across 5 profiles + Dunes `rider-scout` `maxAliens=1` cap passed |
| `node tools/check-reinforcement-menu.cjs` | passed | Exit 0; Original 1–9 parity, all 46 custom missions / 14 worlds pre-selection + unconfigured specialist carrier delivery + M2/M3 Mk-II promotion, and `custom-flash-silent-return` air isolation passed |
| `node tools/check-rally-specialists.cjs` | passed | Exit 0 |
| `node tools/check-input.cjs` | passed | Exit 0 |
| `node tools/dev.cjs test` | passed | Exit 0; syntax checked 142 scripts and passed all suites (including `tools/check-recreation.cjs`) |
| Live browser playtest | unavailable | Headless Node VM simulation only; live browser rendering/audio playback not verified |

## Unresolved issues and risks

- Live browser rendering and audio playback remain unverified in this headless environment; all simulation, DOM modal, and route checks ran in Node VM fixtures.
- `check-tooling.cjs` creates ignored disposable fixtures under `work/tooling-*` during `node tools/dev.cjs test` (excluded by `.gitignore`).

## Next action / handoff

- Integrated onto `main` at squash commit `b719761777ddc8abad612aaeb692bb400a46a259` (from worker commit `c54f939bc0a327179fd710770a94be6230c8d394`), rebuilt `dist/TriumphWar2099.exe` (`38,181,888` bytes, `--self-check` `files=1397 sprites=995 maps=9 customTerrains=44 src=39`), and verified targeted suites + `dev.cjs check` + `check-windows-exe` on `main`. Ready for player playtesting in `dist/TriumphWar2099.exe` or `node serve.cjs`.
