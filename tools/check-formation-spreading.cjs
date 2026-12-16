'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];

function setup(missionId = 'custom-capital-district-twelve', { omitPause = false } = {}) {
  let src = source;
  if (omitPause) {
    src = src.replace("for(const id of ['#start','#pause','#reset','#options','#close'])elements[id]={setAttribute:noop};", "for(const id of ['#start','#reset','#options','#close'])elements[id]={setAttribute:noop};");
  }
  const box = new Function('require', 'module', '__dirname', src + '\nreturn {sandbox,elements,handlers};')(require, {}, __dirname);
  const w = box.sandbox.window;
  w.triumph.loadCustomMission(missionId);
  const f = w.__fixture();
  const s = f.state;
  Object.assign(s, {
    t: 0,
    mode: 'playing',
    mask: null,
    rocks: [],
    doors: [],
    props: [],
    nests: [],
    vents: [],
    pickups: [],
    cannons: [],
    bullets: [],
    aliens: [],
    customWaves: null,
    customAirPending: false
  });
  if (w.triumph.state().paused) {
    if (box.elements['#pause']) box.elements['#pause'].onclick();
    else {
      box.handlers.keydown({ code: 'Space', preventDefault: () => {} });
      box.handlers.keyup({ code: 'Space' });
    }
  }
  return { w, f, s, elements: box.elements, handlers: box.handlers };
}

function minPairDist(units) {
  let min = Infinity;
  for (let i = 0; i < units.length; i++) {
    for (let j = i + 1; j < units.length; j++) {
      const d = Math.hypot(units[i].x - units[j].x, units[i].y - units[j].y);
      if (d < min) min = d;
    }
  }
  return min;
}

// 1. 6 soldiers stacked at (400, 400) while idle/guarding (order === 3) spread apart smoothly to >= 14px.
{
  const { f, s } = setup();
  const squad = [];
  for (let i = 0; i < 6; i++) {
    const u = f.addTroop(52, 400, 400, 'soldier');
    u.x = 400;
    u.y = 400;
    u.order = 3;
    u.anchor = { x: 400, y: 400 };
    squad.push(u);
  }
  s.humans = squad;
  for (let i = 0; i < 80; i++) f.update(0.02);
  const minD = minPairDist(squad);
  assert(minD >= 14, `Idle/guard stacked squad spread to min pairwise distance ${minD.toFixed(2)} >= 14px`);
  for (const u of squad) {
    assert(!f.blocked(u.x, u.y), 'Spread position stays unblocked');
  }
}

// 2. Squad of 6 soldiers attackMoveTo({ x: 600, y: 400 }) near a wall arrives and finishes spreading >= 14px.
{
  const { f, s } = setup();
  s.rocks = [{ x: 615, y: 340, w: 30, h: 120 }]; // Wall right beside destination to force destination clamping
  const squad = [];
  for (let i = 0; i < 6; i++) {
    const u = f.addTroop(52, 300 + (i % 3) * 18, 390 + Math.floor(i / 3) * 18, 'soldier');
    squad.push(u);
  }
  s.humans = squad;
  f.selection.clear();
  for (const u of squad) f.selection.add(u);
  f.attackMoveTo({ x: 600, y: 400 }, false);

  for (let i = 0; i < 600; i++) f.update(0.02);
  assert(squad.every(u => u.attackMove === null), 'All 6 soldiers complete attackMove arrival');
  const minD = minPairDist(squad);
  assert(minD >= 14, `Wall-adjacent attackMove squad maintains min pairwise distance ${minD.toFixed(2)} >= 14px`);
  for (const u of squad) {
    assert(!f.blocked(u.x, u.y), 'No soldier pushed into wall');
    assert(Math.hypot(u.x - 600, u.y - 400) < 90, 'Soldiers stay clustered near ordered destination');
  }
}

// 3. drone-operator + combat-drone separation respects 180px leash even when initially stacked.
{
  const { w, f, s } = setup();
  s.customMission = { ...s.customMission, environment: 'Airless Moon', worldRoster: w.TriumphCustomMissions.worldRosters['Airless Moon'] };
  const op = f.addTroop(52, 400, 400, 'drone-operator');
  const drone = op.drone;
  assert(drone, 'Drone operator spawns combat-drone');
  op.x = 400; op.y = 400; op.order = 3; op.anchor = { x: 400, y: 400 };
  drone.x = 400; drone.y = 400;
  s.humans = [op, drone];

  for (let i = 0; i < 80; i++) {
    f.update(0.02);
    assert(Math.hypot(op.x - drone.x, op.y - drone.y) <= 180 + 1e-6, '180px leash preserved at every tick');
  }
  const d = Math.hypot(op.x - drone.x, op.y - drone.y);
  assert(d >= 14 && d <= 180, `Operator and drone separated cleanly (${d.toFixed(2)}px) within 180px leash`);
}

// 4. Null-safe #pause: omitting #pause element from DOM does not throw on init, update, or pause toggle.
{
  const { w, f, s, handlers } = setup('custom-capital-district-twelve', { omitPause: true });
  assert.equal(w.triumph.state().paused, false);
  handlers.keydown({ code: 'Space', preventDefault: () => {} });
  handlers.keyup({ code: 'Space' });
  assert.equal(w.triumph.state().paused, true, 'Space toggles tactical mode cleanly without #pause DOM node');
  f.update(0.02);
  assert.equal(s.t, 0, 'Paused state freezes clock without #pause DOM node');
}

console.log('Passed continuous soldier formation spreading & null-safe #pause checks (Ticket #51).');
