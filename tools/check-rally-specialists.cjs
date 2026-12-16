'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const fixturePrefix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const box = new Function('require', 'module', '__dirname', fixturePrefix + '\nreturn {sandbox,handlers,canvasHandlers,elements};')(
  require, {}, __dirname
);
const { sandbox, elements } = box;
const api = sandbox.window.triumph;

function resume() {
  if (api.state().paused) elements['#pause'].onclick();
}

// 1. All listed planet specialist ground/carrier reinforcements receive attackMove.rally and march to the rally flag.
const specialistTypes = [
  'snow-sniper',
  'shield-trooper',
  'grenadier',
  'field-medic',
  'flamethrower-trooper',
  'jetpack-infantry',
  'demolition-trooper',
  'drone-operator',
  'platform-defender',
  'recovery-trooper',
  'breacher',
  'rider-scout'
];

{
  api.loadCustomMission('custom-snow-whiteout-signal');
  const f = sandbox.window.__fixture();
  const s = f.state;
  s.mode = 'playing';
  resume();
  s.mask = null;
  s.rocks = [];
  s.doors = [];
  s.props = [];
  s.aliens = [];
  s.nests = [];
  s.pickups = [];
  s.flowers = [];
  s.pickupClock = 1e6;
  s.wave = null;
  s.pickups = [];
  s.flowers = [];
  s.humans = s.humans.filter(u => u.type === 'commander');
  for (const c of s.humans) c.external = { until: 1e6 };

  f.toggleRally();
  assert.equal(f.addRally({ x: 640, y: 360 }), true, 'Places rally flag at (640, 360)');
  f.toggleRally();

  const spawned = new Map();
  for (let i = 0; i < specialistTypes.length; i++) {
    const type = specialistTypes[i];
    const u = f.addTroop(52, 160, 180 + (i % 6) * 45, type, true, false);
    assert.ok(u.attackMove && u.attackMove.rally === 1, `${type} receives attackMove.rally=1`);
    assert.equal(u.order, 2, `${type} enters Attack order on rally assignment`);
    if (type === 'platform-defender') {
      // Simulate a previously deployed platform defender that must pack before traveling.
      u.platform = { phase: 'deployed', since: s.t - 2, packUntil: 0 };
    }
    spawned.set(type, u);
  }

  const droneOp = spawned.get('drone-operator');
  assert.ok(droneOp.drone && droneOp.drone.type === 'combat-drone', 'Drone Operator attaches a Combat Drone');
  const drone = droneOp.drone;
  f.assignRally(drone);
  assert.equal(drone.attackMove, undefined, 'Combat Drone is excluded from direct assignRally');

  // Verify commander, commando, and convoy-crawler remain excluded from assignRally
  const cmd = s.humans.find(u => u.type === 'commander');
  cmd.attackMove = undefined;
  f.assignRally(cmd);
  assert.equal(cmd.attackMove, undefined, 'Commander excluded from assignRally');
  const commando = f.addTroop(52, 160, 500, 'commando', true, false);
  assert.equal(commando.attackMove, undefined, 'Commando excluded from assignRally');
  const crawler = { type: 'convoy-crawler', x: 160, y: 540, team: 'human', alive: true, hp: 6 };
  f.assignRally(crawler);
  assert.equal(crawler.attackMove, undefined, 'Convoy Crawler excluded from assignRally');

  // Step simulation so all specialists travel and arrive at the rally flag.
  for (let step = 0; step < 1200; step++) {
    f.update(0.02);
  }

  for (const [type, u] of spawned.entries()) {
    const d = Math.hypot(u.x - 640, u.y - 360);
    assert.ok(d <= 75, `${type} arrived near rally flag (dist=${d.toFixed(1)})`);
    assert.equal(u.attackMove, null, `${type} clears attackMove on rally arrival`);
  }
  const droneDist = Math.hypot(drone.x - droneOp.x, drone.y - droneOp.y);
  assert.ok(droneDist <= 65, `Combat Drone stayed with rallied Drone Operator (dist=${droneDist.toFixed(1)})`);
}

// 2. Configured non-commando Air drops rally while commando drops stay excluded.
{
  api.loadCustomMission('custom-snow-whiteout-signal');
  const f = sandbox.window.__fixture();
  const s = f.state;
  s.mode = 'playing';
  resume();
  s.mask = null;
  s.rocks = [];
  s.doors = [];
  s.props = [];
  s.aliens = [];
  s.nests = [];
  s.pickups = [];
  s.flowers = [];
  s.pickupClock = 1e6;
  s.wave = null;
  s.humans = s.humans.filter(u => u.type === 'commander');
  for (const c of s.humans) c.external = { until: 1e6 };

  f.toggleRally();
  assert.equal(f.addRally({ x: 700, y: 420 }), true, 'Places rally flag for Air drops');
  f.toggleRally();

  // Configured Air drop with snow-sniper -> rallies; configured Air drop with commando -> excluded; unconfigured Air drop -> excluded
  s.drops.push(
    { x: 220, y: 300, object: 109, angle: 0, age: 0.99, frames: 2, duration: 1, zipline: false, thrown: false, troopType: 'snow-sniper', compositionSlot: true },
    { x: 220, y: 340, object: 109, angle: 0, age: 0.99, frames: 2, duration: 1, zipline: false, thrown: false, troopType: 'commando', compositionSlot: true },
    { x: 220, y: 380, object: 109, angle: 0, age: 0.99, frames: 2, duration: 1, zipline: false, thrown: false, troopType: 'snow-sniper', compositionSlot: false }
  );

  f.updateSupport(0.05);
  const sniperDrop = s.humans.find(u => u.type === 'snow-sniper' && u.reinforcementCapSlot);
  const commandoDrop = s.humans.find(u => u.type === 'commando' && u.reinforcementCapSlot);
  const unconfiguredDrop = s.humans.find(u => u.type === 'snow-sniper' && !u.reinforcementCapSlot);

  assert.ok(sniperDrop, 'Configured snow-sniper air drop spawned');
  assert.ok(sniperDrop.attackMove && sniperDrop.attackMove.rally === 1, 'Configured non-commando Air drop rallies');
  assert.ok(commandoDrop, 'Configured commando air drop spawned');
  assert.equal(commandoDrop.attackMove, undefined, 'Configured commando Air drop does NOT rally');
  assert.ok(unconfiguredDrop, 'Unconfigured air drop spawned');
  assert.equal(unconfiguredDrop.attackMove, undefined, 'Default unconfigured Air drop does NOT rally');

  for (let step = 0; step < 1000; step++) f.update(0.02);
  assert.ok(Math.hypot(sniperDrop.x - 700, sniperDrop.y - 420) <= 24, 'Configured snow-sniper air drop marched to rally flag');
}

// 3. Wall-adjacent & corner rally flags resolve finite routeDistance and march specialists instead of returning null.
{
  api.loadMission(1);
  const f = sandbox.window.__fixture();
  const s = f.state;
  s.mode = 'playing';
  resume();
  s.rocks = [];
  s.doors = [];
  s.props = [];
  s.aliens = [];
  s.nests = [];
  s.pickups = [];
  s.flowers = [];
  s.pickupClock = 1e6;
  s.wave = null;
  // Build a pixel-mask corner where the closest Euclidean cell (488, 376) lies across a thin wall,
  // while the closest line-of-sight cell (456, 360) lies on the unit's side of the wall.
  s.mask = new Uint8Array((1024 * 768) >> 3);
  const setMask = (x, y) => {
    const n = y * 1024 + x;
    s.mask[n >> 3] |= 1 << (n & 7);
  };
  for (let y = 200; y <= 420; y++) for (let x = 476; x <= 479; x++) setMask(x, y);
  for (let y = 378; y <= 384; y++) for (let x = 220; x <= 462; x++) setMask(x, y);

  s.humans = s.humans.filter(u => u.type === 'commander');
  for (const c of s.humans) c.external = { until: 1e6 };

  const cornerGoal = { x: 471, y: 376 };
  assert.equal(f.blocked(cornerGoal.x, cornerGoal.y), false, 'Corner rally point itself is unblocked');

  const nav = sandbox.window.TriumphNavigation;
  nav.reset();
  const walker = { x: 260, y: 420 };
  assert.equal(nav.line(walker, cornerGoal, f.blocked), false, 'Direct line from walker to cornerGoal is blocked by wall');
  const routeDist = nav.routeDistance(walker, cornerGoal, f.blocked, 'corner-test');
  assert.ok(Number.isFinite(routeDist), `Wall/corner-adjacent rally point resolves finite routeDistance via field() (got ${routeDist})`);

  f.toggleRally();
  assert.equal(f.addRally(cornerGoal), true, 'Places rally flag adjacent to wall corner');
  f.toggleRally();

  const scout = f.addTroop(52, walker.x, walker.y, 'snow-sniper', true, false);
  assert.ok(scout.attackMove && scout.attackMove.rally === 1, 'Specialist receives rally near wall corner');

  for (let step = 0; step < 1200; step++) f.update(0.02);
  assert.ok(Math.hypot(scout.x - cornerGoal.x, scout.y - cornerGoal.y) <= 24, 'Specialist marched around wall to corner rally flag');
}

// 4. TriumphRally.choose revision differentiates custom missions sharing fixtureMission/s.level.
{
  const rallyApi = sandbox.window.TriumphRally;
  const nav = sandbox.window.TriumphNavigation;
  nav.reset();
  const unit = { x: 200, y: 300 };
  const points = [{ id: 1, x: 700, y: 300 }];
  let wallActive = false;
  const blocked = x => wallActive && x > 450 && x < 480;
  // First custom mission: open corridor -> returns point 1
  const chosenOpen = rallyApi.choose(unit, points, { level: 0, customId: 'custom-a', terrainId: 'terrain-a', doors: [], props: [] }, blocked);
  assert.equal(chosenOpen?.id, 1);
  // Second custom mission with same level=0 but different customId/terrainId and wallActive=true -> must NOT reuse cached open field
  wallActive = true;
  const chosenBlocked = rallyApi.choose(unit, points, { level: 0, customId: 'custom-b', terrainId: 'terrain-b', doors: [], props: [] }, blocked);
  assert.equal(chosenBlocked, null, 'Different customId/terrainId invalidates rally navigation cache');
}

console.log('Passed specialist & configured air-drop rally checks: 12 specialist types, drone-operator + combat-drone, platform-defender pack/move, air composition filtering, wall-corner finite routeDistance and customId/terrainId cache revision.');
