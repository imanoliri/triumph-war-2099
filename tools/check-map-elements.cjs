'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs'), assert = require('node:assert/strict');

const mapElementsSrc = fs.readFileSync('src/map-elements.js', 'utf8');
assert(!mapElementsSrc.includes('document.'), 'src/map-elements.js must not reference document.');
assert(!mapElementsSrc.includes('Math.random('), 'src/map-elements.js must not call Math.random(');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const box = new Function('require', 'module', '__dirname', source + '\nreturn {sandbox,elements,handlers};')(require, {}, __dirname);
const w = box.sandbox.window, api = w.triumph;
const origResolve = w.TriumphCustomMissions.resolve;

function spyCtx() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => { calls.push(['call', k, ...args]); }),
    set: (o, k, v) => { calls.push(['set', k, v]); o[k] = v; return true; }
  });
  return { ctx, calls };
}

// 1. Baseline missions & untouched custom missions must stay intact and emit 0 draw calls from TriumphMapElements.draw.
for (const m of [1, 7]) {
  api.loadMission(m);
  const f = w.__fixture(), s = f.state;
  const spy = spyCtx();
  w.TriumphMapElements.draw(spy.ctx, s, { sprite: () => true });
  assert.equal(spy.calls.length, 0, 'Original mission ' + m + ' must emit 0 TriumphMapElements draw calls');
}

api.loadCustomMission('custom-desert-beneath-dunes');
{
  const s = w.__fixture().state;
  assert.equal(s.doors.length, 0);
  assert.equal(s.props.length, 0);
  assert.equal(s.cannons.length, 0);
  assert.equal(s.flowers.length, 0);
  assert.equal(s.crystal, null);
  assert.equal(s.laserGates.length, 0);
  assert.equal(s.telepads.length, 0);
  assert.equal(s.floorHazards.length, 0);
  const spy = spyCtx();
  w.TriumphMapElements.draw(spy.ctx, s, { sprite: () => true });
  assert.equal(spy.calls.length, 0, 'Untouched custom mission emits 0 TriumphMapElements draw calls');
}

api.loadCustomMission('custom-flash-silent-return');
{
  const s = w.__fixture().state;
  assert(s.doors.some(d => d.object === 252 && d.locked), 'Silent Return retains original locked door 252');
  assert.equal(s.laserGates.length, 0);
  assert.equal(s.telepads.length, 0);
  assert.equal(s.floorHazards.length, 0);
}

// 2. Register a comprehensive custom mission exercising every unlocked existing element and all 3 new mechanics.
let activeSpec = null;
w.TriumphCustomMissions = {
  ...w.TriumphCustomMissions,
  resolve: (id, diff) => (id === 'custom-toolkit-smoke' ? activeSpec : origResolve(id, diff))
};

function makeBaseSpec(overrides = {}) {
  return {
    id: 'custom-toolkit-smoke',
    name: 'Toolkit Smoke',
    role: 'assault',
    baseMapIndex: 7,
    fixtureMission: 2,
    environment: 'Capital',
    worldRoster: ['soldier', 'commando', 'winter-gunner', 'snow-sniper'],
    terrainId: 'split-ridge',
    commanders: [[80, 300], [80, 340], [80, 380], [80, 420]],
    soldiers: [[120, 300], [120, 340]],
    gunners: [[120, 380]],
    snipers: [[120, 420]],
    commandos: [],
    robots: [],
    terminals: [
      { object: 253, x: 180, y: 200, key: 'door-term', unlocksDoors: ['vault-door'] },
      { object: 257, x: 180, y: 260, key: 'gate-term' },
      { object: 257, x: 180, y: 320, key: 'slag-term' }
    ],
    doors: [
      { key: 'vault-door', x: 300, y: 200, locked: true, durability: 4 },
      { key: 'linked-door', x: 300, y: 260, locked: true, terminalKey: 'gate-term' }
    ],
    props: [
      { kind: 'wall', x: 350, y: 300 },
      { kind: 'drum', x: 520, y: 300 },
      { kind: 'canister', x: 550, y: 300 }
    ],
    cannons: [{ x: 240, y: 460 }],
    flowers: [[600, 140], { x: 640, y: 140, object: 108 }],
    crystal: { x: 200, y: 560, hp: 5 },
    support: [],
    weapons: [],
    pickups: [
      { type: 'troops', x: 400, y: 120 },
      { type: 'air', x: 430, y: 120 },
      { type: 'tank', x: 460, y: 120 },
      { type: 'blitz', x: 490, y: 120 },
      { type: 'auto', x: 400, y: 160 },
      { type: 'plasma', x: 430, y: 160 },
      { type: 'flame', x: 460, y: 160 },
      { type: 'rapid', x: 490, y: 160 },
      { type: 'grenade', x: 520, y: 160 }
    ],
    laserGates: [
      { key: 'boss-gate', x: 700, y: 280, w: 16, h: 64, terminalKey: 'gate-term', color: '#ff4d6d' }
    ],
    telepads: [
      { id: 'pad-a', x: 220, y: 640, targetId: 'pad-b', radius: 22, cooldown: 2.0 },
      { id: 'pad-b', x: 760, y: 640, targetId: 'pad-a', radius: 22, cooldown: 2.0 }
    ],
    floorHazards: [
      { kind: 'cryo', x: 420, y: 520, radius: 45, slowFactor: 0.58 },
      { kind: 'acid', x: 540, y: 520, radius: 40, damage: 1, interval: 1.8 },
      { kind: 'slag', x: 660, y: 520, radius: 40, damage: 1, interval: 0.5, warningDuration: 1.0, activeDuration: 1.5, cooldownDuration: 1.5, terminalKey: 'slag-term' }
    ],
    nests: [],
    bugs: [],
    waves: [],
    randomPickups: false,
    vents: false,
    objective: {
      purgeGrowplants: true,
      protectCrystal: true,
      bossGateTerminal: 'gate-term'
    },
    brief: 'Toolkit integration check',
    ...overrides
  };
}

function loadSmoke(overrides = {}) {
  activeSpec = makeBaseSpec(overrides);
  api.loadCustomMission('custom-toolkit-smoke');
  const f = w.__fixture(), s = f.state;
  s.mode = 'playing';
  if (api.state().paused) box.elements['#pause'].onclick();
  s.mask = null;
  for (const h of s.humans) {
    h.cool = 0;
  }
  return { f, s };
}

// 3. Verify unlocked existing elements: doors, breakable walls, enemy-only barrels, 16-dir cannons, growplants, crystal, pickups.
{
  const { f, s } = loadSmoke();
  const door1 = s.doors[0], door2 = s.doors[1];
  assert.equal(door1.object, 244);
  assert.equal(door1.w, 30);
  assert.equal(door1.h, 23);
  assert.equal(door1.cx, 300);
  assert.equal(door1.cy, 200);
  assert.equal(door1.x, 300 - w.ORIGINAL.images[594].hx);
  assert.equal(door1.y, 200 - w.ORIGINAL.images[594].hy);
  assert.equal(door1.locked, true);
  assert(f.blocked(door1.cx, door1.cy, true), 'Locked door blocks human routing');

  // Terminal unlock via unlocksDoors (even though door-term is NOT in objective.activate).
  const cmd = s.humans[0];
  cmd.x = s.terminals[0].x;
  cmd.y = s.terminals[0].y;
  assert(f.interact(cmd));
  assert.equal(s.terminals[0].active, true, 'unlocksDoors terminal sets active=true');
  assert.equal(door1.locked, false, 'unlocksDoors unlocks custom door');
  assert(!f.blocked(door1.cx, door1.cy, true), 'Unlocked door permits human routing');
  assert.equal(door2.locked, true, 'Unrelated door remains locked');

  // Alien projectile damages and breaks door with durability.
  for (let i = 0; i < 4; i++) {
    s.bullets.push({ x: door1.x + door1.w / 2, y: door1.y + door1.h / 2, dx: 0, dy: 0, speed: 0, life: 1, team: 'alien', damage: 1 });
    f.update(0.02);
  }
  assert(door1.destroyed && door1.open, 'Alien fire destroys door after durability hits');

  // Breakable wall blocks then unblocks when destroyed.
  const wall = s.props[0], drum = s.props[1], canister = s.props[2];
  assert.equal(wall.wall, true);
  assert.equal(wall.hp, 12);
  assert.equal(wall.object, 301);
  assert.equal(drum.wall, false);
  assert.equal(drum.hp, 4);
  assert.equal(drum.object, 71);
  assert.equal(canister.object, 70);
  assert(f.blocked(wall.left + 4, wall.top + 10), 'Breakable wall blocks before destruction');
  for (let i = 0; i < 12; i++) {
    s.bullets.push({ x: wall.left + 4, y: wall.top + 10, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    f.update(0.02);
  }
  assert(wall.hp <= 0 && wall.destroyed, 'Human bullets destroy breakable wall');
  assert(!f.blocked(wall.left + 4, wall.top + 10), 'Destroyed breakable wall no longer blocks');

  // Enemy-only barrel explosion + chain blast.
  const nearbySoldier = s.humans.find(u => u.type === 'soldier');
  nearbySoldier.x = drum.x + 25;
  nearbySoldier.y = drum.y;
  const hpBeforeBlast = nearbySoldier.hp;
  const bug = { x: drum.x - 25, y: drum.y, team: 'alien', type: 'soldier', alive: true, hp: 6, angle: 0, cool: 10 };
  s.aliens.push(bug);
  for (let i = 0; i < 4; i++) {
    s.bullets.push({ x: drum.x, y: drum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    f.update(0.02);
  }
  assert(drum.destroyed && canister.destroyed, 'Drum explosion chains into nearby canister');
  assert(!bug.alive && bug.hp <= 0, 'Barrel blast kills nearby alien');
  assert.equal(nearbySoldier.hp, hpBeforeBlast, 'Barrel blast & fire preserve enemy-only damage');
  assert(s.fires.length >= 1, 'Barrel blast spawns ground fire');

  // 16-dir cannon mounting & firing.
  const cannon = s.cannons[0];
  assert.equal(cannon.object, 341);
  const gunner = s.humans.find(u => u.type === 'soldier' && u.alive);
  gunner.x = cannon.x;
  gunner.y = cannon.y;
  gunner.order = 0;
  f.selection.clear();
  f.selection.add(gunner);
  f.useOrderTo({ kind: 'cannon', target: cannon, x: cannon.x, y: cannon.y });
  f.useOrderStep(gunner, 0.02);
  assert.equal(cannon.occupant, gunner, 'Soldier mounts custom cannon');
  assert.equal(gunner.weapon, 2);
  const targetBug = { x: cannon.x + 150, y: cannon.y + 62, team: 'alien', type: 'soldier', alive: true, hp: 10, angle: Math.PI, cool: 10 };
  s.aliens = [targetBug];
  gunner.cool = 0;
  s.bullets = [];
  for (let i = 0; i < 40 && !s.bullets.some(b => b.plasma && b.team === 'human'); i++) f.update(0.05);
  assert(s.bullets.some(b => b.plasma && b.team === 'human'), 'Mounted cannon fires plasma shots');

  // Growplants: commander trample + alien evolution + purgeGrowplants objective.
  assert.equal(s.flowers.length, 2);
  assert.equal(f.missionProgress().ready, false, 'Alive growplants block purgeGrowplants completion');
  assert(f.missionProgress().label.includes('growplants'));
  cmd.x = s.flowers[0].x;
  cmd.y = s.flowers[0].y;
  f.update(0.02);
  assert.equal(s.flowers[0].alive, false, 'Commander destroys growplant on contact');
  const evolvingBug = { x: s.flowers[1].x, y: s.flowers[1].y, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: 0, cool: 10 };
  s.aliens = [evolvingBug];
  f.update(0.02);
  assert.equal(s.flowers[1].alive, false, 'Alien consumes second growplant');
  assert.equal(evolvingBug.type, 'queen', 'Growplant evolves alien into queen');

  // Diverse pickups default objects + collection.
  const expectedObjects = { troops: 63, air: 64, tank: 65, blitz: 99, auto: 53, plasma: 54, flame: 55, rapid: 55, grenade: 56 };
  for (const [type, obj] of Object.entries(expectedObjects)) {
    const p = s.pickups.find(item => item.type === type);
    assert(p && p.object === obj, `Pickup ${type} defaults to object ${obj}`);
  }
  const grenadier = s.humans.find(u => u.type === 'soldier' && u.alive && u.cannon === undefined);
  const gBefore = grenadier.grenades;
  assert(f.pickup(grenadier, s.pickups.find(p => p.type === 'grenade')));
  assert.equal(grenadier.grenades, gBefore + 1);
  assert(f.pickup(grenadier, s.pickups.find(p => p.type === 'plasma')));
  assert.equal(grenadier.weapon, 2);
  assert(f.pickup(grenadier, s.pickups.find(p => p.type === 'flame')));
  assert.equal(grenadier.weapon, 1);
}

// 4. Verify laserGate + bossGateTerminal + linked door + crystal defeat.
{
  const { f, s } = loadSmoke();
  const gate = s.laserGates[0];
  assert.equal(gate.active, true);
  assert(w.TriumphMapElements.blocksPoint(s, gate.x + 8, gate.y + 32));
  assert(f.blocked(gate.x + 8, gate.y + 32), 'Active laserGate blocks movement/sight');
  assert.equal(w.TriumphMapElements.revision(s), '1');
  assert(!w.TriumphNavigation.reachable({ x: 660, y: 312 }, { x: 740, y: 312 }, x => (x < 680 || x > 730) ? false : f.blocked(x, 312), 'test'), 'Blocked gate denies local span');

  // Test real route blocked across a vertical laser wall separating left and right halves.
  s.laserGates.push({ key: 'wall-gate', x: 500, y: 36, w: 16, h: 732, terminalKey: 'gate-term', active: true, color: '#ff4d6d' });
  assert.equal(w.TriumphMapElements.revision(s), '11');
  assert(!w.TriumphNavigation.reachable({ x: 450, y: 300 }, { x: 550, y: 300 }, f.blocked, 'rev-11'));

  const cmd = s.humans[0];
  cmd.x = s.terminals[1].x;
  cmd.y = s.terminals[1].y;
  assert(f.interact(cmd));
  assert.equal(s.terminals[1].active, true, 'bossGateTerminal / laserGate terminal sets active=true');
  assert.equal(s.doors[1].locked, false, 'd.terminalKey unlocks linked door');
  assert.equal(gate.active, false, 'Laser gate deactivates on terminal interaction');
  assert.equal(w.TriumphMapElements.revision(s), '00');
  assert(!f.blocked(gate.x + 8, gate.y + 32), 'Deactivated laserGate no longer blocks');
  assert(w.TriumphNavigation.reachable({ x: 450, y: 300 }, { x: 550, y: 300 }, f.blocked, 'rev-00'), 'Deactivated laserGate opens navigation immediately');

  // Crystal objective & defeat.
  assert.equal(s.crystal.hp, 5);
  assert.equal(s.crystal.object, 547);
  assert.equal(s.crystal.recovered, false);
  for (const h of s.humans) { h.x = 950; h.y = 700; h.external = { until: 1e6 }; }
  s.aliens = [{ x: s.crystal.x + 5, y: s.crystal.y, team: 'alien', type: 'soldier', alive: true, hp: 20, angle: Math.PI, cool: 0 }];
  s.crystal.hp = 1;
  for (let i = 0; i < 40 && s.crystal.hp > 0; i++) f.update(0.1);
  assert(s.crystal.hp <= 0, 'Alien destroys crystal');
  assert.equal(f.missionProgress().crystalLost, true);
  assert.equal(f.missionProgress().ready, false);
  assert.equal(s.mode, 'defeat', 'Destroyed protectCrystal triggers immediate defeat');
}

// 5. Verify paired telepads: NO passive auto-warp, explicit double-click/useOrderTo warp, multi-unit sequential entry, cooldown, pad recycle, blocked fallback, and exclusions.
{
  const { f, s } = loadSmoke();
  const [padA, padB] = s.telepads;
  assert(w.TriumphMapElements.isInteractiveTelepad(padA), 'isInteractiveTelepad recognizes paired pad');
  assert(!w.TriumphMapElements.isInteractiveTelepad(null), 'isInteractiveTelepad rejects null');
  const walker = s.humans.find(u => u.type === 'soldier');
  // Excluded unit types on ready padA must NOT warp (neither passively nor via useTelepad).
  const airUnit = { x: padA.x, y: padA.y, team: 'human', type: 'air', alive: true, hp: 5 };
  const crawler = { x: padA.x, y: padA.y, team: 'human', type: 'convoy-crawler', alive: true, hp: 6, route: [], routeIndex: 0 };
  const drone = { x: padA.x, y: padA.y, team: 'human', type: 'combat-drone', alive: true, hp: 2 };
  const mounted = s.humans.filter(u => u.type === 'soldier')[1];
  s.cannons[0].x = padA.x;
  s.cannons[0].y = padA.y;
  mounted.x = padA.x;
  mounted.y = padA.y;
  mounted.cannon = 0;
  s.cannons[0].occupant = mounted;
  s.humans.push(airUnit, crawler, drone);

  f.update(0.02);
  assert.equal(w.TriumphMapElements.useTelepad(s, airUnit, padA, { blocked: f.blocked }), false);
  assert.equal(w.TriumphMapElements.useTelepad(s, crawler, padA, { blocked: f.blocked }), false);
  assert.equal(w.TriumphMapElements.useTelepad(s, drone, padA, { blocked: f.blocked }), false);
  assert.equal(w.TriumphMapElements.useTelepad(s, mounted, padA, { blocked: f.blocked }), false);
  assert.equal(airUnit.x, padA.x, 'Air unit excluded from telepad');
  assert.equal(crawler.x, padA.x, 'Convoy crawler excluded from telepad');
  assert.equal(drone.x, padA.x, 'Combat drone excluded from telepad');
  assert.equal(mounted.x, padA.x, 'Cannon-mounted soldier excluded from telepad');

  // Walking onto or standing on padA passively must NOT auto-warp.
  s.humans = s.humans.filter(u => u !== airUnit && u !== crawler && u !== drone);
  walker.order = 3;
  walker.anchor = { x: padA.x, y: padA.y };
  walker.x = padA.x;
  walker.y = padA.y;
  f.update(0.2);
  assert(Math.hypot(walker.x - padA.x, walker.y - padA.y) < 15 && Math.hypot(walker.x - padB.x, walker.y - padB.y) > 400, 'Passive proximity onto telepad does NOT auto-warp');

  // usableAt finds interactive paired telepad; double-click/useOrderTo with squad gives per-unit jobs & sequential warp.
  const usable = f.usableAt({ x: padA.x + 5, y: padA.y - 3 });
  assert(usable && usable.kind === 'telepad' && usable.target === padA, 'usableAt detects paired telepad');
  const gunner = s.humans.find(u => u.type === 'winter-gunner');
  const sniper = s.humans.find(u => u.type === 'snow-sniper');
  gunner.x = padA.x - 6; gunner.y = padA.y;
  sniper.x = padA.x + 6; sniper.y = padA.y;
  f.selection.clear();
  f.selection.add(walker);
  f.selection.add(gunner);
  f.selection.add(sniper);
  f.useOrderTo(usable);
  assert(walker.useOrder && gunner.useOrder && sniper.useOrder, 'All selected ground humans receive telepad useOrder');
  assert.notEqual(walker.useOrder, gunner.useOrder, 'Each selected unit receives its own telepad job copy');

  // First tick warps one unit immediately, others wait in place during 0.4s pad recycle delay.
  f.update(0.02);
  const warped1 = [walker, gunner, sniper].filter(u => Math.hypot(u.x - padB.x, u.y - padB.y) < 1);
  assert.equal(warped1.length, 1, 'First unit warps immediately while others wait for 0.4s pad recycle');
  const firstWarped = warped1[0];
  assert(firstWarped.teleportCooldownUntil > s.t + 1.5, 'Unit cooldown applied');
  f.update(0.2);
  assert.equal([walker, gunner, sniper].filter(u => Math.hypot(u.x - padB.x, u.y - padB.y) < 1).length, 1, 'Pad recycle prevents warp before 0.4s');
  for (let i = 0; i < 60; i++) f.update(0.05);
  assert.equal([walker, gunner, sniper].filter(u => Math.hypot(u.x - padB.x, u.y - padB.y) < 20).length, 3, 'All 3 squad members sequentially warp through conduit');

  // Verify no auto-bounce-back after cooldown expires, then return warp on explicit useOrderTo.
  s.t += 2.5;
  f.update(0.04);
  assert(Math.hypot(walker.x - padB.x, walker.y - padB.y) < 25, 'Unit does NOT auto-bounce back after cooldown expires');
  walker.x = padB.x;
  walker.y = padB.y;
  f.selection.clear();
  f.selection.add(walker);
  f.useOrderTo({ kind: 'telepad', target: padB, x: padB.x, y: padB.y });
  f.update(0.02);
  assert.equal(walker.x, padA.x, 'Explicit useOrderTo warps unit back once cooldown expires');

  // Blocked target fallback within 14px.
  s.rocks.push({ x: padB.x - 4, y: padB.y - 4, w: 8, h: 8 });
  s.t += 3.0;
  walker.x = padA.x;
  walker.y = padA.y;
  f.useOrderTo({ kind: 'telepad', target: padA, x: padA.x, y: padA.y });
  f.update(0.02);
  assert(Math.hypot(walker.x - padB.x, walker.y - padB.y) <= 14.01, 'Fallback places unit within 14px of blocked target');
  assert(!f.blocked(walker.x, walker.y), 'Fallback spot is unblocked');
}

// 6. Verify floorHazards: cryo (0.58 / 0.85 for snow specialists / 1.0 airborne), acid (1.8s interval, resets outside), slag (cycle + terminal disarm).
{
  const { f, s } = loadSmoke();
  const [cryo, acid, slag] = s.floorHazards;

  // Cryo slow.
  const regular = s.humans.find(u => u.type === 'soldier');
  const winter = s.humans.find(u => u.type === 'winter-gunner');
  const sniper = s.humans.find(u => u.type === 'snow-sniper');
  const airUnit = { x: cryo.x, y: cryo.y, team: 'human', type: 'air', alive: true, hp: 5 };
  const leapJet = { x: cryo.x, y: cryo.y, team: 'human', type: 'jetpack-infantry', alive: true, hp: 2, jetpack: { leap: {} } };
  for (const u of [regular, winter, sniper]) { u.x = cryo.x; u.y = cryo.y; }
  assert(Math.abs(w.TriumphMapElements.speedMultiplier(s, regular) - 0.58) < 1e-6, 'Regular human slowed to 0.58x in cryo');
  assert(Math.abs(w.TriumphMapElements.speedMultiplier(s, winter) - 0.85) < 1e-6, 'Winter gunner resists cryo to 0.85x');
  assert(Math.abs(w.TriumphMapElements.speedMultiplier(s, sniper) - 0.85) < 1e-6, 'Snow sniper resists cryo to 0.85x');
  assert.equal(w.TriumphMapElements.speedMultiplier(s, airUnit), 1, 'Airborne unit immune to cryo');
  assert.equal(w.TriumphMapElements.speedMultiplier(s, leapJet), 1, 'Leaping jetpack immune to cryo');

  // Verify actual move() displacement reflects cryo multiplier.
  const startX = regular.x;
  f.move(regular, 1, 0, 1, 100);
  assert(Math.abs((regular.x - startX) - 58) < 1e-4, 'Actual move() applies cryo speedMultiplier');

  // Acid periodic damage to ground humans and ground aliens, immune airborne, resets outside.
  const acidVictim = s.humans.find(u => u.type === 'soldier' && u !== regular);
  acidVictim.hp = 3;
  acidVictim.x = acid.x;
  acidVictim.y = acid.y;
  const acidBug = { x: acid.x + 5, y: acid.y, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: Math.PI, cool: 10 };
  const acidAir = { x: acid.x, y: acid.y, team: 'human', type: 'air', alive: true, hp: 5 };
  s.aliens = [acidBug];
  s.humans.push(acidAir);
  f.update(1.0);
  assert.equal(acidVictim.hp, 3, 'No acid tick before interval');
  assert.equal(acidBug.hp, 4);
  f.update(0.85);
  assert.equal(acidVictim.hp, 2, 'Acid damages ground human at 1.8s interval');
  assert.equal(acidBug.hp, 3, 'Acid damages ground alien at 1.8s interval');
  assert.equal(acidAir.hp, 5, 'Acid ignores airborne unit');
  acidVictim.x = 50;
  acidVictim.y = 50;
  f.update(0.1);
  assert.equal(acidVictim.acidTimer, 0, 'Leaving acid pool resets acidTimer');

  // Slag cycle: cooldown (1.5s) -> warning (1.0s) -> active (1.5s, 0.5s damage) -> cooldown.
  const slagRun = loadSmoke();
  const slag2 = slagRun.s.floorHazards[2];
  const slagVictim = slagRun.s.humans.find(u => u.type === 'winter-gunner');
  slagVictim.hp = 4;
  slagVictim.x = slag2.x;
  slagVictim.y = slag2.y;
  slagVictim.order = 3;
  slagVictim.anchor = { x: slag2.x, y: slag2.y };
  assert.equal(slag2.phase, 'cooldown');
  slagRun.f.update(1.55);
  assert.equal(slag2.phase, 'warning', 'Slag transitions cooldown -> warning');
  assert.equal(slagVictim.hp, 4, 'Warning phase deals no damage');
  slagRun.f.update(1.05);
  assert.equal(slag2.phase, 'active', 'Slag transitions warning -> active');
  slagRun.f.update(0.02);
  assert.equal(slagVictim.hp, 3, 'Active slag damages ground unit');
  slagRun.f.update(1.55);
  assert.equal(slag2.phase, 'cooldown', 'Slag transitions active -> cooldown');

  // Terminal disarm stops slag eruption and damage.
  const cmd = slagRun.s.humans[0];
  cmd.x = slagRun.s.terminals[2].x;
  cmd.y = slagRun.s.terminals[2].y;
  assert(slagRun.f.interact(cmd));
  assert.equal(slagRun.s.terminals[2].active, true);
  slagRun.f.update(2.0);
  assert.equal(slag2.phase, 'cooldown', 'Active terminal disarms linked slag hazard');
  const hpAfterDisarm = slagVictim.hp;
  slagRun.f.update(2.0);
  assert.equal(slagVictim.hp, hpAfterDisarm, 'Disarmed slag deals no further damage');

  // Draw check on active toolkit mission.
  const spy = spyCtx();
  w.TriumphMapElements.draw(spy.ctx, slagRun.s, { sprite: () => true });
  assert(spy.calls.length > 0, 'Toolkit draw emits canvas commands for active hazards/telepads/gates');
}

// 7. Verify clear-goal objective readiness when bossGateTerminal, growplants, and crystal are satisfied.
{
  const { f, s } = loadSmoke({
    flowers: [],
    nests: [],
    bugs: [],
    crystal: { x: 200, y: 560, hp: 5 },
    objective: { protectCrystal: true, purgeGrowplants: true, bossGateTerminal: 'gate-term' }
  });
  assert.equal(f.missionProgress().ready, false);
  const cmd = s.humans[0];
  cmd.x = s.terminals[1].x;
  cmd.y = s.terminals[1].y;
  f.interact(cmd);
  assert.equal(f.missionProgress().ready, true, 'All optional objective clauses clear cleanly');
  f.update(0.02);
  assert.equal(s.mode, 'victory', 'Clearing all optional objective clauses wins the mission');
}

// 8. Verify v2 mechanics: bridges, powerTurrets, alarmReversal, and chained barrel-to-wall breach.
{
  const { f, s } = loadSmoke({
    flowers: [],
    nests: [],
    bugs: [],
    crystal: null,
    objective: { activate: ['vault-alarm'], clearEnemies: true },
    terminals: [
      { object: 253, x: 160, y: 200, key: 'bridge-term' },
      { object: 257, x: 160, y: 260, key: 'turret-term' },
      { object: 257, x: 760, y: 200, key: 'vault-alarm' }
    ],
    doors: [
      { key: 'escape-door', x: 520, y: 200, locked: true }
    ],
    props: [
      { kind: 'wall', object: 301, x: 400, y: 380 },
      { kind: 'drum', object: 71, x: 432, y: 410 }
    ],
    bridges: [
      { key: 'gap-bridge', x: 320, y: 170, w: 60, h: 48, terminalKey: 'bridge-term', color: '#38e8ff' }
    ],
    powerTurrets: [
      { key: 'north-turret', x: 240, y: 260, terminalKey: 'turret-term', range: 240, interval: 0.25, damage: 2 }
    ],
    alarmReversal: {
      trigger: 'terminal',
      triggerKey: 'vault-alarm',
      unlockDoors: ['escape-door'],
      wave: { points: [[860, 220], [860, 280]], bugsPerPoint: 2 }
    }
  });

  // 8a. Energy bridge blocks before terminal, opens after terminal, updates revision().
  const bridge = s.bridges[0];
  assert.equal(bridge.active, false);
  assert(w.TriumphMapElements.blocksPoint(s, bridge.x + 30, bridge.y + 24), 'Inactive bridge blocks point');
  assert(f.blocked(bridge.x + 30, bridge.y + 24, true), 'Inactive bridge blocks human routing');
  assert(w.TriumphMapElements.revision(s).endsWith('|0'));
  const cmd = s.humans[0];
  cmd.x = s.terminals[0].x;
  cmd.y = s.terminals[0].y;
  assert(f.interact(cmd));
  assert.equal(bridge.active, true, 'Linked terminal activates energy bridge');
  assert(!w.TriumphMapElements.blocksPoint(s, bridge.x + 30, bridge.y + 24), 'Active bridge unblocks crossing');
  assert(!f.blocked(bridge.x + 30, bridge.y + 24, true), 'Human route passes active bridge');
  assert(w.TriumphMapElements.revision(s).endsWith('|1'));

  // 8b. Power-node auto-turret stays silent offline, fires plasma & kills visible alien once powered.
  const turret = s.powerTurrets[0];
  assert.equal(turret.active, false);
  assert.equal(turret.hp, 14, 'powerTurret starts with 14 HP');
  assert.equal(turret.maxHp, 14, 'powerTurret has 14 maxHp');
  assert.equal(turret.alive, true);
  assert.equal(turret.destroyed, false);
  const turretTarget = { x: turret.x + 120, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: Math.PI, cool: 10 };
  s.aliens = [turretTarget];
  s.bullets = [];
  f.update(0.6);
  assert.equal(s.bullets.length, 0, 'Offline powerTurret does not fire');
  cmd.x = s.terminals[1].x;
  cmd.y = s.terminals[1].y;
  assert(f.interact(cmd));
  assert.equal(turret.active, true, 'Linked terminal powers auto-turret');
  for (let i = 0; i < 40 && turretTarget.alive; i++) f.update(0.05);
  assert(!turretTarget.alive && turretTarget.hp <= 0, 'Active powerTurret targets and kills visible alien in range');

  // 8c. Chained barrel-to-wall breach (enemy-only human safety intact).
  const wall = s.props[0], drum = s.props[1];
  const wallMid = { x: wall.left + 4, y: wall.top + 10 };
  assert(f.blocked(wallMid.x, wallMid.y), 'Breakable wall blocks before barrel blast');
  const ally = s.humans.find(u => u.type === 'soldier');
  ally.x = drum.x + 24;
  ally.y = drum.y;
  const allyHpBefore = ally.hp;
  for (let i = 0; i < 4; i++) {
    s.bullets.push({ x: drum.x, y: drum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    f.update(0.02);
  }
  assert(drum.destroyed && wall.destroyed, 'Barrel explosion chains into adjacent breakable wall');
  assert(!f.blocked(wallMid.x, wallMid.y), 'Breached wall opens passage immediately');
  assert.equal(ally.hp, allyHpBefore, 'Chained barrel blast keeps friendlies immune');

  // 8d. Core-Grab Alarm Reversal triggers once, unlocks escape door, spawns pursuit wave.
  assert.equal(s.alarmTriggered, false);
  assert.equal(s.doors[0].locked, true);
  s.aliens = [];
  cmd.x = s.terminals[2].x;
  cmd.y = s.terminals[2].y;
  assert(f.interact(cmd));
  assert.equal(s.alarmTriggered, true, 'Alarm reversal triggers on vault terminal');
  assert.equal(s.doors[0].locked, false, 'Alarm reversal unlocks escape door');
  assert.equal(s.doors[0].open, true, 'Alarm reversal opens escape door');
  for (let i = 0; i < 30; i++) f.update(0.1);
  assert.equal(s.aliens.length, 4, 'Alarm reversal spawns finite 4-bug pursuit wave');
  // Trigger again does not duplicate wave.
  cmd.x = s.terminals[2].x;
  cmd.y = s.terminals[2].y;
  f.interact(cmd);
  assert.equal(s.aliens.length + (s.alarmPending?.length || 0), 4, 'Alarm reversal triggers only once');

  const spy = spyCtx();
  w.TriumphMapElements.draw(spy.ctx, s, { sprite: () => true });
  assert(spy.calls.length > 0, 'Draws active bridges, powerTurrets, and alarm alert brackets');
}

// 9. Verify enemies target, damage, and destroy active plasma turrets (#62); destroyed turrets cannot reactivate or fire.
{
  const { f, s } = loadSmoke({
    flowers: [],
    nests: [],
    bugs: [],
    crystal: null,
    terminals: [{ object: 257, x: 160, y: 260, key: 'turret-term' }],
    powerTurrets: [{ key: 'solo-turret', x: 512, y: 380, terminalKey: 'turret-term', range: 240, interval: 0.55, damage: 2 }]
  });
  const turret = s.powerTurrets[0];
  const cmd = s.humans[0];
  for (const h of s.humans) { h.x = 40; h.y = 700; h.external = { until: 1e6 }; }
  cmd.x = s.terminals[0].x;
  cmd.y = s.terminals[0].y;
  assert(f.interact(cmd));
  cmd.x = 40;
  cmd.y = 700;
  assert.equal(turret.active, true);
  assert.equal(turret.hp, 14);
  // First verify the turret still handles an ordinary 4-HP bug quickly.
  const singleBug = { x: turret.x + 120, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: Math.PI, cool: 10 };
  s.aliens = [singleBug];
  for (let i = 0; i < 40 && singleBug.alive; i++) f.update(0.05);
  assert(!singleBug.alive, 'Active plasma turret still dispatches an ordinary 4-HP bug');
  // Next verify ordinary bugs target, damage, and destroy the turret and cannot be reactivated.
  s.aliens = [
    { x: turret.x + 70, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 40, angle: Math.PI, cool: 0 },
    { x: turret.x - 70, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 40, angle: 0, cool: 0 },
    { x: turret.x, y: turret.y + 70, team: 'alien', type: 'soldier', alive: true, hp: 40, angle: -Math.PI / 2, cool: 0 },
    { x: turret.x, y: turret.y - 70, team: 'alien', type: 'soldier', alive: true, hp: 40, angle: Math.PI / 2, cool: 0 }
  ];
  for (let i = 0; i < 200 && !turret.destroyed; i++) f.update(0.1);
  assert.equal(turret.hp, 0, 'Destroyed powerTurret drops to 0 HP');
  assert.equal(turret.alive, false, 'Destroyed powerTurret marks alive=false');
  assert.equal(turret.destroyed, true, 'Enemies destroy active plasma turret');
  assert.equal(turret.active, false, 'Destroyed powerTurret deactivates');
  s.terminals[0].active = false;
  cmd.x = s.terminals[0].x;
  cmd.y = s.terminals[0].y;
  f.interact(cmd);
  assert.equal(turret.active, false, 'Terminal interaction cannot reactivate destroyed powerTurret');
  s.aliens = [{ x: turret.x + 80, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: Math.PI, cool: 10 }];
  s.bullets = [];
  f.update(0.8);
  assert.equal(s.bullets.filter(b => b.team === 'human').length, 0, 'Destroyed powerTurret does not fire');

  // Surviving bug switches off destroyed turret onto living human without stalling (#62).
  cmd.x = turret.x + 140;
  cmd.y = turret.y;
  cmd.cool = 1e6;
  const switcherBug = { x: turret.x + 10, y: turret.y, team: 'alien', type: 'soldier', alive: true, hp: 20, angle: 0, cool: 0, ai: { target: turret, nextScan: 0, focusUntil: s.t + 5 } };
  s.aliens = [switcherBug];
  for (let i = 0; i < 20; i++) f.update(0.1);
  assert.equal(switcherBug.ai?.target, cmd, 'Surviving bug drops destroyed turret and acquires living human');
}

console.log('Passed TriumphMapElements: doors, breakable walls, enemy-only barrels + chain wall breach, 16-dir cannons, growplants, crystal, pickups, laserGates, paired telepads, cryo/acid/slag floor hazards, bridges, powerTurrets, alarmReversal, and rendering early-return.');
