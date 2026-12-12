# Rebalance Abyssal Leviathan, ensure all 27 Mk-II trooper abilities auto-trigger reliably, and shorten Shield Trooper attack range to 115px

- Ticket: TRI-117; state in [local board](../BOARD.md).
- Branch: `fix/abyssal-leviathan-auto-abilities-and-shield-range`

## Goal and user-visible outcome

1. Rebalance Abyssal Leviathan (`src/planet-bosses.js`, `src/custom-missions.js`, `src/campaign-menu-data.js`) so Maritime M3 is challenging yet fair: lower HP (`84 -> 62`), ease ordinary shell (`0.75x -> 0.85x`) and boost broken-shell exploit (`1.6x -> 1.75x` for `5.5s`), shorten aggro (`340 -> 265`), shrink brine-mortar rings (`55/60 -> 42/44`), lengthen telegraphs (`2.05–2.55s`), slow attack intervals (`5.0s / 6.2s` slowed), cap ring damage at `1`, and ease Phase-2 `siege-spitter` summons (`minionCap: 1`, interval `14.0s`).
2. Ensure ALL 27 Mk-II veteran abilities auto-trigger reliably in battle (`src/campaign-soldiers.js`, `src/support-lifecycle.js`) — including expanding `AUTO_RANGES` to match weapon engagement ranges, reacting cleanly to active focus/AI targets & boss telegraphs, and promoting M2/M3 reinforcement specialists delivered via `addTroop()`.
3. Shorten Shield Trooper firing/engagement range (`shieldRange: 115` in `src/capital-troopers.js`, wired into `src/combat.js`, `src/orders.js`, and `game.js`) while keeping `perceive` sight wide (`245px`) so Shield Troopers automatically advance to the front line ahead of back-line squads to absorb incoming hits with their frontal shield.

## Acceptance criteria

- [x] `src/planet-bosses.js`, `src/custom-missions.js`, `src/campaign-menu-data.js`, and `tools/check-waves23-bosses-mk2.cjs` rebalance Abyssal Leviathan (`BASE_HP: 62`, `ordinary: 0.85`, `broken: 1.75` / `duration: 5.5s`, `minionCap: 1`, `spawnPhase2Minion` interval `14.0s`, aggro `265`, ring radii `42/44`, delays `2.05–2.55s`, damage `1`, intervals `5.0/6.2s`, speed `7/13`) with updated dossier/brief text.
- [x] `src/campaign-soldiers.js` and `src/support-lifecycle.js` ensure all 27 Mk-II abilities reliably auto-trigger via `step()` (`AUTO_RANGES` covering full engagement envelopes, `shouldAutoTrigger` handling active/visible targets & telegraphs & self/ally support triggers, and `addTroop` auto-promoting reinforcements on `veteranStart` missions), verified by an exhaustive 27/27 auto-trigger VM test + reinforcement auto-promotion test in `tools/check-waves23-bosses-mk2.cjs`.
- [x] `src/capital-troopers.js` adds `shieldRange: 115`; `src/combat.js`, `src/orders.js`, and `game.js` enforce `115px` firing/focus/attack-move/defend-close engagement while keeping `245px` `perceive` sight so Shield Troopers advance ahead of standard soldiers (`tools/check-capital-troopers.cjs` proves non-fire at `180px`, front-line advance ahead of `soldier`, and firing at `<= 115px`); sync copy in `src/campaign-menu-data.js`, `game.js` `showUnits()`, and `index.html`.
- [x] `tools/check-capital-troopers.cjs`, `tools/check-waves23-bosses-mk2.cjs`, `tools/check-campaign-soldiers.cjs`, `tools/check-wave2-campaign.cjs`, `tools/check-input.cjs`, and `tools/check-recreation.cjs` all pass with zero changes to immutable original assets.

## Scope and decisions

- User requested on 2026-12-12:
  - "The Abyssal Leviathan boss is too hard to beat. Also, I think the abilities should be triggered automatically by the AI for our troopers. I think some are not."
  - "Also, the shield troopers should have shorter range of attacks so that they automatically tend to go on the front line to block damage for others."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`, or original 9 Khora Prime missions. Preserve `tools/check-input.cjs` immutable baseline diff on Missions 1 & 3.

## Sessions

- [2026-12-12 / 013](../journal/2026-12-12-013-abyssal-leviathan-auto-abilities-and-shield-range.md)
