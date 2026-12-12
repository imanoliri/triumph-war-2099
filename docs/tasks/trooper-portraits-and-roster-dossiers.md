# Add boss-style trooper portraits and planet roster dossiers

- Ticket: TRI-111; state in [local board](../BOARD.md).
- Branch: `feature/trooper-portraits-and-roster-dossiers`

## Goal and user-visible outcome

Generate cohesive 16:9 boss-style painted portraits (`384x216` indexed PNGs under `assets/menu/troopers/*.png`) for all 35 roster units and display clear **NEW ON THIS PLANET** specialist trooper dossiers (portrait, role, HP/range/damage/cadence stats, tactical summary, and Mk-II `(Q)` special ability) across the Star-Map Intel Panel, Planet Hub, Mission Briefing, and in-game `Units & Field Manual`.

## Acceptance criteria

- [x] All 35 roster units have valid `384x216` indexed PNG portraits under `assets/menu/troopers/<id>.png` matching `^assets/[\w./-]+\.png$` allowlist.
- [x] `src/campaign-menu-data.js` defines `TROOPER_DOSSIERS` for all 35 roster units plus `getTrooper(id)` and `getPlanetTroopers(planetId)` separating planet-new specialists from core shared units.
- [x] `src/campaign-menu.js` and `style.css` render painted trooper portrait thumbnails in Star-Map Intel, dedicated `PLANET SPECIALIST TROOPERS · FIELD DOSSIER` cards with `NEW ON <PLANET>` badges in Planet Hub, and `MISSION SQUAD & SPECIALIST DOSSIERS` in Mission Briefing.
- [x] `game.js` and `style.css` show the painted trooper portrait image in `.unit-card` inside `#unit-guide` while preserving `#unit-portrait-<type>` canvas draw parity (`check-unit-guide.cjs` passes unchanged).
- [x] `tools/check-campaign-menu.cjs` validates all 35 trooper portraits, dossiers, and planet specialist/mission dossier rendering.
- [x] `node tools/dev.cjs test` passes (`exit 0`) and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, or `assets/audio/*`.
- Keep portrait file sizes compact (`384x216` adaptive 256-color PNG) like `assets/menu/bosses/*.png`.

## Sessions

- [2026-12-12 / 003](../journal/2026-12-12-003-trooper-portraits-and-roster-dossiers.md)
