# Add 6 custom enemies, 3 Wave-1 planet bosses, 3 new soldiers, and Mk-II abilities

- Ticket: TRI-099; state in [local board](../BOARD.md).
- Branch: `feat/tri-099-enemies-bosses-soldiers`

## Goal and user-visible outcome

Implement all 6 approved catalogue enemy archetypes (`brace-beetle`, `signal-moth`, `siege-spitter`, `tether-hunter`, `brood-courier`, `echo-decoy`), 3 multi-phase Wave-1 Planet Bug Bosses (`cryo-matriarch`, `magma-colossus`, `apex-canopy-weaver`), 3 new soldiers (`field-medic`, `flamethrower-trooper`, `jetpack-infantry`), and M2 Veteran Mk-II `auto-plus-manual` special abilities (`KeyQ` / `#special-ability`).

## Acceptance criteria

- [x] Implement `src/custom-enemies.js`, `src/planet-bosses.js`, and `src/campaign-soldiers.js`, updating Jungle (`field-medic`) and Undercity (`flamethrower-trooper`) rosters plus Units portraits/cards while preserving legacy missions and baselines.
- [x] Render Top Boss HP/Phase bar strictly at `y >= 36` only when an alive boss exists, and gate boss victory cleanly in `src/missions.js`.
- [x] Verify `check-custom-enemies.cjs`, `check-planet-bosses.cjs`, `check-campaign-soldiers.cjs`, `check-unit-guide.cjs`, `check-rendering.cjs`, `check-input.cjs`, `check-support.cjs`, and full `node tools/dev.cjs test` (`56` scripts, `exit 0`).

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `ee2745e466d20bf53698ac8763f441e7e3fb9150` after `fidelity-auditor` `APPROVED` and full suite `exit 0`. Live browser rendering and audio remain unverified.
