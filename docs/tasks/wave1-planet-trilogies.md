# Add 6 playable Wave-1 M2/M3 planet trilogy missions (Snow, Volcanic, Jungle)

- Ticket: TRI-100; state in [local board](../BOARD.md).
- Branch: `feat/tri-100-wave1-campaign`

## Goal and user-visible outcome

Deliver M2 (Veteran Mk-II escalation) and M3 (Planet Bug Boss climax) custom missions for Snow, Volcanic, and Jungle on their approved Atlas terrains, across all 5 difficulty profiles (`veryeasy`..`veryhard`).

## Acceptance criteria

- [x] Register all 6 Wave-1 Atlas terrain bundles and add 6 playable M2/M3 missions (`custom-snow-glacier-fork-m2`, `custom-snow-ice-teeth-m3`, `custom-volcanic-fissure-bridges-m2`, `custom-volcanic-quarry-trident-m3`, `custom-jungle-ruin-spiral-m2`, `custom-jungle-three-clearings-m3`) in `src/custom-missions.js` and `index.html`.
- [x] Preserve existing M1 missions, rosters, and 5-profile difficulty baselines untouched.
- [x] Verify passability, `TriumphNavigation.reachable`, Mk-II veterans, custom enemies, Planet Boss victory/restart gates across all 6 missions × 5 difficulties in `tools/check-wave1-campaign.cjs`.

## Sessions

- [2026-12-10 / 001](../journal/2026-12-10-001-wave1-planet-trilogies.md)

## Integration

Squash commit `d17dca7cc89e3d8603e94c06bd89fe4cc3dcdf46` after `fidelity-auditor` `APPROVED` and `11` post-merge VM suites passing (`exit 0`). Live browser visual check was blocked by missing Chrome DevTools remote debugging.
