# 5-Layer Level Design Pattern Catalogue (v2)

Open [catalogue.html](catalogue.html) for the interactive SVG-illustrated browser view, or inspect [catalogue.json](catalogue.json) (`schemaVersion: 2`, `TRI-124`) for machine-readable records.

This catalogue replaces the minimal 12-graph corridor abstraction with an explicit **5-layer architectural vocabulary** (including **Layer 1b non-linear directional flows**) and a **13-planet overhaul assignment matrix** (`40` missions: all `13` expedition planets &times; `M1/M2/M3` + Desert `custom-desert-beneath-dunes`). It is a design and specification library; it does not modify runtime gameplay or recovered assets. Legacy [TRI-096 catalogues](../catalogues/README.md) remain preserved separately.

## The 5 Layers

1. **Layer 1 — 10 Macro Spatial Archetypes (`arch-*`):** Distinct macro level topologies (`arch-compound-breach`, `arch-quadrant-vault`, `arch-cavern-to-sanctum`, `arch-pier-grid`, `arch-tiered-bastion`, `arch-archipelago-bridges`, `arch-concentric-citadel`, `arch-warren-atrium`, `arch-derelict-hulls`, `arch-canyon-outpost`) specifying room/open proportions, wall thickness variation, 3-zone progression, anti-pattern notes, and `240x160` SVG schematics.
   - **Layer 1b — 8 Non-Linear Directional Flows (`flow-*`):** Explicit traversal and assault axes (`flow-center-siege`, `flow-split-pincer`, `flow-south-north`, `flow-diagonal-sw-ne`, `flow-diagonal-nw-se`, `flow-uturn-escape`, `flow-north-cqb-south`, `flow-east-west-counter`) so missions inside a trilogy never repeat the same directional push.
2. **Layer 2 — 17 Interactive Map Elements (`elem-*`):** Thirteen `implemented-engine` elements (`244`/`272`/`319`/`427`, `255`/`301`/`256`, `70`, `71`, `341`, `108`, `547`, `53`/`54`/`55`/`56`/`63`/`64`/`65`/`99`, plus shipped TRI-122 `elem-laser-gate`, `elem-telepad` using `386`/`443`, and `elem-floor-hazard`) and four `implemented-tri-124` dynamic mechanics (`elem-energy-bridge` `bridges`, `elem-power-turret` `powerTurrets`, `elem-alarm-reversal` `alarmReversal`, and `elem-breach-chain` chaining barrels `70`/`71` to breakable wall `301`), with clearance rules and tactical counterplay.
3. **Layer 3 — 12 Tactical Combat Set-Pieces (`setpiece-*`):** Reusable encounter modules with `240x160` SVG diagrams, required elements, roster synergies, and failure modes.
4. **Layer 4 — 9 Mission Loop Templates (`loop-*`):** Distinct mission pacing beats and objective structures mapped to `src/custom-missions.js`.
5. **Layer 5 — Environmental Storytelling & Art Grammar (`grammar-*`):**
   - **Ban raw `144px` tube-and-circle extrusion & enforce 2.5D pixel-art engine:** Author rebuilt maps via the deterministic `512x384 -> 1024x768` nearest-neighbor 2.5D pixel-art engine (`tools/pixel_terrain_engine.py`, `schemaVersion: 2`) instead of `docs/design/world-map-atlas/geometry.json` tubes.
   - **Mandate 3-zone transitions** (Staging &rarr; Midfield &rarr; Core/Sanctum) with distinct material cues.
   - **Mandate varied wall thicknesses & organic/architectural silhouettes** with `~20px` inset clearance around squad waypoints.
   - **Non-deceptive baked props** only in blocked space or low-contrast floor markings; never bake entities into `terrain.png`.
   - **Exact `1024x768` (`512x384` `2x` nearest-neighbor) HUD-safe (`y >= 32` / `y >= 48`), `18px` `clearCheckpoints`, & `98,304`-byte LSB-first collision mask invariants.**

## Anti-Repetition & Overhaul Rules (`planet-matrix.cjs`)

- **Zero intra-planet trilogy duplicates:** Within every planet's `M1 / M2 / M3` trilogy, `archetypeId` must be 3 distinct Layer-1 IDs, `flowId` must be 3 distinct Layer-1b IDs, and `loopId` must be 3 distinct Layer-4 IDs.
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
