# 2026-12-12 / 013 — abyssal-leviathan-auto-abilities-and-shield-range

- Task: [abyssal-leviathan-auto-abilities-and-shield-range](../tasks/abyssal-leviathan-auto-abilities-and-shield-range.md)
- Date: 2026-12-12 (Europe/Berlin); session 013 across all features that day
- Branch: `fix/abyssal-leviathan-auto-abilities-and-shield-range`
- Starting commit: `923dda94de6a653437bf310f332c215b5df2007d`
- Status: review

## Starting context

Starting at `923dda94de6a653437bf310f332c215b5df2007d` on `fix/abyssal-leviathan-auto-abilities-and-shield-range` in isolated worktree `C:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099-tri-117`. Task TRI-117 scopes three coordinated gameplay updates: Abyssal Leviathan rebalance, reliable AI auto-trigger for all 27 Mk-II veteran abilities + `addTroop` veteran promotion on `veteranStart` missions, and a `115px` Shield Trooper attack range for front-line positioning.

## Work performed

1. **Part A — Rebalance Abyssal Leviathan**:
   - `src/planet-bosses.js`: updated `BASE_HP['abyssal-leviathan']` (`84 -> 62`), `ARMOR_SPECS['abyssal-leviathan']` (`ordinary: 0.85`, `broken: 1.75`, `duration: 5.5`, `onBreak` slow `t + 5.5`), `create()` `minionCap` (`1`), and `stepAbyssalLeviathan()` (speed `7/13`, aggro `265`, P1 ring radius `42` / delay `2.1s` / dmg `1`, P2 rings radius `44` / delays `2.05s` & `2.55s` / offset `-68` / dmg `1`, cooldown `5.0s / 6.2s`, `siege-spitter` interval `14.0s`).
   - Synced text in `src/custom-missions.js` (`maritimeM3` brief `0.85x damage`), `src/campaign-menu-data.js` (`BOSS_DOSSIERS['abyssal-leviathan']`: `HIGH`, `0.85x dmg`, `1.75x / 5.5 s window`), and `game.js` (`INSPECTOR_DOSSIERS['abyssal-leviathan']`).
2. **Part B — Reliable AI Auto-Trigger for All 27 Trooper Abilities**:
   - `src/support-lifecycle.js`: `addTroop()` now promotes arriving specialists when `s.customMission?.veteranStart` is `true` or includes `u.type` (excluding commanders, keeping M1 missions untouched).
   - `src/campaign-soldiers.js`: expanded `AUTO_RANGES` to cover all 27 abilities at full engagement distances; synced `chain-overload` (`165px`), `weakpoint-tag` (`245px`), `catalyst-surge` (`150px`), `breaching-cluster` (`245px`), `hull-crack-blast` (`140 / 290` life), and `cryo-dome` AoE telegraph matching; updated `shouldAutoTrigger(u, s, helpers = {})` for self/ally bio-shield/heal triggers (`overcharge-shield`, `field-overhaul`), `aegis-wall` telegraphs/hostiles (`140px`), `bulwark-stance` (`220px` + ally bio-shield), `cryo-dome` AoE telegraphs + `210px` fallback, `flare-decoy` (`weaver-drop` telegraph `260px`, holding against an active non-leaping `apex-canopy-weaver` and triggering at `245px` otherwise), and active `focusTarget`/`ai.target` fallback.
3. **Part C — Shorter Shield Trooper Attack Range (115px)**:
   - `src/capital-troopers.js`: added `shieldRange: 115` to `rules`.
   - `src/combat.js`: wired `shieldRange` (`115`) into `humanFiringLane`, `aimHuman` (advancement check, range, and fire gate), and `fire` (`life: 115 / 290`).
   - `src/orders.js`: wired `shieldRange` (`115`) into `focusAttackStep` and `attackMoveStep`.
   - `game.js`: retained `245px` `perceive` sight for `shield-trooper`, added `shieldRange` (`115`) in `friendlyTargetCost`, and set `closeRange = 105` in `update()` for `order === 2` and `order !== 1` so Shield Troopers move ahead of backline soldiers/lasers.
   - Synced UI copy in `src/campaign-menu-data.js`, `game.js` (`showUnits()` and `INSPECTOR_DOSSIERS`), and `index.html` (`#controls`).
4. **Regressions**:
   - Updated `tools/check-waves23-bosses-mk2.cjs` (Abyssal Leviathan stats/telegraphs/duration, exhaustive 27/27 auto-trigger check at realistic engagement distances without manual input, and `addTroop` veteran promotion on M3 vs M1).
   - Updated `tools/check-capital-troopers.cjs` (`shieldRange === 115`, non-fire at `180px`, advancing ahead of `soldier` under Normal and `attackMoveStep`, and firing `115px` rounds within range).

## Chronological log

- 2026-12-12: Read `AGENTS.md`, `docs/WORKER.md`, task/journal files, and target source/test modules.
- 2026-12-12: Implemented Parts A, B, and C across `src/`, `game.js`, `index.html`, and updated `tools/check-waves23-bosses-mk2.cjs` and `tools/check-capital-troopers.cjs`.
- 2026-12-12: `node tools/dev.cjs check`, `node tools/check-capital-troopers.cjs`, and `node tools/check-waves23-bosses-mk2.cjs` passed.
- 2026-12-12: Full `node tools/dev.cjs test` caught `check-planet-bosses.cjs:153` (`flare-decoy` firing at `apex-canopy-weaver` before its leap); refined `flare-decoy` in `shouldAutoTrigger` to hold when a living `apex-canopy-weaver` is present without an active `weaver-drop` telegraph, re-verified `check-planet-bosses.cjs` and `check-waves23-bosses-mk2.cjs`, and re-ran full `node tools/dev.cjs test` (64/64 scripts passed).
- 2026-12-12: Addressed `fidelity-auditor` review findings: fixed `tools/check-capital-troopers.cjs` Normal-order assertion to track `shield-trooper`'s exact `115/290 - 0.05` post-step bullet life independently of the backline `soldier`, and synced `src/campaign-menu-data.js` Mk-II range copy (`arc-technician` `165 px reach`, `tracker` `245 px`, `chemical-trooper` `150 px`, `breacher` `140 px`). Re-verified `dev.cjs check`, `check-capital-troopers.cjs`, `check-campaign-menu.cjs`, `check-unit-demos.cjs`, and `check-waves23-bosses-mk2.cjs`.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Automated checks | passed | `node tools/dev.cjs test` (141 scripts syntax-checked; all 64 `tools/check-*.cjs` suites exited 0 after final code edit) |
| Live browser playtest | unavailable | Headless Node VM simulation only; live browser rendering and audio playback remain unverified |

## Unresolved issues and risks

- Live browser rendering/playability and audio feel are unverified in this headless Node environment.

## Next action / handoff

Ready for director review and squash-merge of branch `fix/abyssal-leviathan-auto-abilities-and-shield-range` into `main` (do not push without authorization).
