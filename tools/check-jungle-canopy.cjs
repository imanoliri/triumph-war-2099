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
const id = 'custom-jungle-canopy-recon';
const geometry = JSON.parse(fs.readFileSync('assets/custom/jungle-canopy/geometry.json', 'utf8'));
assert.equal(geometry.schemaVersion, 2);
assert.equal(geometry.flowId, 'flow-diagonal-sw-ne');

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

// 1. Difficulty profiles and SW->NE diagonal pathways
let budget = 0, interval = Infinity;
for (const d of ['veryeasy', 'easy', 'normal', 'hard', 'veryhard']) {
  fresh(d);
  assert.equal(s.nests.length, 4);
  assert(s.doors.length >= 2);
  assert(s.flowers.length >= 2);
  assert(s.props.some(p => p.wall && p.object === 301));
  assert(s.customWaves.arrivals.length > budget);
  assert(s.customMission.nestInterval < interval);
  budget = s.customWaves.arrivals.length;
  interval = s.customMission.nestInterval;

  const humanBlocked = (x, y) => f.blocked(x, y, true);
  const points = [
    ...s.customMission.commanders,
    ...s.customMission.soldiers,
    ...s.customMission.rescueParty,
    ...s.customMission.nests,
    ...s.customMission.bugs,
    ...s.customMission.ambushes,
    ...s.customMission.waves.flatMap(wv => wv.points),
    ...s.customMission.route,
    ...s.customMission.support.map(p => [p.x, p.y]),
    ...s.customMission.weapons.map(p => [p.x, p.y]),
    ...s.customMission.pickups.map(p => [p.x, p.y])
  ];

  for (const [x, y] of points) {
    assert(!humanBlocked(x, y), `${d} clear ${x},${y}`);
    assert(w.TriumphNavigation.reachable(s.humans[0], { x, y }, humanBlocked, 'base'), `${d} connected ${x},${y}`);
  }
  for (const n of s.nests) {
    for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
      assert(!f.blocked(n.x + dx, n.y + dy), `${d} nest birth clearance`);
    }
  }
}

// 1b. Pre-breach NE bunker wall 301 completely seals 56px doorway and canister chains all 4 segments open
fresh();
for (const px of [818, 829, 830, 843, 844, 857, 858, 868]) {
  assert(f.blocked(px, 272, true), `NE bunker breach sealed pre-blast at x=${px}`);
}
const breachCanister = s.props.find(p => !p.wall && p.object === 70 && Math.hypot(p.x - 844, p.y - 314) < 16);
assert(breachCanister, 'Canopy breach canister present near (844, 314)');
run();
for (let i = 0; i < 4; i++) {
  s.bullets.push({ x: breachCanister.x, y: breachCanister.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
  f.update(0.02);
}
assert(breachCanister.destroyed, 'Canopy breach canister destroyed');
assert(s.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), 'All 4 wall 301 segments chained open');
assert(!f.blocked(844, 272, true), 'NE bunker breach passable post-blast');

// 2. Route traversal check
fresh();
const walker = s.humans.find(u => u.type === 'soldier');
for (const [x, y] of s.customMission.route) {
  walker.attackMove = { x, y, force: true };
  for (let i = 0; i < 6000 && walker.attackMove; i++) f.attackMoveStep(walker, null, 0.04);
  assert(Math.hypot(walker.x - x, walker.y - y) < 22, `Route checkpoint ${x},${y} reached`);
  assert(!f.blocked(walker.x, walker.y));
}

// 3. Tactical freeze preserves state
fresh();
s.mode = 'playing';
const frozen = JSON.stringify(s);
f.update(100);
assert.equal(JSON.stringify(s), frozen, 'Tactical startup freeze');

// 4. Ambush mechanics trigger check
fresh();
assert(s.jungleAmbushes.length > 0);
assert.equal(s.jungleAmbushes.filter(a => a.triggered).length, 0);
const triggerHuman = s.humans[0];
triggerHuman.x = s.jungleAmbushes[0].x;
triggerHuman.y = s.jungleAmbushes[0].y;
run();
assert(s.jungleAmbushes[0].triggered, 'Ambush triggered on human proximity');
f.update(0.5);
assert(s.aliens.some(a => a.type === 'canopy-spider'), 'Canopy spider spawned from ambush');

// 5. Objective acquisition, rescue, loss & SW Helipad extraction victory
fresh();
const u = s.humans.find(u => u.type === 'soldier');
u.external = { until: 1e6 };
u.shieldUntil = 1e6;
u.x = 860;
u.y = 170;
run();
assert(!s.rescueAcquired, 'No early rescue before terminal activation');

f.interact({ ...s.terminals[0] }, s.terminals[0]);
assert(s.terminals[0].active, 'Terminal activated');
s.rules.maxAliens = 50;
run();
assert(s.rescueAcquired, 'Survey party acquired after terminal activation');
assert.equal(s.humans.filter(u => u.rescueSurvivor).length, 3);

// Defeat on survey party loss
let rescued = s.humans.filter(u => u.rescueSurvivor);
rescued.forEach(u => (u.alive = false));
assert(f.missionProgress().lost);
run();
assert.equal(s.mode, 'defeat', 'Defeat on survey party loss');

// Defeat on army exhaustion
fresh();
s.humans.forEach(u => (u.alive = false));
run();
assert.equal(s.mode, 'defeat', 'Defeat on total army loss');

// Victory on SW Helipad extraction (168, 604)
fresh();
s.terminals[0].active = true;
const commander = s.humans[0];
commander.x = 860;
commander.y = 170;
run();
assert(s.rescueAcquired);
const survivor = s.humans.find(u => u.rescueSurvivor);
survivor.x = 168;
survivor.y = 604;
run();
assert.equal(s.mode, 'victory', 'Victory awarded on SW Helipad survivor extraction');

console.log('Passed Jungle Canopy Recon (Diagonal SW->NE v2) objective, profile, route, ambush and victory checks.');
