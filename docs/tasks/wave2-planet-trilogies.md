# Add 10 playable Undercity and Wave-2 M2/M3 planet trilogy missions

- Ticket: TRI-105; state in [local board](../BOARD.md).
- Branch: `work/tri-105-wave2-campaign`

## Goal and user-visible outcome

Deliver M2 (Veteran Mk-II Escalation) and M3 (Planet Bug Boss Finale) playable custom missions for Undercity, Maritime, Capital, Industrial, and Mercenary Frontier across all 5 difficulty profiles (`veryeasy`..`veryhard`).

## Acceptance criteria

- [x] Register all 10 Wave-2 Atlas terrain bundles before `src/custom-missions.js` in `index.html` and `tools/check-recreation.cjs`, and add all 10 missions to `src/custom-missions.js` (`wave2Profiles`) and `#mission`.
- [x] Preserve M1 missions, rosters, and 5-profile difficulty baselines (`check-difficulty-profiles.cjs`, `check-harbor-watch.cjs`, `check-district-twelve.cjs`) intact.
- [x] Verify passability, `TriumphNavigation.reachable`, staging spacing `>= 26px`, Mk-II veterans, custom enemies, Boss P1/P2 HUD & gating, and restart resets across all 10 missions × 5 difficulties in `tools/check-wave2-campaign.cjs` and full `node tools/dev.cjs test` (`exit 0`).

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `d0f96f75b1d58d8aa05c5b59f82f801363604461` after `fidelity-auditor` `APPROVED` and full `node tools/dev.cjs test` (`exit 0`). Live browser playtesting and audio remain unverified.
