# Add Orbital Star-Map landing page, Khora Prime hub, planet/boss art, and per-mission main menus

- Ticket: TRI-108; state in [local board](../BOARD.md).
- Branch: `work/tri-108-campaign-menus`

## Goal and user-visible outcome

Replace the single flat mission dropdown on startup with the **Concept A Orbital Sector Star-Map** landing page (centering **Khora Prime** for the 9-mission Original Campaign + 2 Desert side-ops surrounded by all 13 expedition worlds), per-planet Mission Hubs with persistent `localStorage` `[COMPLETED]` tracking, bespoke painted artwork for all 14 planets & 13 Planet Bug Bosses (`assets/menu/`), and **55 per-mission themed Main Menus** with live terrain radar minimap previews.

## Acceptance criteria

- [x] Generate and ship optimized bespoke PNG key art for all 14 planets (`assets/menu/planets/*.png`) and 13 Planet Bug Boss portraits (`assets/menu/bosses/*.png`, total `2.23 MB`), matching `serve.cjs` / `build-windows-exe.py` allowlists.
- [x] Author `src/campaign-menu-data.js` and `src/campaign-menu.js` + `style.css` + `index.html` wiring after `game.js` (`#open-menu`, `#campaign-shell`, capture-phase keyboard guard against bleed-through, live `renderRadarCanvas` decoding `window.ORIGINAL.maps` & `TriumphTerrains`, `localStorage` victory persistence), keeping `game.js`, `src/rendering.js`, and `src/custom-missions.js` completely untouched.
- [x] Verify all 14 planets, 55/55 mission themes, 27 PNG headers, non-noop radar pixels/markers (`0`, `8`, `terrainId`, `baseMapIndex`), capture-phase keyboard isolation, and EXE packaging via `tools/check-campaign-menu.cjs`, `check-rendering.cjs`, `check-input.cjs`, `check-support.cjs`, and `check-windows-exe.cjs` (`files=1352`).

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `7fed13333870b35b8c5873958daeb9d5b542aa35` after `TRI-108 Fidelity Re-Auditor` `APPROVED` (`dc5cbc6`) and full verification passing. Live interactive GUI visual inspection and audio playback remain unverified in headless VM automation.
