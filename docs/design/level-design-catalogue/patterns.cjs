'use strict';
// Explicit 5-Layer Level Design Pattern Catalogue source definitions.
// Design library only; never mutates runtime state or recovered assets.

const svgFrame = (title, body) =>
  `<svg viewBox="0 0 240 160" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">` +
  `<rect width="240" height="160" fill="#0d1720"/>` +
  `<rect x="0" y="0" width="240" height="12" fill="#172836"/>` +
  `<text x="6" y="9" fill="#8fd5ed" font-size="7" font-family="monospace">${title}</text>` +
  body +
  `</svg>`;

const archetypes = [
  {
    id: 'arch-compound-breach',
    name: 'Compound Breach',
    layer: 'layer-1-archetype',
    inspiration: 'Mission 4 (Retake Base), Capital District Twelve, Industrial Assembly Plant',
    roomOpenProportions: '45% compartmentalized interior rooms (96-170px wide) / 55% outer perimeter staging yard & breach lanes (110-165px wide)',
    wallThicknessRules: 'Exterior compound perimeter 28-44px armored bulkhead; interior partition walls 18-26px with chamfered 45deg doorways (48-64px wide)',
    multiZoneProgression: 'Zone 1: Exterior Staging Courtyard -> Zone 2: Breached Guardhouse & Twin Security Wing Doors -> Zone 3: Fortified Core Terminal Room with Rear Escape Loop',
    antiPatternNotes: 'Never seal the compound behind a single 1-door bottleneck without a breakable wall or secondary flank; avoid uniform 144px corridors inside rooms.',
    svg: svgFrame('ARCH-01 COMPOUND BREACH',
      `<rect x="8" y="18" width="66" height="128" rx="4" fill="#162a38" stroke="#3c6e85" stroke-width="1.5"/>` +
      `<text x="14" y="30" fill="#a8d8e6" font-size="6.5" font-family="monospace">STAGING</text>` +
      `<rect x="82" y="20" width="146" height="126" fill="#2b3f4e" stroke="#6aa0b8" stroke-width="3"/>` +
      `<rect x="92" y="28" width="58" height="48" fill="#13222e"/>` +
      `<rect x="92" y="88" width="58" height="50" fill="#13222e"/>` +
      `<rect x="160" y="28" width="60" height="110" fill="#182b3a"/>` +
      `<rect x="74" y="46" width="16" height="14" fill="#f6cd90"/>` +
      `<rect x="74" y="106" width="16" height="14" fill="#e87b5a"/>` +
      `<rect x="148" y="48" width="14" height="14" fill="#f6cd90"/>` +
      `<rect x="148" y="108" width="14" height="14" fill="#f6cd90"/>` +
      `<path d="M40 82 L74 53 M40 82 L74 113 M120 52 L168 55 M120 113 L168 115 M190 55 L190 115" stroke="#53d6c8" stroke-width="2" stroke-dasharray="4 3" fill="none"/>` +
      `<circle cx="192" cy="52" r="5" fill="#7be382"/><circle cx="192" cy="116" r="5" fill="#7be382"/>` +
      `<text x="165" y="87" fill="#f6cd90" font-size="6" font-family="monospace">CORE VAULT</text>`
    )
  },
  {
    id: 'arch-quadrant-vault',
    name: 'Quadrant Vault',
    layer: 'layer-1-archetype',
    inspiration: 'Mission 6 (Hanger), Capital Courtyard Succession, Orbital Boarding Zigzag',
    roomOpenProportions: '55% four asymmetric bay quadrants (110-180px spans) / 45% central security cross-hub & perimeter transfer conduits (76-120px)',
    wallThicknessRules: 'Cruciform load-bearing ribs 26-38px thick separating quadrants; corner pillars 44x44px chamfered for 8-direction firing sightlines',
    multiZoneProgression: 'Zone 1: SW/NW Entry Quadrants -> Zone 2: Central Security Hub with Locked Cross-Vault Gates -> Zone 3: Paired NE/SE Objective Vaults',
    antiPatternNotes: 'Do not make all four quadrants identical squares; one quadrant must stay open-yard while another uses dense crate/pillar cover.',
    svg: svgFrame('ARCH-02 QUADRANT VAULT',
      `<rect x="10" y="18" width="220" height="134" fill="#13222e" stroke="#4d7c92" stroke-width="2"/>` +
      `<rect x="112" y="20" width="16" height="130" fill="#2c4354"/><rect x="12" y="78" width="216" height="14" fill="#2c4354"/>` +
      `<rect x="112" y="42" width="16" height="14" fill="#e87b5a"/><rect x="112" y="114" width="16" height="14" fill="#f6cd90"/>` +
      `<rect x="52" y="78" width="16" height="14" fill="#f6cd90"/><rect x="172" y="78" width="16" height="14" fill="#f6cd90"/>` +
      `<circle cx="120" cy="85" r="14" fill="#193040" stroke="#53d6c8" stroke-width="1.5"/>` +
      `<path d="M36 52 L104 49 M36 116 L104 121 M136 49 L198 46 M136 121 L198 122 M180 46 L180 122" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<circle cx="32" cy="85" r="6" fill="#68c9f5"/><circle cx="198" cy="46" r="5" fill="#7be382"/><circle cx="198" cy="122" r="5" fill="#7be382"/>` +
      `<text x="18" y="32" fill="#92c2c9" font-size="6" font-family="monospace">Q-NW</text><text x="196" y="32" fill="#92c2c9" font-size="6" font-family="monospace">Q-NE</text>`
    )
  },
  {
    id: 'arch-cavern-to-sanctum',
    name: 'Cavern-to-Sanctum',
    layer: 'layer-1-archetype',
    inspiration: 'Missions 7-9 (Inside -> Caves -> Crystal Chamber), Three Ice Teeth, Quarry Trident',
    roomOpenProportions: '35% winding natural rock/ice approach galleries (84-135px irregular width) / 65% escalating cavern chambers opening to a 240x220px Boss Sanctum',
    wallThicknessRules: 'Organic stepped rock ridges 36-96px thick; carved stalagmite/ice-tooth islands (32-54px) inside sanctum for boss kite cover',
    multiZoneProgression: 'Zone 1: Narrow Ridge Throat -> Zone 2: Bifurcated Cavern Antechamber with Flank Alcoves -> Zone 3: Grand Sanctum Arena with 2+ Kite Pillars',
    antiPatternNotes: 'Never extrude uniform 144px tubes into a circular boss disc; vary cavern widths and include cover pillars so boss telegraphs stay readable.',
    svg: svgFrame('ARCH-03 CAVERN TO SANCTUM',
      `<path d="M10 18 L230 18 L230 152 L10 152 Z" fill="#233746"/>` +
      `<path d="M18 68 Q46 58 68 72 Q94 42 128 50 Q148 26 196 26 Q222 44 222 86 Q220 132 190 140 Q146 140 126 112 Q94 122 68 96 Q44 108 18 96 Z" fill="#12212d" stroke="#5a8ca3" stroke-width="1.5"/>` +
      `<polygon points="154,60 170,56 174,70 158,74" fill="#2d495c" stroke="#6aa0b8"/>` +
      `<polygon points="158,104 174,100 176,114 160,118" fill="#2d495c" stroke="#6aa0b8"/>` +
      `<path d="M24 82 L68 84 L106 58 L146 50 M68 84 L108 108 L148 112" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<circle cx="200" cy="84" r="9" fill="#e87b5a" stroke="#f6cd90" stroke-width="1.5"/>` +
      `<text x="178" y="135" fill="#f6cd90" font-size="6" font-family="monospace">SANCTUM</text>`
    )
  },
  {
    id: 'arch-pier-grid',
    name: 'Pier Grid',
    layer: 'layer-1-archetype',
    inspiration: 'Maritime Harbor Watch, Mercenary Landing Pincer, Floating Dock Chain',
    roomOpenProportions: '48% broad western seawall/tarmac spine (150-210px) / 52% three parallel projecting piers (88-115px wide) with cross-catwalk links',
    wallThicknessRules: 'Impassable water/void slips 48-74px wide between piers; pier concrete/steel deck edges 18-24px with bollard/crate cover',
    multiZoneProgression: 'Zone 1: Western Defense Spine -> Zone 2: Three Contested Pier Mouths & Cross-Walks -> Zone 3: Breakwater / Pier-Head Objective Pads',
    antiPatternNotes: 'Always provide at least one eastern cross-link or telepad between piers so slow units are not stranded on one pier.',
    svg: svgFrame('ARCH-04 PIER GRID',
      `<rect x="8" y="18" width="224" height="134" fill="#112433"/>` +
      `<rect x="12" y="22" width="54" height="126" fill="#1d3647" stroke="#53d6c8" stroke-width="1.5"/>` +
      `<rect x="66" y="28" width="140" height="24" fill="#1d3647" stroke="#6aa0b8"/>` +
      `<rect x="66" y="72" width="152" height="26" fill="#1d3647" stroke="#6aa0b8"/>` +
      `<rect x="66" y="118" width="140" height="24" fill="#1d3647" stroke="#6aa0b8"/>` +
      `<rect x="190" y="28" width="16" height="114" fill="#172d3c" stroke="#53d6c8" stroke-dasharray="3 2"/>` +
      `<text x="96" y="64" fill="#4f829c" font-size="6" font-family="monospace">BLOCKED WATER/VOID</text>` +
      `<path d="M38 85 L196 40 M38 85 L202 85 M38 85 L196 130" stroke="#f6cd90" stroke-width="1.6" fill="none"/>`
    )
  },
  {
    id: 'arch-tiered-bastion',
    name: 'Tiered Bastion',
    layer: 'layer-1-archetype',
    inspiration: 'Abandoned Ruin Terraces, Snow Glacier Fork, Undercity Service Ladder, Mercenary Escarpment',
    roomOpenProportions: '52% stepped horizontal elevation terraces (96-140px shelves) / 48% vertical switchback ramps & side bypass chutes (72-104px)',
    wallThicknessRules: 'Cliff/escarpment retaining walls 32-56px thick with crisp stair-ramp openings (64-88px wide) and protective parapet niches',
    multiZoneProgression: 'Zone 1: Lower Valley Approach -> Zone 2: Mid-Tier Gun Shelf & Switchback Ramps -> Zone 3: Upper Bastion Crest & Flank Descent Loop',
    antiPatternNotes: 'Never force backtracking down a single stair throat; connect upper bastion back to lower approach via a secondary east chute.',
    svg: svgFrame('ARCH-05 TIERED BASTION',
      `<rect x="8" y="18" width="224" height="134" fill="#283947"/>` +
      `<rect x="14" y="112" width="212" height="34" fill="#142532" stroke="#5a8ca3"/>` +
      `<rect x="14" y="68" width="176" height="30" fill="#172c3b" stroke="#5a8ca3"/>` +
      `<rect x="46" y="24" width="180" height="30" fill="#1b3446" stroke="#7ec7df"/>` +
      `<rect x="156" y="96" width="24" height="18" fill="#142532"/>` +
      `<rect x="64" y="52" width="24" height="18" fill="#172c3b"/>` +
      `<rect x="202" y="52" width="20" height="62" fill="#142532" stroke="#f6cd90" stroke-dasharray="3 2"/>` +
      `<path d="M32 128 L168 128 L168 83 L76 83 L76 39 L208 39" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<text x="110" y="38" fill="#f6cd90" font-size="6" font-family="monospace">UPPER BASTION</text>`
    )
  },
  {
    id: 'arch-archipelago-bridges',
    name: 'Archipelago Bridges',
    layer: 'layer-1-archetype',
    inspiration: 'Floating Habitats Station, Toxic Marsh Islets, Volcanic Fissure Bridges, Orbital Parallel Derelicts',
    roomOpenProportions: '50% distinct staging islands/platforms (120-190px irregular pods) / 50% connecting causeways, skybridges & transfer nodes (68-100px)',
    wallThicknessRules: 'Void/magma/sludge gaps 44-90px separating islands; bridges vary width and angle with mid-span cover bulges (92px wide)',
    multiZoneProgression: 'Zone 1: Home Platform -> Zone 2: Tri-Bridge Crossfire Network (High/Mid/Low Spans) -> Zone 3: Twin Anchor Islands',
    antiPatternNotes: 'Void lines must never imply gap jumping (except explicit Jetpack leaps); ensure 68px+ bridge clearance for drones/companions.',
    svg: svgFrame('ARCH-06 ARCHIPELAGO BRIDGES',
      `<rect x="8" y="18" width="224" height="134" fill="#0d1b26"/>` +
      `<polygon points="16,66 56,52 66,84 54,116 18,104" fill="#1a3242" stroke="#53d6c8" stroke-width="1.5"/>` +
      `<polygon points="94,28 142,24 148,54 98,58" fill="#1a3242" stroke="#6aa0b8"/>` +
      `<polygon points="94,104 148,102 142,140 96,136" fill="#1a3242" stroke="#6aa0b8"/>` +
      `<polygon points="174,56 222,48 226,112 176,104" fill="#1a3242" stroke="#7be382" stroke-width="1.5"/>` +
      `<path d="M58 64 L96 42 M58 102 L96 120 M144 42 L178 66 M144 120 L178 96 M120 56 L120 104" stroke="#2c5368" stroke-width="10"/>` +
      `<path d="M58 64 L96 42 M58 102 L96 120 M144 42 L178 66 M144 120 L178 96 M120 56 L120 104" stroke="#f6cd90" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>`
    )
  },
  {
    id: 'arch-concentric-citadel',
    name: 'Concentric Citadel',
    layer: 'layer-1-archetype',
    inspiration: 'Capital Transit Loop, Industrial Horseshoe Foundry, Jungle Ruin Spiral, Floating Platform Rings',
    roomOpenProportions: '55% outer ring concourse & flanking galleries (88-130px) / 45% inner citadel court or boss core (160-220px diameter)',
    wallThicknessRules: 'Inner fortress ring wall 28-40px thick pierced by 3-4 asymmetric gate mouths (64-88px) plus optional breakable breach segment',
    multiZoneProgression: 'Zone 1: Outer Concourse Entry -> Zone 2: Ring Flank Clear & Gate Unlocking -> Zone 3: Inner Citadel Sanctum Engagement',
    antiPatternNotes: 'Avoid perfectly circular geometric rings; offset quadrants, add bastion corners, and vary outer ring width for tactical cover.',
    svg: svgFrame('ARCH-07 CONCENTRIC CITADEL',
      `<rect x="14" y="20" width="212" height="130" rx="14" fill="#182d3c" stroke="#5a8ca3" stroke-width="2"/>` +
      `<rect x="42" y="38" width="156" height="94" rx="8" fill="#2a4050" stroke="#7ec7df" stroke-width="2"/>` +
      `<rect x="64" y="52" width="112" height="66" rx="4" fill="#11202c"/>` +
      `<rect x="42" y="76" width="22" height="18" fill="#182d3c"/><rect x="176" y="76" width="22" height="18" fill="#182d3c"/>` +
      `<rect x="112" y="38" width="20" height="14" fill="#e87b5a"/><rect x="112" y="118" width="20" height="14" fill="#182d3c"/>` +
      `<circle cx="120" cy="85" r="8" fill="#e87b5a"/>` +
      `<path d="M28 85 L28 28 L212 28 L212 85 M28 85 L28 140 L212 140 L212 85" stroke="#53d6c8" stroke-width="1.6" stroke-dasharray="4 2" fill="none"/>`
    )
  },
  {
    id: 'arch-warren-atrium',
    name: 'Warren Atrium',
    layer: 'layer-1-archetype',
    inspiration: 'Mission 7 (Inside 1st Level), Undercity Tunnels Breach, Jungle Canopy Recon',
    roomOpenProportions: '42% interconnected multi-room warren alcoves (76-120px) / 58% central atrium clearing & cross-tunnels (140-180px)',
    wallThicknessRules: 'Dense partition maze walls 22-36px thick with staggered blind corners for Corner Ambusher / Flamer setups; central atrium pillars 24-36px',
    multiZoneProgression: 'Zone 1: Perimeter Sewer/Canopy Entry -> Zone 2: Ambush Warren & Vent Shafts -> Zone 3: Central Atrium Anchor & Exit Gate',
    antiPatternNotes: 'Never make corridors narrower than 64px where squads jam, and ensure every dead-end alcove contains a reward or terminal objective.',
    svg: svgFrame('ARCH-08 WARREN ATRIUM',
      `<rect x="10" y="18" width="220" height="134" fill="#273a47"/>` +
      `<rect x="18" y="24" width="60" height="44" fill="#13222e"/><rect x="18" y="82" width="60" height="62" fill="#13222e"/>` +
      `<rect x="88" y="40" width="66" height="88" fill="#172c3b" stroke="#53d6c8" stroke-width="1.5"/>` +
      `<rect x="164" y="24" width="58" height="52" fill="#13222e"/><rect x="164" y="90" width="58" height="54" fill="#13222e"/>` +
      `<rect x="74" y="42" width="16" height="16" fill="#13222e"/><rect x="74" y="102" width="16" height="16" fill="#13222e"/>` +
      `<rect x="152" y="46" width="16" height="16" fill="#13222e"/><rect x="152" y="106" width="16" height="16" fill="#13222e"/>` +
      `<rect x="114" y="76" width="14" height="16" fill="#273a47"/>` +
      `<text x="100" y="36" fill="#f6cd90" font-size="6" font-family="monospace">ATRIUM</text>`
    )
  },
  {
    id: 'arch-derelict-hulls',
    name: 'Derelict Hulls',
    layer: 'layer-1-archetype',
    inspiration: 'Orbital Scrapyard Derelict Relay Strike, Parallel Hull Salvage',
    roomOpenProportions: '45% cramped segmented ship-hull compartments (82-130px bays) / 55% zero-g docking tethers & central boarding bay (96-160px)',
    wallThicknessRules: 'Angled/beveled hull armor plating 26-42px thick; diagonal boarding umbilicals (76-96px wide) bridging separate hull wrecks',
    multiZoneProgression: 'Zone 1: Port Hull Gallery -> Zone 2: Central Boarding Bay & Cargo Tether -> Zone 3: Starboard Wreck Relay Chamber',
    antiPatternNotes: 'Diagonal tethers must maintain full 68px+ clear lane width along 8-direction aiming vectors; avoid unreachable exterior debris.',
    svg: svgFrame('ARCH-09 DERELICT HULLS',
      `<rect x="8" y="18" width="224" height="134" fill="#0d1720"/>` +
      `<polygon points="16,28 74,28 84,54 74,142 16,142" fill="#1a2f3f" stroke="#7ec7df" stroke-width="2"/>` +
      `<polygon points="154,28 224,28 224,142 154,142 144,86" fill="#1a2f3f" stroke="#7ec7df" stroke-width="2"/>` +
      `<rect x="92" y="64" width="44" height="40" fill="#1e3647" stroke="#f6cd90" stroke-width="1.5"/>` +
      `<path d="M74 44 L158 44 M74 126 L158 126 M78 84 L92 84 M136 84 L146 84" stroke="#2c5064" stroke-width="12"/>` +
      `<path d="M44 44 L188 44 M44 126 L188 126 M44 84 L188 84" stroke="#53d6c8" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>` +
      `<text x="95" y="87" fill="#f6cd90" font-size="5.5" font-family="monospace">BOARDING</text>`
    )
  },
  {
    id: 'arch-canyon-outpost',
    name: 'Canyon Outpost',
    layer: 'layer-1-archetype',
    inspiration: 'Mission 1-3 (Desert Canyon / Rocks / Flash Back), Snow Whiteout Signal, Beneath the Dunes, Mercenary Outpost',
    roomOpenProportions: '65% wide sweeping canyon / desert / ridge corridors (120-210px) / 35% carved mesa blockers & compact fortified outpost rooms (96-140px)',
    wallThicknessRules: 'Large organic mesa / cliff formations (64-140px) creating sightline breaks, paired with crisp 20-28px outpost walls on the far objective flank',
    multiZoneProgression: 'Zone 1: Open Drop Canyon -> Zone 2: Divided Mesa Pass (Short Exposed vs Safe Detour) -> Zone 3: Fortified Outpost Perimeter',
    antiPatternNotes: 'Never leave the entire map an empty box with 3 small rectangles; sculpt canyon walls and asymmetric mesa cover to create real flank choices.',
    svg: svgFrame('ARCH-10 CANYON OUTPOST',
      `<rect x="8" y="18" width="224" height="134" fill="#14232f"/>` +
      `<path d="M64 46 Q94 34 124 48 Q134 72 108 78 Q72 82 64 46 Z" fill="#3a4c59" stroke="#85a6ba" stroke-width="1.5"/>` +
      `<path d="M74 100 Q108 92 134 110 Q128 134 92 136 Q66 126 74 100 Z" fill="#3a4c59" stroke="#85a6ba" stroke-width="1.5"/>` +
      `<rect x="158" y="28" width="64" height="114" fill="#1a3140" stroke="#f6cd90" stroke-width="2"/>` +
      `<rect x="154" y="54" width="8" height="16" fill="#14232f"/><rect x="154" y="102" width="8" height="16" fill="#14232f"/>` +
      `<path d="M24 85 L58 34 L158 62 M24 85 L62 136 L158 110" stroke="#53d6c8" stroke-width="1.8" fill="none"/>` +
      `<text x="166" y="88" fill="#f6cd90" font-size="6" font-family="monospace">OUTPOST</text>`
    )
  }
];

const flows = [
  {
    id: 'flow-center-siege',
    name: 'Center Hub Defense / Breakout',
    layer: 'layer-1b-flow',
    summary: 'Squad stages in a mid-center hub or central forge complex and pushes outward along radial spokes/bridges to break outer threats or activate perimeter nodes.',
    tacticalImpact: 'Eliminates linear left-to-right marching; forces 360-degree flank watch, turret crossfire alignment, and deliberate outward raid timing from a defensible core.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; radial spokes must have asymmetric widths and cross-links so the hub never turns into a symmetric star.'
  },
  {
    id: 'flow-split-pincer',
    name: 'Split-Squad Pincer Reunification',
    layer: 'layer-1b-flow',
    summary: 'Squad inserts across two separate staging zones divided by an impassable chasm, bulkhead, or river, advancing along parallel flanks to reunite via a power bridge or lock release.',
    tacticalImpact: 'Creates immediate split-command tension and cross-chasm overwatch before converging for a unified final push.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; both starting pockets must be viable for the planet roster and link within the first two beats.'
  },
  {
    id: 'flow-south-north',
    name: 'Vertical Bottom-to-Top Ascent',
    layer: 'layer-1b-flow',
    summary: 'South landing zone climbing upward across stepped horizontal terraces and switchback ramps into a fortified North sanctum or boss crest.',
    tacticalImpact: 'Prioritizes upward sightline pushes, stair/ramp threshold control, and lateral terrace flanking instead of horizontal screen scrolling.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; include a secondary flank chute so squads never backtrack down a single choke.'
  },
  {
    id: 'flow-diagonal-sw-ne',
    name: 'Diagonal SW-to-NE Raid',
    layer: 'layer-1b-flow',
    summary: 'South-West insertion fighting diagonally across staggered midfield crossfire terraces and angled ruins toward a North-East vault or sanctum.',
    tacticalImpact: 'Breaks axis-aligned corridor habits by forcing diagonal 8-direction fire angles, corner-peeking, and cross-corner intercept choices.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; preserve >=68px diagonal corridor clearance along 8-direction lanes.'
  },
  {
    id: 'flow-diagonal-nw-se',
    name: 'Diagonal NW-to-SE Sweep',
    layer: 'layer-1b-flow',
    summary: 'North-West elevated shelf insertion sweeping diagonally across angled waterways, ruins, or ridge spurs toward a South-East extraction pad or core.',
    tacticalImpact: 'Reverses standard SW-to-NE visual rhythm, pairing high-to-low sightline drops with angled hazard bypasses.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; ensure top HUD strip (y < 32) stays solid/blocked above the NW shelf.'
  },
  {
    id: 'flow-uturn-escape',
    name: 'Clockwise Vault Raid & U-Turn Alarm Reversal',
    layer: 'layer-1b-flow',
    summary: 'Squad sweeps around an outer perimeter loop to seize a vault core, triggering an alarm reversal that opens a direct center shortcut back toward extraction under finite pursuit.',
    tacticalImpact: 'Transforms the return leg from empty backtracking into a high-tempo fighting retreat through newly unlocked gates and bridges.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; alarm shortcut must stay sealed before core grab and open cleanly without stranding slow units.'
  },
  {
    id: 'flow-north-cqb-south',
    name: 'North CQB Outpost to South Open Glade',
    layer: 'layer-1b-flow',
    summary: 'Inserts into tight interior bunker rooms along the North flank before breaking downward into a wide Southern open glade, ambush clearing, or boss yard.',
    tacticalImpact: 'Inverts the usual open-to-interior pacing: close-quarters breach specialists lead early, then transition into open-ground kiting and turret defense.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; North entry must stay below y >= 48 active actor exclusion.'
  },
  {
    id: 'flow-east-west-counter',
    name: 'East-to-West Counter-Assault',
    layer: 'layer-1b-flow',
    summary: 'East dropship apron or intake landing pushing westward into a fortified complex, seawall spine, or subterranean stronghold.',
    tacticalImpact: 'Flips muscle-memory left-to-right assumptions and forces squads to fight into westward sun/shadow angles and reversed door approaches.',
    antiRepetitionRule: 'May appear at most once per 3-mission planet trilogy; verify eastward extraction or terminal sightlines remain unobstructed.'
  }
];

const elements = [
  {
    id: 'elem-door-unlocked',
    name: 'Unlocked Automatic Door',
    layer: 'layer-2-element',
    objectIds: [244, 319, 427],
    additionalObjectIds: [311, 314, 357, 421, 516, 520],
    status: 'implemented-engine',
    clearanceRules: 'Placed flush across 48-64px doorway openings; human routes plan through closed unlocked doors and trigger opening within 45px (0.5s toggle cooldown). Alien paths treat closed doors as solid until destroyed (durability 5, 15, or indestructible).',
    tacticalCounterplay: 'Lets squads seal or delay bug rushes in tight compounds while stepping close to open fire lanes; Corner Ambushers and Flamers stage immediately behind doorway thresholds.'
  },
  {
    id: 'elem-door-locked',
    name: 'Terminal-Locked Security Door',
    layer: 'layer-2-element',
    objectIds: [252, 272, 312, 313],
    additionalObjectIds: [385, 328, 334, 335, 402],
    linkedTerminalIds: [253, 257, 436],
    status: 'implemented-engine',
    clearanceRules: 'Solid to both human and alien navigation/sight until linked terminal (253/257) is activated (`interact` within 35px). Must never block the only path to its own unlocking terminal.',
    tacticalCounterplay: 'Splits a mission into multi-stage pacing beats: squads fight to an exterior security node (`253`) to breach a fortified armory, vault shortcut, or sealed flank.'
  },
  {
    id: 'elem-breakable-wall',
    name: 'Breakable Bulkhead Wall',
    layer: 'layer-2-element',
    objectIds: [255, 256, 301],
    additionalObjectIds: [332, 560],
    status: 'implemented-engine',
    clearanceRules: '12 HP destructible prop (`wall: true`) blocking movement and sight inside a 48-72px structural gap. Destroyed by bullets, commander grenades (15 dmg), or nearby barrel blasts; triggers navigation cache revision.',
    tacticalCounterplay: 'Creates player-authored flank shortcuts or emergency escape routes, while risking accidental breach if stray grenades or explosive drums detonate near defensive walls.'
  },
  {
    id: 'elem-barrel-canister',
    name: 'Small Explosive Canister',
    layer: 'layer-2-element',
    objectIds: [70],
    additionalObjectIds: [211],
    status: 'implemented-engine',
    clearanceRules: '4 HP destructible prop with top-left sprite placement; keep >=24px clear of squad start positions and >=80px clear of Crystal objectives so chains do not cause unintended loss.',
    tacticalCounterplay: 'Detonates for 8 bug dmg (65px), 12 nest dmg (75px), chains adjacent containers (60px), and leaves 4s enemy-only fire (`object 274`). Friendlies and commanders are completely immune.'
  },
  {
    id: 'elem-barrel-drum',
    name: 'Large Explosive Drum',
    layer: 'layer-2-element',
    objectIds: [71],
    additionalObjectIds: [212, 264, 400],
    status: 'implemented-engine',
    clearanceRules: '4 HP heavy container (`Large explosive drum`); space drums 40-55px apart for deliberate chain-reaction killboxes inside chokepoints without obstructing 18px navigation lanes.',
    tacticalCounterplay: 'High-value ambush anchor for luring dense bug waves or armored Brace Beetles into narrow corridors; firing plasma or grenades triggers instant enemy-only fire denial.'
  },
  {
    id: 'elem-plasma-cannon',
    name: 'Mountable Plasma Cannon',
    layer: 'layer-2-element',
    objectIds: [341],
    status: 'implemented-engine',
    clearanceRules: 'Requires 64px+ clear firing arc toward approach lanes and 24px walkable approach pad; attack-moving regular soldiers opportunistically mount within 56px detour.',
    tacticalCounterplay: '360px detection, 16 quantized visual headings (22.5deg), 0-15deg sweeping plasma burst (1 direct + 6x1-dmg sparks). Operator stays 1 HP vulnerable and dismounts on new movement/focus orders.'
  },
  {
    id: 'elem-growplant',
    name: 'Evolver Growplant',
    layer: 'layer-2-element',
    objectIds: [108],
    status: 'implemented-engine',
    clearanceRules: 'Place on open ground >=36px from nests so bugs must travel across a contestable lane before touching it. Not a bullet-damage target; consumes on ground bug or commander contact.',
    tacticalCounterplay: 'Creates an urgent territory race: any ordinary or red bug touching `108` evolves into a full-health Queen (50 HP Normal; spawns 4 bugs on death), while commanders crush it on contact.'
  },
  {
    id: 'elem-crystal',
    name: 'Objective Crystal Core',
    layer: 'layer-2-element',
    objectIds: [547],
    status: 'implemented-engine',
    clearanceRules: '7 HP objective core (`crystalHealth` / profile `crystalHP`); surround with 96-140px defensive perimeter and sightline walls so spitters cannot snipe it from outside defenders\' 245px sight.',
    tacticalCounterplay: 'Bug spit and melee deal 1 HP; destruction loses the mission. Demands layered defensive anchors (Shield Troopers, Platform Defenders, Turrets) protecting multiple flank mouths.'
  },
  {
    id: 'elem-ceiling-vent',
    name: 'Ceiling Shadow / Vent Shaft',
    layer: 'layer-2-element',
    objectIds: [448, 475],
    additionalObjectIds: [446, 447],
    status: 'implemented-engine',
    clearanceRules: 'Enabled via mission `vents` array/config (`src/vent-bugs.js`); ceiling shadows cross walls untargetably and drop on humans within 14px when `clearDrop` floor is unblocked.',
    tacticalCounterplay: 'Punishes clustered backline artillery or AFK snipers in interior rooms; forces squads to keep rear guards and clear landed ceiling bugs (and M7-8 ground ascents) before victory.'
  },
  {
    id: 'elem-tactical-pickups',
    name: 'Finite Tactical Pickups & Eagles',
    layer: 'layer-2-element',
    objectIds: [53, 54, 55, 56, 63, 64, 65, 99],
    status: 'implemented-engine',
    clearanceRules: 'Weapons (`53` Auto, `54` Plasma, `55` Flame, `56` Grenade) and finite Support Eagles (`63` Yellow Ground, `64` Blue Air, `65` Bronze Tank, `99` BLITZ!) placed >=48px off main spawn on deliberate side-route pockets (`y >= 48`).',
    tacticalCounterplay: 'Side-pocket rewards pull squads off the main spine; fixed-kit specialists ignore weapon pickups (`53-55`), while yellow/blue eagles respect infantry cap and show `TROOPS FULL` until slots open.'
  },
  {
    id: 'elem-laser-gate',
    name: 'Timed / Terminal Laser Gate',
    layer: 'layer-2-element',
    objectIds: [],
    status: 'implemented-engine',
    clearanceRules: 'Implemented in `src/map-elements.js` (`laserGates`); reusable emitter pair spanning 48-96px corridor throats blocking movement (and optionally projectiles) while energized. Pairs with a visible cycle telegraph or linked terminal.',
    tacticalCounterplay: 'Alternates between open push windows and hard cutoff gates; players time dashes/Recon/Jetpack pushes or hack the flanking control terminal to drop the barrier permanently.'
  },
  {
    id: 'elem-telepad',
    name: 'Paired Sector Telepad',
    layer: 'layer-2-element',
    objectIds: [386, 443],
    status: 'implemented-engine',
    clearanceRules: 'Implemented in `src/map-elements.js` (`telepads`) using recovered sprite IDs `386`/`443`; requires 56x56px unblocked landing disc at both endpoints and clear pad-pair visual linking.',
    tacticalCounterplay: 'Connects disconnected hulls, islands, or spiral vaults without flying bugs; supports rapid flank pincers or emergency extraction while forcing defenders to watch warp pads.'
  },
  {
    id: 'elem-floor-hazard',
    name: 'Telegraphed Floor Hazard Zone',
    layer: 'layer-2-element',
    objectIds: [],
    status: 'implemented-engine',
    clearanceRules: 'Implemented in `src/map-elements.js` (`floorHazards`), generalizing `src/volcanic-hazards.js` (`triggerRadius: 45`, `warning -> active -> cooldown`) for magma vents, caustic marsh pools, cryo slicks, and shock grates; always leave a >=48px safe bypass rim or disarm terminal.',
    tacticalCounterplay: 'Denies static turtling on optimal chokepoints; forces timed crossing, kiting enemies across active hazards, or prioritizing calibration terminals to cool the zone.'
  },
  {
    id: 'elem-energy-bridge',
    name: 'Dynamic Energy Bridge',
    layer: 'layer-2-element',
    objectIds: [],
    linkedTerminalIds: [253, 257, 436],
    status: 'implemented-tri-124',
    clearanceRules: 'Implemented in `src/map-elements.js` (`bridges`); spans chasm, water, void, or lava gaps (`>=68px` clear deck width). Blocks both human and alien navigation while inactive; activating its linked terminal energizes the bridge deck and triggers `navigationRevision` rebuild.',
    tacticalCounterplay: 'Enables split-squad pincer reunification (`flow-split-pincer`) and U-turn alarm shortcuts without gap-jumping; squads must hold the bridge terminal before crossing heavy armor or escorting survivors.'
  },
  {
    id: 'elem-power-turret',
    name: 'Power-Node Auto-Turret',
    layer: 'layer-2-element',
    objectIds: [],
    linkedTerminalIds: [253, 257, 436],
    status: 'implemented-tri-124',
    clearanceRules: 'Implemented in `src/map-elements.js` (`powerTurrets`); remains offline until its linked power terminal is activated, then autonomously fires plasma bolts at visible bugs within range along clear 64px+ sightlines.',
    tacticalCounterplay: 'Rewards aggressive side-node captures during center-hub sieges (`flow-center-siege`) or perimeter holds by converting contested approaches into automated crossfire support without consuming a 1 HP soldier operator.'
  },
  {
    id: 'elem-alarm-reversal',
    name: 'Core-Grab Alarm Reversal',
    layer: 'layer-2-element',
    objectIds: [],
    status: 'implemented-tri-124',
    clearanceRules: 'Implemented in `src/map-elements.js` + `game.js` (`alarmReversal`); triggers once upon core/terminal grab or proximity vault breach, simultaneously unlocking designated escape doors/gates/bridges, drawing alert HUD brackets, and spawning a finite pursuit wave.',
    tacticalCounterplay: 'Powers `flow-uturn-escape` heists: squads must stage an exit rear-guard before grabbing the core, then sprint through newly opened center shortcuts ahead of finite flank pursuers.'
  },
  {
    id: 'elem-breach-chain',
    name: 'Chained Destructible Breach',
    layer: 'layer-2-element',
    objectIds: [70, 71, 301],
    status: 'implemented-tri-124',
    clearanceRules: 'Place explosive canister (`70`) or drum (`71`) within `60-75px` blast radius of a `12 HP` breakable bulkhead wall (`301`) inside a `48-72px` structural gap; keep >=24px clear of squad starts and >=80px clear of Crystal objectives.',
    tacticalCounterplay: 'Shooting or grenading the barrel chains blast damage to breach the adjacent `301` wall and ignite enemy-only fire while keeping all humans and commanders 100% immune, opening surprise ambush flanks.'
  }
];

const setPieces = [
  {
    id: 'setpiece-barrel-killbox',
    name: 'Chained Barrel Killbox',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-barrel-canister', 'elem-barrel-drum', 'elem-door-unlocked'],
    rosterSynergies: 'Incendiary Trooper, Flamethrower Trooper, Grenadier, Mine-layer, Demolition Trooper',
    failureModes: 'Placing drums within 75px of objective Crystal or spawn points; blocking narrow 48px doors with indestructible debris.',
    svg: svgFrame('SP-01 BARREL KILLBOX',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="86" y="24" width="18" height="40" fill="#2c4354"/><rect x="86" y="96" width="18" height="50" fill="#2c4354"/>` +
      `<rect x="86" y="64" width="18" height="32" fill="#f6cd90" opacity="0.7"/>` +
      `<circle cx="136" cy="64" r="7" fill="#e87b5a"/><circle cx="152" cy="96" r="7" fill="#e87b5a"/><circle cx="168" cy="78" r="9" fill="#ff5e3a"/>` +
      `<circle cx="152" cy="80" r="28" fill="none" stroke="#ff8844" stroke-dasharray="3 2"/>` +
      `<path d="M40 80 L124 80" stroke="#68c9f5" stroke-width="2"/><path d="M210 80 L176 80" stroke="#e87b5a" stroke-width="2"/>` +
      `<text x="116" y="138" fill="#ff9e66" font-size="6" font-family="monospace">60PX CHAIN BLAST</text>`
    )
  },
  {
    id: 'setpiece-turret-overwatch',
    name: 'Plasma Turret Overwatch Plaza',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-plasma-cannon', 'elem-tactical-pickups'],
    rosterSynergies: 'Infantry / Commando operators, Shield Trooper screening turret front, Suppressor stalling targets inside 360px arc',
    failureModes: 'Walls blocking the 360px cannon sightline at <120px; zero flank cover allowing Siege Spitters to snipe the 1 HP operator uncontested.',
    svg: svgFrame('SP-02 TURRET OVERWATCH',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<path d="M62 84 L204 34 L204 134 Z" fill="#53d6c8" opacity="0.16"/>` +
      `<circle cx="62" cy="84" r="9" fill="#53d6c8" stroke="#ffffff" stroke-width="1"/>` +
      `<rect x="128" y="34" width="24" height="22" fill="#2c4354"/><rect x="128" y="112" width="24" height="22" fill="#2c4354"/>` +
      `<circle cx="44" cy="48" r="5" fill="#f6cd90"/><text x="108" y="87" fill="#8fd5ed" font-size="6" font-family="monospace">360PX SWEEP ARC</text>`
    )
  },
  {
    id: 'setpiece-breach-flank',
    name: 'Breakable Bulkhead Bypass',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-breakable-wall', 'elem-door-unlocked'],
    rosterSynergies: 'Breacher, Heavy Riveter, Demolition Trooper, Commander grenades',
    failureModes: 'Making the breakable wall mandatory when player lacks ammo/grenades, or making the main door so wide the flank adds no tactical value.',
    svg: svgFrame('SP-03 BREACH FLANK',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="108" y="24" width="20" height="122" fill="#2c4354"/>` +
      `<rect x="108" y="42" width="20" height="22" fill="#f6cd90"/>` +
      `<rect x="108" y="106" width="20" height="24" fill="#e87b5a" stroke="#ffd27d" stroke-dasharray="2 2"/>` +
      `<path d="M36 53 L188 53" stroke="#e87b5a" stroke-width="2" stroke-dasharray="4 2" fill="none"/>` +
      `<path d="M36 53 L64 118 L188 118 L188 64" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<text x="136" y="120" fill="#ffd27d" font-size="6" font-family="monospace">12HP WALL FLANK</text>`
    )
  },
  {
    id: 'setpiece-locked-armory',
    name: 'Terminal-Gated Armory & Shortcut',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-door-locked', 'elem-tactical-pickups'],
    rosterSynergies: 'Commando, Recon, Mobile Skirmisher (fast terminal runners), Tank/Robot recipients of cached bronze/plasma drops',
    failureModes: 'Placing the unlocking terminal inside the locked room it opens; making the armory reward irrelevant to fixed-kit specialists.',
    svg: svgFrame('SP-04 LOCKED ARMORY',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="136" y="24" width="84" height="68" fill="#1b3446" stroke="#e87b5a" stroke-width="2"/>` +
      `<rect x="136" y="48" width="12" height="22" fill="#ff5e3a"/>` +
      `<rect x="64" y="110" width="16" height="16" fill="#53d6c8"/><text x="42" y="138" fill="#8fd5ed" font-size="6" font-family="monospace">TERM 253</text>` +
      `<circle cx="182" cy="58" r="6" fill="#f6cd90"/><text x="150" y="80" fill="#f6cd90" font-size="6" font-family="monospace">EAGLE/PLASMA</text>` +
      `<path d="M72 110 C94 86 112 72 136 59" stroke="#53d6c8" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>`
    )
  },
  {
    id: 'setpiece-growplant-race',
    name: 'Evolver Growplant Intercept Race',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-growplant', 'elem-door-unlocked'],
    rosterSynergies: 'Commander sprint crush, Tracker mark, Recon dash intercept, Snow Sniper overwatch',
    failureModes: 'Placing growplant within 24px of a nest so bugs evolve instantaneously before the player has time to see or contest the lane.',
    svg: svgFrame('SP-05 GROWPLANT RACE',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<circle cx="120" cy="84" r="10" fill="#7be382" stroke="#ffffff" stroke-width="1.5"/>` +
      `<circle cx="200" cy="48" r="8" fill="#e87b5a"/><circle cx="38" cy="118" r="7" fill="#68c9f5"/>` +
      `<path d="M44 114 L112 88" stroke="#68c9f5" stroke-width="2"/><path d="M192 52 L128 80" stroke="#e87b5a" stroke-width="2"/>` +
      `<text x="92" y="106" fill="#7be382" font-size="6" font-family="monospace">108 CONTEST</text>`
    )
  },
  {
    id: 'setpiece-telepad-pincer',
    name: 'Telepad Flanking Pincer',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-telepad', 'elem-tactical-pickups'],
    rosterSynergies: 'Bounty Hunter, Corner Ambusher, Breacher, Mine-layer (mining return pad)',
    failureModes: 'Destination pad smaller than 56x56px or overlapping solid walls; one-way pad trapping squads without a retreat route.',
    svg: svgFrame('SP-06 TELEPAD PINCER',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="108" y="24" width="24" height="122" fill="#2c4354"/>` +
      `<circle cx="56" cy="54" r="11" fill="#3a295e" stroke="#b98cff" stroke-width="2"/>` +
      `<circle cx="186" cy="116" r="11" fill="#3a295e" stroke="#b98cff" stroke-width="2"/>` +
      `<path d="M67 54 C112 34 148 92 175 112" stroke="#b98cff" stroke-width="2" stroke-dasharray="4 3" fill="none"/>` +
      `<text x="34" y="76" fill="#d5b8ff" font-size="6" font-family="monospace">PAD A (386)</text><text x="158" y="136" fill="#d5b8ff" font-size="6" font-family="monospace">PAD B (443)</text>`
    )
  },
  {
    id: 'setpiece-laser-lock-gauntlet',
    name: 'Laser-Lock Timing Gauntlet',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-laser-gate', 'elem-door-locked'],
    rosterSynergies: 'Recon, Jetpack Infantry, Shield Trooper leading breach, Laser Cannon firing across deactivated gate window',
    failureModes: 'No safe alcove pocket between consecutive laser gates; gate cycle shorter than slowest unit (Heavy Trooper 23.4 px/s) crossing time.',
    svg: svgFrame('SP-07 LASER LOCK GAUNTLET',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="20" y="56" width="200" height="58" fill="#1a3140" stroke="#6aa0b8"/>` +
      `<rect x="92" y="34" width="38" height="22" fill="#172c3b" stroke="#53d6c8"/>` +
      `<line x1="82" y1="56" x2="82" y2="114" stroke="#ff4f6d" stroke-width="3"/>` +
      `<line x1="146" y1="56" x2="146" y2="114" stroke="#ff4f6d" stroke-width="3" stroke-dasharray="4 3"/>` +
      `<path d="M36 85 L108 85 L110 45 M108 85 L196 85" stroke="#53d6c8" stroke-width="1.8" fill="none"/>` +
      `<text x="88" y="130" fill="#ff8fa3" font-size="6" font-family="monospace">SAFE ALCOVE POCKET</text>`
    )
  },
  {
    id: 'setpiece-vent-drop-hall',
    name: 'Vent-Drop Ambush Hall',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-ceiling-vent', 'elem-door-unlocked'],
    rosterSynergies: 'Corner Ambusher, Dune Guard, Weapon Specialist (spread), Flamethrower Trooper, Drone Operator rear security',
    failureModes: 'Spawning ceiling shadows directly over 1-unit corridors with no fallback room, causing unfair instant encirclement of fragile backlines.',
    svg: svgFrame('SP-08 VENT DROP HALL',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="44" y="38" width="152" height="94" fill="#193040" stroke="#6aa0b8"/>` +
      `<circle cx="96" cy="68" r="12" fill="#0d1720" stroke="#8fd5ed" stroke-dasharray="3 2"/>` +
      `<circle cx="150" cy="100" r="12" fill="#0d1720" stroke="#8fd5ed" stroke-dasharray="3 2"/>` +
      `<circle cx="96" cy="68" r="5" fill="#e87b5a" opacity="0.65"/><circle cx="150" cy="100" r="5" fill="#e87b5a" opacity="0.65"/>` +
      `<text x="64" y="126" fill="#8fd5ed" font-size="6" font-family="monospace">CEILING DROP ZONES (448/475)</text>`
    )
  },
  {
    id: 'setpiece-hazard-crossroads',
    name: 'Telegraphed Hazard Crossroads',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-floor-hazard', 'elem-breakable-wall'],
    rosterSynergies: 'Cooling Trooper, Suppressor (pinning bugs inside active hazards), Mobile Skirmisher, Jetpack Infantry',
    failureModes: 'Covering 100% of a junction width with active hazard; hiding the bypass rim behind deceptive floor art.',
    svg: svgFrame('SP-09 HAZARD CROSSROADS',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<circle cx="120" cy="85" r="28" fill="#ff5e3a" opacity="0.32" stroke="#ff8844" stroke-width="2" stroke-dasharray="4 3"/>` +
      `<path d="M24 85 Q72 42 120 42 Q168 42 216 85" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<path d="M24 85 Q72 128 120 128 Q168 128 216 85" stroke="#53d6c8" stroke-width="2" fill="none"/>` +
      `<text x="86" y="88" fill="#ffb38a" font-size="6" font-family="monospace">R=45 HAZARD</text>`
    )
  },
  {
    id: 'setpiece-sniper-gallery-vs-elbow',
    name: 'Long Sight Gallery vs Blind Elbow Bypass',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-door-unlocked', 'elem-tactical-pickups'],
    rosterSynergies: 'Snow Sniper, Platform Defender, Laser Cannon, Bounty Hunter on gallery; Corner Ambusher, Breacher, Chemical Trooper on elbow',
    failureModes: 'Making the straight gallery completely safe so the elbow is ignored, or blocking 8-direction lanes with diagonal corner jaggedness.',
    svg: svgFrame('SP-10 GALLERY VS ELBOW',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="28" y="34" width="184" height="32" fill="#1b3446" stroke="#68c9f5"/>` +
      `<path d="M28 84 L92 84 L92 126 L156 126 L156 84 L212 84" stroke="#f6cd90" stroke-width="14" fill="none"/>` +
      `<line x1="36" y1="50" x2="204" y2="50" stroke="#68c9f5" stroke-width="2" stroke-dasharray="5 3"/>` +
      `<text x="80" y="47" fill="#a8e2ff" font-size="6" font-family="monospace">480PX SNIPER LANE</text>` +
      `<text x="82" y="140" fill="#f6cd90" font-size="6" font-family="monospace">CLOSE ELBOW BYPASS</text>`
    )
  },
  {
    id: 'setpiece-fortified-boss-sanctum',
    name: 'Fortified Boss Sanctum Arena',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-tactical-pickups', 'elem-barrel-drum'],
    rosterSynergies: 'All planet Mk-II veteran pairs + support eagles placed inside pre-arena staging vestibule',
    failureModes: 'Unobstructed empty box favoring pure kiting, or cramped clutter trapping squads against telegraphed boss slams/rings.',
    svg: svgFrame('SP-11 BOSS SANCTUM',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="20" y="60" width="44" height="50" fill="#172c3b" stroke="#53d6c8"/>` +
      `<rect x="68" y="30" width="150" height="110" rx="6" fill="#192e3d" stroke="#e87b5a" stroke-width="2"/>` +
      `<rect x="108" y="48" width="20" height="22" fill="#2c4354"/><rect x="108" y="100" width="20" height="22" fill="#2c4354"/>` +
      `<circle cx="176" cy="85" r="14" fill="#e87b5a" stroke="#f6cd90" stroke-width="2"/>` +
      `<circle cx="176" cy="85" r="28" fill="none" stroke="#f6cd90" stroke-dasharray="3 2"/>` +
      `<text x="152" y="132" fill="#f6cd90" font-size="6" font-family="monospace">KITE PILLARS</text>`
    )
  },
  {
    id: 'setpiece-escort-gatehouse',
    name: 'Escort Gatehouse & Route Checkpoints',
    layer: 'layer-3-setpiece',
    requiredElements: ['elem-door-unlocked', 'elem-tactical-pickups'],
    rosterSynergies: 'Field Mechanic, Dune Guard, Rider Scout, Shield Trooper, Recon, Field Medic',
    failureModes: 'Chokepoints narrower than 64px that break crawler 17px swept evasion or strand rescued soldiers behind locked doors.',
    svg: svgFrame('SP-12 ESCORT GATEHOUSE',
      `<rect x="14" y="24" width="212" height="122" fill="#13222e" stroke="#4d7c92"/>` +
      `<rect x="104" y="24" width="18" height="36" fill="#2c4354"/><rect x="104" y="110" width="18" height="36" fill="#2c4354"/>` +
      `<rect x="104" y="60" width="18" height="50" fill="#53d6c8" opacity="0.28" stroke="#53d6c8"/>` +
      `<path d="M30 85 L198 85" stroke="#f6cd90" stroke-width="2.5" stroke-dasharray="5 3"/>` +
      `<circle cx="42" cy="85" r="9" fill="#68c9f5"/><circle cx="198" cy="85" r="12" fill="none" stroke="#7be382" stroke-width="2"/>` +
      `<text x="150" y="108" fill="#7be382" font-size="6" font-family="monospace">EXTRACT PAD</text>`
    )
  }
];

const loops = [
  {
    id: 'loop-compound-infiltration',
    name: 'Compound Infiltration & Unlock',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Outer perimeter breach & scouting', '2. Locate & activate security access terminal', '3. Breach inner compound & secure core objective', '4. Controlled extraction or final room sweep'],
    objectiveStructure: 'unlock door via `use` / `activate` terminal -> `activate` core relay or `extractLivingGroundHumans` (`clearEnemies` optional)',
    recommendedArchetypes: ['arch-compound-breach', 'arch-warren-atrium', 'arch-concentric-citadel'],
    antiRepetitionNote: 'Emphasizes stealthy door management, ambush corners, and terminal-gated locks rather than open-field nest grinding.'
  },
  {
    id: 'loop-vault-heist',
    name: 'Sequential Vault Heist',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Entry quadrant sweep', '2. Unlock cross-vault security gates in chosen order', '3. Claim finite caches while countering decoy/courier spawns', '4. Secure twin vault relays & clear defenders'],
    objectiveStructure: '`activate` two vault terminals across gated rooms + `clearEnemies: true`',
    recommendedArchetypes: ['arch-quadrant-vault', 'arch-pier-grid', 'arch-concentric-citadel'],
    antiRepetitionNote: 'Structured around gated compartmentalized pockets and timed lock drops rather than continuous open pushes.'
  },
  {
    id: 'loop-perimeter-hold-relief',
    name: 'Perimeter Hold & Timed Relief',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Fortify forward approaches & mount turrets', '2. Weather escalating timed wave bursts while preserving noncommanders', '3. Receive scheduled relief / support drop', '4. Counter-push to exhaust finite nests & clear stragglers'],
    objectiveStructure: '`minimumTime: 120`, `waveBudgetEmitted: true`, `atLeastOneNonCommander: true`, `clearEnemies: true` (plus optional `reliefDelivered` & terminals)',
    recommendedArchetypes: ['arch-compound-breach', 'arch-pier-grid'],
    antiRepetitionNote: 'Defense-first clock survival where positioning and casualty conservation replace offensive speed-running.'
  },
  {
    id: 'loop-outbreak-purge',
    name: 'Outbreak & Hazard Purge',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Establish beachhead past initial patrols', '2. Contest growplants/hazards to prevent queen escalation', '3. Collapse 4 breeding nests across separate terrain sectors', '4. Sweep remaining packs & calibrate sector terminals'],
    objectiveStructure: '`activate` two sector terminals + destroy all finite/regenerating nests + `clearEnemies: true`',
    recommendedArchetypes: ['arch-archipelago-bridges', 'arch-tiered-bastion', 'arch-canyon-outpost', 'arch-compound-breach'],
    antiRepetitionNote: 'Driven by map-wide spatial control—stopping growplants, chaining barrels, and disarming hazards—rather than single-boss duels.'
  },
  {
    id: 'loop-convoy-escort',
    name: 'Convoy Repair & Escort',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Stabilize perimeter & deploy mechanics to repair disabled crawlers', '2. Choose north/south escort split or consolidated push', '3. Screen mobile convoy against charging worms & flank waves', '4. Deliver repaired crawler inside eastern extraction zone'],
    objectiveStructure: '`rescueCrawlers` (`escortRange: 110`, extraction radius `48`); lose if all crawlers die or mechanics lost before repair',
    recommendedArchetypes: ['arch-canyon-outpost', 'arch-tiered-bastion'],
    antiRepetitionNote: 'Slow, escort-leashed protection rhythm with 6 HP repair state and lane-dodging crawlers; enemies may remain at extraction.'
  },
  {
    id: 'loop-survivor-extraction',
    name: 'Beacon Activation & Survivor Extraction',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Push outward along risk/reward flank to station relay', '2. Activate terminal & manage 3 free infantry slots to acquire rescue party', '3. Escort fragile survivors along alternate return loop', '4. Extract at least one designated survivor inside west landing pad'],
    objectiveStructure: '`activate` relay + `rescueSoldiers` (acquisition range `70`, extraction radius `80`); enemies may remain',
    recommendedArchetypes: ['arch-canyon-outpost', 'arch-warren-atrium'],
    antiRepetitionNote: 'Asymmetric outbound-push vs return-escort arc; population cap management before rescue pickup is decisive.'
  },
  {
    id: 'loop-two-stage-boss-siege',
    name: 'Two-Stage Vanguard & Boss Siege',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Vanguard breach through outer elite escorts & nests', '2. Claim pre-sanctum yellow eagles & plasma upgrades', '3. Crack boss armor/phase mechanic using planet Mk-II veteran kits', '4. Finish surviving nests & stragglers after boss falls'],
    objectiveStructure: '`defeatBoss: true`, `clearEnemies: true`, `minimumTime: 0`',
    recommendedArchetypes: ['arch-cavern-to-sanctum', 'arch-tiered-bastion', 'arch-archipelago-bridges', 'arch-concentric-citadel', 'arch-pier-grid', 'arch-quadrant-vault'],
    antiRepetitionNote: 'Two-act escalation culminating in a telegraphed boss mechanic rather than symmetrical terminal flips.'
  },
  {
    id: 'loop-split-front-assault',
    name: 'Dual-Front Split Assault',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Stage squad at western fork or boarding hub', '2. Split or sequence push across north and south asymmetric routes', '3. Intercept roaming Brood Couriers / Tether Hunters across mid-connectors', '4. Synchronize both terminals & collapse final nests'],
    objectiveStructure: '`activate` two distant front terminals in either order + `clearEnemies: true`',
    recommendedArchetypes: ['arch-tiered-bastion', 'arch-archipelago-bridges', 'arch-derelict-hulls', 'arch-concentric-citadel', 'arch-canyon-outpost'],
    antiRepetitionNote: 'Rewards splitting commanders or rotating along eastern cross-links rather than marching single-file down one lane.'
  },
  {
    id: 'loop-boss-fortress-defense',
    name: 'Boss Citadel Hold & Counter-Strike',
    layer: 'layer-4-loop',
    pacingBeats: ['1. Anchor western transit/ring bastions against mobile boss dives', '2. Manage wave bursts & decoy splits without losing frontline anchor', '3. Time counter-bursts during boss vulnerability windows', '4. Collapse citadel nests once boss threat breaks'],
    objectiveStructure: '`defeatBoss: true`, `clearEnemies: true` on defensive ring/citadel geometry',
    recommendedArchetypes: ['arch-concentric-citadel', 'arch-quadrant-vault'],
    antiRepetitionNote: 'Contrasts with forward Boss Sieges by forcing squads to defend concentric ring anchors against an aggressive diving/pulsing boss.'
  }
];

const artGrammar = {
  id: 'layer-5-art-grammar',
  name: 'Layer 5 — Environmental Storytelling & Art Grammar',
  layer: 'layer-5-art-grammar',
  rules: [
    {
      id: 'grammar-ban-tube-circle-extrusion',
      name: 'Ban Raw 144px Tube-and-Circle Extrusion & Enforce 2.5D Pixel-Art Engine',
      rule: 'World-map-atlas `144px` line + `176px` disc geometry is strictly a legacy topological draft. New or rebuilt terrains (`full-rebuild`) must never directly extrude raw `144px` tubes and circular hubs into `collision.png` or `terrain.png`; instead author through the deterministic `512x384 -> 1024x768` nearest-neighbor 2.5D pixel-art engine (`tools/pixel_terrain_engine.py`, `geometry.json` `schemaVersion: 2`) with all 14 planet biome palettes, bevels, and 3-zone material transitions.',
      rationale: 'Uniform tube-and-circle masks erase architectural identity, destroy room vs open-yard pacing, and make every planet M2/M3 feel identical; the 2.5D pixel-art engine guarantees crisp walkable planes, readable elevation cliffs, and cohesive planet aesthetics.'
    },
    {
      id: 'grammar-three-zone-transitions',
      name: 'Mandatory 3-Zone Spatial & Material Transitions',
      rule: 'Every map must visibly articulate three distinct zones: (1) Entry Staging Apron / Landing Zone, (2) Contested Midfield / Transit Yards, and (3) Core Vault / Sanctum / Boss Arena, using distinct floor textures, trim borders, and environmental storytelling decals.',
      rationale: 'Players immediately read mission progression and defensive landmarks without relying on HUD text.'
    },
    {
      id: 'grammar-varied-wall-silhouettes',
      name: 'Varied Wall Thickness & Organic / Architectural Silhouettes',
      rule: 'Differentiate interior partitions (`18-32px`), fortified compound bulkheads (`36-56px`), and natural cliff/mesa/void masses (`64-140px`). Use chamfered corners, alcoves, pillars, and organic rock contours while enforcing an explicit `~20px` inset clearance buffer around all squad waypoints and actor spawns.',
      rationale: 'Preserves automated `18px` body clearance and 8-direction firing lanes while eliminating sterile boxy geometry.'
    },
    {
      id: 'grammar-non-deceptive-baked-props',
      name: 'Non-Deceptive Baked Props & Zero Entity Baking',
      rule: 'Environmental storytelling props (wrecked consoles, crane tracks, basalt strata, pipe manifolds, moss roots) belong inside blocked solid regions or as sparse, low-contrast floor markings. Never paint fake passable floors over blocked bits, fake walls over clear lanes, or baked units/bugs/nests/pickups/terminals/cannons into `terrain.png`.',
      rationale: 'Preserves 100% visual honesty between `terrain.png` and the collision mask.'
    },
    {
      id: 'grammar-canvas-hud-mask-invariants',
      name: '1024x768 Canvas, HUD Exclusion & 98,304-Byte Mask Invariants',
      rule: 'Render at `512x384` logical pixel art and upscale strictly via nearest-neighbor (`2x`) to the exact `1024x768` canvas (`x` right, `y` down) inside `tools/pixel_terrain_engine.py` (`schemaVersion: 2`). Keep top `32px` (`y < 32`) solid/blocked behind the live HUD (`y >= 32` playable, `y >= 48` for active actors/pickups), verify `18px` `clearCheckpoints`, and pack `collision.png` (`0` clear, `255` blocked) into an exact `98,304`-byte LSB-first row-major bitmask in `terrain.js` via SHA256-reproducible Python generators.',
      rationale: 'Guarantees zero HUD occlusion, crisp pixel-locked 2.5D art without bilinear blur, deterministic rebuilds, and strict compatibility with `navigation.js` and `check-project.cjs`.'
    }
  ]
};

module.exports = { archetypes, flows, elements, setPieces, loops, artGrammar };
