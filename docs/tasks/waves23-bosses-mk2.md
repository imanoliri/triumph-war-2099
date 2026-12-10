# Add 10 Waves 2-3 & Orbital planet bosses and 18 Mk-II abilities

- Ticket: TRI-104; state in [local board](../BOARD.md).
- Branch: `work/tri-104-waves23-bosses-mk2`

## Goal and user-visible outcome

Complete multi-phase Planet Bug Bosses (`13` total across all World Map Atlas planets) and Mk-II Veteran `auto-plus-manual` special abilities (`27` specialists total in `src/campaign-soldiers.js`), with additive bullet attack tag forwarding so projectile-based Mk-II skills trigger signature boss counterplay without affecting legacy missions.

## Acceptance criteria

- [x] Expand `src/planet-bosses.js` with 10 multi-phase Planet Bug Bosses (`chitin-stalker-queen`, `abyssal-leviathan`, `spire-overmind`, `foundry-juggernaut`, `dune-dreadnought`, `mire-hydra`, `crater-tyrant`, `sky-sovereign`, `ash-warden`, `void-hull-behemoth`), 5-difficulty scaling, `y >= 36` Boss HUD, counterplay windows, and `defeatBoss` gating.
- [x] Expand `src/campaign-soldiers.js` with all 18 remaining Mk-II Veteran abilities (`KeyQ` / `#special-ability` + auto-trigger) and propagate additive bullet attack tags in `src/projectiles.js` and `game.js` (`damage` consumes `markedUntil`/`weakpointUntil` `+1` bonus damage; `step`/`humanSpeedMultiplier` consume drone `overclockUntil`) with zero M1..M9 state mutation.
- [x] Verify all 10 new bosses and 18 new Mk-II abilities in real VM tests (`tools/check-waves23-bosses-mk2.cjs`), legacy suites (`check-input.cjs`, `check-rendering.cjs`, `check-support.cjs`), and full `node tools/dev.cjs test` (`exit 0`).

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `22333c2f7f5c46c6c1f177d283ac0ee3044d3262` after `TRI-104 Fidelity Re-Auditor` `APPROVED` (re-verified `sky-sovereign` cancelled dive telegraph cleanup, live `markedUntil`/`weakpointUntil`/`overclockUntil` consumption, and dead field removal) and full `node tools/dev.cjs test` (`exit 0`). Live browser rendering and audio remain unverified.
