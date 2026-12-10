# Add 8 Wave-2 Atlas custom terrains

- Ticket: TRI-101; state in [local board](../BOARD.md).
- Branch: `feat/tri-101-wave2-maps`

## Goal and user-visible outcome

Build deterministic `1024x768` custom terrain bundles from the approved Gate 6 Atlas selections for Maritime (`maritime-breakwater-crescent`, `maritime-twin-basins`), Capital (`capital-courtyard-succession`, `capital-transit-loop`), Industrial (`industrial-conveyor-braid`, `industrial-horseshoe-foundry`), and Mercenary Frontier (`mercenary-broken-escarpment`, `mercenary-landing-pincer`).

## Acceptance criteria

- [x] Generate `terrain.png`, `collision.png`, `geometry.json`, and `terrain.js` for all 8 Wave-2 Atlas layouts with strict `Image.composite` solid/passable isolation, solid top 32px HUD strip, and `98,304`-byte LSB-first collision masks.
- [x] Verify `18px` node/edge disk clearance, corridor centerline continuity, and 8/8 SHA256 reproducibility via `tools/check-wave2-terrains.cjs`.

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `8577f58f964ea2f80e2c8c90139336387bbcb3ce` after `fidelity-auditor` `APPROVED` and `node tools/check-wave2-terrains.cjs` (`ok: true`, `8/8` reproducible).
