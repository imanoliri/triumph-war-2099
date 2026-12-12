# Rebalance Siege Spitters, Volcanic M2, 13 bosses, and planet specialists

- Ticket: TRI-112; state in [local board](../BOARD.md).
- Branch: `feature/campaign-combat-rebalance`

## Goal and user-visible outcome

Eliminate unfair early-spawn artillery wipes and bullet-sponge boss fights, fix the Volcanic M2 opening layout, and make all planet specialist troopers feel durable and rewarding to command while keeping the original 9 Khora Prime missions intact.

## Acceptance criteria

- [x] `src/custom-enemies.js` nerfs `siege-spitter` (`hp: 6`, `range: 250`, `interval: 6.0`, `windup: 2.0`, `markRadius: 28`, `impactRadius: 26`, `damage: 1`, `nextShotAt: 2.2`) and tunes `brace-beetle`, `signal-moth`, `tether-hunter`, `brood-courier`, and `echo-decoy` to fair tactical pressure.
- [x] `src/custom-missions.js` repositions `custom-volcanic-fissure-bridges-m2` opening enemies on passable, reachable, >=20px-separated coordinates so the starting squad is not shelled or flanked on second 1.
- [x] `src/planet-bosses.js` reduces `BASE_HP` (~30-35% across all 13 bosses), raises armored ordinary multipliers to `0.7-0.75` while keeping broken-armor vulnerability windows, and caps Phase-1 AoEs at 1 / Phase-2 AoEs at 2 with longer telegraphs and slower minion summons.
- [x] Planet specialist troopers (`2 HP`, heavy specialists `3-4 HP`, plus buffed kits, heal caps, and `-1s` Mk-II `ABILITY_SPECS` cooldowns min `4s`) are updated across `src/*-troopers.js`, `src/winter-gunner.js`, `src/corner-ambusher.js`, `src/recon.js`, `src/campaign-soldiers.js`, `game.js`, `index.html`, and `src/campaign-menu-data.js` while original 9 Khora Prime `soldier` (`1 HP`), `commander`, `commando`, `tank`, and `robot` remain unchanged.
- [x] Regression tests (`tools/check-*.cjs`, including a new Volcanic M2 opening-survivability check) pass via `node tools/dev.cjs test` (`exit 0`, verified on `ff9e84c`; targeted parity suite passed on `773dd04`; full main suite running post-merge) and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- Preserve original 9 Khora Prime missions and `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`.
- Synchronize `TROOPER_DOSSIERS`, `index.html` controls text, and `#unit-guide` rows in `game.js` with the actual rebalanced runtime values.

## Sessions

- [2026-12-12 / 004](../journal/2026-12-12-004-campaign-combat-rebalance.md)
