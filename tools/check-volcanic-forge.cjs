'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup() {
  return new Function('require', 'module', '__dirname', source + ';return sandbox;')(require, {}, __dirname);
}

const b = setup();
const w = b.window;
const id = 'custom-volcanic-forge-strike';
const geometry = JSON.parse(fs.readFileSync('assets/custom/volcanic-forge/geometry.json', 'utf8'));
assert.equal(geometry.schemaVersion, 2);
assert.equal(geometry.flowId, 'flow-center-siege');

let f, s;
function fresh(d = 'normal') {
  b.document.querySelector('#difficulty').value = d;
  w.triumph.loadCustomMission(id);
  f = w.__fixture();
  s = f.state;
}
function run() {
  s.mode = 'playing';
  if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
  f.update(0.02);
}

// 1. Difficulty profiles, center siege deployment & connected pathways
let budget = 0, interval = Infinity;
for (const d of ['veryeasy', 'easy', 'normal', 'hard', 'veryhard']) {
  fresh(d);
  const profileIndex = ['veryeasy', 'easy', 'normal', 'hard', 'veryhard'].indexOf(d);
  assert.equal(s.nests.length, 4);
  assert.equal(s.humans.length, [12, 12, 12, 10, 8][profileIndex]);
  assert.equal(s.customWaves.arrivals.length, [11, 14, 22, 33, 44][profileIndex]);
  assert.equal(s.customMission.nestInterval, [7, 6, 4.5, 2.6, 2][profileIndex]);
  assert.equal(s.customMission.support.length, profileIndex < 3 ? 2 : 1);
  assert.equal(s.powerTurrets.length, 1);
  assert.equal(s.floorHazards.filter(h => h.kind === 'slag').length, 2);
  assert(s.props.some(p => p.wall && p.object === 301), 'Breakable wall 301 present');
  assert(s.props.some(p => !p.wall && p.object === 71), 'Explosive drums present');
  assert(s.props.some(p => !p.wall && p.object === 70), 'Explosive canister present');
  assert.equal(s.cannons.length, 1);

  assert(s.customWaves.arrivals.length > budget);
  assert(s.customMission.nestInterval < interval);
  budget = s.customWaves.arrivals.length;
  interval = s.customMission.nestInterval;

  const humanBlocked = (x, y) => f.blocked(x, y, true);
  // Check South Cooling Vault doorway, terminals, support, pickups, route & nests (open south vault door bypasses wall 301 cleanly).
  const points = [
    ...s.customMission.commanders,
    ...s.customMission.soldiers,
    ...s.customMission.nests,
    ...s.customMission.bugs,
    ...s.customMission.floorHazards.map(h => [h.x, h.y]),
    ...s.customMission.waves.flatMap(wv => wv.points),
    ...s.customMission.route,
    ...s.customMission.terminals.map(t => [t.x, t.y]),
    ...s.customMission.support.map(p => [p.x, p.y]),
    ...s.customMission.weapons.map(p => [p.x, p.y]),
    ...s.customMission.pickups.map(p => [p.x, p.y]),
    ...s.humans.map(u => [u.x, u.y])
  ];
  for (const [x, y] of points) {
    assert(!humanBlocked(x, y), `${d} clear ${x},${y}`);
    assert(w.TriumphNavigation.reachable(s.humans[0], { x, y }, humanBlocked, 'base'), `${d} connected ${x},${y}`);
  }
  for (const n of s.nests) {
    for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
      assert(!f.blocked(n.x + dx, n.y + dy), `${d} nest birth clearance ${n.x + dx},${n.y + dy}`);
    }
  }
}

// 2. Specialists & soldiers physically traverse full center-siege route cleanly
for (const d of ['veryeasy', 'normal', 'veryhard']) {
  for (const type of ['soldier', 'demolition-trooper', 'cooling-trooper']) {
    fresh(d);
    const walker = s.humans.find(u => u.type === type);
    for (const [x, y] of s.customMission.route) {
      walker.attackMove = { x, y, force: true };
      for (let i = 0; i < 6000 && walker.attackMove; i++) {
        f.attackMoveStep(walker, null, 0.04);
      }
      assert(Math.hypot(walker.x - x, walker.y - y) < 22, `${d} ${type} reached route checkpoint ${x},${y}`);
      assert(!f.blocked(walker.x, walker.y));
    }
  }
}

// 3. Power-Node Auto-Turret + Slag floor hazard disarm + Chained Drum->Wall 301 breach
fresh();
const alpha = s.terminals.find(t => t.key === 'forge-pressure-alpha');
const turret = s.powerTurrets[0];
assert.equal(turret.active, false);
const targetBug = { x: turret.x, y: turret.y + 80, team: 'alien', type: 'soldier', alive: true, hp: 4, angle: 0, cool: 100 };
s.aliens = [targetBug];
run();
assert.equal(targetBug.alive, true, 'Offline power turret does not shoot');
f.interact({ x: alpha.x, y: alpha.y }, alpha);
assert.equal(turret.active, true, 'forge-pressure-alpha energizes plaza turret');
for (let i = 0; i < 40 && targetBug.alive; i++) f.update(0.05);
assert(!targetBug.alive, 'Active power turret kills visible alien');

// Chained drum -> breakable wall 301
const wall = s.props.find(p => p.wall && p.object === 301);
const chainDrum = s.props.find(p => !p.wall && p.object === 71 && Math.hypot(p.x - (wall.left + wall.w / 2), p.y - (wall.top + wall.h / 2)) < 68);
assert(wall && chainDrum, 'Chained drum positioned adjacent to wall 301');
const soldier = s.humans.find(u => u.type === 'soldier');
soldier.x = chainDrum.x - 24;
soldier.y = chainDrum.y;
const hpBefore = soldier.hp;
for (let i = 0; i < 4; i++) {
  s.bullets.push({ x: chainDrum.x, y: chainDrum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
  f.update(0.02);
}
assert(chainDrum.destroyed && wall.destroyed, 'Chained drum blast breaches East Vault wall 301');
assert.equal(soldier.hp, hpBefore, 'Friendly immune to barrel explosion');

// Slag hazard damages active then disarms on linked terminal beta
const hazBeta = s.floorHazards.find(h => h.terminalKey === 'forge-pressure-beta');
const victim = s.humans.find(u => u.type === 'soldier' && u !== soldier);
victim.x = hazBeta.x;
victim.y = hazBeta.y;
const vHp = victim.hp;
hazBeta.phase = 'active';
hazBeta.timer = 1.5;
hazBeta.damageTimer = 0;
f.update(0.02);
assert(victim.hp < vHp, 'Active slag deals damage');
const beta = s.terminals.find(t => t.key === 'forge-pressure-beta');
f.interact({ x: beta.x, y: beta.y }, beta);
hazBeta.timer = 1.5;
hazBeta.damageTimer = 0;
f.update(0.02);
const disarmedHp = victim.hp;
hazBeta.damageTimer = 0;
f.update(0.5);
assert.equal(victim.hp, disarmedHp, 'Disarmed slag deals zero damage');

// 4. Victory & Defeat gates
fresh();
s.humans.forEach(u => (u.alive = false));
run();
assert.equal(s.mode, 'defeat', 'Defeat on total army loss');

fresh();
s.terminals.forEach(t => (t.active = true));
s.nests.forEach(n => (n.hp = 0));
s.aliens = [];
s.customWaves.emitted = s.customWaves.arrivals.length;
s.customWaves.index = s.customWaves.arrivals.length;
run();
assert.equal(s.mode, 'victory', 'Victory awarded cleanly');

// 5. #39: Central compound magma source tuned & relocated clear of opening squad/lanes without global magma nerf
assert.deepEqual(JSON.parse(JSON.stringify(w.TriumphVolcanicHazards.rules)), {
  triggerRadius: 45,
  warningDuration: 1.0,
  activeDuration: 1.5,
  cooldownDuration: 1.5,
  damageInterval: 0.5,
  baseDamage: 1
}, '#39 Global volcanic hazard rules preserved');

fresh();
s.aliens = [];
s.nests = [];
s.customWaves = w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
// Remove Cooling Troopers to verify a normal squad survives opening & crosses compound without Cooling Troopers
s.humans = s.humans.filter(u => u.type !== 'cooling-trooper');
const compoundHaz = s.thermalHazards.find(h => h.x > 500 && h.y > 400);
assert(compoundHaz && compoundHaz.radius === 26, '#39 Relocated compound magma source present with tuned 26px radius');
assert(compoundHaz.warningDuration >= 1.5 && compoundHaz.cooldownDuration >= 3.0, '#39 Compound magma source grants generous warning & cooldown reaction window');
for (const u of s.humans) {
  const rimClearance = Math.hypot(u.x - compoundHaz.x, u.y - compoundHaz.y) - compoundHaz.radius;
  assert(rimClearance >= 20, `#39 Starting unit ${u.type}@${u.x},${u.y} has >=20px rim clearance from compound magma (got ${rimClearance.toFixed(1)})`);
}
s.mode = 'playing';
if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
for (let i = 0; i < 300; i++) f.update(0.05); // 15s opening without moving
assert(s.humans.every(u => u.alive), '#39 Normal squad survives 15s opening inside compound without Cooling Troopers');

// Normal squad traverses central compound route (west door -> center -> north door -> south door -> east door) with zero magma deaths
fresh();
s.aliens = [];
s.nests = [];
s.customWaves = w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
s.humans = s.humans.filter(u => u.type !== 'cooling-trooper');
const normalSquad = s.humans.filter(u => u.type === 'soldier');
for (const u of normalSquad) f.selection.add(u);
s.mode = 'playing';
if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
for (const wp of [{ x: 388, y: 390 }, { x: 490, y: 400 }, { x: 536, y: 268 }, { x: 508, y: 524 }, { x: 634, y: 396 }]) {
  f.attackMoveTo(wp, true);
  for (let i = 0; i < 250; i++) f.update(0.04);
}
assert(normalSquad.every(u => u.alive), '#39 Normal squad traverses all compound exits without Cooling Troopers');

// 30s live combat with normal squad (Cooling Troopers removed) causes zero central-magma hits
fresh();
s.humans = s.humans.filter(u => u.type !== 'cooling-trooper');
const liveCompoundHaz = s.thermalHazards.find(h => h.x > 500 && h.y > 400);
let centralMagmaHits = 0;
s.mode = 'playing';
if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
for (let step = 0; step < 600; step++) {
  const beforeHp = s.humans.map(u => u.hp);
  f.update(0.05);
  if (liveCompoundHaz.phase === 'active') {
    s.humans.forEach((u, i) => {
      if (u.hp < beforeHp[i] && Math.hypot(u.x - liveCompoundHaz.x, u.y - liveCompoundHaz.y) <= liveCompoundHaz.radius + 5) {
        centralMagmaHits++;
      }
    });
  }
}
assert.equal(centralMagmaHits, 0, '#39 30s live combat without Cooling Troopers has zero central magma hits');

// Hazard still threatens anyone standing inside it when active, and Cooling Trooper still quenches it
fresh();
const probeHaz = s.thermalHazards.find(h => h.x > 500 && h.y > 400);
const probe = s.humans.find(u => u.type === 'soldier');
probe.x = probeHaz.x;
probe.y = probeHaz.y;
const beforeHazHp = probe.hp;
probeHaz.phase = 'active';
probeHaz.timer = 1.0;
probeHaz.damageTimer = 0;
s.mode = 'playing';
if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
f.update(0.04);
assert(probe.hp < beforeHazHp, '#39 Relocated compound magma hazard still deals damage when stepped in');

// Hazard draw helper renders distinct states for cooldown, warning, active, and calibrated
{
  const drawState = (phase, calibrated) => {
    const ops = [];
    const mockCtx = new Proxy({}, {
      get: (_, k) => (...a) => ops.push([k, ...a]),
      set: (_, k, v) => { ops.push(['set', k, v]); return true; }
    });
    const st = {
      t: 1.0,
      terminals: calibrated ? [{ active: true }] : [{ active: false }],
      thermalHazards: [{ x: 596, y: 482, radius: 26, warningDuration: 1.5, phase, timer: 0.75, quenchedUntil: 0 }]
    };
    w.TriumphVolcanicHazards.draw(mockCtx, st);
    return JSON.stringify(ops);
  };
  const dCool = drawState('cooldown', false);
  const dWarn = drawState('warning', false);
  const dAct = drawState('active', false);
  const dCal = drawState('cooldown', true);
  assert.notEqual(dCool, dWarn, '#39 Cooldown and warning vent visuals differ');
  assert.notEqual(dWarn, dAct, '#39 Warning and active vent visuals differ');
  assert.notEqual(dCool, dCal, '#39 Dormant and calibrated vent visuals differ');
}

fresh();
const cooler = s.humans.find(u => u.type === 'cooling-trooper');
const cHaz = s.thermalHazards.find(h => h.x === compoundHaz.x && h.y === compoundHaz.y);
cooler.x = cHaz.x - 80;
cooler.y = cHaz.y;
cooler.cooling.readyAt = 0;
cooler.cool = 0;
cHaz.phase = 'warning';
cHaz.timer = 0.5;
s.mode = 'playing';
if (w.triumph.state().paused) b.document.querySelector('#pause').onclick();
f.update(0.04);
assert.equal(cHaz.phase, 'cooldown', '#39 Cooling Trooper still quenches relocated compound magma hazard');


console.log('Passed Volcanic Forge Strike (Center Siege v2) objective, profile, route, turret, breach-chain, slag, and victory checks.');
