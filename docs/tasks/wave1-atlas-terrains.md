# Add 8 Wave-1 Atlas custom terrains

- Ticket: TRI-097; state in [local board](../BOARD.md).
- Branch: `feat/tri-097-wave1-maps`

## Goal and user-visible outcome

Build deterministic `1024x768` custom terrain bundles from the approved Gate 5 Atlas selections for Snow (`snow-glacier-fork`, `snow-ice-teeth`), Volcanic (`volcanic-fissure-bridges`, `volcanic-quarry-trident`), Jungle (`jungle-ruin-spiral`, `jungle-three-clearings`), and Undercity (`undercity-service-ladder`, `undercity-fan-galleries`).

## Acceptance criteria

- [x] Generate `terrain.png`, `collision.png`, `geometry.json`, and `terrain.js` for all 8 selected Wave-1 Atlas layouts with `Image.composite` solid/passable isolation, solid top 32px HUD strip, and `98,304`-byte LSB-first collision masks.
- [x] Verify `18px` node/edge disk clearance, corridor centerline continuity, and 8/8 SHA256 reproducibility via `tools/check-wave1-terrains.cjs`.
- [x] Leave all 995 original sprites, 9 original maps, and audio assets untouched.

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `124b92c692ac283a547695d8b75f75f95b153a33` after `fidelity-auditor` `APPROVED` and `node tools/check-wave1-terrains.cjs` (`ok: true`, `8/8` reproducible).
