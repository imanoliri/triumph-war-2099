# Tune default ground and air reinforcements to each planet's specialist roster

- Ticket: TRI-120; state in [local board](../BOARD.md).
- Branch: `feature/planet-tuned-default-reinforcements`

## Goal and user-visible outcome

1. **Planet-tuned default reinforcement compositions (`src/support-lifecycle.js`):** Every custom planet mission's default ground (`troops`) and non-stealth `air` reinforcements automatically deliver a 5-slot specialist squad containing every specialist soldier from the active planet's roster (cycling specialists and filling remaining slots cleanly, including `commando` in air squads when present in the roster and `soldier` in slot 5 for ground squads when present).
2. **Pre-selected `#reinforcement-menu` slots:** Opening `#reinforcement-menu` pre-selects the planet's tuned specialist composition in all 5 slots while keeping `s.reinforcementCompositions` as `{ troops: null, air: null }` until the player explicitly saves custom overrides.
3. **Preserved original & stealth boundaries:** Original Missions 1–9 keep `payload: null` (`soldier` / `commando`) and `custom-flash-silent-return` keeps `air` defaulting to `commando`, while explicit `option` / `customSupportPayload` overrides and `reinforcementCapSlot` cap accounting remain strictly preserved.

## Acceptance criteria

- [x] `src/support-lifecycle.js` adds `defaultPlanetComposition(type)`, updates `composition(type)` to fall back to `defaultPlanetComposition(type)` without mutating `s.reinforcementCompositions` until Save, and updates `reinforce(type, option)` with strict precedence (`configured || explicitOption || customSupportPayload || planetDefault || null`) and `usesCompositionSlots = Boolean(configured || planetDefault)`.
- [x] Original Missions 1–9 keep `payload: null` (`soldier` / `commando`), `custom-flash-silent-return` keeps `air` defaulting to `commando`, and every custom planet mission across all 14 worlds spawns all specialists from its planet roster on unconfigured `reinforce('troops')` (promoting Mk-II specialists on M2/M3 and obeying `reinforcementCapSlot` caps).
- [x] `tools/check-custom-support.cjs` (Dunes `maxAliens = 1` cap check) and `tools/check-reinforcement-menu.cjs` (Original 1–9 default parity, all 14 custom planet pre-selections, unconfigured specialist carrier delivery + Mk-II promotion, and `custom-flash-silent-return` air isolation) pass, alongside `tools/check-rally-specialists.cjs`, `tools/check-recreation.cjs`, `tools/check-input.cjs`, and full `node tools/dev.cjs test` (`exit 0`) with immutable original assets untouched.

## Scope and decisions

- User requested on 2026-12-13:
  - "In another conversation I told you that the reinforcements should be tuned to the planet so that it contains the special soldiers, but you didn't. Just do it and deploy it and push it and all of that. Just do it."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/catalog.json`, or `ORIGINAL_MUSIC` line-1 SHA256. Never modify `LifeOS` or Original Missions 1–9 reinforcement behavior.

## Sessions
- [2026-12-13 / 004](../journal/2026-12-13-004-planet-tuned-default-reinforcements.md)
