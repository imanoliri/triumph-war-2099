# 2026-12-12 / 002 — starmap-menu-sizing-fix

- Task: [starmap-menu-sizing-fix](../tasks/starmap-menu-sizing-fix.md)
- Date: 2026-12-12 (Europe/Berlin); session 002 across all features that day
- Branch: `fix/starmap-menu-sizing-fix`
- Starting commit: `41c63d59798d869a239fd33f75d2c48bab609027`
- Status: ready for review

## Starting context

Ticket `TRI-110` on branch `fix/starmap-menu-sizing-fix` (`41c63d5`). `style.css` line 1 defined unscoped `section{...}` and `section span{flex:1;min-width:260px;font-size:11px}`, which matched `<section id="campaign-shell" class="campaign-shell">` and stretched every `<span>` inside the Star-Map and campaign menus (`.cm-orb-sphere`, `.cm-orb-label`, `.cm-pill`, `.cm-badge`, `.cm-pip`, `.cm-chip span`) to `min-width: 260px; flex: 1`, causing oversized planet orbs and overlapping controls.

## Work performed

1. **`style.css` CSS cascade isolation & `1280x920` Star-Map tuning:**
   - Scoped the footer toolbar rules strictly to `main > section:not(.campaign-shell)` and `main > section:not(.campaign-shell) > span`.
   - Added `.campaign-shell span{flex:initial;min-width:0}` so menu spans never inherit flex expansion or `260px` minimum widths.
   - Kept `<section id="campaign-shell" class="campaign-shell" hidden ...>` unchanged in `index.html`.
   - Tuned `.cm-starmap-canvas` to `min-height:clamp(440px,58vh,560px)`, tightened `.cm-orb-label` (`max-width:118px;overflow:hidden;text-overflow:ellipsis` with ellipsis overflow on `strong, small`), set `z-index:6` on `.cm-orb-selected` and `z-index:8` on `.cm-orb:hover`, and capped `.cm-starmap-grid .cm-hero-frame img` at `max-height:190px;object-fit:cover`.
2. **`src/campaign-menu.js` orbital ring & sphere geometry:**
   - Updated `orbCoordinates(planet)` to center `khora-prime` at `{ x: 50, y: 50, size: 76 }`, inner ring (6 planets) at `{ rx: 23.5, ry: 23.5, size: 46 }`, and outer ring (7 planets) at `{ rx: 39.5, ry: 37.5, size: 42 }`.
   - Updated `renderStarMap()` SVG orbital ellipses to `[[23.5, 23.5], [39.5, 37.5]]`.
3. **`tools/check-campaign-menu.cjs` regression assertions:**
   - Added CSS assertions verifying `style.css` has no unscoped `section{` or `section span{` rule, contains `main > section:not(.campaign-shell)` and `main > section:not(.campaign-shell) > span`, resets `.campaign-shell span` (`flex:initial;min-width:0`), sets the tuned `.cm-starmap-canvas` min-height, and caps `.cm-starmap-grid .cm-hero-frame img`.
   - Added DOM/VM assertions verifying all 14 planet orbs stay within safe canvas bounds (`8%..92%` x, `10%..90%` y) with sizes `42..76px` and SVG `.cm-orbit-ring` radii match `['23.5','23.5']` and `['39.5','37.5']`.

## Chronological log

- Inspected `AGENTS.md`, `docs/WORKER.md`, `docs/tasks/starmap-menu-sizing-fix.md`, `style.css`, `src/campaign-menu.js`, `src/campaign-menu-data.js`, `index.html`, and `tools/check-campaign-menu.cjs`.
- Applied CSS cascade scoping/reset and `1280x920` Star-Map layout tuning in `style.css`.
- Updated `orbCoordinates` and SVG orbital rings in `src/campaign-menu.js`.
- Added CSS cascade and orbital bounds/ring assertions in `tools/check-campaign-menu.cjs`.
- Ran targeted syntax/regression checks and full `node tools/dev.cjs test` suite; all passed (`exit 0`).

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| `node --check src/campaign-menu.js` | passed (`exit 0`) | Validated syntax after orbital geometry edit |
| `node --check tools/check-campaign-menu.cjs` | passed (`exit 0`) | Validated syntax after regression assertion additions |
| `node tools/check-campaign-menu.cjs` | passed (`exit 0`) | Passed CSS isolation, 14-orb bounds/sizes, SVG rings, 14 planet + 13 boss PNGs, 55/55 themes, radar, navigation & deploy checks |
| `node tools/check-project.cjs` | passed (`exit 0`) | Passed runtime references/load order, docs, package & asset counts |
| `node tools/audit-fidelity.cjs` | passed (`exit 0`) | Fidelity evidence verified: 805 groups, 28 source objects |
| `node tools/check-rendering.cjs` | passed (`exit 0`) | Passed 30 main, 64 heading/animation, 4 explicit-frame and 3 expected sprite cases |
| `node tools/check-input.cjs` | passed (`exit 0`) | Passed four immutable pre/post input sequences |
| `node tools/check-support.cjs` | passed (`exit 0`) | Passed six immutable support sequences |
| `node tools/dev.cjs test` | passed (`exit 0`) | Syntax checked 137 scripts; all test scripts in `dev.cjs test` passed |
| Live browser playtest | pending | Headless environment; live `1280x920` browser visual verification will follow post-merge |

## Unresolved issues and risks

- Live browser visual rendering at `1280x920` was not exercised in this headless Node VM session and remains to be checked post-merge.
- `fidelity-auditor` review/approval is pending on this branch before squash merge.

## Next action / handoff

Director / `fidelity-auditor` review on branch `fix/starmap-menu-sizing-fix` (`worktree: C:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099-tri-110`), followed by squash-merge to `main` and live `1280x920` browser visual check.

## Revision session (`fidelity-auditor` review fixes, base `b9f2a26`)

1. **`style.css` specificity & SVG stroke fixes:**
   - Replaced `.campaign-shell span{flex:initial;min-width:0}` with `:where(.campaign-shell span){flex:initial;min-width:0}` so zero-specificity `(0,0,0)` never overrides `(0,1,0)` menu class selectors such as `.cm-mission-main` (`flex:1`) and `.cm-mission-code` (`min-width:26px`).
   - Added `vector-effect:non-scaling-stroke` to `.cm-orbit-ring` (`stroke-width:1.2`) and `.cm-lane` (`stroke-width:1.4`), and updated `.cm-lane-active` to `stroke-width:2`.
2. **`src/campaign-menu.js` SVG alignment fix:**
   - Added `svg.setAttribute('preserveAspectRatio', 'none');` on `.cm-orbit-svg` in `renderStarMap()` so `viewBox="0 0 100 100"` orbit rings and star-lanes align 1:1 with percentage CSS coordinates (`left:${pt.x}%;top:${pt.y}%`) across the non-square `.cm-starmap-canvas`.
3. **`tools/check-campaign-menu.cjs` regression assertions:**
   - Updated the CSS reset assertion to require `:where(.campaign-shell span)` with `flex:initial;min-width:0` and `vector-effect:non-scaling-stroke` on `.cm-orbit-ring` and `.cm-lane`.
   - Added an assertion verifying `.cm-orbit-svg` sets `preserveAspectRatio="none"`.
4. **Targeted verification (post-revision):**
   - `node --check src/campaign-menu.js` (`exit 0`)
   - `node --check tools/check-campaign-menu.cjs` (`exit 0`)
   - `node tools/check-campaign-menu.cjs` (`exit 0`)
   - `node tools/check-project.cjs` (`exit 0`)
   - `node tools/audit-fidelity.cjs` (`exit 0`)
   - `node tools/check-rendering.cjs` (`exit 0`)
   - `node tools/check-input.cjs` (`exit 0`)
   - `node tools/check-support.cjs` (`exit 0`)
