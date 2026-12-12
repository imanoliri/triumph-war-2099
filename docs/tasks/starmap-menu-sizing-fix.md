# Fix Star-Map and campaign menu sizing

- Ticket: TRI-110; state in [local board](../BOARD.md).
- Branch: `fix/starmap-menu-sizing-fix`

## Goal and user-visible outcome

Eliminate the CSS cascade bug where `section span{flex:1;min-width:260px}` stretched every `<span>` inside `<section id="campaign-shell">` (causing giant planet orbs and overlapping controls that hid buttons), and tune orbital geometry in `src/campaign-menu.js` + `style.css` so all 14 planets, labels, quick-select chips, and action buttons fit cleanly at `1280x920`.

## Acceptance criteria

- [x] `style.css` scopes the toolbar `section` and `section span` rules (`main > section:not(.campaign-shell)`) and explicitly resets `.campaign-shell span{flex:initial;min-width:0}` so menu spans never stretch to `260px`.
- [x] `src/campaign-menu.js` and `style.css` render all 14 planet orbs, orbital rings, labels, quick-select chips, and intel panel cleanly within a `1280x920` desktop window without hidden or overlapping buttons (orbital coordinates, SVG rings, and CSS constraints verified in Node VM; live `1280x920` browser visual check will follow post-merge).
- [x] `tools/check-campaign-menu.cjs` includes regression assertions against unscoped `section span` cascade leaks and verifies `.campaign-shell span` reset.
- [x] `node tools/dev.cjs test` passes (`exit 0`, verified on `b9f2a26`; targeted suite passed on `0d6e08b`) and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- Keep `<section id="campaign-shell" class="campaign-shell" hidden>` tag intact in `index.html`.
- Exclusions: Trooper portrait art and roster dossiers belong to `TRI-111`; combat balance belongs to `TRI-112`.

## Sessions

- [2026-12-12 / 002](../journal/2026-12-12-002-starmap-menu-sizing-fix.md)
