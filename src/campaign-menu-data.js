'use strict';
// Declarative planetary theater, per-mission theme, Mk-II loadout & boss dossier data (Concept A).
window.TriumphCampaignMenuData = (() => {
  const ORIGINAL_MISSION_META = Object.freeze([
    {
      id: '0',
      level: 0,
      code: '01',
      title: 'Desert Canyon',
      act: 'ACT I · SURFACE ASSAULT',
      sector: 'SECTOR 01-A // NORTHERN MESA',
      accent: '#e09a48',
      accentSoft: 'rgba(224,154,72,0.22)',
      threat: 2,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['35s HOLD', 'CLEAR ALL NESTS', 'CANYON APPROACH'],
      tips: 'Breach the canyon choke points, hold out at least 35 seconds, and purge all Krate nests.'
    },
    {
      id: '1',
      level: 1,
      code: '02',
      title: 'Desert Rocks',
      act: 'ACT I · SURFACE ASSAULT',
      sector: 'SECTOR 02-B // RED BASIN RIDGE',
      accent: '#d68940',
      accentSoft: 'rgba(214,137,64,0.22)',
      threat: 2,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['35s HOLD', 'ROCK CORRIDORS', 'NEST PURGE'],
      tips: 'Flank the divided mesa boulders and use grenade strikes to collapse northern and southern pockets.'
    },
    {
      id: '2',
      level: 2,
      code: '03',
      title: 'Flash Back',
      act: 'ACT I · SURFACE ASSAULT',
      sector: 'SECTOR 03-C // PERIMETER RELAY',
      accent: '#ea9b4e',
      accentSoft: 'rgba(234,155,78,0.22)',
      threat: 3,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['LASER TERMINAL 257', '35s HOLD', 'ACCESS DOORS'],
      tips: 'Unlock security doors via access terminal 253, activate laser relay 257, and clear remaining Krate hives.'
    },
    {
      id: '3',
      level: 3,
      code: '04',
      title: 'Retake Base',
      act: 'ACT II · COLONIAL BASTION',
      sector: 'SECTOR 04-A // WESTERN FORT',
      accent: '#78d45c',
      accentSoft: 'rgba(120,212,92,0.22)',
      threat: 3,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['35s HOLD', 'STEEL CORRIDORS', 'DOOR BREACH'],
      tips: 'Sweep room-by-room through the overrun colonial compound and watch door bottlenecks.'
    },
    {
      id: '4',
      level: 4,
      code: '05',
      title: 'Hold Base',
      act: 'ACT II · COLONIAL BASTION',
      sector: 'SECTOR 05-B // CENTRAL GARRISON',
      accent: '#91dc62',
      accentSoft: 'rgba(145,220,98,0.22)',
      threat: 4,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['200 BUG QUOTA', '30s MINIMUM', 'GARRISON DEFENSE'],
      tips: 'Man the perimeter approaches, hold for 30+ seconds, and rack up the mandatory Krate extermination quota.'
    },
    {
      id: '5',
      level: 5,
      code: '06',
      title: 'Hanger',
      act: 'ACT II · COLONIAL BASTION',
      sector: 'SECTOR 06-D // DROPSHIP BAY',
      accent: '#7cd09a',
      accentSoft: 'rgba(124,208,154,0.22)',
      threat: 4,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['CLEAR ALL ENEMIES', 'AIR DROP BAY', 'NO BRONZE EAGLE'],
      tips: 'Secure the hangar tarmac under sustained pressure and mount automated defenses without bronze armor drops.'
    },
    {
      id: '6',
      level: 6,
      code: '07',
      title: 'Inside 1st Level',
      act: 'ACT III · CRYSTAL CAVERN CORE',
      sector: 'SECTOR 07-S // SUB-LEVEL ALPHA',
      accent: '#a974ff',
      accentSoft: 'rgba(169,116,255,0.24)',
      threat: 4,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['8 SECURITY TERMINALS', 'CEILING BUGS', 'SUBTERRANEAN'],
      tips: 'Track ceiling shadow ambushes overhead while systematically activating all eight vault security terminals.'
    },
    {
      id: '7',
      level: 7,
      code: '08',
      title: 'Caves',
      act: 'ACT III · CRYSTAL CAVERN CORE',
      sector: 'SECTOR 08-C // KRATE WARRENS',
      accent: '#b47eff',
      accentSoft: 'rgba(180,126,255,0.24)',
      threat: 5,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['TERMINAL 436', 'VENT BUGS', 'CAVERN MAZE'],
      tips: 'Secure terminal 436 in the deep warrens and watch bugs emerging from ceiling vents behind your squad.'
    },
    {
      id: '8',
      level: 8,
      code: '09',
      title: 'Crystal Chamber',
      act: 'ACT III · CRYSTAL CAVERN CORE',
      sector: 'SECTOR 09-X // CORE SANCTUM',
      accent: '#cf7dff',
      accentSoft: 'rgba(207,125,255,0.26)',
      threat: 5,
      art: 'assets/menu/planets/khora-prime.png',
      environment: 'Khora Prime',
      badges: ['EXTRACT CRYSTAL', '150 NORMAL / 50 QUEENS', 'FINAL CLIMAX'],
      tips: 'Break open the Crystal Chamber relays, guard the 7 HP crystal during extraction, and finish 50 queens.'
    }
  ]);

  const BOSS_DOSSIERS = Object.freeze({
    'cryo-matriarch': {
      name: 'Cryo Matriarch',
      image: 'assets/menu/bosses/cryo-matriarch.png',
      threat: 'EXTREME',
      traits: 'Glacial Carapace (0.5x dmg) · Twin Frost Cones · Summons Hive Brood',
      counterplay: 'Hit with Snow Sniper Mk-II Piercing Cryo-Rail (Q) to shatter carapace (1.5x dmg window).'
    },
    'magma-colossus': {
      name: 'Magma Colossus',
      image: 'assets/menu/bosses/magma-colossus.png',
      threat: 'OMEGA',
      traits: 'Molten Armor · Telegraphed Lava Slams · Brace Beetle Escorts',
      counterplay: 'Drop Cooling Trooper Mk-II Cryo-Dome to quench slams & strike with Demolition Cluster Magma (2x dmg).'
    },
    'apex-canopy-weaver': {
      name: 'Apex Canopy Weaver',
      image: 'assets/menu/bosses/apex-canopy-weaver.png',
      threat: 'EXTREME',
      traits: 'Untargetable Canopy Leaps · Ambush Web Drops · Signal Moth Escort',
      counterplay: 'Fire Recon Mk-II Reveal Flare onto drop rings to strip ambush cloak + Field Medic Bio-Shields.'
    },
    'chitin-stalker-queen': {
      name: 'Chitin Stalker Queen',
      image: 'assets/menu/bosses/chitin-stalker-queen.png',
      threat: 'EXTREME',
      traits: 'Chitin Plate (0.55x dmg) · Corridor Ambush Dashes · Summons Tether Hunters',
      counterplay: 'Crack chitin armor (1.65x window) with Flamethrower Mk-II Thermite Surge or Corner Ambusher Instant Setup.'
    },
    'abyssal-leviathan': {
      name: 'Abyssal Leviathan',
      image: 'assets/menu/bosses/abyssal-leviathan.png',
      threat: 'EXTREME',
      traits: 'Tidal Shell (0.6x dmg) · Arcing Brine Mortars · Summons Siege Spitters',
      counterplay: 'Stagger & crack shell (1.6x window) via Suppressor Mk-II Lockdown Volley & Grenadier Cluster Mortar.'
    },
    'spire-overmind': {
      name: 'Spire Overmind',
      image: 'assets/menu/bosses/spire-overmind.png',
      threat: 'OMEGA',
      traits: 'Psionic Barrier (0.5x dmg) · Shockwave Rings · Summons Echo Decoys',
      counterplay: 'Shatter barrier (1.8x dmg) with Laser Cannon Mk-II Overcharge Beam while Shield Mk-II Aegis Wall blocks pulses.'
    },
    'foundry-juggernaut': {
      name: 'Foundry Juggernaut',
      image: 'assets/menu/bosses/foundry-juggernaut.png',
      threat: 'OMEGA',
      traits: 'Heavy Slag Armor (0.55x dmg) · Molten Smash · Summons Brace Beetles',
      counterplay: 'Sunder armor (1.85x dmg) using Heavy Riveter Mk-II Siege Piercer and Arc Technician Chain Overload.'
    },
    'dune-dreadnought': {
      name: 'Dune Dreadnought',
      image: 'assets/menu/bosses/dune-dreadnought.png',
      threat: 'EXTREME',
      traits: 'Carapace Turret Plating (0.6x dmg) · Twin Salvos · Summons Brood Couriers',
      counterplay: 'Tag armor weakpoints (1.75x dmg) with Bounty Hunter Mk-II Execution Mark & Weapon Specialist Dual Barrage.'
    },
    'mire-hydra': {
      name: 'Mire Hydra',
      image: 'assets/menu/bosses/mire-hydra.png',
      threat: 'EXTREME',
      traits: 'Regenerating Slime Membrane · Caustic Pools · Summons Signal Moths',
      counterplay: 'Interrupt regeneration & expose core (1.7x dmg) with Tracker Mk-II Weakpoint Tag & Chemical Catalyst Surge.'
    },
    'crater-tyrant': {
      name: 'Crater Tyrant',
      image: 'assets/menu/bosses/crater-tyrant.png',
      threat: 'OMEGA',
      traits: 'Kinetic Carapace (0.6x dmg) · Vacuum Shock Rings · Summons Echo Decoys',
      counterplay: 'Flank with Jetpack Overboost Leap / Drone Overclock Swarm (1.7x dmg) while Heavy Mk-II Bulwark holds.'
    },
    'sky-sovereign': {
      name: 'Sky Sovereign',
      image: 'assets/menu/bosses/sky-sovereign.png',
      threat: 'EXTREME',
      traits: 'Anchor Sky-Leaps · Aerial Dive Slashes · Summons Signal Moths',
      counterplay: 'Ground mid-leap (1.7x exposed) using Platform Defender Mk-II Siege Lock, Mobile Skirmisher Strafe Dash, or Jetpack.'
    },
    'ash-warden': {
      name: 'Ash Warden',
      image: 'assets/menu/bosses/ash-warden.png',
      threat: 'OMEGA',
      traits: 'Cinder Carapace (0.55x dmg) · Ash Nova Rings · Summons Brace Beetles',
      counterplay: 'Melt carapace (1.75x window) with Incendiary Mk-II Napalm Sweep while Recovery Trooper sustains your Robot.'
    },
    'void-hull-behemoth': {
      name: 'Void Hull Behemoth',
      image: 'assets/menu/bosses/void-hull-behemoth.png',
      threat: 'OMEGA',
      traits: 'Derelict Hull Plating (0.55x dmg) · Shrapnel Cones · Brace & Courier Escorts',
      counterplay: 'Crack plating (1.85x dmg) using Mine-Layer Mk-II Breaching Cluster & Breacher Hull-Crack Blast.'
    }
  });

  const PLANETS = Object.freeze([
    {
      id: 'khora-prime',
      name: 'Khora Prime',
      biomeLabel: 'Original Campaign + Desert',
      subtitle: 'Arid Canyon Mesas · Crystal Sub-Core',
      classification: 'HOMEWORLD SECTOR ALPHA',
      orbitRing: 'center',
      angleDeg: 0,
      threat: 5,
      accent: '#e3a54c',
      art: 'assets/menu/planets/khora-prime.png',
      description: 'First-contact bastion world. Fight from sun-baked red-sandstone canyons through overrun colonial hangars down into the glowing violet Krate Crystal Chamber.',
      roster: ['commander', 'soldier', 'commando', 'tank', 'robot', 'rider-scout', 'dune-guard', 'field-mechanic'],
      missions: [
        '0', '1', '2', '3', '4', '5', '6', '7', '8',
        'custom-desert-beneath-dunes',
        'custom-desert-beneath-dunes-variant-b'
      ]
    },
    {
      id: 'snow',
      name: 'Cryon',
      biomeLabel: 'Snow',
      subtitle: 'Frozen Glacier Shelves · Ice Teeth',
      classification: 'ARCTIC RELAY THEATER',
      orbitRing: 'inner',
      angleDeg: -145,
      threat: 4,
      accent: '#73dcff',
      art: 'assets/menu/planets/snow.png',
      description: 'Sub-zero research relays choked by jagged glaciers. Deploy piercing Snow Snipers & Winter Gunners to shatter Cryo Matriarch.',
      roster: ['soldier', 'snow-sniper', 'winter-gunner', 'commando'],
      missions: ['custom-snow-whiteout-signal', 'custom-snow-glacier-fork-m2', 'custom-snow-ice-teeth-m3']
    },
    {
      id: 'volcanic',
      name: 'Ignis',
      biomeLabel: 'Volcanic',
      subtitle: 'Magma Fissures · Basalt Forge',
      classification: 'GEOTHERMAL HAZARD ZONE',
      orbitRing: 'inner',
      angleDeg: -90,
      threat: 5,
      accent: '#ff7b3b',
      art: 'assets/menu/planets/volcanic.png',
      description: 'Volatile magma bridges spanning boiling caldera vents. Pair Demolition satchels with Cooling Cryo-Domes to bring down Magma Colossus.',
      roster: ['soldier', 'demolition-trooper', 'cooling-trooper', 'commando'],
      missions: ['custom-volcanic-forge-strike', 'custom-volcanic-fissure-bridges-m2', 'custom-volcanic-quarry-trident-m3']
    },
    {
      id: 'jungle',
      name: 'Verdantia',
      biomeLabel: 'Jungle',
      subtitle: 'Overgrown Ruins · Dense Canopy',
      classification: 'BIOLUMINESCENT WILDS',
      orbitRing: 'inner',
      angleDeg: -35,
      threat: 4,
      accent: '#63e37c',
      art: 'assets/menu/planets/jungle.png',
      description: 'Predator-filled temple ruins hidden beneath thick emerald canopy. Combine Recon reveal flares with Field Medic bio-shields.',
      roster: ['soldier', 'recon', 'field-medic', 'commando'],
      missions: ['custom-jungle-canopy-recon', 'custom-jungle-ruin-spiral-m2', 'custom-jungle-three-clearings-m3']
    },
    {
      id: 'capital',
      name: 'Aurelia',
      biomeLabel: 'Capital',
      subtitle: 'Citadel Transit Loops · Siege Sectors',
      classification: 'CORE METROPOLIS CITADEL',
      orbitRing: 'inner',
      angleDeg: 25,
      threat: 5,
      accent: '#91eb67',
      art: 'assets/menu/planets/capital.png',
      description: 'Fortified colonial capital sectors & classic tactical scenarios. Hold defense perimeters with Shield Troopers and Laser Cannons.',
      roster: ['soldier', 'shield-trooper', 'laser-cannon', 'commando'],
      missions: [
        'custom-capital-district-twelve',
        'custom-capital-courtyard-succession-m2',
        'custom-capital-transit-loop-m3',
        'custom-rocks-relay',
        'custom-rocks-relay-basin',
        'custom-rocks-switchback-mesa',
        'custom-base-last-convoy',
        'custom-flash-silent-return'
      ]
    },
    {
      id: 'maritime',
      name: 'Pelagos',
      biomeLabel: 'Maritime',
      subtitle: 'Naval Breakwaters · Twin Sea Basins',
      classification: 'OCEANIC DEFENSE PLATFORMS',
      orbitRing: 'inner',
      angleDeg: 85,
      threat: 4,
      accent: '#49b8f0',
      art: 'assets/menu/planets/maritime.png',
      description: 'Storm-lashed concrete docks jutting over deep alien seas. Suppressor pinning fire & Grenadier mortars control tight breakwater lanes.',
      roster: ['soldier', 'suppressor', 'grenadier', 'commando'],
      missions: ['custom-maritime-harbor-watch', 'custom-maritime-breakwater-crescent-m2', 'custom-maritime-twin-basins-m3']
    },
    {
      id: 'undercity',
      name: 'Umbra',
      biomeLabel: 'Undercity',
      subtitle: 'Subterranean Shafts · Fan Galleries',
      classification: 'SUB-LEVEL VENT NETWORK',
      orbitRing: 'inner',
      angleDeg: 145,
      threat: 4,
      accent: '#f0a642',
      art: 'assets/menu/planets/undercity.png',
      description: 'Claustrophobic steel service tunnels and giant turbine halls. Corner Ambushers & Flamethrower Troopers purge lurking Chitin Stalkers.',
      roster: ['soldier', 'corner-ambusher', 'flamethrower-trooper', 'commando'],
      missions: ['custom-undercity-tunnels-breach', 'custom-undercity-service-ladder-m2', 'custom-undercity-fan-galleries-m3']
    },
    {
      id: 'industrial',
      name: 'Ferrum',
      biomeLabel: 'Industrial',
      subtitle: 'Conveyor Braids · Slag Foundries',
      classification: 'HEAVY MANUFACTURING BELT',
      orbitRing: 'outer',
      angleDeg: -165,
      threat: 5,
      accent: '#f2953d',
      art: 'assets/menu/planets/industrial.png',
      description: 'Towering ore refineries teeming with armored beetles. Heavy Riveters pierce slag plate while Arc Technicians chain shocks across packs.',
      roster: ['soldier', 'heavy-riveter', 'arc-technician', 'commando'],
      missions: ['custom-industrial-assembly-plant', 'custom-industrial-conveyor-braid-m2', 'custom-industrial-horseshoe-foundry-m3']
    },
    {
      id: 'mercenary',
      name: 'Vanguard',
      biomeLabel: 'Mercenary',
      subtitle: 'Broken Escarpments · Landing Pincers',
      classification: 'OUTER FRONTIER BASTION',
      orbitRing: 'outer',
      angleDeg: -115,
      threat: 4,
      accent: '#de9a4c',
      art: 'assets/menu/planets/mercenary.png',
      description: 'Contested frontier drop zones held by hired guns. Dual-mode Weapon Specialists and precision Bounty Hunters hunt Dune Dreadnought.',
      roster: ['soldier', 'weapon-specialist', 'bounty-hunter', 'commando'],
      missions: ['custom-mercenary-outpost-strike', 'custom-mercenary-broken-escarpment-m2', 'custom-mercenary-landing-pincer-m3']
    },
    {
      id: 'toxic-marsh',
      name: 'Vex-Mire',
      biomeLabel: 'Toxic Marsh',
      subtitle: 'Acid Reed Fans · Sluice Catwalks',
      classification: 'BIO-CONTAINMENT WETLANDS',
      orbitRing: 'outer',
      angleDeg: -65,
      threat: 4,
      accent: '#9ee848',
      art: 'assets/menu/planets/toxic-marsh.png',
      description: 'Corrosive emerald fens crossed on narrow walkways. Trackers tag priority threats while Chemical Troopers dissolve Swarm membranes.',
      roster: ['soldier', 'tracker', 'chemical-trooper', 'commando'],
      missions: ['custom-toxic-marsh-containment-strike', 'custom-toxic-marsh-reed-fan-m2', 'custom-toxic-marsh-sluice-diamonds-m3']
    },
    {
      id: 'airless-moon',
      name: 'Luna-IX',
      biomeLabel: 'Airless Moon',
      subtitle: 'Crater Spokes · Geodesic Domes',
      classification: 'VACUUM COLONY RING',
      orbitRing: 'outer',
      angleDeg: -12,
      threat: 5,
      accent: '#b4c9e4',
      art: 'assets/menu/planets/airless-moon.png',
      description: 'Low-gravity lunar outpost under vacuum silence. Field Heavy Troopers, Drone Operators, and Mk-II Jetpack Infantry against Crater Tyrant.',
      roster: ['soldier', 'heavy-trooper', 'drone-operator', 'jetpack-infantry', 'commando'],
      missions: ['custom-airless-moon-outpost-strike', 'custom-airless-moon-crater-spokes-m2', 'custom-airless-moon-dome-necklace-m3']
    },
    {
      id: 'floating-habitats',
      name: 'Aetheris',
      biomeLabel: 'Floating Habitats',
      subtitle: 'Sky Docks · Stratospheric Rings',
      classification: 'HIGH-ALTITUDE SKY PLATFORMS',
      orbitRing: 'outer',
      angleDeg: 42,
      threat: 4,
      accent: '#5ce0d6',
      art: 'assets/menu/planets/floating-habitats.png',
      description: 'Suspended alloy cloud stations linked by skybridges. Mobile Skirmishers, Platform Defenders, and Jetpacks intercept airborne Sky Sovereign.',
      roster: ['soldier', 'mobile-skirmisher', 'platform-defender', 'jetpack-infantry', 'commando'],
      missions: ['custom-floating-habitats-station-strike', 'custom-floating-habitats-dock-chain-m2', 'custom-floating-habitats-platform-rings-m3']
    },
    {
      id: 'abandoned',
      name: 'Ashen',
      biomeLabel: 'Abandoned World',
      subtitle: 'Cinder Terraces · Collapsed Boulevards',
      classification: 'SCORCHED ASH WASTES',
      orbitRing: 'outer',
      angleDeg: 95,
      threat: 5,
      accent: '#cf745c',
      art: 'assets/menu/planets/abandoned.png',
      description: 'Ruined ash-buried boulevards escorted by your 7 HP Combat Robot. Melt Ash Warden with Incendiary jets while Recovery repairs.',
      roster: ['soldier', 'incendiary-trooper', 'recovery-trooper', 'robot', 'commando'],
      missions: ['custom-abandoned-ruin-terraces', 'custom-abandoned-collapsed-boulevard-m2', 'custom-abandoned-enclave-spokes-m3']
    },
    {
      id: 'orbital-scrapyard',
      name: 'Station-Sigma',
      biomeLabel: 'Orbital Scrapyard',
      subtitle: 'Derelict Hulls · Boarding Tethers',
      classification: 'DEEP-SPACE DERELICT RING',
      orbitRing: 'outer',
      angleDeg: 148,
      threat: 5,
      accent: '#c8b8a8',
      art: 'assets/menu/planets/orbital-scrapyard.png',
      description: 'Jagged hull catwalks drifting over the void. Lay Mine-Layer charges and breach Void Hull Behemoth at close-quarters elbows.',
      roster: ['soldier', 'mine-layer', 'breacher', 'commando'],
      missions: ['custom-orbital-derelict-relay-strike', 'custom-orbital-boarding-zigzag-m2', 'custom-orbital-parallel-derelicts-m3']
    }
  ]);

  const ABILITY_LABELS = Object.freeze({
    'snow-sniper': 'Mk-II Piercing Cryo-Rail (Q)',
    'winter-gunner': 'Mk-II Frost Suppression (Q)',
    'demolition-trooper': 'Mk-II Cluster Magma (Q)',
    'cooling-trooper': 'Mk-II Cryo-Dome (Q)',
    recon: 'Mk-II Flare & Decoy (Q)',
    'field-medic': 'Mk-II Overcharge Bio-Shield (Q)',
    'corner-ambusher': 'Mk-II Instant Setup (Q)',
    'flamethrower-trooper': 'Mk-II Thermite Surge (Q)',
    'jetpack-infantry': 'Mk-II Overboost Leap (Q)',
    suppressor: 'Mk-II Lockdown Volley (Q)',
    grenadier: 'Mk-II Cluster Mortar (Q)',
    'shield-trooper': 'Mk-II Aegis Wall (Q)',
    'laser-cannon': 'Mk-II Overcharge Beam (Q)',
    'heavy-riveter': 'Mk-II Siege Piercer (Q)',
    'arc-technician': 'Mk-II Chain Overload (Q)',
    'weapon-specialist': 'Mk-II Dual Barrage (Q)',
    'bounty-hunter': 'Mk-II Execution Mark (Q)',
    tracker: 'Mk-II Weakpoint Tag (Q)',
    'chemical-trooper': 'Mk-II Catalyst Surge (Q)',
    'heavy-trooper': 'Mk-II Bulwark Stance (Q)',
    'drone-operator': 'Mk-II Overclock Swarm (Q)',
    'mobile-skirmisher': 'Mk-II Strafe Dash (Q)',
    'platform-defender': 'Mk-II Siege Lock (Q)',
    'incendiary-trooper': 'Mk-II Napalm Sweep (Q)',
    'recovery-trooper': 'Mk-II Field Overhaul (Q)',
    'mine-layer': 'Mk-II Breaching Cluster (Q)',
    breacher: 'Mk-II Hull-Crack Blast (Q)'
  });

  const PLANET_BY_ID = Object.freeze(Object.fromEntries(PLANETS.map(p => [p.id, p])));
  const MISSION_TO_PLANET = Object.freeze(
    Object.fromEntries(PLANETS.flatMap(p => p.missions.map(mid => [mid, p])))
  );

  function buildObjectiveBadges(custom) {
    if (!custom) return ['CUSTOM OP'];
    const o = custom.objective || {};
    const out = [];
    if (o.defeatBoss) out.push('DEFEAT BOSS');
    if (o.activate?.length) out.push(`ACTIVATE ${o.activate.length} RELAY${o.activate.length > 1 ? 'S' : ''}`);
    if (o.use?.length) out.push('UNLOCK DOOR');
    if (o.minimumTime > 0) out.push(`HOLD ${o.minimumTime}s`);
    if (o.rescueCrawlers) out.push('ESCORT CRAWLER');
    if (o.rescueSoldiers) out.push('RESCUE SURVEY PARTY');
    if (o.extractLivingGroundHumans) out.push('EXTRACT SQUAD');
    if (o.clearEnemies) out.push('CLEAR ALL BUGS');
    if (custom.nestBudget) out.push(`${custom.nests?.length || 0} FINITE NESTS`);
    return out.length ? out : ['TACTICAL MISSION'];
  }

  function getPlanet(id) {
    return PLANET_BY_ID[id] || PLANETS[0];
  }

  function getPlanetForMission(missionId) {
    return MISSION_TO_PLANET[String(missionId)] || PLANETS[0];
  }

  function getMissionTheme(missionId, opts = {}) {
    const id = String(missionId);
    const planet = getPlanetForMission(id);

    const orig = ORIGINAL_MISSION_META.find(m => m.id === id);
    if (orig) {
      return {
        id,
        kind: 'original',
        level: orig.level,
        code: orig.code,
        title: orig.title,
        stageLabel: orig.act,
        sector: orig.sector,
        planet,
        accent: orig.accent,
        accentSoft: orig.accentSoft,
        art: orig.art,
        threat: orig.threat,
        badges: orig.badges,
        tips: orig.tips,
        veterans: [],
        boss: null,
        customEnemies: [],
        brief: opts.originalBrief || orig.tips,
        terrainMaskType: 'original',
        baseMapIndex: opts.baseMapIndex
      };
    }

    const custom = opts.customMission || (typeof window !== 'undefined' && window.TriumphCustomMissions?.get(id)) || null;
    const isBoss = Boolean(custom?.boss);
    const isM2 = !isBoss && /-m2$/.test(id);
    const boss = isBoss && custom?.boss?.type ? { id: custom.boss.type, ...BOSS_DOSSIERS[custom.boss.type] } : null;
    const idx = planet.missions.indexOf(id);
    const code = idx >= 0 ? String(idx + 1).padStart(2, '0') : 'SP';
    const stageLabel = isBoss
      ? 'M3 · PLANET BOSS FINALE'
      : isM2
        ? 'M2 · MK-II VETERAN ESCALATION'
        : planet.id === 'khora-prime'
          ? 'BONUS DESERT OPERATION'
          : custom?.environment === 'Capital' && !id.includes('district-twelve')
            ? `BONUS CLASSIC · ${(custom.role || 'OP').toUpperCase()}`
            : 'M1 · PLANET BEACHHEAD';

    const veterans = Array.isArray(custom?.veteranStart)
      ? custom.veteranStart.map(t => ({ type: t, label: ABILITY_LABELS[t] || t }))
      : [];
    const customEnemies = Array.isArray(custom?.customEnemies)
      ? [...new Set(custom.customEnemies.map(e => e.type))]
      : [];

    const accent = isBoss ? '#ff6452' : isM2 ? '#f0c659' : planet.accent;
    const accentSoft = isBoss
      ? 'rgba(255,100,82,0.22)'
      : isM2
        ? 'rgba(240,198,89,0.20)'
        : 'rgba(118,214,102,0.18)';

    return {
      id,
      kind: 'custom',
      code,
      title: custom?.name || id,
      stageLabel,
      sector: `${planet.name.toUpperCase()} // ${planet.classification}`,
      planet,
      accent,
      accentSoft,
      art: planet.art,
      threat: isBoss ? 5 : isM2 ? Math.min(5, Math.max(3, planet.threat)) : Math.max(2, planet.threat - 1),
      badges: buildObjectiveBadges(custom),
      tips: boss ? boss.counterplay : veterans.length ? `Press Q (or Special) to trigger ${veterans.map(v => v.label).join(' / ')}.` : planet.description,
      veterans,
      boss,
      customEnemies,
      brief: custom?.brief || planet.description,
      terrainId: custom?.terrainId || null,
      baseMapIndex: custom?.baseMapIndex ?? null
    };
  }

  return Object.freeze({
    ORIGINAL_MISSION_META,
    BOSS_DOSSIERS,
    PLANETS,
    ABILITY_LABELS,
    getPlanet,
    getPlanetForMission,
    getMissionTheme
  });
})();
