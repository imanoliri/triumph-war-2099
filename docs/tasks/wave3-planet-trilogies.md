# Add 10 playable Wave-3 and Orbital Scrapyard M2/M3 planet trilogy missions

- Ticket: TRI-106; state in [local board](../BOARD.md).
- Branch: `work/tri-106-wave3-campaign`

## Goal and user-visible outcome

Deliver M2 (Veteran Mk-II Escalation) and M3 (Planet Bug Boss Finale) playable custom missions for Toxic Marsh, Airless Moon, Floating Habitats, Abandoned World, and Orbital Scrapyard across all 5 difficulty profiles (`veryeasy`..`veryhard`), including `jetpack-infantry` opt-in deployment (`extraRoster`) on Airless Moon and Floating Habitats.

## Acceptance criteria

- [x] Register all 10 Wave-3 & Orbital Atlas terrain bundles before `src/custom-missions.js` in `index.html` and `tools/check-recreation.cjs`, and add all 10 missions to `src/custom-missions.js` (`wave3Profiles`) and `#mission`.
- [x] Deploy `jetpack-infantry` (`extraRoster: ['jetpack-infantry']`) on Airless Moon and Floating Habitats M2/M3 without mutating M1 `worldRosters`.
- [x] Verify all 10 missions × 5 difficulties (`50` configs), `sky-sovereign` 3-anchor leaps, `extraRoster` menu eligibility, custom enemies, bosses, and M1 isolation via `tools/check-wave3-campaign.cjs` and full `node tools/dev.cjs test` (`exit 0`).

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `df52133855ede60ba03eec2dd51c145944f6ec4e` after `fidelity-auditor` `APPROVED` and full sequential `node tools/dev.cjs test` on `main` (`exit 0`, all 60 scripts passing). Live browser rendering and audio remain unverified.
