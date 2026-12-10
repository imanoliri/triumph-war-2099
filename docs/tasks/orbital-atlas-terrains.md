# Add 2 Orbital Scrapyard Atlas custom terrains

- Ticket: TRI-103; state in [local board](../BOARD.md).
- Branch: `work/tri-103-orbital-terrains`

## Goal and user-visible outcome

Build deterministic `1024x768` custom terrain bundles from the remaining Orbital Scrapyard World Map Atlas options (`orbital-scrapyard-a` → `orbital-boarding-zigzag` and `orbital-scrapyard-c` → `orbital-parallel-derelicts`; M1 already uses `orbital-scrapyard-b`) so Orbital Scrapyard has a full 3-mission trilogy arena set.

## Acceptance criteria

- [x] Generate `terrain.png`, `collision.png`, `geometry.json`, and `terrain.js` for `orbital-boarding-zigzag` and `orbital-parallel-derelicts` with strict `Image.composite` solid/passable isolation, solid top 32px HUD strip, and `98,304`-byte LSB-first collision masks.
- [x] Verify `18px` node/edge disk clearance, corridor centerline continuity, and 2/2 SHA256 reproducibility via `tools/check-orbital-atlas-terrains.cjs`.

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `4489ce81967e0126ee2829efee00ab8768ff4b97` after `fidelity-auditor` `APPROVED`, `node tools/check-orbital-atlas-terrains.cjs` (`ok: true`, `2/2` reproducible), and full `node tools/dev.cjs test` (`exit 0`). Live browser rendering remains unverified.
