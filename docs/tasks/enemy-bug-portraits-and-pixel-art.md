# Add painted portraits, dossiers, and upgraded pixel art for new enemy bugs

- Ticket: TRI-113; state in [local board](../BOARD.md).
- Branch: `feature/enemy-bug-portraits-and-pixel-art`

## Goal and user-visible outcome

Generate cohesive 16:9 boss/trooper-style painted portraits (`384x216` indexed PNGs under `assets/menu/enemies/*.png`) for all 8 non-standard/new enemy bug types (`brace-beetle`, `signal-moth`, `siege-spitter`, `tether-hunter`, `brood-courier`, `echo-decoy`, `desert-worm`, `redbug`), surface `HOSTILE BUG INTEL` & `HOSTILE SIGNATURES` enemy dossiers in Mission Briefings, Planet Hubs, and `#unit-guide`, and upgrade in-battle pixel art for all 6 custom enemies (`src/enemy-pixel-art.js`) and `src/desert-worm.js`.

## Acceptance criteria

- [x] All 8 new/variant enemy bug types have valid `384x216` indexed PNG portraits under `assets/menu/enemies/<id>.png` matching `^assets/[\w./-]+\.png$` allowlist.
- [x] `src/enemy-pixel-art.js` provides multi-frame retro top-down pixel-art sprite matrices (`OffscreenCanvas`-cached with RLE `fillRect` VM fallback, zero `document.createElement`) for all 6 custom enemies (`brace-beetle`, `signal-moth`, `siege-spitter`, `tether-hunter`, `brood-courier`, `echo-decoy`) wired via `src/custom-enemies.js`, and `src/desert-worm.js` upgrades exposed worm pixel art while keeping standalone checks (`check-desert-worm.cjs`) green.
- [x] `src/enemy-pixel-art.js` is registered before `src/custom-enemies.js` in `index.html`, `tools/check-recreation.cjs`, and `tools/check-project.cjs`.
- [x] `src/campaign-menu-data.js` defines `ENEMY_DOSSIERS`, `getEnemy(id)`, `getMissionEnemies(missionId)`, and `getPlanetEnemies(planetId)` synced with `TRI-112` runtime stats; `src/campaign-menu.js` + `style.css` render `HOSTILE BUG INTEL` in Mission Briefing and `HOSTILE SIGNATURES` in Planet Hub.
- [x] `game.js` adds field-manual cards for all 6 custom enemy bug types with painted portraits + `#unit-enemy-portrait-<id>` 48x48 live pixel canvases, and adds painted portraits to `Desert charging worm` (+ live pixel canvas) and `Red Krate bug` while preserving `#unit-portrait-<trooper>` canvas draw parity (`check-unit-guide.cjs` passes unchanged).
- [x] `tools/check-campaign-menu.cjs` and `tools/check-custom-enemies.cjs` validate the 8 portraits, dossiers, menu/guide rendering, and multi-color pixel art across all 6 custom enemies; `node tools/dev.cjs test` passes (`exit 0`) and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- User requested on 2026-12-12 painted portraits matching the troopers/bosses plus upgraded in-battle pixel art for the new enemy bug types.
- Exclusions: Never modify `assets/images/*` (995), `assets/maps/*` (9), `assets/original-*`, `assets/audio/*`, or `redbug`'s recovered sprite `151` / `variantMark`.

## Sessions

- [2026-12-12 / 006](../journal/2026-12-12-006-enemy-bug-portraits-and-pixel-art.md)
