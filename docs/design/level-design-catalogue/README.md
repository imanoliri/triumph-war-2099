# 5-Layer Level Design Pattern Catalogue

Open [catalogue.html](catalogue.html) for the interactive SVG-illustrated browser view, or inspect [catalogue.json](catalogue.json) for machine-readable records.

This catalogue replaces the minimal 12-graph corridor abstraction with an explicit **5-layer architectural vocabulary** and a **13-planet overhaul assignment matrix** (`40` missions: all `13` expedition planets &times; `M1/M2/M3` + Desert `custom-desert-beneath-dunes`). It is a design and specification library; it does not modify runtime gameplay or recovered assets. Legacy [TRI-096 catalogues](../catalogues/README.md) remain preserved separately.

## The 5 Layers

1. **Layer 1 — 10 Macro Spatial Archetypes (`arch-*`):** Distinct macro level topologies (`arch-compound-breach`, `arch-quadrant-vault`, `arch-cavern-to-sanctum`, `arch-pier-grid`, `arch-tiered-bastion`, `arch-archipelago-bridges`, `arch-concentric-citadel`, `arch-warren-atrium`, `arch-derelict-hulls`, `arch-canyon-outpost`) specifying room/open proportions, wall thickness variation, 3-zone progression, anti-pattern notes, and `240x160` SVG schematics.
2. **Layer 2 — 13 Interactive Map Elements (`elem-*`):** Ten implemented engine elements with exact recovered object IDs (`244`/`272`/`319`/`427`, `255`/`301`/`256`, `70`, `71`, `341`, `108`, `547`, `53`/`54`/`55`/`56`/`63`/`64`/`65`/`99`) plus three planned TRI-122 reusable mechanics (`elem-laser-gate`, `elem-telepad` using recovered sprites `386`/`443`, and `elem-floor-hazard`), with clearance rules and tactical counterplay.
3. **Layer 3 — 12 Tactical Combat Set-Pieces (`setpiece-*`):** Reusable encounter modules with `240x160` SVG diagrams, required elements, roster synergies, and failure modes.
4. **Layer 4 — 9 Mission Loop Templates (`loop-*`):** Distinct mission pacing beats and objective structures mapped to `src/custom-missions.js`.
5. **Layer 5 — Environmental Storytelling & Art Grammar (`grammar-*`):**
   - **Ban raw `144px` tube-and-circle extrusion** from `docs/design/world-map-atlas/geometry.json`.
   - **Mandate 3-zone transitions** (Staging &rarr; Midfield &rarr; Core/Sanctum) with distinct material cues.
   - **Mandate varied wall thicknesses & organic/architectural silhouettes** with `~20px` inset clearance around squad waypoints.
   - **Non-deceptive baked props** only in blocked space or low-contrast floor markings; never bake entities into `terrain.png`.
   - **Exact `1024x768` HUD-safe (`y >= 32` / `y >= 48`) & `98,304`-byte collision mask invariants.**

## Anti-Repetition & Overhaul Rules (`planet-matrix.cjs`)

- **Zero intra-planet trilogy duplicates:** Within every planet's `M1 / M2 / M3` trilogy, `archetypeId` must be 3 distinct Layer-1 IDs and `loopId` must be 3 distinct Layer-4 IDs.
- **Interactive & set-piece richness:** Every mission assigns `>= 2` Layer-2 `interactiveElements` and `>= 2` Layer-3 `setPieces`.
- **Rework modes:** Six bespoke terrains (`whiteout-signal`, `harbor-watch`, `district-twelve`, `abandoned-terraces`, `orbital-scrapyard`, `beneath-dunes`) use `enrich-bespoke`; the remaining `34` terrains (8 boxy M1s + all 26 tube-and-circle M2/M3s) are flagged `full-rebuild`.

## Build & Verification Commands

Run from repository root:

```powershell
node docs/design/level-design-catalogue/build.cjs
node docs/design/level-design-catalogue/check.cjs
node docs/design/catalogues/check.cjs
node tools/dev.cjs check
```

`build.cjs` compiles `patterns.cjs`, `planet-matrix.cjs`, and `template.html` into `catalogue.json` and `catalogue.html`. `check.cjs` verifies ID uniqueness, exact `src/custom-missions.js` mission/terrain parity, zero trilogy duplicates, full layer usage, and disposable Node VM DOM rendering/filtering of `catalogue.html` (DOM verification is not a live browser playtest).
