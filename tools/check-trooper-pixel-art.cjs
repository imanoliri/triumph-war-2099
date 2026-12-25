'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const src = fs.readFileSync('src/trooper-pixel-art.js', 'utf8');
assert(!src.includes('document.'), 'src/trooper-pixel-art.js must contain zero document. references');
assert(!src.includes('Math.random('), 'src/trooper-pixel-art.js must contain zero Math.random( calls');

const expectedTypes = [
  'rider-scout', 'dune-guard', 'field-mechanic', 'snow-sniper', 'winter-gunner',
  'demolition-trooper', 'cooling-trooper', 'recon', 'field-medic', 'shield-trooper',
  'laser-cannon', 'suppressor', 'grenadier', 'corner-ambusher', 'flamethrower-trooper',
  'jetpack-infantry', 'heavy-riveter', 'arc-technician', 'weapon-specialist', 'bounty-hunter',
  'tracker', 'chemical-trooper', 'heavy-trooper', 'drone-operator', 'combat-drone',
  'mobile-skirmisher', 'platform-defender', 'incendiary-trooper', 'recovery-trooper',
  'mine-layer', 'breacher'
];

function createSandbox(withPixelArt = true) {
  const sb = { console, Math, JSON, Set, Map, Object, Array, Number, Boolean, String };
  sb.window = sb;
  vm.createContext(sb);
  if (withPixelArt) vm.runInContext(src, sb);
  vm.runInContext(fs.readFileSync('src/rendering.js', 'utf8'), sb);
  return sb;
}

function captureDraw(fn) {
  const calls = [];
  const colors = new Set();
  const ctx = new Proxy(
    { imageSmoothingEnabled: true, globalAlpha: 1 },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...a) => calls.push([k, ...a])),
      set: (o, k, v) => {
        if (k === 'fillStyle' && typeof v === 'string' && v.startsWith('#')) colors.add(v);
        calls.push(['set', k, v]);
        o[k] = v;
        return true;
      }
    }
  );
  fn(ctx);
  return { calls, colors };
}

function silhouetteMask(pa, type, dir = 0) {
  const mask = new Uint8Array(pa.W * pa.H);
  const ctx = {
    save() {}, restore() {}, beginPath() {}, ellipse() {}, fill() {},
    fillStyle: '', imageSmoothingEnabled: false,
    fillRect(x, y, w, h) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix >= 0 && ix < pa.W && iy >= 0 && iy < pa.H) mask[iy * pa.W + ix] = 1;
        }
      }
    }
  };
  pa.drawTrooper(ctx, { type, x: pa.HX, y: pa.HY, angle: -dir * Math.PI / 4 }, 0);
  return Buffer.from(mask).toString('hex');
}

const sb = createSandbox(true);
const pa = sb.window.TriumphTrooperPixelArt;
const render = sb.window.TriumphRendering;

assert.deepEqual([...pa.TYPES].sort(), [...expectedTypes].sort(), 'All 31 custom specialist types registered');
assert.equal(pa.hasStandaloneSprite('soldier'), false, 'Original soldier keeps recovered sprite 52');
assert.equal(pa.hasStandaloneSprite('commander'), false, 'Original commander keeps recovered sprite 51');
assert.equal(pa.hasStandaloneSprite('commando'), false, 'Original commando keeps recovered sprite 52');

// 1. Unique silhouettes, colors, save/restore balance, and 8-direction orientations
const silhouettes = new Map();
for (const type of expectedTypes) {
  assert.equal(pa.hasStandaloneSprite(type), true, `${type} uses standalone sprite`);
  const fp = silhouetteMask(pa, type, 0);
  assert.equal(silhouettes.has(fp), false, `Duplicate silhouette between ${type} and ${silhouettes.get(fp)}`);
  silhouettes.set(fp, type);

  const dirHashes = new Set();
  for (let dir = 0; dir < 8; dir++) {
    const angle = -dir * Math.PI / 4;
    const res = captureDraw(ctx => pa.drawTrooper(ctx, { type, x: 100, y: 100, angle }, 0));
    const rects = res.calls.filter(c => c[0] === 'fillRect').length;
    assert.ok(rects > 20, `${type} dir ${dir} emits > 20 RLE fillRects (got ${rects})`);
    assert.ok(res.colors.size >= 5, `${type} dir ${dir} uses >= 5 colors (got ${res.colors.size})`);
    assert.equal(
      res.calls.filter(c => c[0] === 'save').length,
      res.calls.filter(c => c[0] === 'restore').length,
      `${type} balances save/restore`
    );
    dirHashes.add(JSON.stringify(res.calls.filter(c => c[0] === 'fillRect')));
  }
  assert.ok(dirHashes.size >= 4, `${type} varies across orientations (got ${dirHashes.size} distinct views)`);

  // Walk animation frames differ when movingUntil > time
  const idle = captureDraw(ctx => pa.drawTrooper(ctx, { type, x: 100, y: 100, angle: 0, movingUntil: 0 }, 0));
  const walk0 = captureDraw(ctx => pa.drawTrooper(ctx, { type, x: 100, y: 100, angle: 0, movingUntil: 2 }, 0.05));
  const walk1 = captureDraw(ctx => pa.drawTrooper(ctx, { type, x: 100, y: 100, angle: 0, movingUntil: 2 }, 0.25));
  assert.notDeepEqual(walk0.calls, walk1.calls, `${type} walk0 and walk1 animation frames differ`);
  assert.notDeepEqual(idle.calls, walk0.calls, `${type} idle and walk frames differ`);
}

// 2. Role active-state visual cues
{
  const jpGround = captureDraw(ctx => pa.drawTrooper(ctx, { type: 'jetpack-infantry', x: 100, y: 100, angle: 0 }, 0));
  const jpLeap = captureDraw(ctx => pa.drawTrooper(ctx, { type: 'jetpack-infantry', x: 100, y: 100, angle: 0, jetpack: { leap: {} } }, 0));
  assert.notDeepEqual(jpGround.calls, jpLeap.calls, 'jetpack-infantry leap renders thruster plume & elevation');
}

// 3. Rendering integration skips underlying sprite 52 for standalone specialists, preserves soldier/commando
{
  const drawCalls = [];
  const spriteCalls = [];
  const orig = {
    objects: { 52: { image: 155 }, 51: { image: 155 } },
    images: { 155: { hx: 7, hy: 20 } }
  };
  const makeCtx = () => new Proxy(
    { imageSmoothingEnabled: true, globalAlpha: 1 },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...a) => drawCalls.push([k, ...a])),
      set: (o, k, v) => ((o[k] = v), true)
    }
  );
  const baseServices = {
    sprite: (obj, ...rest) => { spriteCalls.push(obj); return true; },
    selectable: () => false, selectedCommander: () => null,
    reinforcementStatus: () => ({}), hasRespawnSupport: () => false,
    missionProgress: () => ({ label: '' }), currentMission: () => ({ name: '', brief: '' }),
    riders: { draw() {} }, worm: { draw() {} }, rally: { draw() {} },
    breeding: { frame: () => 0 }, vents: { draw() {} }, jungleAmbush: {}, volcanicHazards: { draw() {} }
  };
  const baseState = {
    t: 0, mode: 'playing', level: 0, score: [0, 0, 0, 0], rocks: [], flowers: [], nests: [],
    pickups: [], reinforcements: [], drops: [], aliens: [], bullets: [], effects: [], vents: [],
    humans: [
      { id: 1, type: 'commander', team: 'human', alive: true, order: 0, grenades: 0, weapon: 0, x: 40, y: 100, angle: 0 },
      { id: 2, type: 'commander', team: 'human', alive: true, order: 0, grenades: 0, weapon: 0, x: 50, y: 100, angle: 0 },
      { id: 3, type: 'commander', team: 'human', alive: true, order: 0, grenades: 0, weapon: 0, x: 60, y: 100, angle: 0 },
      { id: 4, type: 'commander', team: 'human', alive: true, order: 0, grenades: 0, weapon: 0, x: 70, y: 100, angle: 0 },
      { type: 'soldier', team: 'human', alive: true, x: 100, y: 100, angle: 0 },
      { type: 'snow-sniper', team: 'human', alive: true, x: 150, y: 100, angle: 0 },
      { type: 'bounty-hunter', team: 'human', alive: true, x: 200, y: 100, angle: 0 }
    ]
  };
  const inputState = { selection: new Set(), rallyPoints: [] };
  const view = { W: 1024, H: 768, colors: ['#ff0', '#0ff', '#f0f', '#0f0'], orders: ['N', 'F', 'A', 'D'], paused: false };
  render.draw(makeCtx(), baseState, inputState, { original: orig, background: { complete: true, naturalWidth: 10 } }, view, baseServices);
  assert.deepEqual(spriteCalls, [51, 51, 51, 51, 52], 'Only base commanders (51) and soldier (52) call original sprites; specialists skip them');
}

// 4. OffscreenCanvas caching path (fresh sandbox so cache starts empty)
{
  const ocSb = createSandbox(true);
  let created = 0;
  ocSb.OffscreenCanvas = class OffscreenCanvas {
    constructor(w, h) { this.width = w; this.height = h; created++; }
    getContext() { return { imageSmoothingEnabled: false, fillStyle: '', fillRect() {} }; }
  };
  const drawn = [];
  const ctx = new Proxy(
    { imageSmoothingEnabled: true, globalAlpha: 1 },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...a) => { if (k === 'drawImage') drawn.push(a); }),
      set: (o, k, v) => ((o[k] = v), true)
    }
  );
  ocSb.window.TriumphTrooperPixelArt.drawTrooper(ctx, { type: 'shield-trooper', x: 50, y: 60, angle: 0 }, 0);
  ocSb.window.TriumphTrooperPixelArt.drawTrooper(ctx, { type: 'shield-trooper', x: 70, y: 80, angle: 0 }, 0);
  assert.equal(created, 1, 'OffscreenCanvas frame is cached across repeated draws');
  assert.equal(drawn.length, 2, 'Cached OffscreenCanvas drawn via ctx.drawImage');
  delete ocSb.OffscreenCanvas;
}

// 5. Fallback path when TriumphTrooperPixelArt is absent
{
  const fb = createSandbox(false);
  const imgDraws = [];
  const ctx = new Proxy(
    { imageSmoothingEnabled: true, globalAlpha: 1 },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...a) => { if (k === 'drawImage') imgDraws.push(a[0].src); }),
      set: (o, k, v) => ((o[k] = v), true)
    }
  );
  const orig = { objects: { 52: { image: 155 } }, images: { 155: { hx: 7, hy: 20 } } };
  fb.window.TriumphRendering.guideSoldier(ctx, orig, src => ({ src, complete: true, naturalWidth: 24 }), 'snow-sniper');
  assert.deepEqual(imgDraws, ['assets/images/155.png'], 'Fallback restores sprite 52 + variantMark');
}

console.log('Passed trooper pixel-art checks: 31 unique standalone silhouettes, 8 orientations, walk/idle & leap animations, soldier 52 skipped for specialists, OffscreenCanvas cache, and fallback.');
