'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const box = new Function('require', 'module', '__dirname', source + '\nreturn {sandbox,elements,handlers};')(require, {}, __dirname);
const w = box.sandbox.window;
const api = w.triumph;
const render = w.TriumphRendering;

function spyCtx() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => { calls.push(['call', k, ...args]); }),
    set: (o, k, v) => { calls.push(['set', k, v]); o[k] = v; return true; }
  });
  return { ctx, calls };
}

assert.equal(typeof render.reinforcementEntryArrows, 'function', 'TriumphRendering exports reinforcementEntryArrows');

// 1. Original Mission 1: Ground spawner at (-8, 171) -> clamped (18, 171) pointing East (0); ITEM CREATOR excluded.
{
  api.loadMission(1);
  const s = w.__fixture().state;
  const arrows = render.reinforcementEntryArrows(s, 1024, 768);
  assert.equal(arrows.length, 1, 'M1 emits 1 ground spawner entry arrow (ITEM CREATOR excluded)');
  assert.equal(arrows[0].kind, 'ground');
  assert.equal(arrows[0].x, 18);
  assert.equal(arrows[0].y, 171);
  assert(Math.abs(arrows[0].angle) < 1e-6, 'M1 west-edge spawner points East inward');
}

// 2. Original Mission 3: Ground spawner at (188, -7) -> clamped (188, 46) pointing South (PI/2).
{
  api.loadMission(3);
  const s = w.__fixture().state;
  const arrows = render.reinforcementEntryArrows(s, 1024, 768);
  assert.equal(arrows.length, 1);
  assert.equal(arrows[0].x, 188);
  assert.equal(arrows[0].y, 46);
  assert(Math.abs(arrows[0].angle - Math.PI / 2) < 1e-6, 'M3 north-edge spawner points South inward');
}

// 3. Custom mission with scheduledAir points (District Twelve: 3 air relief columns).
{
  api.loadCustomMission('custom-capital-district-twelve');
  const s = w.__fixture().state;
  const arrows = render.reinforcementEntryArrows(s, 1024, 768);
  const airArrows = arrows.filter(a => a.kind === 'air');
  assert.equal(airArrows.length, 3, 'District Twelve shows 3 scheduledAir entry arrows');
  for (const a of airArrows) {
    assert.equal(a.y, 46, 'Scheduled air arrow clamped cleanly below HUD');
    assert(Math.abs(a.angle - Math.PI / 2) < 1e-6, 'Scheduled air arrow points straight south');
  }
}

// 4. Helper path vector + active inbound reinforcements + 32px deduplication + margin clamping.
{
  const expectedAngle = Math.atan2(60, 120);
  const mockState = {
    t: 1.5,
    mode: 'playing',
    level: 0,
    score: [0, 0, 0, 0],
    humans: [1, 2, 3, 4].map(id => ({ id, type: 'commander', team: 'human', alive: true, x: 50, y: 100 + id * 30, angle: 0, order: 0, grenades: 3, weapon: 0 })),
    aliens: [],
    nests: [],
    flowers: [],
    pickups: [],
    drops: [],
    bullets: [],
    effects: [],
    rocks: [],
    doors: [],
    terminals: [],
    props: [],
    cannons: [],
    vents: [],
    reinforcements: [
      { x: 500, y: -20, angle: Math.PI / 2, kind: 'air', finished: false },
      { x: 510, y: -10, angle: Math.PI / 2, kind: 'air', finished: false }, // within 32px -> deduplicated
      { x: 900, y: -40, angle: Math.PI / 2, kind: 'air', finished: true }   // finished -> ignored
    ],
    support: {
      helpers: [
        { name: 'Carrier Entry', x: -10, y: 200, path: [[-10, 200], [110, 260]] },
        { name: 'ITEM CREATOR', x: 512, y: 384 }
      ]
    },
    customMission: {
      scheduledAir: { at: 20, points: [[200, 300]] },
      objective: {}
    }
  };
  const arrows = render.reinforcementEntryArrows(mockState, 1024, 768);
  assert.equal(arrows.length, 3, 'Deduplicates within 32px and ignores finished & ITEM CREATOR');
  for (const a of arrows) {
    assert(a.x >= 18 && a.x <= 1024 - 18, `Clamped x ${a.x}`);
    assert(a.y >= 46 && a.y <= 768 - 18, `Clamped y ${a.y}`);
  }
  const carrier = arrows.find(a => a.kind === 'ground');
  assert(carrier && Math.abs(carrier.angle - expectedAngle) < 1e-6, 'Carrier helper points along initial path vector');

  // Render via draw() and verify discrete chevrons (no extra text boxes, bounded globalAlpha, expected colors).
  const emptyState = { ...mockState, reinforcements: [], support: { helpers: [] }, customMission: { objective: {} } };
  const spyEmpty = spyCtx();
  const view = { W: 1024, H: 768, colors: ['#a9e867', '#68c9f5', '#f3d65a', '#ee917a'], orders: ['NORMAL', 'FOLLOW', 'ATTACK', 'DEFEND'], paused: false };
  const services = {
    sprite: () => false,
    selectable: () => false,
    selectedCommander: () => null,
    reinforcementStatus: () => ({}),
    hasRespawnSupport: () => false,
    missionProgress: () => ({ label: 'TEST' }),
    currentMission: () => ({ name: 'TEST', brief: '' }),
    riders: { draw: () => {} },
    worm: { draw: () => {} },
    rally: { draw: () => {} },
    vents: { draw: () => {} },
    breeding: { frame: () => 0 }
  };
  const spyWith = spyCtx();
  render.draw(spyEmpty.ctx, emptyState, { selection: new Set(), rallyPoints: [] }, { original: null, background: {} }, view, services);
  render.draw(spyWith.ctx, mockState, { selection: new Set(), rallyPoints: [] }, { original: null, background: {} }, view, services);

  const emptyTexts = spyEmpty.calls.filter(c => c[0] === 'call' && c[1] === 'fillText').length;
  const withTexts = spyWith.calls.filter(c => c[0] === 'call' && c[1] === 'fillText').length;
  assert.equal(withTexts, emptyTexts, 'Entry arrows emit zero intrusive text labels');

  const alphas = spyWith.calls.filter(c => c[0] === 'set' && c[1] === 'globalAlpha').map(c => c[2]);
  assert(alphas.some(a => a >= 0.42 - 1e-6 && a <= 0.58 + 1e-6), 'Uses subtle semi-transparent globalAlpha 0.42..0.58');
  const strokes = spyWith.calls.filter(c => c[0] === 'set' && c[1] === 'strokeStyle').map(c => c[2]);
  assert(strokes.includes('#d9e69a'), 'Ground/carrier arrow uses muted olive-gold #d9e69a');
  assert(strokes.includes('#8ad9fa'), 'Air arrow uses muted cyan #8ad9fa');
}

console.log('Passed reinforcement entry direction arrow checks (Ticket #46).');
