# Add 14-world ambient animations and custom unit motion

- Ticket: TRI-098; state in [local board](../BOARD.md).
- Branch: `feat/tri-098-world-animations`

## Goal and user-visible outcome

Add deterministic, HUD-safe ambient biome animations across all 14 worlds plus animated custom soldier/enemy motion, muzzle recoil, specialist equipment FX, and combat FX, controllable via a Controls toggle (`#world-animations`).

## Acceptance criteria

- [x] Implement zero-DOM, zero-`Math.random()` `src/world-animations.js` covering all 14 worlds (`resolveBiome`, `drawBiome`, `drawUnitMotion`, `drawCombatFx`), clipped strictly to `y >= 36` and returning `null` for original missions `1..9`.
- [x] Wire `#world-animations` toggle (enabled by default in browser, persisted in `localStorage`) via `view.worldAnimationsEnabled` without mutating `s` or `api.state()`.
- [x] Verify `tools/check-world-animations.cjs`, `tools/check-rendering.cjs`, `tools/check-input.cjs`, `tools/check-support.cjs`, and `node tools/dev.cjs test` pass (`exit 0`).

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `4cfa6439cab5d4547c4af3708721b7298f61d50a` after `fidelity-auditor` `APPROVED` and full suite `exit 0`. Live browser rendering remains unverified.
