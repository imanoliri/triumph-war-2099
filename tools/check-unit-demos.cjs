'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
process.chdir(root);

const unitDemosSrc = fs.readFileSync('src/unit-demos.js', 'utf8');

// 1. Static hygiene checks: zero Math.random, zero fetch, zero document.createElement / document.
assert.ok(!/\bMath\.random\s*\(/.test(unitDemosSrc), 'src/unit-demos.js must not call Math.random()');
assert.ok(!/\bfetch\s*\(/.test(unitDemosSrc), 'src/unit-demos.js must not call fetch()');
assert.ok(!/\bdocument\s*\./.test(unitDemosSrc), 'src/unit-demos.js must not touch document.*');

// 2. Load real modules in Node VM (with runtime traps on Math.random, fetch, document)
let rafCallbacks = new Map();
let nextRafId = 1;
const canceledRafIds = [];

class ImageMock {
  constructor() {
    this.complete = true;
    this.naturalWidth = 24;
  }
}

const forbiddenTrap = name => new Proxy(() => {
  throw new Error(`Forbidden runtime call to ${name}`);
}, {
  get(_, prop) {
    throw new Error(`Forbidden runtime access to ${name}.${String(prop)}`);
  }
});

const sandbox = {
  console,
  Math: new Proxy(Math, {
    get(target, prop) {
      if (prop === 'random') throw new Error('Math.random is forbidden in unit-demos');
      const v = target[prop];
      return typeof v === 'function' ? v.bind(target) : v;
    }
  }),
  JSON,
  Set,
  Map,
  Number,
  String,
  Array,
  Object,
  Boolean,
  Image: ImageMock,
  fetch: () => { throw new Error('fetch is forbidden in unit-demos'); },
  document: forbiddenTrap('document'),
  window: {},
  requestAnimationFrame: cb => {
    const id = nextRafId++;
    rafCallbacks.set(id, cb);
    return id;
  },
  cancelAnimationFrame: id => {
    canceledRafIds.push(id);
    rafCallbacks.delete(id);
  }
};
sandbox.window = sandbox;
vm.createContext(sandbox);

for (const file of [
  'assets/original-data.js',
  'src/desert-worm.js',
  'src/desert-riders.js',
  'src/enemy-pixel-art.js',
  'src/rendering.js',
  'src/campaign-menu-data.js',
  'src/unit-demos.js'
]) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
}

const demos = sandbox.window.TriumphUnitDemos;
const menuData = sandbox.window.TriumphCampaignMenuData;

assert.ok(demos, 'window.TriumphUnitDemos must be defined');
assert.equal(demos.W, 288);
assert.equal(demos.H, 128);
assert.equal(demos.DURATION, 4.8);

// 3. Verify DEMO_IDS covers all 35 troopers + 8 ENEMY_DOSSIERS + krate-bug + queen (45 total)
const expectedTroopers = Object.keys(menuData.TROOPER_DOSSIERS);
const expectedEnemies = [...Object.keys(menuData.ENEMY_DOSSIERS), 'krate-bug', 'queen'];
const expectedAll = [...expectedTroopers, ...expectedEnemies];

assert.equal(expectedTroopers.length, 35, '35 trooper dossiers');
assert.equal(expectedEnemies.length, 10, '10 enemy types');
assert.equal(demos.DEMO_IDS.length, 45, 'DEMO_IDS has exactly 45 units');
assert.deepEqual([...demos.DEMO_IDS].sort(), [...expectedAll].sort(), 'DEMO_IDS matches all 35 troopers + 10 enemies');
assert.equal(demos.hasDemo('unknown-unit'), false);

for (const id of expectedAll) {
  assert.equal(demos.hasDemo(id), true, `hasDemo(${id})`);
  const meta = demos.getMeta(id);
  assert.ok(meta && meta.id === id && meta.title && meta.planet && meta.accent, `getMeta(${id}) valid`);
}

// 4. Execute renderFrame(ctx, id, t) across 4 phases for ALL 45 units
function createInspectCtx() {
  const calls = [];
  let saveDepth = 0;
  let maxDepth = 0;
  const props = {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    font: '10px monospace',
    textAlign: 'left',
    imageSmoothingEnabled: true
  };

  const checkArgs = (method, args) => {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (typeof a === 'number') {
        assert.ok(Number.isFinite(a), `Non-finite numeric arg in ${method}: ${a}`);
      }
    }
  };

  const ctx = new Proxy(props, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === '__stats') return () => ({ calls, saveDepth, maxDepth });
      return (...args) => {
        if (prop === 'save') {
          saveDepth++;
          if (saveDepth > maxDepth) maxDepth = saveDepth;
        } else if (prop === 'restore') {
          saveDepth--;
          assert.ok(saveDepth >= 0, 'ctx.restore() called with saveDepth < 0');
        } else if (prop === 'setLineDash') {
          assert.ok(Array.isArray(args[0]), 'setLineDash expects array');
        } else {
          checkArgs(String(prop), args);
        }
        calls.push([String(prop), ...args.map(v => (v && v.src ? v.src : Array.isArray(v) ? [...v] : v))]);
      };
    },
    set(target, prop, value) {
      if (prop === 'globalAlpha') {
        assert.ok(Number.isFinite(value), `Non-finite globalAlpha: ${value}`);
      }
      target[prop] = value;
      calls.push(['set', String(prop), value]);
      return true;
    }
  });
  return ctx;
}

const phases = [0.3, 1.4, 2.7, 4.1];
const unitSignatures = new Map();

for (const id of demos.DEMO_IDS) {
  const phaseSignatures = new Set();
  for (const t of phases) {
    const ctx = createInspectCtx();
    const ok = demos.renderFrame(ctx, id, t);
    assert.equal(ok, true, `renderFrame succeeded for ${id} at t=${t}`);
    const stats = ctx.__stats();
    assert.equal(stats.saveDepth, 0, `Balanced save/restore for ${id} at t=${t} (remaining depth ${stats.saveDepth})`);
    assert.ok(stats.calls.length > 30, `Non-empty draw commands for ${id} at t=${t} (${stats.calls.length})`);
    const sig = JSON.stringify(stats.calls);
    phaseSignatures.add(sig);
    if (t === 1.4) unitSignatures.set(id, sig);
  }
  assert.equal(phaseSignatures.size, phases.length, `All 4 phases render distinct frames for ${id}`);
}

assert.equal(new Set(unitSignatures.values()).size, demos.DEMO_IDS.length, 'All 45 units produce distinct draw output');

// 4b. Verify crisp fallback rendering when ORIGINAL is absent (e.g. cold/unloaded sprite sheets)
const savedOriginal = sandbox.window.ORIGINAL;
sandbox.window.ORIGINAL = null;
for (const id of demos.DEMO_IDS) {
  const ctx = createInspectCtx();
  assert.equal(demos.renderFrame(ctx, id, 1.4), true, `Fallback renderFrame succeeded for ${id}`);
  const stats = ctx.__stats();
  assert.equal(stats.saveDepth, 0, `Balanced fallback save/restore for ${id}`);
  assert.ok(stats.calls.length > 30, `Non-empty fallback draw commands for ${id}`);
}
sandbox.window.ORIGINAL = savedOriginal;

// 5. Verify mount, togglePause, click-to-pause, tick, unmount, and unmountAll lifecycle
function makeCanvasMock(id = 'c') {
  const listeners = new Map();
  let lastCtx = null;
  return {
    id,
    width: 288,
    height: 128,
    addEventListener(type, fn) {
      const list = listeners.get(type) || [];
      list.push(fn);
      listeners.set(type, list);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type) || [];
      listeners.set(type, list.filter(f => f !== fn));
    },
    click() {
      for (const fn of listeners.get('click') || []) fn({ stopPropagation() {} });
    },
    getContext() {
      lastCtx = createInspectCtx();
      return lastCtx;
    },
    lastCalls: () => lastCtx?.__stats()?.calls || [],
    listenerCount: type => (listeners.get(type) || []).length
  };
}

assert.equal(demos.activeCount(), 0);
const c1 = makeCanvasMock('c1');
const c2 = makeCanvasMock('c2');
const c3 = makeCanvasMock('c3');

assert.equal(demos.mount(c1, 'snow-sniper'), true);
assert.equal(demos.activeCount(), 1);
assert.equal(c1.listenerCount('click'), 1);
assert.ok(rafCallbacks.size === 1, 'mount starts shared rAF loop');

// Re-mounting same canvas must not duplicate click listeners
assert.equal(demos.mount(c1, 'commander'), true);
assert.equal(demos.activeCount(), 1);
assert.equal(c1.listenerCount('click'), 1);

// Click toggles pause and draws PAUSED badge
c1.click();
assert.ok(c1.lastCalls().some(call => call[0] === 'fillText' && call[1] === 'PAUSED'), 'Click pauses and renders PAUSED badge');
c1.click();
assert.ok(!c1.lastCalls().some(call => call[0] === 'fillText' && call[1] === 'PAUSED'), 'Second click resumes');

// Explicit togglePause API
assert.equal(demos.togglePause(c1), true);
assert.equal(demos.togglePause(c1), false);

// Advance scheduler tick
const firstRaf = [...rafCallbacks.values()][0];
rafCallbacks.clear();
firstRaf(100);
assert.ok(rafCallbacks.size === 1, 'tick reschedules next frame while active');

// Mount c2 inside a container mock (children-based, like check-campaign-menu) and c3 outside
const container = { children: [{ children: [c2] }] };
assert.equal(demos.mount(c2, 'brace-beetle'), true);
assert.equal(demos.mount(c3, 'desert-worm'), true);
assert.equal(demos.activeCount(), 3);

const removed = demos.unmountAll(container);
assert.equal(removed, 1, 'unmountAll(container) only unmounts canvases inside container');
assert.equal(demos.activeCount(), 2);
assert.equal(c2.listenerCount('click'), 0, 'unmountAll removes click listener');

assert.equal(demos.unmount(c1), true);
assert.equal(demos.activeCount(), 1);
assert.equal(demos.unmount(c3), true);
assert.equal(demos.activeCount(), 0);
assert.ok(canceledRafIds.length >= 1, 'Final unmount cancels rAF loop cleanly');

console.log('Passed unit combat demo checks: 45 units (35 troopers + 10 enemies), 4 phases each, balanced save/restore, finite coords, distinct rendering & clean rAF lifecycle.');
