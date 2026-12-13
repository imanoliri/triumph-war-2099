# Dock unit inspector off-canvas, scope mission selector by planet, unify planet/briefing card order, and fix specialist reinforcement rallies

- Ticket: TRI-119; state in [local board](../BOARD.md).
- Branch: `feature/battle-inspector-dock-planet-missions-dossier-order-and-rally`

## Goal and user-visible outcome

1. **Off-canvas Unit Inspector (no ring or text overlay on soldiers):** Remove the `#6ee7ff` / `#ffaa44` / `#ff6e6e` inspection ring and floating `HP ` pill overlay from the battlefield canvas (`src/rendering.js`), and dock `#unit-inspector` inside a dedicated `.inspector-dock` beside `.battlefield` (`index.html`, `style.css`, `game.js`) with an empty-state prompt (`#unit-inspector-empty`) when nothing is inspected.
2. **Planet-scoped Mission Selector:** Group `<select id="mission">` by the 14 planets in `index.html`, and dynamically scope `#mission` (`src/campaign-menu.js`, `game.js`) to show **only** the active planet's missions plus a `Change planet (Star-Map)…` option (`__switch_planet__`).
3. **Unified Allied Troopers → Hostile Bugs Card Order:** Unify `renderPlanetHub()` and `renderMissionMenu()` (`src/campaign-menu.js`, `style.css`) through a shared `buildDossierOverview()` helper so both views render the same `.cm-dossier-summary` header, **Allied Troopers** (`.cm-allied-dossiers` + core force strip) first, and **Hostile Bugs** (`.cm-enemy-dossiers`) second, matching the Star-Map Intel Panel order.
4. **Fix Specialist & Configured Reinforcement Rally Points:** Fix `assignRally()` (`src/input.js`), `s.drops` (`src/support-lifecycle.js`), cache revision (`src/rally.js`, `game.js`), and wall-adjacent `field(goal)` cell selection (`navigation.js`) so planet specialists and configured non-commando Air drops rally to reachable rally flags instead of stopping in place, while keeping `commando` drops, `commander`, `combat-drone`, and `convoy-crawler` excluded.

## Acceptance criteria

- [x] `src/rendering.js` (`drawSelection`) removes the `inputState.inspected` ring (`#6ee7ff` / `#ffaa44` / `#ff6e6e`) and floating `HP ` label pill, plus unused `inspectedLabel` / `inspectedMaxHp` helpers, while keeping normal green selection ellipses, commander ring, and red focus-attack ring identical to `tools/check-rendering.cjs` baseline.
- [x] `index.html`, `style.css`, and `game.js` wrap `.battlefield` and `<aside class="inspector-dock">` in `.battle-stage` (side-by-side `minmax(0,1fr) 280px` at desktop width, collapsing cleanly at `<=1020px`), toggle `#unit-inspector-empty` alongside `#unit-inspector` in `updateCommandPanel()`, preserve all CSS invariants checked by `tools/check-campaign-menu.cjs`, and keep `tools/check-input.cjs` baseline parity intact.
- [x] `index.html` groups `<select id="mission">` into 14 per-planet `<optgroup>`s; `src/campaign-menu.js` exposes `syncMissionSelect(missionId)` (safe no-op on mock `#mission` objects in VM tests) that scopes `#mission` to only the active planet's missions plus `__switch_planet__` (which opens Star-Map and restores the active mission value); `game.js` guards `__switch_planet__` and invokes `syncMissionSelect` in `originalBegin` and `loadCustomMission`.
- [x] `src/campaign-menu.js` and `style.css` extract shared `buildDossierOverview()` used by both `renderPlanetHub()` and `renderMissionMenu()` so Allied Troopers (`.cm-allied-dossiers`) ALWAYS appear before Hostile Bugs (`.cm-enemy-dossiers`) across Star-Map, Planet Hub, and Mission Briefings, with tighter Planet Hub hero/track sizing so the dossier overview is readily visible.
- [x] `src/input.js` (`assignRally`), `src/support-lifecycle.js` (`s.drops`), `src/rally.js` + `game.js` (`revision` / `navigationRevision`), and `navigation.js` (`field(goal)`) enable planet specialists and configured non-commando Air drops to rally reliably (including near walls/corners) while keeping `commando`, `commander`, `combat-drone`, and `convoy-crawler` excluded.
- [x] `tools/check-battle-inspector.cjs`, `tools/check-campaign-menu.cjs`, new `tools/check-rally-specialists.cjs` (wired into `tools/dev.cjs`), `tools/check-rendering.cjs`, `tools/check-input.cjs`, `tools/check-recreation.cjs`, `tools/check-unit-demos.cjs`, `tools/check-project.cjs`, and full `node tools/dev.cjs test` pass (`exit 0`) with immutable original assets untouched.

## Scope and decisions

- User requested on 2026-12-13:
  - "I don't like at all that the information about the soldier to display is on top of him and he gets like a new blue ring around it. I don't want that one bit. It should be somewhere else, okay?"
  - "Also, you get select mission and you get all the maps. You should get only the missions for the planet you're in, or at least that they are separated by planet at least or something. It's just too much at once."
  - "Also, in the briefings you get the cards of the enemy bugs, that's great. But the overview with the cards you see from the planet and in the briefing they are inconsistent. In the planet you get first and only, I think, your soldier cards, and when you go to a briefing you get the bug cards too, but in the wrong order. We should improve this."
  - "Also, the rally points don't seem to work to get the reinforcements there. They just stop in place."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/catalog.json`, or `ORIGINAL_MUSIC` line-1 SHA256. Never modify `LifeOS`. Never mutate `s`, `api.state()`, or `#command-hint` tested by `tools/check-input.cjs`.

## Sessions
- [2026-12-13 / 003](../journal/2026-12-13-003-battle-inspector-dock-planet-missions-dossier-order-and-rally.md)
