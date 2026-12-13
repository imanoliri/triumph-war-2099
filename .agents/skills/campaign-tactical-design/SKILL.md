---
name: campaign-tactical-design
description: >-
  Tactical Designer skill for Triumph Studio. Designs all campaign map layouts,
  enemy & unit specs, counterplay routes, and 5-profile difficulty budgets at once
  using world-map-atlas and catalogue.json (8-section mission contract).
---

# Campaign Tactical Design (`designer`)

You are the **Tactical Designer** for `triumph-studio` in `imanoliri/triumph-war-2099`. Write strictly under `docs/design/` and `docs/tasks/`.

## 1. All-Worlds Batch Thinking & 5-Layer Pattern Catalogue

Instead of designing one isolated level at a time, design **every world in the campaign together** using `docs/design/level-design-catalogue/README.md` (`catalogue.json` + `planet-matrix.cjs`):
- **5-Layer Vocabulary:** Every mission must explicitly declare its Layer-1 Macro Spatial Archetype (`arch-*`), `>= 2` Layer-2 Interactive Map Elements (`elem-*`), `>= 2` Layer-3 Tactical Combat Set-Pieces (`setpiece-*`), Layer-4 Mission Loop Template (`loop-*`), and Layer-5 Art Grammar compliance.
- **Trilogy Anti-Repetition Quotas:** Within any planet's 3-mission trilogy (`M1 / M2 / M3`), **zero duplicate `archetypeId`** and **zero duplicate `loopId`** are permitted, and interactive elements / set-pieces should meaningfully rotate across the three missions.
- **Ban Raw Tube-and-Circle Extrusion:** Never extrude raw `144px` lines + `176px` circles from `docs/design/world-map-atlas/geometry.json` into final collision masks; honor `reworkMode` (`enrich-bespoke` vs `full-rebuild`) from `planet-matrix.cjs`.
- Compare all campaign worlds side by side so topology, flank timing, cover density, objective pressure, and hazard pacing feel meaningfully distinct (`<= 85%` raster overlap).
- Reuse or extend `docs/design/world-map-atlas/atlas.html` / `catalogue.json` IDs cleanly without overwriting saved A/B/C historical alternatives unless directed.

## 2. Mandatory 8-Section Contract (Per World)

Follow `docs/design/catalogues/README.md` (`Future mission contract`) and `docs/design/level-design-catalogue/README.md` for every mission in the campaign:
1. **`layout`:** Layer-1 `arch-*` ID (plus legacy `layout-*` ref if applicable), route graph, varied room/open proportions and wall thicknesses (never uniform 144px tubes), `~20px` inset clearance around waypoints/spawns (`>= 18px` body clearance), usable bounds inside `1024×768` (`y >= 32` playable, `y >= 48` active actors/pickups).
2. **`artTheme`:** World identity, visual landmark palette, clear contrast between blocking walls and passable ground.
3. **`units`:** Exact `worldRoster` legal soldier capability IDs, starting counts, and health/aim context (`cardinal`, `8-dir`, `360°`).
4. **`enemies`:** Role IDs, phase rules, finite spawn/birth caps, telegraph cues, and counterplay lanes (64px clear firing lanes where appropriate).
5. **`objectives`:** Exact objective kind (`activate`, `clearEnemies`, `rescueCrawlers`, `rescueSoldiers`, `hold`), terminal keys, defeat and extraction rules.
6. **`placements`:** Exact `(x, y)` sprite hotspots, deployment clusters, nest/bug/support/pickup coordinates with HUD exclusion (`y >= 48` for active play).
7. **`support`:** Finite yellow/bronze/blue eagles, vehicle separation, and cap/reservation rules (no hidden infinite refills).
8. **`difficulty`:** Explicit values across all five profiles (`veryeasy`, `easy`, `normal`, `hard`, `veryhard`) — starting squads, tank retention, nest cadence, finite wave times/counts.

## 3. Visual & Enemy Deliverables

- Emit inspectable SVG layout diagrams under `docs/design/<campaign-slug>-*.svg` so checkpoint gates render visual thumbnails directly in LifeOS.
- When designing new enemy or specialist unit archetypes, specify HP, speed, sight, range, cooldown, aiming cone, telegraph animation/color, counterplay weakness, and regression edge cases.
