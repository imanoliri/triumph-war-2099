# 2026-12-12 / 004 — campaign-combat-rebalance

- Task: [campaign-combat-rebalance](../tasks/campaign-combat-rebalance.md)
- Date: 2026-12-12 (Europe/Berlin); session 004 across all features that day
- Branch: `feature/campaign-combat-rebalance`
- Starting commit: `8eee2b6b1191b9346b84655f9edb785daf3faf02`
- Status: ready for review

## Starting context

Assigned ticket TRI-112 on `feature/campaign-combat-rebalance` from `8eee2b6b1191b9346b84655f9edb785daf3faf02`. Original 9 Khora Prime missions, legacy units (`soldier` 1 HP, `commander`, `commando`, `tank`, `robot`), Desert Riders (`rider-scout`, `dune-guard`, `field-mechanic`, `convoy-crawler`), and original assets remain untouched.

## Work performed

1. **Custom Enemies (`src/custom-enemies.js`)**:
   - `siege-spitter`: `hp: 6`, `range: 250` (approach `215`), `interval: 6.0`, `windup: 2.0`, `markRadius: 28`, `impactRadius: 26`, `damage: 1`, `nextShotAt: 2.2`.
   - `brace-beetle`: `hp: 8`; frontal brace `activeUntil = s.t + 1.6` with `recoverUntil = s.t + 4.0` (2.4s vulnerable window) in both `absorbDamage` and `stepBraceBeetle`.
   - `signal-moth`: `hp: 5`, `interval: 5.5` (`nextPulseAt: 5.5`).
   - `tether-hunter`: `hp: 5`, `range: 165`, `slowDuration: 1.8`.
   - `brood-courier`: `hp: 9`, `eggsRemaining: 3`.
   - `echo-decoy`: `hp: 5`.
2. **Volcanic M2 Opening Layout (`src/custom-missions.js`)**:
   - Verified passability mask (`blocked: false`, `reachable: true`, `>=20px` clear of nests/hazards/bugs) on `volcanic-fissure-bridges` terrain (`(510, 260)` is lava).
   - Repositioned `custom-volcanic-fissure-bridges-m2` `customEnemies` to `brace-beetle`s at `(190, 480)` and `(850, 480)` and `siege-spitter`s at `(510, 160)` and `(430, 340)` (278px+ from the starting squad).
   - Updated the 9 Wave-2/3 M3 mission briefs to reflect `(otherwise 0.7x/0.75x damage)`.
3. **Planet Bosses (`src/planet-bosses.js`)**:
   - Reduced `BASE_HP` across all 13 bosses (`cryo-matriarch: 75`, `magma-colossus: 88`, `apex-canopy-weaver: 68`, `chitin-stalker-queen: 78`, `abyssal-leviathan: 84`, `spire-overmind: 78`, `foundry-juggernaut: 90`, `dune-dreadnought: 84`, `mire-hydra: 80`, `crater-tyrant: 88`, `sky-sovereign: 74`, `ash-warden: 84`, `void-hull-behemoth: 88`).
   - Raised `ARMOR_SPECS` and `cryo-matriarch` ordinary multipliers to `0.7–0.75` while preserving `1.5x–1.85x` broken-armor windows.
   - Tuned `magma-colossus` (`slamRadius: 52`, `slamDamage: 2`, `escortCap: 1`, windups `+0.4s`, escort interval `7.5s`), capped other bosses' Phase-1 AoE damage at `1` and Phase-2 AoE damage at `2`, lengthened AoE telegraphs `+0.3s–0.35s`, and slowed Phase-2 minion spawns `+25%` (`abyssal-leviathan` summon interval `9.0s`, cap `2`).
4. **Planet Specialists (`src/*-troopers.js`, `src/winter-gunner.js`, `src/corner-ambusher.js`, `src/recon.js`, `src/campaign-soldiers.js`, `src/combat.js`, `src/orders.js`, `src/rendering.js`, `game.js`)**:
   - Applied HP buffs via `SPECIALIST_HP` / `specialistMaxHp` in `unit()` and `loadCustomMission()`: `heavy-trooper: 4`, `heavy-riveter: 3`, `breacher: 3`, `shield-trooper: 2` (`shieldHP: 4`, `shieldRecharge: 4.5`), `combat-drone` (`droneHP: 2`), and the other 23 planet specialists `2 HP`.
   - Updated `VEHICLE_HEAVY_CAPS` and `TriumphAbandonedTroopers.caps` so `field-medic`, `recovery-trooper`, `aegis-wall`, and `bulwark-stance` heal injured `2–4 HP` specialists while still granting `bioShield` to non-vehicle human units.
   - Applied all kit parameter buffs (`cooling-trooper`, `demolition-trooper`, `field-medic`, `flamethrower-trooper`, `jetpack-infantry`, `chemical-trooper`, `incendiary-trooper`, `recovery-trooper`, `breacher`, `mine-layer`, `arc-technician`, `heavy-riveter`, `corner-ambusher`, `platform-defender`, `mobile-skirmisher`, `tracker`, `recon`, `winter-gunner`, `suppressor`, `grenadier`, `laser-cannon`, `weapon-specialist`, `bounty-hunter`, `heavy-trooper`) and reduced Mk-II `ABILITY_SPECS` cooldowns by `1s` (min `4s`).
   - Note on `chemical-trooper` (`src/toxic-marsh-troopers.js`): adjusted `delay` from `1.0` to `0.75` alongside `interval: 0.9` so continuous `0.9s` sprays resolve each pending bio-dose before the next spray refreshes `a.chemicalDose.at` (preventing self-starvation).
5. **Docs, UI, & Regression Tests (`src/campaign-menu-data.js`, `game.js`, `index.html`, `tools/check-*.cjs`)**:
   - Synchronized `TROOPER_DOSSIERS`, `BOSS_DOSSIERS`, `game.js` `showUnits()` table & shield string, and `index.html` `#controls` dialog text.
   - Updated 20 affected `tools/check-*.cjs` regression suites to match the rebalanced values and added the Volcanic M2 opening-survivability check in `tools/check-wave1-campaign.cjs`.

## Chronological log

- Applied custom enemy, Volcanic M2 layout, boss, specialist, dossier, unit-guide, and `#controls` updates across `src/`, `game.js`, and `index.html`.
- Ran targeted checks (`task-160`), updated affected `tools/check-*.cjs` assertions, fixed `3.05 + 1.4` float tolerance in `tools/check-winter-gunner.cjs`, fixed `soldier` HP check (`1`) in `tools/check-maritime-troopers.cjs`, lowered Phase-2 shatter test damage (`30 -> 15`) on 75-HP Cryo Matriarch in `tools/check-planet-bosses.cjs`, fixed `delay: 0.75` in `src/toxic-marsh-troopers.js` so `0.9s` sprays resolve damage, and added Volcanic M2 opening-survivability check in `tools/check-wave1-campaign.cjs`.
- Verified all 5 fixed suites pass (`task-278`, `FAILS=0`) and ran full `node tools/dev.cjs test` (`task-282`, `exit 0`).
- **Revision (`fidelity-auditor` text-parity follow-up):** Updated `TROOPER_DOSSIERS['chemical-trooper']` (`cadence` / `summary` `0.75 s delay`) in `src/campaign-menu-data.js`; updated `index.html` `#controls` (`0.75 seconds` chemical toxin delay and `Jungle menus offer Recon and Field Medic; planet specialist infantry start with 2–4 HP.`); updated `airlessMoon.brief` (`4 HP`), `abandoned.brief` (`155px flame cone`, `four stationary 1 HP kits for injured robots, vehicles, and multi-HP specialists`), and `orbital.brief` (`six explicitly ordered mines`, `enemy-only 3 damage`, `130px single-target 4 damage every 1.4s`) in `src/custom-missions.js`; updated `tools/check-airless-moon-mission.cjs` Heavy Trooper HP assertion (`3` -> `4`) and `tools/check-abandoned-terraces.cjs` flame cone comment (`120px` -> `155px`).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Automated checks | passed | `node tools/dev.cjs test` exited with code `0` (`Duration: 12m55s`; `Syntax checked 137 scripts.`, all legacy, custom, campaign, Volcanic M2 survivability, Windows packaging self-check `files=1387 sprites=995 maps=9 customTerrains=44 src=37`, and board mirror checks passed) |
| Targeted text-parity follow-up checks | passed | `node --check src/campaign-menu-data.js`, `node --check src/custom-missions.js`, `node tools/check-campaign-menu.cjs`, `node tools/check-project.cjs`, `node tools/audit-fidelity.cjs`, `node tools/check-airless-moon-mission.cjs`, `node tools/check-abandoned-terraces.cjs`, `node tools/check-orbital-scrapyard.cjs`, `node tools/check-toxic-marsh-troopers.cjs`, `node tools/check-unit-guide.cjs`, and `node tools/check-custom-missions.cjs` all exited `0` after the final text/test edits |
| Live browser playtest | unverified | Node VM headless regression suite only; no live browser playtest performed |

## Unresolved issues and risks

- `fidelity-auditor` review sign-off pending on `feature/campaign-combat-rebalance`.
- `chemical-trooper` `delay` was lowered from `1.0s` to `0.75s` because `interval: 0.9s < 1.0s` caused continuous resprays to refresh `a.chemicalDose.at` before detonation.

## Next action / handoff

1. Review commit on `feature/campaign-combat-rebalance` via `fidelity-auditor`.
2. Merge via project director workflow once approved (`docs/board.json` untouched).
