'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('fs'), assert = require('assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup() {
  return new Function('require', 'module', '__dirname', source + ';return sandbox;')(require, {}, __dirname);
}

const b = setup(), w = b.window, id = 'custom-airless-moon-outpost-strike';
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

// 1. Difficulty profiles and connected pathways across all 5 profiles
let budget = 0, interval = Infinity;
for (const d of ['veryeasy', 'easy', 'normal', 'hard', 'veryhard']) {
  fresh(d);
  assert.equal(s.nests.length, 4);
  assert(s.customWaves.arrivals.length > budget);
  assert(s.customMission.nestInterval < interval);
  budget = s.customWaves.arrivals.length;
  interval = s.customMission.nestInterval;

  const points = [
    ...s.customMission.commanders,
    ...s.customMission.soldiers,
    ...(s.customMission.heavies || []),
    ...(s.customMission.droneOperators || []),
    ...s.customMission.nests,
    ...s.customMission.bugs,
    ...s.customMission.waves.flatMap(w => w.points),
    ...s.customMission.route,
    ...s.customMission.terminals.map(t => [t.x, t.y]),
    ...s.customMission.support.map(p => [p.x, p.y])
  ];

  for (const [x, y] of points) {
    assert(!f.blocked(x, y), `${d} clear ${x},${y}`);
    assert(w.TriumphNavigation.reachable(s.humans[0], { x, y }, f.blocked), `${d} connected ${x},${y}`);
  }

  for (const n of s.nests) {
    for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
      assert(!f.blocked(n.x + dx, n.y + dy), 'Nest birth clearance');
    }
  }
}

// 2. Route travel check
fresh();
const walker = s.humans.find(u => u.type === 'soldier' || u.type === 'heavy-trooper' || u.type === 'drone-operator');
for (const [x, y] of s.customMission.route) {
  walker.attackMove = { x, y, force: true };
  for (let i = 0; i < 5000 && walker.attackMove; i++) f.attackMoveStep(walker, null, 0.04);
  assert(Math.hypot(walker.x - x, walker.y - y) < 25, `Route checkpoint reached ${x},${y}`);
  assert(!f.blocked(walker.x, walker.y));
}

// 3. Tactical freeze preserves state
fresh();
s.mode = 'playing';
const frozen = JSON.stringify(s);
f.update(100);
assert.equal(JSON.stringify(s), frozen, 'Tactical startup freeze');

// 4. Specialist presence check (Heavy Trooper & Drone Operator with companion Drone)
fresh();
const heavy = s.humans.find(u => u.type === 'heavy-trooper');
assert(heavy, 'Heavy Trooper specialist present in starting forces');
assert.equal(heavy.hp, 4, 'Heavy Trooper initializes with 4 HP');

const operator = s.humans.find(u => u.type === 'drone-operator');
assert(operator, 'Drone Operator specialist present in starting forces');
assert(operator.drone, 'Drone Operator has attached combat drone');
assert.equal(operator.drone.type, 'combat-drone');
assert(s.humans.includes(operator.drone), 'Combat drone is added to human army array');

// 5. Objective activation, nest destruction, loss & victory checks
fresh();
// Defeat on total army loss
s.humans.forEach(u => (u.alive = false));
run();
assert.equal(s.mode, 'defeat', 'Defeat on total army loss');

// Victory condition test & locked south power airlock unlock
fresh();
assert.equal(s.doors?.length, 3, 'Airless Moon M1 airlock doors present');
const lockedDoor = s.doors.find(d => d.key === 'lunar-power-airlock');
assert(lockedDoor && lockedDoor.locked, 'lunar-power-airlock starts locked');
const alphaTerm = s.terminals.find(t => t.key === 'lunar-comm-alpha');
f.interact({ x: alphaTerm.x, y: alphaTerm.y }, alphaTerm);
assert.equal(lockedDoor.locked, false, 'lunar-comm-alpha unlocks lunar-power-airlock');
s.terminals.forEach(t => (t.active = true));
s.nests.forEach(n => (n.hp = 0));
s.aliens = [];
s.customWaves.emitted = s.customWaves.arrivals.length;
s.customWaves.index = s.customWaves.arrivals.length;
run();
assert.equal(s.mode, 'victory', 'Victory awarded on terminal activation, nest destruction, and clearing all enemies');

console.log('Passed Airless Moon Lunar Outpost Strike objective, profile, route, specialist and victory checks.');

if (!process.argv.includes('--record')) process.exit(0);

const logs = [];
for (const d of ['veryeasy', 'easy', 'normal', 'hard', 'veryhard']) {
  const box = setup();
  box.document.querySelector('#difficulty').value = d;
  box.window.triumph.loadCustomMission(id);
  const fx = box.window.__fixture(), st = fx.state;
  st.mode = 'playing';
  box.document.querySelector('#pause').onclick();
  for (let i = 0; i < 3000 && st.mode === 'playing'; i++) fx.update(0.02);
  logs.push({
    difficulty: d,
    time: +st.t.toFixed(1),
    mode: st.mode,
    army: st.humans.filter(u => u.alive && u.type !== 'commander' && u.type !== 'combat-drone').length,
    bugs: st.aliens.length,
    kills: st.kills,
    emitted: st.customWaves.emitted,
    budget: st.customWaves.arrivals.length,
    interval: st.customMission.nestInterval
  });
}
fs.mkdirSync('docs/design', { recursive: true });
fs.writeFileSync(
  'docs/design/airless-moon-lunar-pressure.json',
  JSON.stringify({ method: 'Full VM runtime simulation', logs }, null, 2) + '\n'
);
console.log('Passed Airless Moon stationary pressure:', JSON.stringify(logs));
