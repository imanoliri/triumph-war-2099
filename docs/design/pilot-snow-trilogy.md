# Pilot Snow Planet (Cryon) Trilogy Overhaul — Tactical Design Specification

- **Ticket:** TRI-123 (`feature/pilot-snow-trilogy-overhaul`)
- **Stage:** Stage 1 (`tactical-designer`)
- **Canvas & Invariants:** `1024 × 768` (`x` right, `y` down); `y < 32` solid HUD exclusion; `y >= 48` for all active actors, pickups, hazards, nests, and terminals; `>= 20 px` pairwise starting actor spacing; `>= 18 px` body clearance radius around every navigable waypoint/hotspot; 4-corner nest birth clearance `[-8,-8], [8,8], [-25,20], [25,20]`; squad corridors `>= 88 px` wide (except single-doorway breaches matching exact sprite bounding boxes).
- **Trilogy Anti-Repetition Audit (5-Layer Catalogue):**
  - **Snow M1 (`custom-snow-whiteout-signal`):** `arch-canyon-outpost` + `loop-survivor-extraction` (`reworkMode: 'enrich-bespoke'`)
  - **Snow M2 (`custom-snow-glacier-fork-m2`):** `arch-compound-breach` + `loop-vault-heist` (`reworkMode: 'full-rebuild'`)
  - **Snow M3 (`custom-snow-ice-teeth-m3`):** `arch-cavern-to-sanctum` + `loop-two-stage-boss-siege` (`reworkMode: 'full-rebuild'`)
  - Zero duplicate `archetypeId` or `loopId` across `M1 / M2 / M3`. Zero `144 px` tube-and-circle extrusion in M2/M3.

---

## 1. Snow M1 — Whiteout Signal (`custom-snow-whiteout-signal`)

- **Terrain:** `whiteout-signal` (`reworkMode: 'enrich-bespoke'`, existing `collision.png` & `terrain.js` mask preserved 100% untouched).
- **Blueprint:** [pilot-snow-m1-whiteout.svg](pilot-snow-m1-whiteout.svg)
- **Pattern Tags:** `arch-canyon-outpost`, `loop-survivor-extraction`, `elem-plasma-cannon`, `elem-barrel-canister`, `elem-barrel-drum`, `elem-floor-hazard`, `elem-tactical-pickups`, `setpiece-turret-overwatch`, `setpiece-hazard-crossroads`, `setpiece-sniper-gallery-vs-elbow`.

### 1.1 `layout`
- **Zone 1 — West Landing Pad & Extraction Apron (`x: 40..285, y: 260..510`):** Open snow apron centered on extraction circle `(120, 390)` `r = 80`. New mountable plasma cannon at `(250, 385)` anchors the apron lip overlooking west/north/south lanes.
- **Zone 2 — Divided Ridge Passes (`y: 48..260` North Fast Ridge; `y: 470..750` South Detour Pocket):**
  - Three immutable rectangular glacial ridges from `assets/custom/whiteout-signal/geometry.json`: `[290, 260, 740, 470]`, `[430, 510, 630, 590]`, `[795, 280, 915, 390]`.
  - **North Fast Ridge (`212 px` clear vertical span):** Shortest route to `station-relay`, now complicated by two `cryo` floor hazards (`r = 44`) hugging the southern ridge shoulder (`y = 195`) while preserving a `103 px` (`y: 48..151`) safe northern bypass rim, plus an enemy-only canister at the central north choke `(495, 225)`.
  - **South Detour Pocket (`x: 220..430, y: 470..750` -> `y: 590..750`):** Longer regroup loop housing `grenade` + `flame` tactical pickups tucked behind ridge cover, plus canister/drum killboxes at the south `(530, 635)` and east-south `(768, 520)` chokes.
- **Zone 3 — North-East Relay Station (`x: 740..990, y: 80..275`):** Houses `station-relay` `(845, 205)`, 3-soldier rescue party, and third yellow eagle `(945, 245)`.

### 1.2 `artTheme`
- **World:** Cryon (Snow). Wind-swept arctic icefield (`#cce6ef`), stepped dark-blue glacial strata (`#314f67`–`#a6c5d6`), painted concrete station apron `(790,145)–(930,250)` and west extraction H-pad `(120,390)`. Existing terrain PNG and collision bitmask remain immutable.

### 1.3 `units`
- **World Roster (`worldRoster.Snow`):** `['soldier', 'snow-sniper', 'winter-gunner', 'commando']`
- **Starting Squad:** 4 `commander` (`360°` free aim, `1 HP`, grenades), `2..6` `soldier` (`8-dir`, `1 HP`, `245 px` rifle / `319 px` plasma), plus `optInSniper: true` deploying 2 `snow-sniper` (`360°` free aim, `2 HP`, `480 px`, `4 dmg`) and 2 `winter-gunner` (`8-dir`, `2 HP`, `280 px`, `0.35 s` setup / 6-round burst, `0.85×` cryo resistance vs `0.58×` baseline slow).

### 1.4 `enemies`
- **Roles:** Ordinary ground bugs (`soldier`, `4 HP` Normal) and `redbug` (`12%` chance, `3 HP`, faster flanker).
- **Nests (4 untouched):** `[420, 140]`, `[735, 185]`, `[710, 645]`, `[965, 470]`.
- **Initial Bugs (6 untouched):** `[420, 190]`, `[700, 205]`, `[740, 630]`, `[965, 520]`, `[800, 110]`, `[925, 230]`.
- **Counterplay:** Canister/drum blasts (`8 dmg` / `65 px`, `12 dmg` nest / `75 px`, `4 s` enemy-only fire) punish north/south choke swarms; `cryo` slicks punish rushing northern lanes unless bypassed north (`y < 151`) or resisted by `winter-gunner` / `snow-sniper` (`0.85×` slow).

### 1.5 `objectives`
- `activate: ['station-relay']`, `rescueSoldiers: { x: 865, y: 205, range: 70, extraction: { x: 120, y: 390, radius: 80 } }`.
- Activate `station-relay`, bring a ground unit within `70 px` of `(865, 205)` with 3 free army slots, and extract >= 1 living designated survivor inside `(120, 390)` `r = 80`. Enemies may remain; total army loss or all 3 rescued lost fails.

### 1.6 `placements` & Clearance Table
All existing M1 spawns, nests, bugs, eagles, rescue party, and extraction remain untouched. Added hotspots verified against `assets/custom/whiteout-signal/terrain.js`:

| Element | ID / Type | `(x, y)` | `y >= 48` | Static `minClear` (px) | Notes & Tactical Role |
| --- | --- | --- | --- | --- | --- |
| Mountable Cannon | `cannon` (`341`) | `(250, 385)` | Yes | `39` | Overlooks west landing pad (`130 px` W) & N/S flanks (`360 px` sweep) |
| North Choke Canister | `prop` (`canister`, `70`) | `(495, 225)` | Yes | `34` | North ridge choke trap (`35 px` N of central ridge; `85 px` SE of nest) |
| South Choke Canister | `prop` (`canister`, `70`) | `(530, 635)` | Yes | `44` | South choke trap (`45 px` S of south ridge `[430,510,630,590]`) |
| East-South Choke Drum | `prop` (`drum`, `71`) | `(768, 520)` | Yes | `57` | East-south pinch (`28 px` E of central ridge `x=740`, `138 px` N of nest) |
| North Shoulder Cryo #1 | `floorHazard` (`cryo`, `r=44`) | `(365, 195)` | Yes | `64` | Slows north ridge rush (`0.58×`); `103 px` safe bypass rim `y: 48..151` |
| North Shoulder Cryo #2 | `floorHazard` (`cryo`, `r=44`) | `(605, 195)` | Yes | `64` | Pairs with #1 along fast north shoulder; `103 px` safe bypass rim |
| Detour Grenade | `pickup` (`grenade`, `56`) | `(340, 560)` | Yes | `89` | Tucked in SW detour pocket (`90 px` W of south ridge) |
| Detour Flame Gun | `pickup` (`flame`, `55`) | `(365, 620)` | Yes | `71` | Tucked in SW detour pocket (`65 px` W of south ridge, `85 px` from eagle) |

### 1.7 `support`
- **Finite Yellow Troop Eagles (3, untouched):** `(245, 200)`, `(285, 650)`, `(945, 245)`. No refill; `TROOPS FULL` retains eagle until cap space opens.
- **Weapons:** Existing `plasma` (`54`) at `(245, 200)` + added `grenade` (`56`) at `(340, 560)` and `flame` (`55`) at `(365, 620)`.

### 1.8 `difficulty`
| Profile | Soldiers | Snipers / Gunners | Nest Interval (s) | Wave 1 (`at` / `bugsPerPt`) | Wave 2 (`at` / `bugsPerPt`) | Wave 3 (`at` / `bugsPerPt`) | Total Wave Arrivals |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `veryeasy` | `6` | `2` / `2` | `6.0` | `28s` / `2` (3 pts) | `65s` / `3` (3 pts) | `110s` / `3` (4 pts) | `27` |
| `easy` | `6` | `2` / `2` | `5.0` | `24s` / `3` (3 pts) | `58s` / `4` (3 pts) | `100s` / `4` (4 pts) | `37` |
| `normal` | `5` | `2` / `2` | `3.6` | `20s` / `4` (3 pts) | `48s` / `5` (3 pts) | `85s` / `5` (4 pts) | `47` |
| `hard` | `3` | `2` / `2` | `2.5` | `15s` / `5` (3 pts) | `38s` / `6` (3 pts) | `70s` / `7` (4 pts) | `61` |
| `veryhard` | `2` | `2` / `2` | `1.8` | `12s` / `6` (3 pts) | `30s` / `8` (3 pts) | `55s` / `9` (4 pts) | `78` |

---

## 2. Snow M2 — Polar Research Compound (`custom-snow-glacier-fork-m2`)

- **Terrain:** `snow-glacier-fork` (`reworkMode: 'full-rebuild'`, `schemaVersion: 2`, replaces `144 px` tube-and-circle mask completely).
- **Blueprint:** [pilot-snow-m2-polar-compound.svg](pilot-snow-m2-polar-compound.svg)
- **Pattern Tags:** `arch-compound-breach`, `loop-vault-heist`, `elem-door-unlocked`, `elem-breakable-wall`, `elem-laser-gate`, `elem-telepad`, `elem-growplant`, `elem-barrel-canister`, `elem-barrel-drum`, `elem-tactical-pickups`, `setpiece-breach-flank`, `setpiece-laser-lock-gauntlet`, `setpiece-telepad-pincer`, `setpiece-growplant-race`.

### 2.1 `layout`
Three-zone Polar Research Compound inside `1024 × 768` (`y: 0..48` solid north glacier/HUD rim, `y: 720..768` solid south glacier rim, `x: 0..32` & `x: 992..1024` solid cliffs):
- **Zone 1 — West Exterior Glacier Approach (`x: 32..300, y: 48..720`):**
  - Open snow staging apron (`x: 32..300`) broken by two faceted ice-spire cover boulders at `[162, 210, 204, 258]` and `[162, 502, 204, 550]`, leaving `162 px` north pass, `244 px` center approach, `170 px` south pass, and `96 px` east flank lane (`x: 204..300`).
- **Zone 2 — Central Multi-Room Polar Research Facility (`x: 300..730, y: 48..720`):**
  - **West Exterior Armored Bulkhead (`x: 300..336`, `36 px` thick)** pierced by 3 entries:
    1. **North Bio-Lab Open Loading Breach:** `y: 96..204` (`108 px` wide).
    2. **Central Security Airlock (`door` `427`, `9×46`, `hx: 0, hy: 47`):** Exact `48 px` wall gap `y: 360..408` (`+2 px` over sprite height). Door placed at `(314, 408)` (`d.x = 314, d.y = 361, d.w = 9, d.h = 46`), `locked: false`.
    3. **South Maintenance Bypass (`breakable wall` `301`, `15×60`, `hx: 0, hy: 0`):** Exact `58 px` wall gap `y: 556..614`. Wall placed at `(310, 555)` (`1 px` top/bottom overlap with solid bulkhead prevents pixel leaks while intact; yields `58 px` opening / `29 px` clear radius when destroyed).
  - **Interior Compound Wings (separated by `24 px` steel partitions `y: 248..272` & `y: 484..508`, each with a `104 px` interior pass at `x: 496..600`):**
    - **North Bio-Lab Wing (`x: 336..694, y: 48..248`):** Research console island `[446, 138, 478, 172]` (`>= 88 px` clear N/S/W/E), `sec-override` terminal `(640, 110)`, 2 growplants (`108`) at `(405, 195)` & `(565, 115)`, `brace-beetle` #1 `(540, 205)`.
    - **Central Security Hall (`x: 336..694, y: 272..484`):** Structural pillar `[432, 362, 468, 394]` (`90 px` clear N/S, `96 px` W, `226 px` E), pre-gate `troops` eagle #2 `(548, 380)`, `brace-beetle` #2 `(635, 380)`, explosive drum `(590, 320)`.
    - **South Maintenance Armory (`x: 336..694, y: 508..720`):** `pad-armory` telepad `(400, 650)` linked to `pad-vault-flank`, `grenade` `(405, 565)`, `flame` `(465, 650)`, pre-gate Nest #1 `(640, 645)`.
- **Zone 3 — East Comms Vault & Glacier Ridge (`x: 730..992, y: 48..720`):**
  - **East Security Bulkhead (`x: 694..730`, `36 px` thick):** Sealed except central `88 px` breach `y: 336..424`, guarded by `laserGate` (`x: 704, y: 336, w: 16, h: 88, terminalKey: 'sec-override'`).
  - **Interior Vault Baffles (`y: 232..256` & `y: 500..524`, `x: 730..864`):** Leaves `128 px` (`x: 864..992`) open East Glacier Ridge corridor connecting NE Comms Vault (`vault-core` `(805, 140)` + Nest #2 `(925, 145)`), Central Vault (`blitz` `(805, 380)`), and SE Ridge Pocket (`pad-vault-flank` `(800, 635)` + Nest #3 `(925, 625)`).

### 2.2 `artTheme`
- **Material & Color Grammar:** Sub-zero glacier staging apron in wind-scoured snow (`#d6eaf2` / `#c1dbe6`) with faceted cyan-slate ice spires (`#5b88a3`–`#b9dfee`); Central Research Facility transitions cleanly to dark riveted steel-concrete deck tiles (`#2a3a47` / `#394d5d`) with yellow hazard striping at the loading breach, airlock, and laser-gate thresholds; East Vault & Glacier Ridge blends frozen server-vault floor grates into jagged eastern ice cliffs. Zero baked entities or deceptive props.

### 2.3 `units`
- **World Roster (`worldRoster.Snow`):** `['soldier', 'snow-sniper', 'winter-gunner', 'commando']`
- **Starting Squad (`veteranStart: ['snow-sniper', 'winter-gunner']`):**
  - 4 `commander` (`360°`, `1 HP`)
  - `3..6` `soldier` (`8-dir`, `1 HP`)
  - 2 Mk-II `snow-sniper` (`2 HP`, `480 px`, `4 dmg`, **Q: Piercing Cryo-Rail** `8 dmg`)
  - 2 Mk-II `winter-gunner` (`2 HP`, `280 px`, `0.35 s` setup / 6-round burst, **Q: Frost Suppression** 5-round chilling fan)

### 2.4 `enemies`
- **Roles:** Ordinary/red bugs, 2 `brace-beetle` (`8 HP`, directional frontal armor), 1 `brood-courier` (`9 HP`, 3 eastern ridge pads `[920,380], [920,195], [920,575]`, 3 finite egg drops), 3 finite `nests` (`budgets: [2,3,4,5,6]`), plus 2 growplants (`108`) in Bio-Lab that can escalate ordinary bugs into Queens if uncontested.
- **64 px Clear Lanes:** Every Bio-Lab, Central Hall, Armory, and East Ridge flank maintains `>= 88 px` unobstructed lanes; `brace-beetle`s are countered by flanking via `104 px` interior loops, `427` airlock / `301` breach, or `pad-armory -> pad-vault-flank` pincer.

### 2.5 `objectives`
- `activate: ['sec-override', 'vault-core']`, `clearEnemies: true`, `minimumTime: 0`.
- Breach North Bio-Lab to flip `sec-override` `(640, 110)` (dropping the East Vault `laserGate`), breach Zone 3 (or flank early via `pad-armory -> pad-vault-flank`), activate `vault-core` `(805, 140)`, destroy/exhaust all 3 finite nests, and clear all enemies & wave arrivals.

### 2.6 `placements` & Clearance Table
| Group | Entity / Key | `(x, y)` | `y >= 48` | Static `minClear` (px) | Gate State / Notes |
| --- | --- | --- | --- | --- | --- |
| Commanders (4) | `commander` 1–4 | `(68,330),(68,365),(68,400),(68,435)` | Yes | `36` | Zone 1 staging; `35 px` spacing (`>= 20 px`) |
| Soldiers (6) | `soldier` 1–6 | `(102,315),(102,350),(102,385),(102,420),(102,455),(134,385)` | Yes | `70` / `102` | Sliced `[6,6,5,4,3]` by difficulty |
| Snipers (2) | `snow-sniper` (Mk-II) | `(134,315),(134,455)` | Yes | `64` / `54` | `>= 34 px` from all neighbors |
| Gunners (2) | `winter-gunner` (Mk-II) | `(134,350),(134,420)` | Yes | `97` / `86` | `>= 34 px` from all neighbors |
| Pre-Gate Support | `troops` (`63`) #1, #2 | `(248, 120)`, `(548, 380)` | Yes | `57`, `80` | Both pre-gate (`check-custom-support.cjs` pass) |
| Pickups | `plasma` (`54`), `grenade` (`56`), `flame` (`55`), `blitz` (`99`) | `(248,170)`, `(405,565)`, `(465,650)`, `(805,380)` | Yes | `60`, `57`, `69`, `87` | `blitz` inside Zone 3 Vault (`post-gate`) |
| Doors & Walls | `door` (`427`), `wall` (`301`) | `(314, 408)`, `(310, 555)` | Yes | `24` (open), `29` (broken) | `427` gap `48 px`; `301` gap `58 px` (`1 px` overlap) |
| Laser Gate | `vault-laser-gate` | `x:704, y:336, w:16, h:88` | Yes | `44` (open) | Linked to `sec-override`; spans `y: 336..424` |
| Telepads | `pad-armory` (`386`) <-> `pad-vault-flank` (`443`) | `(400, 650)` <-> `(800, 635)` | Yes | `64`, `70` | Bidirectional `r=20, cd=2.5 s`, `>= 56×56` pad |
| Terminals | `sec-override` (`257`), `vault-core` (`257`) | `(640, 110)`, `(805, 140)` | Yes | `53`, `75` | `sec-override` pre-gate; `vault-core` post-gate |
| Growplants (2) | `flowers` (`108`) | `(405, 195)`, `(565, 115)` | Yes | `47`, `67` | Bio-Lab contest (`>= 100 px` from nests) |
| Props (4) | `canister` (`70`) ×2, `drum` (`71`) ×2 | `(490,210),(520,565)` / `(585,160),(590,320),(875,210)` | Yes | `37,63` / `89,50,25` | 2 canisters + 3 drums at chokes |
| Nests (3) | `nest` (`74`) | `(640, 645)`, `(925, 145)`, `(925, 625)` | Yes | `53`, `66`, `66` | All 4 birth corners clear |
| Custom Enemies | `brace-beetle` ×2, `brood-courier` ×1 | `(540,205),(635,380)` / `(920,380)` | Yes | `62,73` / `71` | Courier pads `[920,380],[920,195],[920,575]` (`minClear 71,67,71`) |
| Initial Bugs (7) | `bug` (`151`) | `(395,130),(625,185),(385,325),(615,435),(565,625),(820,440),(915,290)` | Yes | `51,62,49,48,94,59,62` | 5 pre-gate + 2 post-gate |

### 2.7 `support`
- 2 finite yellow `troops` (`63`) eagles pre-gate (`(248, 120)` NW staging shelf, `(548, 380)` Central Security Hall).
- Pre-gate `plasma` (`54`) at `(248, 170)`; Armory `grenade` (`56`) at `(405, 565)` + `flame` (`55`) at `(465, 650)`; Vault `blitz` (`99`) at `(805, 380)` (`post-gate`). Zero refills.

### 2.8 `difficulty`
| Profile | Soldiers | Mk-II Specialists | Nest Budget (`×3`) | Nest Interval (s) | Wave 1 (`at` / `bugsPerPt` @ 2 pts) | Wave 2 (`at` / `bugsPerPt` @ 4 pts) | Total Wave Arrivals |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `veryeasy` | `6` | `2` Sniper + `2` Gunner | `2` (`6` total) | `8` | `45s` / `1` (`2`) | `90s` / `1` (`4`) | `6` |
| `easy` | `6` | `2` Sniper + `2` Gunner | `3` (`9` total) | `7` | `40s` / `2` (`4`) | `80s` / `1` (`4`) | `8` |
| `normal` | `5` | `2` Sniper + `2` Gunner | `4` (`12` total) | `6` | `32s` / `2` (`4`) | `68s` / `2` (`8`) | `12` |
| `hard` | `4` | `2` Sniper + `2` Gunner | `5` (`15` total) | `5` | `24s` / `2` (`4`) | `54s` / `3` (`12`) | `16` |
| `veryhard` | `3` | `2` Sniper + `2` Gunner | `6` (`18` total) | `4` | `18s` / `3` (`6`) | `42s` / `3` (`12`) | `18` |

---

## 3. Snow M3 — Glacier Cryo-Citadel (`custom-snow-ice-teeth-m3`)

- **Terrain:** `snow-ice-teeth` (`reworkMode: 'full-rebuild'`, `schemaVersion: 2`, replaces `144 px` tube-and-circle mask completely).
- **Blueprint:** [pilot-snow-m3-cryo-citadel.svg](pilot-snow-m3-cryo-citadel.svg)
- **Pattern Tags:** `arch-cavern-to-sanctum`, `loop-two-stage-boss-siege`, `elem-plasma-cannon`, `elem-laser-gate`, `elem-breakable-wall`, `elem-telepad`, `elem-floor-hazard`, `elem-barrel-canister`, `elem-barrel-drum`, `elem-tactical-pickups`, `setpiece-fortified-boss-sanctum`, `setpiece-turret-overwatch`, `setpiece-telepad-pincer`, `setpiece-laser-lock-gauntlet`.

### 3.1 `layout`
Three-zone Glacier Cryo-Citadel inside `1024 × 768` (`y: 0..48` solid HUD/north cliff, `y: 720..768` solid south cliff, `x: 0..32` & `x: 960..1024` solid east/west ice cliffs):
- **Zone 1 — West Ice-Crag Staging Gorge (`x: 32..270, y: 48..720`):**
  - Carved glacial canyon massifs (`y: 48..196` north massif, `y: 572..720` south massif) funneling through a `376 px` tall gorge split by an organic ice-fang cover boulder `[205, 366, 245, 406]`, leaving `170 px` upper gorge lane and `166 px` lower gorge lane.
- **Zone 2 — Central Fortified Outer Bailey (`x: 270..580, y: 68..700`):**
  - Expands into a `274 × 632 px` fortified bastion courtyard bounded east by the **Citadel Curtain Wall (`x: 544..580`, `36 px` thick)**.
  - **North Bastion (`y: 68..205`):** Partially screened south by bastion buttress `[270, 205, 405, 235]`, leaving `139 px` (`x: 405..544`) open access. Houses `citadel-gate` terminal `(345, 130)` and canister `(440, 155)`.
  - **Central Bailey Artillery Deck (`y: 235..575`):** Mounts 2 Plasma Cannons (`341`) at `(445, 290)` & `(445, 480)` overlooking the eastern sanctum approaches (`147 px` from main breach, `>= 69 px` clear radius), `plasma` pickup `(375, 385)`, 2 pre-gate `troops` eagles `(325, 295)` & `(325, 505)`, and `brace-beetle` `(490, 385)`.
  - **South Bailey Telepad (`pad-bailey` `(325, 635)`):** Links bidirectionally to `pad-perch` `(655, 640)` on the Sanctum's South-West Overlook Shelf (`337 px` diagonal `snow-sniper` overwatch straight onto `cryo-matriarch` at `(875, 384)`!).
- **Zone 3 — East Cryo-Sanctum Boss Arena (`x: 580..960, y: 68..700`):**
  - **Curtain Wall Penetrations:**
    1. **North Ice Bulkhead Flank (`breakable wall` `301`, `15×60`):** Gap `y: 100..158` (`58 px`), wall at `(554, 99)` (`1 px` overlap top/bottom).
    2. **Main Central Sanctum Breach (`laserGate`):** Gap `y: 336..424` (`88 px`), gate `{ id: 'sanctum-laser-gate', x: 554, y: 336, w: 16, h: 88, terminalKey: 'citadel-gate' }`.
  - **Grand Ice Cathedral (`380 × 632 px`):**
    - Two faceted ice-crystal kite pillars at `[680, 210, 728, 260]` (NW) and `[680, 500, 728, 550]` (SW), preserving `>= 100 px` lanes around every pillar and clearing `snow-sniper` sightlines from `pad-perch (655, 640)` to `(875, 384)`.
    - Two `cryo` floor hazards (`r = 44`) flanking the eastern throne at `(805, 270)` and `(805, 500)` (`>= 77 px` safe perimeter bypasses north/south + `>= 70 px` center lane).
    - Central arena explosive drum `(760, 384)`, 2 finite nests at `(895, 145)` & `(895, 625)` (`budgets: [2,3,3,4,5]`), `brood-courier` `(895, 245)` with 3 Sanctum pads, and `cryo-matriarch` boss at `(875, 384)`.

### 3.2 `artTheme`
- **Material & Color Grammar:** West Ice-Crag Gorge in rough carved blue-white glacier walls (`#395a73`–`#b9dfee`); Outer Bailey shifts to reinforced alpine-fortress stone & gun-deck plating (`#2f4150`–`#516a7e`) with cannon firing-arc markings; East Cryo-Sanctum opens into deep crystalline cathedral ice (`#173247` / `#284f6b`) inlaid with luminous frost-vein floor geometry (`#8ce7ff` low-contrast non-blocking markings) around the Matriarch's eastern dais.

### 3.3 `units`
- **World Roster (`worldRoster.Snow`):** `['soldier', 'snow-sniper', 'winter-gunner', 'commando']`
- **Starting Squad (`veteranStart: ['snow-sniper', 'winter-gunner']`):**
  - 4 `commander` (`360°`, `1 HP`)
  - `3..6` `soldier` (`8-dir`, `1 HP`)
  - 2 Mk-II `snow-sniper` (`2 HP`, `480 px`, `4 dmg`, **Q: Piercing Cryo-Rail** `8 dmg` — shatters Cryo Matriarch `0.7×` glacial carapace for `1.5×` damage window)
  - 2 Mk-II `winter-gunner` (`2 HP`, `280 px`, `0.35 s` setup, **Q: Frost Suppression** — plus `0.85×` cryo resistance on Sanctum slicks)

### 3.4 `enemies`
- **Boss:** `cryo-matriarch` (`BASE_HP: 75`, scaled `[57, 64, 75, 90, 105]` across profiles; Glacial Carapace `0.7×` ordinary dmg / `1.5×` shattered by Snow Sniper Mk-II Cryo-Rail; Twin Frost Cones + brood summons).
- **Custom Enemies & Escorts:** 1 `brace-beetle` `(490, 385)` guarding the Outer Bailey Curtain Wall; 1 `brood-courier` `(895, 245)` cycling 3 Sanctum pads `[895,245], [895,525], [755,384]`; 2 finite `nests` (`budgets: [2,3,3,4,5]`); 6 initial bugs (3 Bailey + 3 Sanctum).

### 3.5 `objectives`
- `objective: { defeatBoss: true, clearEnemies: true, minimumTime: 0, bossGateTerminal: 'citadel-gate' }`.
- Stage 1: Push through Ice-Crag Gorge, secure Outer Bailey cannons & eagles, fight to North Bastion to activate `citadel-gate` `(345, 130)` (dropping the Sanctum `laserGate`, or flank via `301` north ice wall / `pad-bailey -> pad-perch`).
- Stage 2: Breach Cryo-Sanctum, shatter `cryo-matriarch` carapace with Mk-II Cryo-Rail, defeat boss, collapse 2 finite nests, and clear all remaining enemies & waves.

### 3.6 `placements` & Clearance Table
| Group | Entity / Key | `(x, y)` | `y >= 48` | Static `minClear` (px) | Gate State / Notes |
| --- | --- | --- | --- | --- | --- |
| Commanders (4) | `commander` 1–4 | `(68,330),(68,365),(68,400),(68,435)` | Yes | `36` | Zone 1 gorge staging; `35 px` spacing |
| Soldiers (6) | `soldier` 1–6 | `(102,315),(102,350),(102,385),(102,420),(102,455),(134,385)` | Yes | `70` | Sliced `[6,6,5,4,3]` by difficulty |
| Snipers (2) | `snow-sniper` (Mk-II) | `(134,315),(134,455)` | Yes | `87` / `86` | `>= 34 px` spacing |
| Gunners (2) | `winter-gunner` (Mk-II) | `(134,350),(134,420)` | Yes | `72` | `>= 34 px` spacing |
| Pre-Gate Support | `troops` (`63`) #1, #2 | `(325, 295)`, `(325, 505)` | Yes | `60`, `87` | Outer Bailey pre-gate (`check-custom-support.cjs` pass) |
| Weapon Pickup | `plasma` (`54`) | `(375, 385)` | Yes | `120` | Center Outer Bailey |
| Terminal | `citadel-gate` (`257`) | `(345, 130)` | Yes | `62` | North Bastion (`pre-gate`; `bossGateTerminal`) |
| Cannons (2) | `cannon` (`341`) #1, #2 | `(445, 290)`, `(445, 480)` | Yes | `69`, `98` | Overlook central Sanctum breach (`360 px` sweep) |
| Breakable Wall | `wall` (`301`, `15×60`) | `(554, 99)` | Yes | `29` (broken) | North Curtain Wall flank (`y: 100..158` gap) |
| Laser Gate | `sanctum-laser-gate` | `x:554, y:336, w:16, h:88` | Yes | `44` (open) | Linked to `citadel-gate`; spans `y: 336..424` |
| Telepads | `pad-bailey` (`386`) <-> `pad-perch` (`443`) | `(325, 635)` <-> `(655, 640)` | Yes | `55`, `59` | `337 px` diagonal sniper LOS to boss `(875,384)` |
| Cryo Hazards (2) | `cryo` (`r=44`) | `(805, 270)`, `(805, 500)` | Yes | `78`, `77` | Flank throne; `>= 77 px` safe rim N/S |
| Props (4) | `canister` (`70`) ×2, `drum` (`71`) ×2 | `(505,315),(440,155)` / `(505,455),(760,384)` | Yes | `38,61` / `38,120` | Bailey breach & Sanctum arena drums |
| Nests (2) | `nest` (`74`) | `(895, 145)`, `(895, 625)` | Yes | `64`, `64` | All 4 birth corners clear |
| Custom Enemies | `brace-beetle`, `brood-courier` | `(490, 385)`, `(895, 245)` | Yes | `66`, `64` | Courier pads `[895,245],[895,525],[755,384]` (`minClear 64,64,120`) |
| Initial Bugs (6) | `bug` (`151`) | `(385,265),(465,175),(460,595),(630,384),(775,165),(775,600)` | Yes | `30,67,83,64,65,70` | 3 pre-gate Bailey + 3 post-gate Sanctum |
| Boss | `cryo-matriarch` | `(875, 384)` | Yes | `84` | East Cryo-Sanctum throne |

### 3.7 `support`
- 2 finite yellow `troops` (`63`) eagles pre-gate in Outer Bailey (`(325, 295)`, `(325, 505)`), plus 1 `plasma` (`54`) pickup at `(375, 385)` and 2 mountable plasma cannons (`341`) at `(445, 290)` & `(445, 480)`. No refills.

### 3.8 `difficulty`
| Profile | Soldiers | Mk-II Specialists | Nest Budget (`×2`) | Nest Interval (s) | Boss HP | Wave 1 (`at` / `bugsPerPt` @ 2 pts) | Wave 2 (`at` / `bugsPerPt` @ 3 pts) | Total Wave Arrivals |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `veryeasy` | `6` | `2` Sniper + `2` Gunner | `2` (`4` total) | `8` | `57` | `48s` / `1` (`2`) | `96s` / `1` (`3`) | `5` |
| `easy` | `6` | `2` Sniper + `2` Gunner | `3` (`6` total) | `7` | `64` | `42s` / `2` (`4`) | `85s` / `1` (`3`) | `7` |
| `normal` | `5` | `2` Sniper + `2` Gunner | `3` (`6` total) | `6` | `75` | `35s` / `2` (`4`) | `72s` / `2` (`6`) | `10` |
| `hard` | `4` | `2` Sniper + `2` Gunner | `4` (`8` total) | `5` | `90` | `28s` / `2` (`4`) | `58s` / `3` (`9`) | `13` |
| `veryhard` | `3` | `2` Sniper + `2` Gunner | `5` (`10` total) | `4` | `105` | `22s` / `3` (`6`) | `46s` / `3` (`9`) | `15` |
