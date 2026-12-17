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
      traits: 'Glacial Carapace (0.7x dmg) · Twin Frost Cones · Summons Hive Brood',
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
      traits: 'Chitin Plate (0.7x dmg) · Corridor Ambush Dashes · Summons Tether Hunters',
      counterplay: 'Crack chitin armor (1.65x window) with Flamethrower Mk-II Thermite Surge or Corner Ambusher Instant Setup.'
    },
    'abyssal-leviathan': {
      name: 'Abyssal Leviathan',
      image: 'assets/menu/bosses/abyssal-leviathan.png',
      threat: 'HIGH',
      traits: 'Tidal Shell (0.85x dmg) · Arcing Brine Mortars · Summons Siege Spitter',
      counterplay: 'Stagger & crack shell (1.75x / 5.5 s window) via Suppressor Mk-II Lockdown Volley & Grenadier Cluster Mortar.'
    },
    'spire-overmind': {
      name: 'Spire Overmind',
      image: 'assets/menu/bosses/spire-overmind.png',
      threat: 'OMEGA',
      traits: 'Psionic Barrier (0.7x dmg) · Shockwave Rings · Summons Echo Decoys',
      counterplay: 'Shatter barrier (1.8x dmg) with Laser Cannon Mk-II Overcharge Beam while Shield Mk-II Aegis Wall blocks pulses.'
    },
    'foundry-juggernaut': {
      name: 'Foundry Juggernaut',
      image: 'assets/menu/bosses/foundry-juggernaut.png',
      threat: 'OMEGA',
      traits: 'Heavy Slag Armor (0.7x dmg) · Molten Smash · Summons Brace Beetles',
      counterplay: 'Sunder armor (1.85x dmg) using Heavy Riveter Mk-II Siege Piercer and Arc Technician Chain Overload.'
    },
    'dune-dreadnought': {
      name: 'Dune Dreadnought',
      image: 'assets/menu/bosses/dune-dreadnought.png',
      threat: 'EXTREME',
      traits: 'Carapace Turret Plating (0.75x dmg) · Twin Salvos · Summons Brood Couriers',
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
      traits: 'Kinetic Carapace (0.75x dmg) · Vacuum Shock Rings · Summons Echo Decoys',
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
      traits: 'Cinder Carapace (0.7x dmg) · Ash Nova Rings · Summons Brace Beetles',
      counterplay: 'Melt carapace (1.75x window) with Incendiary Mk-II Napalm Sweep while Recovery Trooper sustains your Robot.'
    },
    'void-hull-behemoth': {
      name: 'Void Hull Behemoth',
      image: 'assets/menu/bosses/void-hull-behemoth.png',
      threat: 'OMEGA',
      traits: 'Derelict Hull Plating (0.7x dmg) · Shrapnel Cones · Brace & Courier Escorts',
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
      subtitle: 'Whiteout Relay · Polar Compound · Cryo-Citadel',
      classification: 'ARCTIC RELAY THEATER',
      orbitRing: 'inner',
      angleDeg: -145,
      threat: 4,
      accent: '#73dcff',
      art: 'assets/menu/planets/snow.png',
      description: 'Sub-zero research compounds and fortified glacial citadels. Man plasma cannons, breach airlocks and bulkheads, flank laser-gated vaults via telepads, and deploy Mk-II Snow Snipers & Winter Gunners against Cryo Matriarch.',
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
      description: 'Center-siege basalt refineries, split-squad energy bridges spanning magma chasms, and obsidian climb sanctums. Pair Demolition satchels with Cooling Cryo-Domes against Magma Colossus.',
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
      description: 'Sunlit temple warrens, alarm-rigged ziggurats, and CQB research labs opening into canopy glades. Combine Recon reveal flares with Field Medic bio-shields.',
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

  const TROOPER_DOSSIERS = Object.freeze({
    commander: {
      id: 'commander',
      name: 'Commander',
      role: 'Squad Leader',
      originPlanet: 'khora-prime',
      image: 'assets/menu/troopers/commander.png',
      hp: '1 HP',
      range: 'Free Aim (360°)',
      damage: '1 / bullet · 12–15 grenade',
      cadence: '0.25 s (0.18 s flame)',
      summary: 'Tactical squad leader with 360° mouse aiming, grenades, and weapon pickups. Returns after 10 s if troops or inbound drops remain.',
      mk2: null
    },
    soldier: {
      id: 'soldier',
      name: 'Soldier',
      role: 'Line Rifleman',
      originPlanet: 'khora-prime',
      image: 'assets/menu/troopers/soldier.png',
      hp: '1 HP',
      range: '245 px (319 px plasma)',
      damage: '1 / round',
      cadence: '0.38 s (Defend 0.20 s)',
      summary: 'Standard 8-direction colonial infantryman. Collects dropped weapons and eagles, mans plasma cannons, and executes rally orders.',
      mk2: null
    },
    commando: {
      id: 'commando',
      name: 'Commando',
      role: 'Airborne Raider',
      originPlanet: 'khora-prime',
      image: 'assets/menu/troopers/commando.png',
      hp: '1 HP',
      range: '245 px (319 px plasma)',
      damage: '1 / round',
      cadence: '0.38 s (5–7 burst)',
      summary: 'Blue-bandana elite dropship infiltrator with tighter burst recovery. Ignores rally flags and fights directly around drop zones.',
      mk2: null
    },
    tank: {
      id: 'tank',
      name: 'Tank',
      role: 'Assault Armor',
      originPlanet: 'khora-prime',
      image: 'assets/menu/troopers/tank.png',
      hp: '8 HP',
      range: '300 px',
      damage: '5 / shell',
      cadence: '0.20 s (9–12 burst)',
      summary: 'Heavy armored gun platform sweeping dense bug packs with high-damage shells. Right-click enemies to focus a tight 15° burst.',
      mk2: null
    },
    robot: {
      id: 'robot',
      name: 'Combat Robot',
      role: 'Heavy Escort Mech',
      originPlanet: 'khora-prime',
      image: 'assets/menu/troopers/robot.png',
      hp: '7 HP',
      range: '245 px',
      damage: '1 / round',
      cadence: '0.38 s (Defend 0.20 s)',
      summary: 'Compact 7 HP tracked UGV armed with a single-barrel autocannon for sustained frontline holds. Pairs with Field Mechanics and Recovery Troopers for repairs.',
      mk2: null
    },
    'rider-scout': {
      id: 'rider-scout',
      name: 'Rider Scout',
      role: 'Evade Skirmisher',
      originPlanet: 'khora-prime',
      featuredPlanets: ['khora-prime'],
      image: 'assets/menu/troopers/rider-scout.png',
      hp: '1 HP',
      range: '180 px',
      damage: '1 / round (3x counter)',
      cadence: '0.60 s (0.06 s dash burst)',
      summary: 'Mobile desert scout that automatically dashes 38 px clear of closing bugs and fires a rapid 3-round counter-burst.',
      mk2: null
    },
    'dune-guard': {
      id: 'dune-guard',
      name: 'Dune Guard',
      role: 'Shotgun Breacher',
      originPlanet: 'khora-prime',
      featuredPlanets: ['khora-prime'],
      image: 'assets/menu/troopers/dune-guard.png',
      hp: '1 HP',
      range: '120 px (30° cone)',
      damage: '5 × 1 pellets',
      cadence: '1.10 s',
      summary: 'Close-quarters desert escort firing a 5-pellet shotgun spread to shred rushing ground bugs around disabled crawlers.',
      mk2: null
    },
    'field-mechanic': {
      id: 'field-mechanic',
      name: 'Field Mechanic',
      role: 'Convoy Engineer',
      originPlanet: 'khora-prime',
      featuredPlanets: ['khora-prime'],
      image: 'assets/menu/troopers/field-mechanic.png',
      hp: '1 HP',
      range: '180 px (62 px repair)',
      damage: '1 / round · +0.5 HP/s heal',
      cadence: '0.60 s rifle',
      summary: 'Combat engineer who restores disabled crawlers, tanks, and robots within 62 px up to full armor capacity.',
      mk2: null
    },
    'snow-sniper': {
      id: 'snow-sniper',
      name: 'Snow Sniper',
      role: 'Cryo Marksman',
      originPlanet: 'snow',
      image: 'assets/menu/troopers/snow-sniper.png',
      hp: '2 HP',
      range: '480 px',
      damage: '4 / shot',
      cadence: '1.20 s',
      summary: 'Long-range arctic marksman with freely aimed 480 px shots that eliminate priority threats across frozen lanes.',
      mk2: 'Mk-II Piercing Cryo-Rail (Q): Fires a 480 px piercing rail beam (8 dmg) that shatters Cryo Matriarch carapace.'
    },
    'winter-gunner': {
      id: 'winter-gunner',
      name: 'Winter Gunner',
      role: 'Suppression Gunner',
      originPlanet: 'snow',
      image: 'assets/menu/troopers/winter-gunner.png',
      hp: '2 HP',
      range: '280 px',
      damage: '1 / round (6-round burst)',
      cadence: '0.35 s setup / 1.2 s burst / 1.4 s reload',
      summary: 'Cold-weather heavy rifleman that braces in place for 0.35 s before unleashing a rapid 6-round burst at 280 px.',
      mk2: 'Mk-II Frost Suppression (Q): Unleashes a 5-round cryo fan (280 px) that chills and slows enemies.'
    },
    'demolition-trooper': {
      id: 'demolition-trooper',
      name: 'Demolition Trooper',
      role: 'Satchel Sapper',
      originPlanet: 'volcanic',
      image: 'assets/menu/troopers/demolition-trooper.png',
      hp: '2 HP',
      range: '245 px rifle / 48 px blast',
      damage: '4 charge / 1 rifle',
      cadence: '0.5 s plant + 0.7 s arm',
      summary: 'Carries five finite proximity satchel charges that detonate for 4 blast damage against bugs, nests, and enemy barrels.',
      mk2: 'Mk-II Cluster Magma (Q): Drops a 3-point magma cluster blast (3 dmg each) that cracks Magma Colossus armor.'
    },
    'cooling-trooper': {
      id: 'cooling-trooper',
      name: 'Cooling Trooper',
      role: 'Cryo Controller',
      originPlanet: 'volcanic',
      image: 'assets/menu/troopers/cooling-trooper.png',
      hp: '2 HP',
      range: '160 px (45° cone)',
      damage: '1 / pulse',
      cadence: '0.18 s pulse / 1.3 s recharge',
      summary: 'Sprays a 45° endothermic mist cone that damages swarms and applies a refreshing 35% movement slow for 2 s.',
      mk2: 'Mk-II Cryo-Dome (Q): Deploys a 70 px cooling dome for 4 s that quenches Magma Colossus lava slams and slows bugs.'
    },
    recon: {
      id: 'recon',
      name: 'Recon',
      role: 'Evasive Scout',
      originPlanet: 'jungle',
      image: 'assets/menu/troopers/recon.png',
      hp: '2 HP',
      range: '245 px',
      damage: '1 / round',
      cadence: '0.38 s (2 s dash CD)',
      summary: 'Agile jungle scout that predicts incoming spit or melee strikes and dashes 48 px with 0.25 s evasion immunity.',
      mk2: 'Mk-II Flare & Decoy (Q): Launches a 160 px reveal flare for 5 s that strips canopy ambush cloak.'
    },
    'field-medic': {
      id: 'field-medic',
      name: 'Field Medic',
      role: 'Triage Specialist',
      originPlanet: 'jungle',
      featuredPlanets: ['jungle'],
      image: 'assets/menu/troopers/field-medic.png',
      hp: '2 HP',
      range: '175 px (85 px aura)',
      damage: '1 / round · +1 HP repair',
      cadence: '0.38 s rifle / 2.8 s aura',
      summary: 'Emits a periodic 85 px triage pulse healing injured multi-HP allies and granting 1-hit bio-shields to nearby infantry.',
      mk2: 'Mk-II Overcharge Bio-Shield (Q): Pulses a 100 px field shield granting bio-shields to nearby troops and +1 HP to heavies.'
    },
    'shield-trooper': {
      id: 'shield-trooper',
      name: 'Shield Trooper',
      role: 'Aegis Vanguard',
      originPlanet: 'capital',
      image: 'assets/menu/troopers/shield-trooper.png',
      hp: '2 HP (+4 Shield)',
      range: '115 px',
      damage: '1 / round',
      cadence: '0.38 s (4.5 s shield reset)',
      summary: 'Frontline bastion carrying a regenerating 4 HP frontal 120° energy shield at 75% infantry movement speed; 115 px short-range rifle draws them to the front line.',
      mk2: 'Mk-II Aegis Wall (Q): Restores personal shield to full and projects a 90 px bio-shield barrier to nearby allies.'
    },
    'laser-cannon': {
      id: 'laser-cannon',
      name: 'Laser Cannon',
      role: 'Beam Artillery',
      originPlanet: 'capital',
      image: 'assets/menu/troopers/laser-cannon.png',
      hp: '2 HP',
      range: '220 px piercing beam',
      damage: '4 / pierced target',
      cadence: '2.8 s recharge',
      summary: 'Fires an instant 8 px wide piercing laser beam down 8-direction lanes, striking every aligned enemy and nest once.',
      mk2: 'Mk-II Overcharge Beam (Q): Fires a 260 px superheated piercing beam (5 dmg) that shatters psionic barriers.'
    },
    suppressor: {
      id: 'suppressor',
      name: 'Suppressor',
      role: 'Lockdown Rifleman',
      originPlanet: 'maritime',
      image: 'assets/menu/troopers/suppressor.png',
      hp: '2 HP',
      range: '200 px',
      damage: '1 / round (4-round burst)',
      cadence: '0.38 s / 1.1 s reload',
      summary: 'Pins charging bugs in place for 1.0 s on impact with disciplined 4-round bursts along coastal choke points.',
      mk2: 'Mk-II Lockdown Volley (Q): Fires a 4-shot 240 px spread that slows, pins, and cracks Abyssal Leviathan shell.'
    },
    grenadier: {
      id: 'grenadier',
      name: 'Grenadier',
      role: 'Mortar Specialist',
      originPlanet: 'maritime',
      image: 'assets/menu/troopers/grenadier.png',
      hp: '2 HP',
      range: '240 px (40 px blast)',
      damage: '3 / blast',
      cadence: '2.2 s reload',
      summary: 'Launches enemy-only explosive grenades into clustered bug packs and nests with clear-path splash damage.',
      mk2: 'Mk-II Cluster Mortar (Q): Fires a heavy 52 px mortar shell (3 dmg) that shatters armored boss carapaces.'
    },
    'corner-ambusher': {
      id: 'corner-ambusher',
      name: 'Corner Ambusher',
      role: 'Corridor Ambusher',
      originPlanet: 'undercity',
      image: 'assets/menu/troopers/corner-ambusher.png',
      hp: '2 HP',
      range: '155 px',
      damage: '1 / round (3-round burst)',
      cadence: '0.55 s setup / 0.1 s burst / 1.2 s reset',
      summary: 'Sets up stationary crossfires at corridor corners, firing rapid 3-round bursts as soon as targets enter 155 px.',
      mk2: 'Mk-II Instant Setup (Q): Instantly primes stance and fires a tight 4-round burst that cracks Chitin Stalker armor.'
    },
    'flamethrower-trooper': {
      id: 'flamethrower-trooper',
      name: 'Flamethrower Trooper',
      role: 'Thermite Pyrotech',
      originPlanet: 'undercity',
      featuredPlanets: ['undercity'],
      image: 'assets/menu/troopers/flamethrower-trooper.png',
      hp: '2 HP (Fire Immune)',
      range: '165 px (45° cone)',
      damage: '1 / piercing pulse',
      cadence: '0.25 s pulse / 1.2 s cool',
      summary: 'Sweeps dark tunnel lanes with a piercing 165 px flame cone that hits bugs and nests simultaneously. Immune to fire.',
      mk2: 'Mk-II Thermite Surge (Q): Blasts a wide 180 px superheated thermite cone (3 dmg) that melts chitin plating.'
    },
    'heavy-riveter': {
      id: 'heavy-riveter',
      name: 'Heavy Riveter',
      role: 'Armor Piercer',
      originPlanet: 'industrial',
      image: 'assets/menu/troopers/heavy-riveter.png',
      hp: '3 HP',
      range: '210 px',
      damage: '2 / rivet',
      cadence: '0.95 s',
      summary: 'Fires heavy high-impact industrial rivets at 85% infantry speed, punching through armored frontliners.',
      mk2: 'Mk-II Siege Piercer (Q): Drives a 220 px piercing slug (4 dmg) that sunders Foundry Juggernaut slag armor.'
    },
    'arc-technician': {
      id: 'arc-technician',
      name: 'Arc Technician',
      role: 'Shock Technician',
      originPlanet: 'industrial',
      image: 'assets/menu/troopers/arc-technician.png',
      hp: '2 HP',
      range: '150 px + 65 px arc jump',
      damage: '2 primary + 2 jump',
      cadence: '1.00 s recharge',
      summary: 'Discharges instant electrical arcs up to 150 px that leap to an adjacent visible enemy within 65 px.',
      mk2: 'Mk-II Chain Overload (Q): Triggers a 4-hop lightning cascade (165 px reach, 2 dmg per target, 65 px jump) across packs.'
    },
    'weapon-specialist': {
      id: 'weapon-specialist',
      name: 'Weapon Specialist',
      role: 'Dual-Mode Gunner',
      originPlanet: 'mercenary',
      image: 'assets/menu/troopers/weapon-specialist.png',
      hp: '2 HP',
      range: '240 px single / 120 px spread',
      damage: '1 / pellet (3x close)',
      cadence: '0.38 s (0.35 s swap)',
      summary: 'Switches between long-range precision shots and 3-pellet close spreads automatically or via preferred mode.',
      mk2: 'Mk-II Dual Barrage (Q): Fires a 5-round high-velocity fan (240 px, 2 dmg each) to crack boss turret plating.'
    },
    'bounty-hunter': {
      id: 'bounty-hunter',
      name: 'Bounty Hunter',
      role: 'Precision Hunter',
      originPlanet: 'mercenary',
      image: 'assets/menu/troopers/bounty-hunter.png',
      hp: '2 HP',
      range: '260 px',
      damage: '1 (3 tracked)',
      cadence: '0.38 s (0.6 s lock charge)',
      summary: 'Locks onto a target within 260 px while stationary for 0.6 s to empower the next shot for triple damage.',
      mk2: 'Mk-II Execution Mark (Q): Fires a 4-damage precision round and marks the target for 5 s.'
    },
    tracker: {
      id: 'tracker',
      name: 'Tracker',
      role: 'Target Spotter',
      originPlanet: 'toxic-marsh',
      image: 'assets/menu/troopers/tracker.png',
      hp: '2 HP',
      range: '220 px',
      damage: '1 / round',
      cadence: 'Mark 2 s / lasts 3.5 s',
      summary: 'Paints a visible hostile within 220 px so nearby squadmates focus legal firing lanes onto priority threats.',
      mk2: 'Mk-II Weakpoint Tag (Q): Tags all visible enemies within 245 px for 5 s, dealing 2 dmg and exposing Mire Hydra.'
    },
    'chemical-trooper': {
      id: 'chemical-trooper',
      name: 'Chemical Trooper',
      role: 'Bio-Toxin Trooper',
      originPlanet: 'toxic-marsh',
      image: 'assets/menu/troopers/chemical-trooper.png',
      hp: '2 HP',
      range: '140 px (45° cone)',
      damage: '2 delayed toxin',
      cadence: '0.9 s spray / 0.75 s delay',
      summary: 'Coats marsh swarms in a 45° bio-toxin cone that detonates 0.75 s later, refreshing duration on repeat hits.',
      mk2: 'Mk-II Catalyst Surge (Q): Deals 3 instant acid damage within 150 px and primes fresh toxin doses on survivors.'
    },
    'heavy-trooper': {
      id: 'heavy-trooper',
      name: 'Heavy Trooper',
      role: 'Armored Rifleman',
      originPlanet: 'airless-moon',
      image: 'assets/menu/troopers/heavy-trooper.png',
      hp: '4 HP',
      range: '220 px',
      damage: '1 / round',
      cadence: '0.60 s',
      summary: 'Vacuum-sealed 4 HP shock infantry marching at 78% speed to anchor exposed lunar corridors.',
      mk2: 'Mk-II Bulwark Stance (Q): Recovers +1 HP, shields nearby allies (75 px), and slams enemies within 50 px (2 dmg).'
    },
    'drone-operator': {
      id: 'drone-operator',
      name: 'Drone Operator',
      role: 'Drone Controller',
      originPlanet: 'airless-moon',
      image: 'assets/menu/troopers/drone-operator.png',
      hp: '2 HP (+2 HP Drone)',
      range: '245 px + 180 px drone',
      damage: '1 + 1 drone rifle',
      cadence: '0.38 s burst',
      summary: 'Deploys with an autonomous 2 HP ground combat drone leashed within 180 px that adds flanking rifle fire.',
      mk2: 'Mk-II Overclock Swarm (Q): Grants the drone a bio-shield + 35% speed for 5 s and fires 3 empowered rounds (2 dmg).'
    },
    'jetpack-infantry': {
      id: 'jetpack-infantry',
      name: 'Jetpack Infantry',
      role: 'Leap Raider',
      originPlanet: 'airless-moon',
      featuredPlanets: ['airless-moon', 'floating-habitats'],
      image: 'assets/menu/troopers/jetpack-infantry.png',
      hp: '2 HP',
      range: '185 px SMG + 120 px Leap',
      damage: '2 × 1 SMG burst',
      cadence: '0.32 s burst / 2.8 s leap',
      summary: 'High-speed 40 px/s flanker firing twin SMG bursts and vaulting 120 px over obstacles every 2.8 s.',
      mk2: 'Mk-II Overboost Leap (Q): Vaults 140 px and slams down in a 36 px shockwave (2 dmg + 1.5 s stun).'
    },
    'mobile-skirmisher': {
      id: 'mobile-skirmisher',
      name: 'Mobile Skirmisher',
      role: 'Run-and-Gun Scout',
      originPlanet: 'floating-habitats',
      image: 'assets/menu/troopers/mobile-skirmisher.png',
      hp: '2 HP',
      range: '185 px',
      damage: '1 / round',
      cadence: '0.55 s (while moving)',
      summary: 'Sky-platform flanker that fires its light rifle while moving across narrow bridges without pausing.',
      mk2: 'Mk-II Strafe Dash (Q): Sidesteps cleanly up to 64 px and fires a twin 2-damage burst.'
    },
    'platform-defender': {
      id: 'platform-defender',
      name: 'Platform Defender',
      role: 'Siege Marksman',
      originPlanet: 'floating-habitats',
      image: 'assets/menu/troopers/platform-defender.png',
      hp: '2 HP',
      range: '300 px',
      damage: '2 / round',
      cadence: '0.6 s deploy / 1.1 s shot',
      summary: 'Braces on station walkways in 0.6 s to deliver high-impact 2-damage shots across 300 px sky gaps.',
      mk2: 'Mk-II Siege Lock (Q): Instantly locks brace and fires a 320 px 4-damage round that grounds Sky Sovereign.'
    },
    'incendiary-trooper': {
      id: 'incendiary-trooper',
      name: 'Incendiary Trooper',
      role: 'Napalm Pyrotech',
      originPlanet: 'abandoned',
      image: 'assets/menu/troopers/incendiary-trooper.png',
      hp: '2 HP',
      range: '155 px (45° cone)',
      damage: '1 / flame pulse',
      cadence: '0.18 s pulse / 1.3 s cool',
      summary: 'Torches advancing ash-waste packs with rapid 0.18 s flame pulses across a 45° close-range cone.',
      mk2: 'Mk-II Napalm Sweep (Q): Unleashes a wide 160 px thermite wave (3 dmg) that melts Ash Warden carapace.'
    },
    'recovery-trooper': {
      id: 'recovery-trooper',
      name: 'Recovery Trooper',
      role: 'Field Mechanic',
      originPlanet: 'abandoned',
      image: 'assets/menu/troopers/recovery-trooper.png',
      hp: '2 HP',
      range: '245 px (65 px kit)',
      damage: '1 rifle · 4× +1 HP kits',
      cadence: '0.6 s stationary repair',
      summary: 'Carries four repair kits to restore 1 HP to injured Robots, Tanks, Crawlers, or multi-HP Specialists within 65 px.',
      mk2: 'Mk-II Field Overhaul (Q): Emits a 100 px bio-shield + heavy repair pulse and resets weapon cooldown.'
    },
    'mine-layer': {
      id: 'mine-layer',
      name: 'Mine-Layer',
      role: 'Explosive Trapster',
      originPlanet: 'orbital-scrapyard',
      image: 'assets/menu/troopers/mine-layer.png',
      hp: '2 HP',
      range: '245 px rifle / 32 px mine',
      damage: '3 mine / 1 rifle',
      cadence: '1.0 s arm (6 mines)',
      summary: 'Deploys up to six enemy-only proximity mines along derelict hull chokepoints for 3-damage corridor blasts.',
      mk2: 'Mk-II Breaching Cluster (Q): Detonates a 52 px cluster charge (3 dmg) that cracks Void Hull Behemoth plating.'
    },
    breacher: {
      id: 'breacher',
      name: 'Breacher',
      role: 'Close-Quarters Breacher',
      originPlanet: 'orbital-scrapyard',
      image: 'assets/menu/troopers/breacher.png',
      hp: '3 HP',
      range: '130 px',
      damage: '4 / impact',
      cadence: '1.40 s reload',
      summary: 'Point-blank boarding specialist firing devastating 4-damage slugs at 130 px to punch open hull bottlenecks.',
      mk2: 'Mk-II Hull-Crack Blast (Q): Fires a 4-damage close-range blast (140 px) that shatters boss hull armor.'
    }
  });

  const ENEMY_DOSSIERS = Object.freeze({
    'brace-beetle': {
      id: 'brace-beetle',
      name: 'Brace Beetle',
      role: 'Armored Phalanx',
      image: 'assets/menu/enemies/brace-beetle.png',
      hp: '8 HP',
      range: '15 px melee (210 px aggro)',
      damage: '1 / strike',
      cadence: '1.6 s brace / 2.4 s recovery',
      threat: 'HIGH',
      summary: 'Heavy bronze-plated frontline beetle that locks an interlocking ±60° frontal shield for 1.6 s on contact, absorbing non-piercing forward fire.',
      counterplay: 'Flank from sides or rear, strike during the 2.4 s recovery window, or pierce straight through with Cryo-Rail / Siege Piercer.'
    },
    'signal-moth': {
      id: 'signal-moth',
      name: 'Signal Moth',
      role: 'Swarm Coordinator',
      image: 'assets/menu/enemies/signal-moth.png',
      hp: '5 HP',
      range: '130 px rally pulse',
      damage: '0 (Pack Rally)',
      cadence: '5.5 s pulse (0.5 s telegraph)',
      threat: 'MEDIUM',
      summary: 'Bioluminescent emerald moth that kites at mid-range and emits a 130 px green rally wave, snapping nearby bugs onto your squad.',
      counterplay: 'Focus it during the 0.5 s telegraph ring or break line of sight behind terrain to cancel the rally pulse.'
    },
    'siege-spitter': {
      id: 'siege-spitter',
      name: 'Siege Spitter',
      role: 'Acid Artillery',
      image: 'assets/menu/enemies/siege-spitter.png',
      hp: '6 HP',
      range: '250 px mortar',
      damage: '1 / acid glob (26 px)',
      cadence: '6.0 s shot / 2.0 s windup',
      threat: 'HIGH',
      summary: 'Swollen toxic-lime artillery bug that lobs high-arcing acid globs onto marked 28 px target circles every 6.0 s.',
      counterplay: 'Sidestep clear of the dashed amber impact circle during the 2.0 s flight windup; airborne globs resolve even if it falls.'
    },
    'tether-hunter': {
      id: 'tether-hunter',
      name: 'Tether Hunter',
      role: 'Snare Stalker',
      image: 'assets/menu/enemies/tether-hunter.png',
      hp: '5 HP',
      range: '165 px tether',
      damage: 'Pulls target (72 px/s) + 55% slow · 1.8 s',
      cadence: '1.1 s lock windup',
      threat: 'HIGH',
      summary: 'Dark-violet mantis-arachnid that projects a magenta bio-electric tether within 165 px, reeling latched troopers inward while slowing them by 55% for 1.8 s.',
      counterplay: 'Break sight during the 1.1 s dashed tether windup or focus down the hunter immediately to snap the pull and slow.'
    },
    'brood-courier': {
      id: 'brood-courier',
      name: 'Brood Courier',
      role: 'Egg Carrier',
      image: 'assets/menu/enemies/brood-courier.png',
      hp: '9 HP',
      range: 'Pad Patrol',
      damage: 'Unloads 2 bugs (3 eggs max)',
      cadence: '1.6 s unload telegraph',
      threat: 'HIGH',
      summary: 'Armored ochre carrier scuttling between drop pads to hatch up to 3 finite ground-bug eggs after a 1.6 s golden telegraph.',
      counterplay: 'Intercept it between pads or during its golden egg-sac pulse; killing the courier destroys all unhatched eggs.'
    },
    'echo-decoy': {
      id: 'echo-decoy',
      name: 'Echo Decoy',
      role: 'Holo Prism Skirmisher',
      image: 'assets/menu/enemies/echo-decoy.png',
      hp: '5 HP (1 HP decoys)',
      range: '45 px projection',
      damage: '0 (Hologram Decoy)',
      cadence: '4.5 s split (max 2 decoys)',
      threat: 'MEDIUM',
      summary: 'Crystalline indigo prism bug that projects up to two translucent 1 HP hologram decoys within 45 px to draw squad fire.',
      counterplay: 'Ignore dashed cyan ghost projections and focus the solid indigo core—destroying the core dissolves all decoys instantly.'
    },
    'desert-worm': {
      id: 'desert-worm',
      name: 'Desert Worm',
      role: 'Subterranean Charger',
      image: 'assets/menu/enemies/desert-worm.png',
      hp: '16 HP',
      range: '260 px charge (180 px trigger)',
      damage: '2 / charge',
      cadence: '1.2 s warning / 1.5 s recovery',
      threat: 'EXTREME',
      summary: 'Sand-burrowing predator that remains immune underground until aligning a cardinal lane within 180 px for a 260 px charge.',
      counterplay: 'Sidestep perpendicular to the gold warning lane during the 1.2 s surface telegraph and focus fire during its 1.5 s recovery.'
    },
    redbug: {
      id: 'redbug',
      name: 'Red Krate Bug',
      role: 'Elite Swarm Skirmisher',
      image: 'assets/menu/enemies/redbug.png',
      hp: '5 HP',
      range: '200 px sight',
      damage: '1 / spit or melee',
      cadence: '2.6–4.2 s spit',
      threat: 'MEDIUM',
      summary: 'Red-banded Krate variant (10% spawn chance) with fixed 5 HP across difficulties and extended 200 px spotting range.',
      counterplay: 'Prioritize red-banded bugs before they outrange standard infantry sight or evolve at alien growplants.'
    }
  });

  const CORE_TROOPER_IDS = new Set(['commander', 'soldier', 'commando', 'tank', 'robot']);

  const CUSTOM_TROOP_ARRAY_MAP = Object.freeze([
    ['snipers', 'snow-sniper'],
    ['gunners', 'winter-gunner'],
    ['shields', 'shield-trooper'],
    ['lasers', 'laser-cannon'],
    ['suppressors', 'suppressor'],
    ['grenadiers', 'grenadier'],
    ['riveters', 'heavy-riveter'],
    ['technicians', 'arc-technician'],
    ['demolitions', 'demolition-trooper'],
    ['skirmishers', 'mobile-skirmisher'],
    ['platformDefenders', 'platform-defender'],
    ['heavies', 'heavy-trooper'],
    ['droneOperators', 'drone-operator'],
    ['trackers', 'tracker'],
    ['chemicals', 'chemical-trooper'],
    ['incendiaries', 'incendiary-trooper'],
    ['mineLayers', 'mine-layer'],
    ['breachers', 'breacher'],
    ['recoveryTroopers', 'recovery-trooper'],
    ['coolers', 'cooling-trooper'],
    ['weaponSpecialists', 'weapon-specialist'],
    ['bountyHunters', 'bounty-hunter'],
    ['recons', 'recon'],
    ['medics', 'field-medic'],
    ['flamers', 'flamethrower-trooper'],
    ['jetpacks', 'jetpack-infantry'],
    ['ambushers', 'corner-ambusher'],
    ['scouts', 'rider-scout'],
    ['mechanics', 'field-mechanic']
  ]);

  function getTrooper(id) {
    return TROOPER_DOSSIERS[id] || null;
  }

  function getPlanetTroopers(planetId) {
    const planet = getPlanet(planetId);
    const specialists = [];
    const core = [];
    for (const id of planet.roster || []) {
      const t = getTrooper(id);
      if (!t) continue;
      if (CORE_TROOPER_IDS.has(id)) core.push(t);
      else specialists.push(t);
    }
    return { specialists, core };
  }

  function getMissionTroopers(missionId, opts = {}) {
    const theme = getMissionTheme(missionId, opts);
    const planet = theme.planet;
    const planetTroopers = getPlanetTroopers(planet.id);
    if (theme.kind === 'original') {
      return {
        specialists: [],
        core: planetTroopers.core,
        veterans: new Set()
      };
    }

    const diff = opts.difficulty || 'normal';
    const custom = opts.customMission ||
      (typeof window !== 'undefined' && (window.TriumphCustomMissions?.resolve(theme.id, diff) || window.TriumphCustomMissions?.get(theme.id))) ||
      null;

    const specialistIds = [];
    const veteranIds = new Set();
    const pushSpec = id => {
      if (id && TROOPER_DOSSIERS[id] && !CORE_TROOPER_IDS.has(id) && !specialistIds.includes(id)) {
        specialistIds.push(id);
      }
    };

    if (custom) {
      for (const [key, id] of CUSTOM_TROOP_ARRAY_MAP) {
        if (Array.isArray(custom[key]) && custom[key].length > 0) pushSpec(id);
      }
      if ((typeof custom.guards === 'number' && custom.guards > 0) || (Array.isArray(custom.guardPoints) && custom.guardPoints.length > 0)) {
        pushSpec('dune-guard');
      }
      if (Array.isArray(custom.crawlers) && custom.crawlers.length > 0) {
        pushSpec('rider-scout');
        pushSpec('dune-guard');
        pushSpec('field-mechanic');
      }
      for (const extraId of custom.extraRoster || []) pushSpec(extraId);
      for (const vetId of custom.veteranStart || []) {
        pushSpec(vetId);
        veteranIds.add(vetId);
      }
    }

    for (const v of theme.veterans || []) {
      if (v?.type) {
        pushSpec(v.type);
        veteranIds.add(v.type);
      }
    }

    if (!specialistIds.length) {
      for (const sp of planetTroopers.specialists) pushSpec(sp.id);
    }

    const coreIds = [];
    const pushCore = id => {
      if (id && TROOPER_DOSSIERS[id] && CORE_TROOPER_IDS.has(id) && !coreIds.includes(id)) {
        coreIds.push(id);
      }
    };
    if (custom?.commanders?.length) pushCore('commander');
    if (custom?.soldiers?.length) pushCore('soldier');
    if (custom?.commandos?.length) pushCore('commando');
    if (custom?.robots?.length) pushCore('robot');
    if (custom?.support?.some(sp => sp.type === 'tank')) pushCore('tank');
    for (const c of planetTroopers.core) pushCore(c.id);

    return {
      specialists: specialistIds.map(id => TROOPER_DOSSIERS[id]),
      core: coreIds.map(id => TROOPER_DOSSIERS[id]),
      veterans: veteranIds
    };
  }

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

  const CUSTOM_TACTICAL_META = Object.freeze({
    'custom-snow-whiteout-signal': {
      sector: 'CRYON // SECTOR 01-N // WHITEOUT RELAY',
      badges: ['PLASMA CANNON', 'CRYO RIDGE', 'DETOUR PICKUPS'],
      tips: 'Mount the west-apron plasma cannon (250,385) to cover extractions. Skirt north cryo slicks via the safe northern rim or detour south for grenade/flame pickups and enemy-only drum killboxes.'
    },
    'custom-snow-glacier-fork-m2': {
      sector: 'CRYON // SECTOR 02-R // POLAR RESEARCH COMPOUND',
      badges: ['AIRLOCK 427', 'WALL 301', 'VAULT LASER GATE', 'TELEPAD FLANK'],
      tips: 'Breach airlock 427 or shatter south wall 301, trample Bio-Lab growplants, and flip sec-override to drop the East Vault laser gate. Use Armory-to-Vault telepads to flank Brace Beetles and the Brood Courier; press Q for Mk-II Cryo-Rail & Frost Suppression.'
    },
    'custom-snow-ice-teeth-m3': {
      sector: 'CRYON // SECTOR 03-X // GLACIER CRYO-CITADEL',
      badges: ['2 BAILEY CANNONS', 'CITADEL GATE', 'SNIPER PERCH TELEPAD'],
      tips: 'Hold the Outer Bailey with two plasma cannons, flip citadel-gate in the North Bastion (or shatter wall 301) to open the Sanctum, and telepad a Snow Sniper onto the south perch to shatter Cryo Matriarch carapace with Mk-II Cryo-Rail (Q).'
    },
    'custom-volcanic-forge-strike': {
      sector: 'IGNIS // SECTOR 01-C // CALDERA OUTPOST FORGE',
      badges: ['CENTER SIEGE', 'POWER TURRET', 'CHAINED WALL 301'],
      tips: 'Hold inside the central steel refinery, push North to energize the plaza auto-turret at forge-pressure-alpha, and chain the drum beside wall 301 to breach the East Cooling Vault.'
    },
    'custom-volcanic-fissure-bridges-m2': {
      sector: 'IGNIS // SECTOR 02-M // SMELTER CATACOMBS',
      badges: ['SPLIT INSERTION', 'ENERGY BRIDGE', 'AUTO-TURRET'],
      tips: 'Rally Alpha in NW CQB smelters to activate fissure-west and extend the Central Energy Bridge while Beta clears the SW gorge; reunite to storm the East Core Citadel.'
    },
    'custom-volcanic-quarry-trident-m3': {
      sector: 'IGNIS // SECTOR 03-X // OBSIDIAN SANCTUM',
      badges: ['SOUTH->NORTH CLIMB', '2 CANNONS', 'FLANK TELEPAD'],
      tips: 'Advance north out of the Mining Bunker past twin Plasma Cannons, drop obsidian-gate (or flank via the east telepad), and quench Magma Colossus slams with Cryo-Domes & Cluster Magma.'
    },
    'custom-jungle-canopy-recon': {
      sector: 'VERDANTIA // SECTOR 01-R // OVERGROWN STATION',
      badges: ['SW->NE RAID', 'GROWPLANT CONTEST', 'SURVIVOR EXTRACT'],
      tips: 'Push diagonally SW->NE through the breached Bio-Dome while trampling growplants, acquire the NE survivor team, blast the south wall-and-canister shortcut (301), and extract at SW Helipad.'
    },
    'custom-jungle-ruin-spiral-m2': {
      sector: 'VERDANTIA // SECTOR 02-Z // SUNKEN ZIGGURAT VAULT',
      badges: ['U-TURN HEIST', 'ALARM REVERSAL', 'TELEPAD FLANK'],
      tips: 'Sweep West->North->East across sandstone stairs to flip spiral-outer, breach the Sanctuary laser gate, and trigger spiral-core Alarm Reversal to unlock the direct South Escape bulkhead.'
    },
    'custom-jungle-three-clearings-m3': {
      sector: 'VERDANTIA // SECTOR 03-X // CANOPY BIO-LAB & GLADE',
      badges: ['CQB->GLADE', 'POWER TURRET', 'GROWPLANT RACE'],
      tips: 'Clear North CQB laboratories, flip glade-lock to drop the laser gate & activate the glade plasma auto-turret, and defeat Apex Canopy Weaver among the South monolith pillars.'
    }
  });

  function buildObjectiveBadges(custom) {
    if (!custom) return ['CUSTOM OP'];
    const o = custom.objective || {};
    const out = [];
    if (o.defeatBoss) out.push('DEFEAT BOSS');
    if (o.activate?.length) out.push(`ACTIVATE ${o.activate.length} RELAY${o.activate.length > 1 ? 'S' : ''}`);
    if (o.bossGateTerminal) out.push('GATE TERMINAL');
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
    const customMeta = CUSTOM_TACTICAL_META[id] || null;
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
      sector: customMeta?.sector || `${planet.name.toUpperCase()} // ${planet.classification}`,
      planet,
      accent,
      accentSoft,
      art: planet.art,
      threat: isBoss ? 5 : isM2 ? Math.min(5, Math.max(3, planet.threat)) : Math.max(2, planet.threat - 1),
      badges: [...buildObjectiveBadges(custom), ...(customMeta?.badges || [])],
      tips: customMeta?.tips || (boss ? boss.counterplay : veterans.length ? `Press Q to trigger ${veterans.map(v => v.label).join(' / ')}.` : planet.description),
      veterans,
      boss,
      customEnemies,
      brief: custom?.brief || planet.description,
      terrainId: custom?.terrainId || null,
      baseMapIndex: custom?.baseMapIndex ?? null
    };
  }

  function getEnemy(id) {
    return ENEMY_DOSSIERS[id] || null;
  }

  function getMissionEnemies(missionId, opts = {}) {
    const theme = getMissionTheme(missionId, opts);
    const ids = [];
    const push = id => {
      if (id && ENEMY_DOSSIERS[id] && !ids.includes(id)) ids.push(id);
    };
    if (theme.kind === 'original') {
      push('redbug');
      return ids.map(id => ENEMY_DOSSIERS[id]);
    }
    const custom = opts.customMission ||
      (typeof window !== 'undefined' && window.TriumphCustomMissions?.get(theme.id)) ||
      null;
    for (const ce of custom?.customEnemies || []) push(ce?.type);
    if ((custom?.worms?.length || 0) > 0 || theme.id.includes('beneath-dunes')) {
      push('desert-worm');
    }
    return ids.map(id => ENEMY_DOSSIERS[id]);
  }

  function getPlanetEnemies(planetId) {
    const planet = getPlanet(planetId);
    const seen = new Set();
    const out = [];
    for (const mid of planet.missions || []) {
      for (const enemy of getMissionEnemies(mid)) {
        if (!seen.has(enemy.id)) {
          seen.add(enemy.id);
          out.push(enemy);
        }
      }
    }
    return out;
  }

  function getNextMissionId(missionId) {
    const id = String(missionId ?? '');
    if (id === '8') return null;
    const planet = getPlanetForMission(id);
    if (!planet || !Array.isArray(planet.missions)) return null;
    const idx = planet.missions.indexOf(id);
    if (idx >= 0 && idx + 1 < planet.missions.length) {
      return planet.missions[idx + 1];
    }
    return null;
  }

  return Object.freeze({
    ORIGINAL_MISSION_META,
    BOSS_DOSSIERS,
    TROOPER_DOSSIERS,
    ENEMY_DOSSIERS,
    PLANETS,
    ABILITY_LABELS,
    getPlanet,
    getPlanetForMission,
    getNextMissionId,
    getMissionTheme,
    getTrooper,
    getEnemy,
    getPlanetTroopers,
    getMissionTroopers,
    getMissionEnemies,
    getPlanetEnemies
  });
})();
