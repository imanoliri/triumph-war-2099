'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

// 1. Zero DOM & zero Math.random invariants
const pixelArtSrc = fs.readFileSync('src/boss-pixel-art.js', 'utf8');
assert(!pixelArtSrc.includes('document.'), 'src/boss-pixel-art.js must contain zero document. references');
assert(!pixelArtSrc.includes('Math.random('), 'src/boss-pixel-art.js must contain zero Math.random( calls');

function createSandbox(withPixelArt = true) {
  const sandbox = { console, Math, JSON, Set, Map, Object, Array, Number, Boolean, String };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  if (withPixelArt) {
    vm.runInContext(pixelArtSrc, sandbox);
  }
  vm.runInContext(fs.readFileSync('src/planet-bosses.js', 'utf8'), sandbox);
  return sandbox;
}

function captureBossDraw(pb, boss, stateObj) {
  const calls = [];
  const colors = new Set();
  const alphaChanges = [];
  const smoothingValues = [];
  const ctx = new Proxy(
    { globalAlpha: 1, imageSmoothingEnabled: true },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => calls.push([k, ...args])),
      set: (o, k, v) => {
        if (k === 'fillStyle' && typeof v === 'string' && v.startsWith('#')) colors.add(v);
        if (k === 'globalAlpha') alphaChanges.push(v);
        if (k === 'imageSmoothingEnabled') smoothingValues.push(v);
        calls.push(['set', k, v]);
        o[k] = v;
        return true;
      }
    }
  );
  pb.drawBoss(ctx, boss, stateObj);
  return { calls, colors, alphaChanges, smoothingValues };
}

// 2. Verify all 13 BOSS_TYPES are registered & have valid PALETTES, MATRICES, walk0/walk1
const sb = createSandbox(true);
const pb = sb.window.TriumphPlanetBosses;
const pa = sb.window.TriumphBossPixelArt;

assert.ok(pa && typeof pa.drawBoss === 'function', 'TriumphBossPixelArt exported');
assert.equal(pb.BOSS_TYPES.length, 13, 'Expected 13 planet boss types');

const BROKEN_KEY_MAP = {
  'cryo-matriarch': 'carapaceBrokenUntil',
  'chitin-stalker-queen': 'carapaceBrokenUntil',
  'abyssal-leviathan': 'shellBrokenUntil',
  'spire-overmind': 'barrierBrokenUntil',
  'foundry-juggernaut': 'armorBrokenUntil',
  'dune-dreadnought': 'armorBrokenUntil',
  'mire-hydra': 'membraneBrokenUntil',
  'crater-tyrant': 'carapaceBrokenUntil',
  'sky-sovereign': 'exposedUntil',
  'ash-warden': 'carapaceBrokenUntil',
  'void-hull-behemoth': 'armorBrokenUntil'
};

for (const type of pb.BOSS_TYPES) {
  assert.ok(pa.TYPES.includes(type), `${type} registered in TriumphBossPixelArt.TYPES`);
  const pal = pa.PALETTES[type];
  const mat = pa.MATRICES[type];
  assert.ok(pal && typeof pal === 'object', `${type} has PALETTES entry`);
  assert.ok(mat && mat.frames, `${type} has MATRICES entry`);
  assert.ok(Array.isArray(mat.frames.walk0) && Array.isArray(mat.frames.walk1), `${type} has walk0 and walk1`);
  assert.notDeepEqual(mat.frames.walk0, mat.frames.walk1, `${type} walk0 and walk1 frames differ`);

  const h = mat.frames.walk0.length;
  const w = mat.frames.walk0[0].length;
  assert.ok(w >= 38 && w <= 44, `${type} grid width ${w} in [38, 44]`);
  assert.ok(h >= 38 && h <= 44, `${type} grid height ${h} in [38, 44]`);
  const renderedW = w * mat.scale;
  assert.ok(renderedW >= 50 && renderedW <= 68, `${type} rendered size ${renderedW}px in [50, 68]`);

  for (const fname of ['walk0', 'walk1']) {
    const rows = mat.frames[fname];
    assert.equal(rows.length, h, `${type}.${fname} height matches ${h}`);
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      assert.equal(row.length, w, `${type}.${fname} row ${y} is rectangular (${row.length} === ${w})`);
      for (const ch of row) {
        assert.ok(ch === '.' || Boolean(pal[ch]), `${type}.${fname} char '${ch}' exists in palette`);
      }
    }
  }

  // 3. Headless mock 2D context emits > 40 fillRect calls, uses >= 5 colors, balances save/restore
  const boss = pb.create(type, 500, 380);
  const baseDraw = captureBossDraw(pb, boss, { t: 0.0 });
  const fillRectCount = baseDraw.calls.filter(c => c[0] === 'fillRect').length;
  assert.ok(fillRectCount > 40, `${type} emits > 40 fillRect calls (got ${fillRectCount})`);
  assert.ok(baseDraw.colors.size >= 5, `${type} uses >= 5 distinct palette colors (got ${baseDraw.colors.size})`);
  assert.ok(baseDraw.smoothingValues.includes(false), `${type} sets imageSmoothingEnabled = false`);
  assert.equal(
    baseDraw.calls.filter(c => c[0] === 'save').length,
    baseDraw.calls.filter(c => c[0] === 'restore').length,
    `${type} balances save/restore`
  );

  // walk0 -> walk1 time animation differs
  const animDraw = captureBossDraw(pb, boss, { t: 0.3 });
  assert.notDeepEqual(animDraw.calls, baseDraw.calls, `${type} walk0/walk1 frame advances over time`);

  // Phase 2 glow/aura differs from Phase 1
  boss.boss.phase = 2;
  const phase2Draw = captureBossDraw(pb, boss, { t: 0.0 });
  assert.notDeepEqual(phase2Draw.calls, baseDraw.calls, `${type} phase 2 renders distinct aura`);
  boss.boss.phase = 1;

  // Untargetable sets globalAlpha < 1
  boss.boss.untargetable = true;
  const untargDraw = captureBossDraw(pb, boss, { t: 0.0 });
  assert.ok(untargDraw.alphaChanges.some(a => a < 1), `${type} respects b.untargetable (globalAlpha < 1)`);
  boss.boss.untargetable = false;

  // Broken armor visual state
  const brokenKey = BROKEN_KEY_MAP[type];
  if (brokenKey) {
    boss.boss[brokenKey] = 5.0;
    const brokenDraw = captureBossDraw(pb, boss, { t: 1.0 });
    const baseAt1 = captureBossDraw(pb, pb.create(type, 500, 380), { t: 1.0 });
    assert.notDeepEqual(brokenDraw.calls, baseAt1.calls, `${type} broken armor (${brokenKey}) alters sprite/overlay`);
  }
}

// 4. Chilled state on Magma Colossus turns molten core/fissures icy blue
{
  const magma = pb.create('magma-colossus', 500, 380);
  const hotDraw = captureBossDraw(pb, magma, { t: 1.0 });
  magma.boss.chilledUntil = 4.0;
  const chilledDraw = captureBossDraw(pb, magma, { t: 1.0 });
  assert.notDeepEqual(chilledDraw.calls, hotDraw.calls, 'magma-colossus chilledUntil > t alters rendering');
  assert.ok(
    chilledDraw.colors.has('#42b8f5') || chilledDraw.colors.has('#9ef0ff'),
    'magma-colossus chilled state uses icy blue fissures/core'
  );
}

// 5. OffscreenCanvas caching path
{
  let created = 0;
  const offscreenCalls = [];
  sb.OffscreenCanvas = class OffscreenCanvas {
    constructor(w, h) {
      this.width = w;
      this.height = h;
      created++;
    }
    getContext() {
      return {
        fillStyle: '',
        fillRect: (...args) => offscreenCalls.push(args)
      };
    }
  };
  const drawImageCalls = [];
  const ctxWithOffscreen = new Proxy(
    { globalAlpha: 1, imageSmoothingEnabled: true },
    {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => { if (k === 'drawImage') drawImageCalls.push(args); }),
      set: (o, k, v) => ((o[k] = v), true)
    }
  );
  const boss = pb.create('cryo-matriarch', 400, 300);
  pb.drawBoss(ctxWithOffscreen, boss, { t: 0.0 });
  pb.drawBoss(ctxWithOffscreen, boss, { t: 0.0 });
  assert.equal(created, 1, 'OffscreenCanvas frame is cached across repeated draws');
  assert.equal(drawImageCalls.length, 2, 'OffscreenCanvas path draws via ctx.drawImage');
  assert.ok(offscreenCalls.length > 40, 'OffscreenCanvas receives compiled RLE pixel spans');
  delete sb.OffscreenCanvas;
}

// 6. Fallback path when TriumphBossPixelArt is not loaded
{
  const fallbackSb = createSandbox(false);
  const fallbackPb = fallbackSb.window.TriumphPlanetBosses;
  for (const type of fallbackPb.BOSS_TYPES) {
    const boss = fallbackPb.create(type, 500, 380);
    const res = captureBossDraw(fallbackPb, boss, { t: 1.0 });
    assert.ok(res.calls.some(c => c[0] === 'fill' || c[0] === 'fillRect' || c[0] === 'stroke'), `${type} fallback drawBoss works`);
  }
}

console.log('Passed boss pixel-art checks: all 13 bosses, rectangular matrices, >40 fillRects, walk0/walk1, broken armor, chilled magma, phase 2, untargetable alpha, OffscreenCanvas cache, and fallback.');
