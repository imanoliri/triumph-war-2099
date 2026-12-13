# Explicit 5-Layer Level Design Pattern Catalogue & Studio Skill Upgrade

- Ticket: TRI-121; state in [local board](../BOARD.md).
- Branch: `feature/level-design-pattern-catalogue`

## Goal and user-visible outcome

Replace the minimal 12-graph corridor abstraction with an explicit, inspectable 5-layer Level Design Pattern Catalogue under `docs/design/level-design-catalogue/` (structured `catalogue.json` + browsable SVG-illustrated `catalogue.html` + 13-planet overhaul assignment matrix) and update Triumph Studio skills (`campaign-tactical-design`, `triumph-map-sprite-art`, `triumph-fidelity-audit`) and `docs/STUDIO.md` so no planet trilogy repeats map shapes, interactive elements, set-pieces, or mission loops.

## Acceptance criteria

- [x] `docs/design/level-design-catalogue/patterns.cjs` defines all 5 layers with stable IDs: 10 Macro Spatial Archetypes (`arch-*`) with inline SVG schematics, 13 Interactive Map Elements (`elem-*`: 10 existing engine elements + 3 new mechanics `elem-laser-gate`, `elem-telepad`, `elem-floor-hazard`), 12 Tactical Combat Set-Pieces (`setpiece-*`) with SVG diagrams, 9 Mission Loop Templates (`loop-*`), and Layer-5 Environmental Storytelling & Art Grammar rules banning raw `144px` uniform tube-and-circle atlas extrusion.
- [x] `docs/design/level-design-catalogue/planet-matrix.cjs` maps all 13 expedition planets x M1/M2/M3 (39 missions) plus Desert `beneath-dunes` with explicit `reworkMode` (`enrich-bespoke` vs `full-rebuild`), `archetypeId`, `loopId`, `interactiveElements[]` (>=2), and `setPieces[]` (>=2), with zero duplicate `archetypeId` or `loopId` within any planet's 3-mission trilogy.
- [x] `docs/design/level-design-catalogue/build.cjs` + `template.html` generate `catalogue.json` and self-contained `catalogue.html` (with inline SVG schematics, filter/search, and the 13-planet matrix table).
- [x] `docs/design/level-design-catalogue/check.cjs` validates unique IDs, cross-reference integrity, anti-repetition rules, 13-planet coverage, and disposable DOM execution of `catalogue.html`.
- [x] `docs/design/level-design-catalogue/README.md` documents authoring/verification and is linked from `docs/design/catalogues/README.md`, `docs/DESIGN.md`, and `docs/STUDIO.md`.
- [x] `.agents/skills/campaign-tactical-design/SKILL.md`, `.agents/skills/triumph-map-sprite-art/SKILL.md`, `.agents/skills/triumph-fidelity-audit/SKILL.md`, and `docs/STUDIO.md` enforce the 5-layer catalogue, anti-repetition quotas, and non-tube terrain art grammar.
- [ ] Legacy `node docs/design/catalogues/check.cjs` and `node tools/dev.cjs check` remain completely green; recovered original assets are untouched. *(Note: `node tools/dev.cjs check` passes (`142` scripts, intact assets), and TRI-121 did not modify `docs/design/catalogues/patterns`, `records.cjs`, `catalogue.json`, `game.js`, `src/`, or `assets/`; however, legacy `node docs/design/catalogues/check.cjs` fails at baseline `324ef7f` on pre-existing `sourceHashes` drift in `game.js` and 20 other evolved files since TRI-096 commit `ddce83f`.)*

## Scope and decisions

- Approved 2026-12-13: keep `docs/design/catalogues/` untouched structurally so `docs/design/catalogues/check.cjs` continues passing; build the new 5-layer catalogue under `docs/design/level-design-catalogue/`.
- Allowed write paths for this ticket: `docs/design/level-design-catalogue/`, `docs/design/catalogues/README.md`, `docs/DESIGN.md`, `docs/STUDIO.md`, `.agents/skills/`, `docs/tasks/level-design-pattern-catalogue.md`, and the linked `docs/journal/` session.
- Exclusions: no runtime `game.js` / `src/*.js` or `assets/custom/` modifications in TRI-121 (engine toolkit belongs to TRI-122; pilot Snow trilogy overhaul belongs to TRI-123).

## Implementation plan

1. Author `patterns.cjs`, `planet-matrix.cjs`, `template.html`, `build.cjs`, `check.cjs`, and `README.md` under `docs/design/level-design-catalogue/`.
2. Run `build.cjs` and `check.cjs` to produce and verify `catalogue.json` and `catalogue.html`.
3. Link the new catalogue in `docs/design/catalogues/README.md`, `docs/DESIGN.md`, and `docs/STUDIO.md`, and update `.agents/skills/{campaign-tactical-design,triumph-map-sprite-art,triumph-fidelity-audit}/SKILL.md`.
4. Run `node docs/design/catalogues/check.cjs`, `node docs/design/level-design-catalogue/check.cjs`, and `node tools/dev.cjs check`.

## Verification plan

- `node docs/design/level-design-catalogue/build.cjs`
- `node docs/design/level-design-catalogue/check.cjs`
- `node docs/design/catalogues/check.cjs`
- `node tools/dev.cjs check`
- Read-only `fidelity-auditor` sign-off.

## Sessions

- [2026-12-13 / 005](../journal/2026-12-13-005-level-design-pattern-catalogue.md)
