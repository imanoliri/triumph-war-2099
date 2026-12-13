'use strict';
// 13-Planet Overhaul Assignment Matrix (39 expedition missions + Desert Beneath the Dunes = 40 entries).
// Enforces zero duplicate archetypeId or loopId within any planet's M1/M2/M3 trilogy.

const planetMatrix = [
  // 1. Snow (Cryon)
  {
    planetId: 'snow',
    planetName: 'Cryon (Snow)',
    slot: 'M1',
    missionId: 'custom-snow-whiteout-signal',
    terrainId: 'whiteout-signal',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-canyon-outpost',
    loopId: 'loop-survivor-extraction',
    interactiveElements: ['elem-plasma-cannon', 'elem-barrel-canister', 'elem-barrel-drum', 'elem-floor-hazard', 'elem-tactical-pickups'],
    setPieces: ['setpiece-turret-overwatch', 'setpiece-hazard-crossroads', 'setpiece-sniper-gallery-vs-elbow'],
    tacticalNotes: 'Preserve whiteout-signal mask, 4 nests, 3 finite eagles & extraction pad; add west-apron plasma cannon (250,385), 3 north/south choke canisters/drums, 2 cryo floor hazards on fast north shoulder (103px safe bypass), and south detour grenade + flame pickups.'
  },
  {
    planetId: 'snow',
    planetName: 'Cryon (Snow)',
    slot: 'M2',
    missionId: 'custom-snow-glacier-fork-m2',
    terrainId: 'snow-glacier-fork',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-compound-breach',
    loopId: 'loop-vault-heist',
    interactiveElements: ['elem-door-unlocked', 'elem-breakable-wall', 'elem-laser-gate', 'elem-telepad', 'elem-growplant', 'elem-barrel-canister', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-laser-lock-gauntlet', 'setpiece-telepad-pincer', 'setpiece-growplant-race'],
    tacticalNotes: 'Full rebuild into 3-zone Polar Research Compound: west staging apron, multi-room facility (North Bio-Lab with sec-override & growplants, Central Hall with door 427, South Armory behind breakable wall 301 & telepad), and laser-gated East Vault sealing vault-core, blitz pickup & Brood Courier.'
  },
  {
    planetId: 'snow',
    planetName: 'Cryon (Snow)',
    slot: 'M3',
    missionId: 'custom-snow-ice-teeth-m3',
    terrainId: 'snow-ice-teeth',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-cavern-to-sanctum',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-plasma-cannon', 'elem-laser-gate', 'elem-breakable-wall', 'elem-telepad', 'elem-floor-hazard', 'elem-barrel-canister', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-turret-overwatch', 'setpiece-telepad-pincer', 'setpiece-laser-lock-gauntlet'],
    tacticalNotes: 'Full rebuild into 3-zone Glacier Cryo-Citadel: Ice-Crag Gorge -> Outer Bailey with 2 plasma cannons, 2 pre-gate eagles, citadel-gate terminal, breakable ice flank (301) & Bailey-to-Perch sniper telepad -> laser-gated Cryo-Sanctum boss arena with crystal kite pillars & cryo flank hazards.'
  },

  // 2. Volcanic (Ignis)
  {
    planetId: 'volcanic',
    planetName: 'Ignis (Volcanic)',
    slot: 'M1',
    missionId: 'custom-volcanic-forge-strike',
    terrainId: 'volcanic-forge',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-canyon-outpost',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-floor-hazard', 'elem-breakable-wall', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-hazard-crossroads', 'setpiece-barrel-killbox'],
    tacticalNotes: 'Rebuild boxy forge rooms into basalt canyon flanks around central magma core, pairing thermal hazard vents with breakable slag bulkheads and drum killboxes.'
  },
  {
    planetId: 'volcanic',
    planetName: 'Ignis (Volcanic)',
    slot: 'M2',
    missionId: 'custom-volcanic-fissure-bridges-m2',
    terrainId: 'volcanic-fissure-bridges',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-archipelago-bridges',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-floor-hazard', 'elem-door-unlocked', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-sniper-gallery-vs-elbow'],
    tacticalNotes: 'Replace extruded fissure tubes with asymmetric basalt islands and three varied-width lava bridges; Cooling & Demolition Troopers control bridge mouths.'
  },
  {
    planetId: 'volcanic',
    planetName: 'Ignis (Volcanic)',
    slot: 'M3',
    missionId: 'custom-volcanic-quarry-trident-m3',
    terrainId: 'volcanic-quarry-trident',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-cavern-to-sanctum',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-floor-hazard', 'elem-plasma-cannon', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-turret-overwatch'],
    tacticalNotes: 'Rebuild quarry trident into terraced basalt caverns converging on Magma Colossus core with turret overwatch shelves and active caldera vents.'
  },

  // 3. Jungle (Verdantia)
  {
    planetId: 'jungle',
    planetName: 'Verdantia (Jungle)',
    slot: 'M1',
    missionId: 'custom-jungle-canopy-recon',
    terrainId: 'jungle-canopy',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-warren-atrium',
    loopId: 'loop-survivor-extraction',
    interactiveElements: ['elem-growplant', 'elem-breakable-wall', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-growplant-race', 'setpiece-escort-gatehouse'],
    tacticalNotes: 'Replace boxy canopy blocks with organic root-walled warren pockets around a central research atrium; contest growplants while escorting survey survivors.'
  },
  {
    planetId: 'jungle',
    planetName: 'Verdantia (Jungle)',
    slot: 'M2',
    missionId: 'custom-jungle-ruin-spiral-m2',
    terrainId: 'jungle-ruin-spiral',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-concentric-citadel',
    loopId: 'loop-compound-infiltration',
    interactiveElements: ['elem-door-locked', 'elem-growplant', 'elem-telepad', 'elem-tactical-pickups'],
    setPieces: ['setpiece-locked-armory', 'setpiece-telepad-pincer'],
    tacticalNotes: 'Replace uniform spiral tubes with stepped overgrown temple rings, locked inner sanctuary doors, and ancient warp pads bypassing outer ambushes.'
  },
  {
    planetId: 'jungle',
    planetName: 'Verdantia (Jungle)',
    slot: 'M3',
    missionId: 'custom-jungle-three-clearings-m3',
    terrainId: 'jungle-three-clearings',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-tiered-bastion',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-growplant', 'elem-ceiling-vent', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-vent-drop-hall'],
    tacticalNotes: 'Rebuild three circular clearings into tiered jungle ziggurat terraces with canopy drop shadows and Recon flare sightlines vs Apex Canopy Weaver.'
  },

  // 4. Capital (Aurelia)
  {
    planetId: 'capital',
    planetName: 'Aurelia (Capital)',
    slot: 'M1',
    missionId: 'custom-capital-district-twelve',
    terrainId: 'district-twelve',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-compound-breach',
    loopId: 'loop-perimeter-hold-relief',
    interactiveElements: ['elem-door-unlocked', 'elem-plasma-cannon', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-turret-overwatch', 'setpiece-escort-gatehouse'],
    tacticalNotes: 'Enrich existing guard rooms and east transit plaza with automated guardhouse doors, plasma turret covering central street, and canisters at plaza chokepoints.'
  },
  {
    planetId: 'capital',
    planetName: 'Aurelia (Capital)',
    slot: 'M2',
    missionId: 'custom-capital-courtyard-succession-m2',
    terrainId: 'capital-courtyard-succession',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-quadrant-vault',
    loopId: 'loop-vault-heist',
    interactiveElements: ['elem-door-locked', 'elem-laser-gate', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-laser-lock-gauntlet', 'setpiece-locked-armory'],
    tacticalNotes: 'Replace extruded courtyard discs with distinct asymmetric civic plaza quadrants, laser-locked transit gates, and Laser Cannon beam corridors.'
  },
  {
    planetId: 'capital',
    planetName: 'Aurelia (Capital)',
    slot: 'M3',
    missionId: 'custom-capital-transit-loop-m3',
    terrainId: 'capital-transit-loop',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-concentric-citadel',
    loopId: 'loop-boss-fortress-defense',
    interactiveElements: ['elem-crystal', 'elem-breakable-wall', 'elem-door-unlocked', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-breach-flank'],
    tacticalNotes: 'Rebuild loop tubes into concentric metropolitan transit concourse defending a central relay crystal against Spire Overmind psionic surges.'
  },

  // 5. Maritime (Pelagos)
  {
    planetId: 'maritime',
    planetName: 'Pelagos (Maritime)',
    slot: 'M1',
    missionId: 'custom-maritime-harbor-watch',
    terrainId: 'harbor-watch',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-pier-grid',
    loopId: 'loop-perimeter-hold-relief',
    interactiveElements: ['elem-plasma-cannon', 'elem-barrel-drum', 'elem-door-unlocked', 'elem-tactical-pickups'],
    setPieces: ['setpiece-turret-overwatch', 'setpiece-barrel-killbox'],
    tacticalNotes: 'Preserve signature three-dock harbor geometry; enrich west seawall yard with mountable plasma turret, cargo drums on dock mouths, and warehouse doors.'
  },
  {
    planetId: 'maritime',
    planetName: 'Pelagos (Maritime)',
    slot: 'M2',
    missionId: 'custom-maritime-breakwater-crescent-m2',
    terrainId: 'maritime-breakwater-crescent',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-archipelago-bridges',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-floor-hazard', 'elem-breakable-wall', 'elem-telepad', 'elem-tactical-pickups'],
    setPieces: ['setpiece-hazard-crossroads', 'setpiece-telepad-pincer'],
    tacticalNotes: 'Rebuild extruded crescent into wave-swept breakwater islands connected by causeway bridges, surge-hazard spillways, and dock telepads.'
  },
  {
    planetId: 'maritime',
    planetName: 'Pelagos (Maritime)',
    slot: 'M3',
    missionId: 'custom-maritime-twin-basins-m3',
    terrainId: 'maritime-twin-basins',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-quadrant-vault',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-door-locked', 'elem-laser-gate', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-laser-lock-gauntlet'],
    tacticalNotes: 'Replace twin-basin tubes with four lock-chamber seawall quadrants gating Abyssal Leviathan deep-basin arena and floodgate laser barriers.'
  },

  // 6. Undercity (Umbra)
  {
    planetId: 'undercity',
    planetName: 'Umbra (Undercity)',
    slot: 'M1',
    missionId: 'custom-undercity-tunnels-breach',
    terrainId: 'undercity-tunnels',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-warren-atrium',
    loopId: 'loop-compound-infiltration',
    interactiveElements: ['elem-ceiling-vent', 'elem-door-locked', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-vent-drop-hall', 'setpiece-locked-armory'],
    tacticalNotes: 'Rebuild boxy sewer rooms into staggered subterranean chambers & central cistern atrium with active vent-bug drops and Corner Ambusher elbows.'
  },
  {
    planetId: 'undercity',
    planetName: 'Umbra (Undercity)',
    slot: 'M2',
    missionId: 'custom-undercity-service-ladder-m2',
    terrainId: 'undercity-service-ladder',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-tiered-bastion',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-breakable-wall', 'elem-door-unlocked', 'elem-ceiling-vent', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-sniper-gallery-vs-elbow'],
    tacticalNotes: 'Replace ladder tubes with stepped drainage galleries, breakable maintenance bulkheads, and long pipe galleries paired with Flamer elbow shortcuts.'
  },
  {
    planetId: 'undercity',
    planetName: 'Umbra (Undercity)',
    slot: 'M3',
    missionId: 'custom-undercity-fan-galleries-m3',
    terrainId: 'undercity-fan-galleries',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-cavern-to-sanctum',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-floor-hazard', 'elem-barrel-drum', 'elem-laser-gate', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-barrel-killbox'],
    tacticalNotes: 'Rebuild fan tunnels into asymmetric ventilation ducts converging on Chitin Stalker Queen turbine sanctum with exhaust hazards and drum killboxes.'
  },

  // 7. Industrial (Ferrum)
  {
    planetId: 'industrial',
    planetName: 'Ferrum (Industrial)',
    slot: 'M1',
    missionId: 'custom-industrial-assembly-plant',
    terrainId: 'industrial-assembly',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-compound-breach',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-door-unlocked', 'elem-barrel-drum', 'elem-breakable-wall', 'elem-tactical-pickups'],
    setPieces: ['setpiece-barrel-killbox', 'setpiece-breach-flank'],
    tacticalNotes: 'Replace boxy assembly rooms with authentic heavy-machinery bays, loading doors, chained chemical drums, and Heavy Riveter sightlines.'
  },
  {
    planetId: 'industrial',
    planetName: 'Ferrum (Industrial)',
    slot: 'M2',
    missionId: 'custom-industrial-conveyor-braid-m2',
    terrainId: 'industrial-conveyor-braid',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-quadrant-vault',
    loopId: 'loop-vault-heist',
    interactiveElements: ['elem-door-locked', 'elem-laser-gate', 'elem-floor-hazard', 'elem-tactical-pickups'],
    setPieces: ['setpiece-laser-lock-gauntlet', 'setpiece-hazard-crossroads'],
    tacticalNotes: 'Rebuild conveyor braid tubes into four gated fabrication bays with press-floor hazards and laser safety shutters.'
  },
  {
    planetId: 'industrial',
    planetName: 'Ferrum (Industrial)',
    slot: 'M3',
    missionId: 'custom-industrial-horseshoe-foundry-m3',
    terrainId: 'industrial-horseshoe-foundry',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-concentric-citadel',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-plasma-cannon', 'elem-telepad', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-turret-overwatch'],
    tacticalNotes: 'Rebuild horseshoe tubes into concentric smelter gantry ring + central maintenance telepad flanking Foundry Juggernaut slag bay.'
  },

  // 8. Mercenary (Vanguard)
  {
    planetId: 'mercenary',
    planetName: 'Vanguard (Mercenary)',
    slot: 'M1',
    missionId: 'custom-mercenary-outpost-strike',
    terrainId: 'mercenary-outpost',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-canyon-outpost',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-plasma-cannon', 'elem-door-unlocked', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-turret-overwatch', 'setpiece-sniper-gallery-vs-elbow'],
    tacticalNotes: 'Replace crude outpost blocks with rocky frontier ridge approaches feeding a fortified mercenary compound with turret overwatch & elbow cover.'
  },
  {
    planetId: 'mercenary',
    planetName: 'Vanguard (Mercenary)',
    slot: 'M2',
    missionId: 'custom-mercenary-broken-escarpment-m2',
    terrainId: 'mercenary-broken-escarpment',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-tiered-bastion',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-breakable-wall', 'elem-door-locked', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-locked-armory'],
    tacticalNotes: 'Rebuild escarpment tubes into tiered mercenary cliffside redoubts with locked supply bunker and breakable flank walls for Weapon Specialists.'
  },
  {
    planetId: 'mercenary',
    planetName: 'Vanguard (Mercenary)',
    slot: 'M3',
    missionId: 'custom-mercenary-landing-pincer-m3',
    terrainId: 'mercenary-landing-pincer',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-pier-grid',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-telepad', 'elem-floor-hazard', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-telepad-pincer'],
    tacticalNotes: 'Rebuild landing pincer tubes into three armored runway piers converging on Dune Dreadnought spire with warp-pad flank pincers.'
  },

  // 9. Toxic Marsh (Vex-Mire)
  {
    planetId: 'toxic-marsh',
    planetName: 'Vex-Mire (Toxic Marsh)',
    slot: 'M1',
    missionId: 'custom-toxic-marsh-containment-strike',
    terrainId: 'toxic-marsh',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-archipelago-bridges',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-floor-hazard', 'elem-growplant', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-hazard-crossroads', 'setpiece-growplant-race'],
    tacticalNotes: 'Rebuild rectangular marsh barriers into dry dyke causeways linking toxic bio-vat islands, growplant races, and bubbling spore-hazard crossings.'
  },
  {
    planetId: 'toxic-marsh',
    planetName: 'Vex-Mire (Toxic Marsh)',
    slot: 'M2',
    missionId: 'custom-toxic-marsh-reed-fan-m2',
    terrainId: 'toxic-marsh-reed-fan',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-warren-atrium',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-breakable-wall', 'elem-door-locked', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-barrel-killbox'],
    tacticalNotes: 'Replace reed-fan tubes with organic reed-island warrens and locked containment sluices favoring Tracker marks and Chemical Trooper cones.'
  },
  {
    planetId: 'toxic-marsh',
    planetName: 'Vex-Mire (Toxic Marsh)',
    slot: 'M3',
    missionId: 'custom-toxic-marsh-sluice-diamonds-m3',
    terrainId: 'toxic-marsh-sluice-diamonds',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-quadrant-vault',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-laser-gate', 'elem-floor-hazard', 'elem-plasma-cannon', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-laser-lock-gauntlet'],
    tacticalNotes: 'Rebuild diamond tubes into four floodgate containment quadrants converging on Mire Hydra central hub with caustic spillways and laser floodgates.'
  },

  // 10. Airless Moon (Luna-IX)
  {
    planetId: 'airless-moon',
    planetName: 'Luna-IX (Airless Moon)',
    slot: 'M1',
    missionId: 'custom-airless-moon-outpost-strike',
    terrainId: 'airless-moon',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-canyon-outpost',
    loopId: 'loop-compound-infiltration',
    interactiveElements: ['elem-door-locked', 'elem-door-unlocked', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-locked-armory', 'setpiece-sniper-gallery-vs-elbow'],
    tacticalNotes: 'Rebuild flat lunar rectangles into crater-rim passes and pressurized outpost airlocks with locked comm wings and Jetpack flank ledges.'
  },
  {
    planetId: 'airless-moon',
    planetName: 'Luna-IX (Airless Moon)',
    slot: 'M2',
    missionId: 'custom-airless-moon-crater-spokes-m2',
    terrainId: 'airless-moon-crater-spokes',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-concentric-citadel',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-telepad', 'elem-breakable-wall', 'elem-laser-gate', 'elem-tactical-pickups'],
    setPieces: ['setpiece-telepad-pincer', 'setpiece-laser-lock-gauntlet'],
    tacticalNotes: 'Replace spoke tubes with stepped lunar crater ring + radial spoke airlocks, low-wall Jetpack vaults, and sector telepads.'
  },
  {
    planetId: 'airless-moon',
    planetName: 'Luna-IX (Airless Moon)',
    slot: 'M3',
    missionId: 'custom-airless-moon-dome-necklace-m3',
    terrainId: 'airless-moon-dome-necklace',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-cavern-to-sanctum',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-crystal', 'elem-plasma-cannon', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-turret-overwatch'],
    tacticalNotes: 'Replace uniform dome circles with interconnected pressurized biodome chambers escalating into Crater Tyrant eastern vacuum sanctum.'
  },

  // 11. Floating Habitats (Aetheris)
  {
    planetId: 'floating-habitats',
    planetName: 'Aetheris (Floating Habitats)',
    slot: 'M1',
    missionId: 'custom-floating-habitats-station-strike',
    terrainId: 'floating-habitats',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-archipelago-bridges',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-door-unlocked', 'elem-plasma-cannon', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-sniper-gallery-vs-elbow', 'setpiece-turret-overwatch'],
    tacticalNotes: 'Rebuild boxy station decks into suspended habitat islands connected by varied-width skybridges and 300px Platform Defender overwatch perches.'
  },
  {
    planetId: 'floating-habitats',
    planetName: 'Aetheris (Floating Habitats)',
    slot: 'M2',
    missionId: 'custom-floating-habitats-dock-chain-m2',
    terrainId: 'floating-habitats-dock-chain',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-pier-grid',
    loopId: 'loop-vault-heist',
    interactiveElements: ['elem-door-locked', 'elem-telepad', 'elem-ceiling-vent', 'elem-tactical-pickups'],
    setPieces: ['setpiece-telepad-pincer', 'setpiece-vent-drop-hall'],
    tacticalNotes: 'Replace dock-chain tubes with moored sky-dock piers linked by airlock doors, cross-pier telepads, and overhead vent drops.'
  },
  {
    planetId: 'floating-habitats',
    planetName: 'Aetheris (Floating Habitats)',
    slot: 'M3',
    missionId: 'custom-floating-habitats-platform-rings-m3',
    terrainId: 'floating-habitats-platform-rings',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-concentric-citadel',
    loopId: 'loop-boss-fortress-defense',
    interactiveElements: ['elem-laser-gate', 'elem-breakable-wall', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-breach-flank'],
    tacticalNotes: 'Rebuild circular ring tubes into asymmetric orbital habitat ring bastions with laser airlocks and breachable wind-baffles vs Sky Sovereign.'
  },

  // 12. Abandoned (Ashen)
  {
    planetId: 'abandoned',
    planetName: 'Ashen (Abandoned)',
    slot: 'M1',
    missionId: 'custom-abandoned-ruin-terraces',
    terrainId: 'abandoned-terraces',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-tiered-bastion',
    loopId: 'loop-outbreak-purge',
    interactiveElements: ['elem-door-unlocked', 'elem-barrel-canister', 'elem-breakable-wall', 'elem-tactical-pickups'],
    setPieces: ['setpiece-barrel-killbox', 'setpiece-breach-flank'],
    tacticalNotes: 'Enrich bespoke terrace ruins with shattered threshold doors, breakable rubble wall shortcut, and incendiary canister traps near terrace mouths.'
  },
  {
    planetId: 'abandoned',
    planetName: 'Ashen (Abandoned)',
    slot: 'M2',
    missionId: 'custom-abandoned-collapsed-boulevard-m2',
    terrainId: 'abandoned-collapsed-boulevard',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-compound-breach',
    loopId: 'loop-compound-infiltration',
    interactiveElements: ['elem-door-locked', 'elem-ceiling-vent', 'elem-barrel-drum', 'elem-tactical-pickups'],
    setPieces: ['setpiece-locked-armory', 'setpiece-vent-drop-hall'],
    tacticalNotes: 'Replace boulevard tubes with ruined civic street flanked by breachable wing compounds and vent-infested archives while sustaining the 7 HP robot.'
  },
  {
    planetId: 'abandoned',
    planetName: 'Ashen (Abandoned)',
    slot: 'M3',
    missionId: 'custom-abandoned-enclave-spokes-m3',
    terrainId: 'abandoned-enclave-spokes',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-cavern-to-sanctum',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-floor-hazard', 'elem-crystal', 'elem-plasma-cannon', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-hazard-crossroads'],
    tacticalNotes: 'Rebuild spoke tubes into ash-choked temple approach caverns opening onto Ash Warden sanctum with ember floor hazards and ancient relic crystal.'
  },

  // 13. Orbital Scrapyard (Station-Sigma)
  {
    planetId: 'orbital-scrapyard',
    planetName: 'Station-Sigma (Orbital Scrapyard)',
    slot: 'M1',
    missionId: 'custom-orbital-derelict-relay-strike',
    terrainId: 'orbital-scrapyard',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-derelict-hulls',
    loopId: 'loop-split-front-assault',
    interactiveElements: ['elem-door-unlocked', 'elem-breakable-wall', 'elem-barrel-canister', 'elem-tactical-pickups'],
    setPieces: ['setpiece-breach-flank', 'setpiece-barrel-killbox'],
    tacticalNotes: 'Enrich existing western hull gallery & boarding bay with bulkhead doors, breakable hull panel for Breacher flanks, and canisters along cargo tether.'
  },
  {
    planetId: 'orbital-scrapyard',
    planetName: 'Station-Sigma (Orbital Scrapyard)',
    slot: 'M2',
    missionId: 'custom-orbital-boarding-zigzag-m2',
    terrainId: 'orbital-boarding-zigzag',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-quadrant-vault',
    loopId: 'loop-vault-heist',
    interactiveElements: ['elem-door-locked', 'elem-laser-gate', 'elem-ceiling-vent', 'elem-tactical-pickups'],
    setPieces: ['setpiece-laser-lock-gauntlet', 'setpiece-vent-drop-hall'],
    tacticalNotes: 'Replace zigzag tubes with pressurized salvage compartments separated by airlock doors, laser barriers, and zero-g duct drop shafts.'
  },
  {
    planetId: 'orbital-scrapyard',
    planetName: 'Station-Sigma (Orbital Scrapyard)',
    slot: 'M3',
    missionId: 'custom-orbital-parallel-derelicts-m3',
    terrainId: 'orbital-parallel-derelicts',
    reworkMode: 'full-rebuild',
    archetypeId: 'arch-archipelago-bridges',
    loopId: 'loop-two-stage-boss-siege',
    interactiveElements: ['elem-telepad', 'elem-barrel-drum', 'elem-floor-hazard', 'elem-tactical-pickups'],
    setPieces: ['setpiece-fortified-boss-sanctum', 'setpiece-telepad-pincer'],
    tacticalNotes: 'Rebuild parallel derelict tubes into twin jagged hull wrecks bridged by umbilical spans, hull-breach telepads, and plasma-leak floor hazards.'
  },

  // 14. Desert (Khora Prime — custom escort mission)
  {
    planetId: 'khora-prime',
    planetName: 'Khora Prime (Desert)',
    slot: 'M1',
    missionId: 'custom-desert-beneath-dunes',
    terrainId: 'beneath-dunes',
    reworkMode: 'enrich-bespoke',
    archetypeId: 'arch-canyon-outpost',
    loopId: 'loop-convoy-escort',
    interactiveElements: ['elem-breakable-wall', 'elem-barrel-canister', 'elem-floor-hazard', 'elem-tactical-pickups'],
    setPieces: ['setpiece-escort-gatehouse', 'setpiece-hazard-crossroads'],
    tacticalNotes: 'Enrich bespoke Twin Crescent mesa terrain with breakable sandstone spurs, enemy-only canisters along worm lanes, and optional seismic sand-vent hazards.'
  }
];

module.exports = { planetMatrix };
