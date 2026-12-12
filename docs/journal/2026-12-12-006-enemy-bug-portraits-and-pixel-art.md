# 2026-12-12 / 006 — enemy-bug-portraits-and-pixel-art

- Task: [enemy-bug-portraits-and-pixel-art](../tasks/enemy-bug-portraits-and-pixel-art.md)
- Date: 2026-12-12 (Europe/Berlin); session 006 across all features that day
- Branch: `feature/enemy-bug-portraits-and-pixel-art`
- Starting commit: `1a151fcdcb389fe4789d0e6c3498fc46a2cd7c57`
- Status: ready for review

## Starting context

Eight `384x216` indexed PNG portraits were pre-placed under `assets/menu/enemies/*.png` (`brace-beetle.png`, `signal-moth.png`, `siege-spitter.png`, `tether-hunter.png`, `brood-courier.png`, `echo-decoy.png`, `desert-worm.png`, `redbug.png`). Remaining scope covered in-battle pixel art (`src/enemy-pixel-art.js`, `src/custom-enemies.js`, `src/desert-worm.js`), script registration (`index.html`, `tools/check-recreation.cjs`, `tools/check-project.cjs`), enemy dossiers & UI (`src/campaign-menu-data.js`, `src/campaign-menu.js`, `style.css`), in-game `#unit-guide` enemy entries/canvases (`game.js`), and Node VM regression checks (`tools/check-campaign-menu.cjs`, `tools/check-custom-enemies.cjs`).

## Work performed

1. **Upgraded In-Battle Pixel Art**:
   - Added `src/enemy-pixel-art.js` (`window.TriumphEnemyPixelArt`) with dark-outlined (`#10150e` / `#16121a`) top-down multi-frame ASCII sprite matrices (`30x24` to `34x26`) for all 6 custom enemies (`brace-beetle` walk0/walk1/braced + amber shield arc; `signal-moth` flap0/flap1/flap2 + green pulse ring; `siege-spitter` walk0/walk1/windup; `tether-hunter` stalk0/stalk1 + pincer tether arc; `brood-courier` scuttle0/scuttle1/telegraph + remaining egg pips; `echo-decoy` shimmer0/shimmer1 + translucent scanline `decoy0`/`decoy1` + dashed cyan holo-ring).
   - Implemented `OffscreenCanvas` caching when available and RLE horizontal `fillRect` span rendering in headless Node VMs (zero `document.` or `Math.random(` calls), plus ground contact shadow ellipses.
   - Wired `src/custom-enemies.js` `drawEnemy(ctx, a, s)` to delegate to `window.TriumphEnemyPixelArt.drawEnemy(ctx, a, s)` while retaining the existing vector fallback.
   - Registered `src/enemy-pixel-art.js` before `src/custom-enemies.js` in `index.html`, `tools/check-recreation.cjs`, and `tools/check-project.cjs`.
   - Upgraded `src/desert-worm.js` `draw(ctx, u, time)` standalone (no external dependencies) with RLE pixel-art segmented sandstone/ochre chitin plates, `#1b120d` outlines, dorsal ridge spines, flaring serrated mandibles (`flared` vs `recovery`), and glowing amber eyes while preserving burrow sand-ripple `ellipse`, ground contact `ellipse`, `warning` `strokeRect(-15,-15,30,30)`, and committed telegraph `lineTo`.
   - Left `redbug` recovered sprite `151` and `variantMark` untouched.

2. **Enemy Bug Dossiers & Painted Portraits**:
   - Added `ENEMY_DOSSIERS`, `getEnemy(id)`, `getMissionEnemies(missionId)`, and `getPlanetEnemies(planetId)` in `src/campaign-menu-data.js`, synced with TRI-112 runtime stats for all 8 enemy types.
   - Updated `src/campaign-menu.js` + `style.css` to render `HOSTILE BUG INTEL · NEW ENEMY TYPES` (`.cm-enemy-card`) in Mission Briefing (including M3 Boss missions, Beneath the Dunes, and Khora Prime M1–M9) and `HOSTILE SIGNATURES · NEW ENEMY BUGS` (`.cm-enemy-strip`) in Planet Hubs.
   - Updated `game.js` `showUnits()` to add field-manual cards for all 6 custom enemies (`Brace Beetle`, `Signal Moth`, `Siege Spitter`, `Tether Hunter`, `Brood Courier`, `Echo Decoy`) with painted `.unit-card-art` portraits and 48×48 `#unit-enemy-portrait-<id>` live canvases, plus painted portrait + `#unit-enemy-portrait-desert-worm` on `Desert charging worm` and painted portrait on `Red Krate bug`, leaving all 31 `#unit-portrait-<trooper>` canvases and `TriumphRendering.guideSoldier` untouched.

3. **Regression Checks**:
   - Expanded `tools/check-campaign-menu.cjs` to validate all 8 `ENEMY_DOSSIERS`, `384x216` indexed PNG headers & allowlisted paths, `getMissionEnemies` / `getPlanetEnemies`, Planet Hub & Mission Briefing enemy portrait rendering, and `#unit-guide` enemy `.unit-card-art` + `#unit-enemy-portrait-*` canvas draws.
   - Expanded `tools/check-custom-enemies.cjs` to verify zero `document.` / `Math.random(`, multi-color pixel art across all 6 enemies, braced/telegraph/pulse/windup/decoy visual states, and `OffscreenCanvas` caching parity.

## Chronological log

- 2026-12-12: Inspected worktree, `assets/menu/enemies/*.png` (all 8 verified `384x216` colorType=3), `index.html`, `src/custom-enemies.js`, `src/desert-worm.js`, `src/campaign-menu-data.js`, `src/campaign-menu.js`, `game.js`, `style.css`, and test harnesses.
- 2026-12-12: Implemented `src/enemy-pixel-art.js`, wired `src/custom-enemies.js`, upgraded `src/desert-worm.js`, registered script order in `index.html` / `check-recreation.cjs` / `check-project.cjs`.
- 2026-12-12: Added `ENEMY_DOSSIERS` + helpers in `src/campaign-menu-data.js`, `HOSTILE BUG INTEL` & `HOSTILE SIGNATURES` UI in `src/campaign-menu.js` + `style.css`, and `#unit-guide` enemy entries/canvases in `game.js`.
- 2026-12-12: Updated `tools/check-campaign-menu.cjs` and `tools/check-custom-enemies.cjs`; fixed cross-realm VM array assertion spread in `check-campaign-menu.cjs`; added `OffscreenCanvas` cache test in `check-custom-enemies.cjs`.
- 2026-12-12: Ran targeted checks (`dev.cjs check`, `check-campaign-menu.cjs`, `check-custom-enemies.cjs`, `check-desert-worm.cjs`, `check-unit-guide.cjs`, `check-rendering.cjs`, `audit-fidelity.cjs`, `check-wave1-campaign.cjs`, `check-waves23-bosses-mk2.cjs`) and full `node tools/dev.cjs test` — all passed (`exit 0`).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| Automated checks | passed | `node tools/dev.cjs test` exited `0` (138 scripts syntax-checked + full suite: `check-project`, `check-campaign-menu`, `check-custom-enemies`, `check-desert-worm`, `check-unit-guide`, `check-rendering`, `audit-fidelity`, `check-wave1-campaign`, `check-waves23-bosses-mk2`, `check-windows-exe`, `check-director`, `check-github-project`, etc.). |
| Live browser playtest | not run | Headless Windows environment without interactive browser playtest; visual layout, OffscreenCanvas browser rendering, and portrait aesthetics remain unverified in live Chromium/Firefox. |

## Unresolved issues and risks

- Acceptance criterion 6 awaits `fidelity-auditor` sign-off during Review.
- Live browser visual verification (per `docs/PLAYTEST.md`) was not executed in this headless worker session.

## Next action / handoff

- Commit all scoped changes cleanly on `feature/enemy-bug-portraits-and-pixel-art` (do not merge to `main`, do not touch `docs/board.json` or original assets) and hand off to director for `fidelity-auditor` and Review integration.
