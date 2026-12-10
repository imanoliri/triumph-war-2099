# Add 8 Wave-3 Atlas custom terrains

- Ticket: TRI-102; state in [local board](../BOARD.md).
- Branch: `feat/tri-102-wave3-maps`

## Goal and user-visible outcome

Build deterministic `1024x768` custom terrain bundles from the approved Gate 7 Atlas selections for Toxic Marsh (`toxic-marsh-reed-fan`, `toxic-marsh-sluice-diamonds`), Airless Moon (`airless-moon-crater-spokes`, `airless-moon-dome-necklace`), Floating Habitats (`floating-habitats-dock-chain`, `floating-habitats-platform-rings`), and Abandoned World (`abandoned-collapsed-boulevard`, `abandoned-enclave-spokes`).

## Acceptance criteria

- [x] Generate `terrain.png`, `collision.png`, `geometry.json`, and `terrain.js` for all 8 Wave-3 Atlas layouts with strict `Image.composite` solid/passable isolation, solid top 32px HUD strip, and `98,304`-byte LSB-first collision masks.
- [x] Verify `18px` node/edge disk clearance, corridor centerline continuity, and 8/8 SHA256 reproducibility via `tools/check-wave3-terrains.cjs`.

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `9d3bc9e2bce2a5c7b216b8391ad1faebdacda4b8` after `fidelity-auditor` `APPROVED` and `node tools/check-wave3-terrains.cjs` (`ok: true`, `8/8` reproducible).
