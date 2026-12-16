'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup() {
  const b = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements};')(require, {}, __dirname);
  b.w = b.sandbox.window;
  b.w.triumph.loadCustomMission('custom-snow-whiteout-signal');
  b.f = b.w.__fixture();
  b.s = b.f.state;
  b.ce = b.w.TriumphCustomEnemies;
  Object.assign(b.s, {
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
  b.elements['#pause'].onclick();
  return b;
}

const makeMarine = (b, x, y) => {
  const u = b.f.addTroop(52, x, y, 'soldier');
  u.hp = 20;
  u.cool = 100;
  u.order = 3;
  u.anchor = { x, y };
  b.s.humans = [u];
  return u;
};

// 1. Brace Beetle: 10 HP, raises frontal shield (+-60 deg) for 2.2s, 1.8s recovery, rear/side full damage
{
  const b = setup();
  const beetle = b.ce.create('brace-beetle', 500, 400, { angle: Math.PI });
  assert.equal(beetle.hp, 8);
  b.s.aliens = [beetle];
  makeMarine(b, 50, 700);

  // Direct frontal hit triggers brace.active
  b.f.damage(beetle, 2, 0, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(beetle.customEnemy.brace.active, true, 'Frontal hit raises brace shield');
  const hpAfterTrigger = beetle.hp;

  // Subsequent frontal hits within +-60 deg during 1.6s are absorbed
  b.s.t = 0.5;
  b.f.damage(beetle, 3, 0, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(beetle.hp, hpAfterTrigger, 'Frontal shot absorbed while braced');

  // Rear flanking shot deals full damage even while braced
  b.f.damage(beetle, 2, 0, { kind: 'projectile', dx: -1, dy: 0 });
  assert.equal(beetle.hp, hpAfterTrigger - 2, 'Rear flanking shot bypasses brace shield');

  // Side flanking shot (90 deg) deals full damage
  b.f.damage(beetle, 2, 0, { kind: 'projectile', dx: 0, dy: 1 });
  assert.equal(beetle.hp, hpAfterTrigger - 4, 'Side flanking shot deals full damage');

  // After 1.6s, enters 2.4s recovery window where frontal shots deal full damage
  b.s.t = 1.7;
  b.f.damage(beetle, 2, 0, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(beetle.customEnemy.brace.active, false, 'Shield drops after 1.6s');
  assert.equal(beetle.hp, hpAfterTrigger - 6, 'Frontal shot deals full damage during 2.4s recovery');
}

// 2. Signal Moth: 5 HP, 130px green pulse every 5.5s rallying bugs; breaking sight or killing cancels pulse
{
  const b = setup();
  const moth = b.ce.create('signal-moth', 400, 400, { nextPulseAt: 5.5 });
  assert.equal(moth.hp, 5);
  const grunt = b.f.spawnGroundBug(470, 400);
  const farGrunt = b.f.spawnGroundBug(600, 400);
  b.s.aliens = [moth, grunt, farGrunt];
  const marine = makeMarine(b, 300, 400);

  // Step through 5.5s with clear LOS
  for (let i = 0; i < 120; i++) b.f.update(0.05);
  assert(b.s.mothPulses?.length > 0 || (grunt.rallyBoostUntil || 0) > b.s.t, 'Signal Moth emitted rally pulse');
  assert.equal(grunt.ai?.target, marine, 'Nearby bug within 130px rallied to threat');
  assert.notEqual(farGrunt.ai?.target, marine, 'Bug beyond 130px not rallied by moth pulse');

  // Breaking sight cancels pending pulse
  const b2 = setup();
  const moth2 = b2.ce.create('signal-moth', 400, 400, { nextPulseAt: 0.8 });
  const bug2 = b2.f.spawnGroundBug(450, 400);
  b2.s.aliens = [moth2, bug2];
  makeMarine(b2, 300, 400);
  b2.f.update(0.4); // starts windup
  assert.notEqual(moth2.customEnemy.pulseAt, null);
  b2.s.rocks = [{ x: 340, y: 360, w: 20, h: 80 }]; // block LOS
  b2.f.update(0.6);
  assert.equal(bug2.rallyBoostUntil, undefined, 'Breaking LOS cancels pending pulse');

  // Killing moth cancels pending pulse
  const b3 = setup();
  const moth3 = b3.ce.create('signal-moth', 400, 400, { nextPulseAt: 0.8 });
  const bug3 = b3.f.spawnGroundBug(450, 400);
  b3.s.aliens = [moth3, bug3];
  makeMarine(b3, 300, 400);
  b3.f.update(0.4);
  b3.f.damage(moth3, 10, 0);
  b3.f.update(0.6);
  assert.equal(bug3.rallyBoostUntil, undefined, 'Killing moth cancels pending pulse');
}

// 3. Siege Spitter: 6 HP, 2.0s 28px circle telegraph before 1 dmg in 26px radius; sidestep avoids
{
  const b = setup();
  const spitter = b.ce.create('siege-spitter', 600, 400, { nextShotAt: 0.1 });
  assert.equal(spitter.hp, 6);
  b.s.aliens = [spitter];
  const stationary = makeMarine(b, 400, 400);

  b.f.update(0.2);
  assert.equal(b.s.siegeGlobs?.length, 1, 'Marks 28px acid glob circle');
  assert.equal(b.s.siegeGlobs[0].radius, 28);
  assert.equal(stationary.hp, 20, 'No instant damage during 2.0s wind-up');

  for (let i = 0; i < 44; i++) b.f.update(0.05);
  assert.equal(stationary.hp, 19, 'Stationary target takes 1 acid damage after 2.0s');

  // Sidestepping avoids impact
  const b2 = setup();
  const spitter2 = b2.ce.create('siege-spitter', 600, 400, { nextShotAt: 0.1 });
  b2.s.aliens = [spitter2];
  const dodger = makeMarine(b2, 400, 400);
  b2.f.update(0.2);
  dodger.x = 450; // sidestepped 50px (>26px)
  for (let i = 0; i < 44; i++) b2.f.update(0.05);
  assert.equal(dodger.hp, 20, 'Sidestepping beyond 26px avoids impact completely');
}

// 4. Tether Hunter: 5 HP, 1.1s wind-up within 165px, LOS cancel, 55% slow (tetheredUntil = s.t + 1.8), death ends slow
{
  const b = setup();
  const hunter = b.ce.create('tether-hunter', 500, 400, { nextTetherAt: 0 });
  assert.equal(hunter.hp, 5);
  b.s.aliens = [hunter];
  const marine = makeMarine(b, 350, 400); // 150px <= 190px

  b.f.update(0.2);
  assert.equal(b.s.tetherLines?.length, 1, 'Projects visible wind-up tether line');
  assert.equal(b.s.tetherLines[0].locked, false);

  // Break LOS cancels wind-up
  b.s.rocks = [{ x: 420, y: 360, w: 20, h: 80 }];
  b.f.update(0.1);
  assert.equal(b.s.tetherLines.length, 0, 'Breaking LOS cancels tether wind-up');
  assert(!marine.tetheredUntil, 'Cancelled tether applies no slow');

  // Restore LOS and complete 1.1s wind-up
  b.s.rocks = [];
  hunter.customEnemy.nextTetherAt = 0;
  for (let i = 0; i < 28; i++) b.f.update(0.05);
  assert(marine.tetheredUntil > b.s.t, 'Completed wind-up locks 55% slow on target');
  assert.equal(b.w.TriumphCampaignSoldiers.humanSpeedMultiplier(marine, b.s.t), 0.45);

  // Killing hunter immediately clears slow & stops pull immediately
  b.f.damage(hunter, 20, 0);
  b.f.update(0.02);
  assert(!marine.tetheredUntil || marine.tetheredUntil <= b.s.t, 'Killing Tether Hunter immediately ends slow');
  const xAfterKill = marine.x;
  marine.anchor = { x: xAfterKill, y: marine.y };
  b.f.update(0.2);
  assert.equal(marine.x, xAfterKill, '#32 Killing hunter immediately stops pull');
}

// 4b. #32 Tether Hunter faster pull verification, range/windup preserved, readable reaction window, LOS break stops pull
{
  const b = setup();
  const outHunter = b.ce.create('tether-hunter', 500, 400, { nextTetherAt: 0 });
  assert.equal(outHunter.customEnemy.range, 165, '#32 Range stays 165px');
  assert.equal(outHunter.customEnemy.windup, 1.1, '#32 Windup stays 1.1s');
  assert(outHunter.customEnemy.pullSpeed >= 60, '#32 Noticeably fast post-latch reel speed');

  // Out of 165px latch range does not initiate tether
  b.s.aliens = [outHunter];
  const farMarine = makeMarine(b, 320, 400); // 180px > 165px
  b.f.update(0.2);
  assert.equal((b.s.tetherLines || []).length, 0, '#32 Latch range stays bounded at 165px');

  // Inside range (140px): 1.1s windup preserves reaction window before lock/reel
  outHunter.x = 500; outHunter.y = 400;
  farMarine.x = 360; // 140px
  farMarine.order = 3;
  farMarine.anchor = { x: 360, y: 400 };
  b.f.update(0.2);
  assert.equal((b.s.tetherLines || []).length, 1);
  assert.equal(farMarine.x, 360, '#32 No pull occurs before 1.1s windup completes (readable reaction window)');
  for (let i = 0; i < 24; i++) b.f.update(0.05); // passes 1.1s windup -> locks
  assert(farMarine.tetheredUntil > b.s.t, '#32 Locks after windup');
  const startDist = Math.hypot(outHunter.x - farMarine.x, outHunter.y - farMarine.y);
  for (let i = 0; i < 10; i++) b.f.update(0.05); // +0.5s pull at 72 px/s -> ~36px closer
  const pulledDist = Math.hypot(outHunter.x - farMarine.x, outHunter.y - farMarine.y);
  assert(startDist - pulledDist >= 25, `#32 Reels target noticeably faster (${(startDist - pulledDist).toFixed(1)}px in 0.5s)`);
  assert(pulledDist >= 17.5, '#32 Respects pullStopDist (~18px) without crushing inside');

  // Break LOS stops pull immediately
  b.s.rocks = [{ x: 430, y: 360, w: 20, h: 80 }];
  b.f.update(0.05);
  const frozenX = farMarine.x;
  farMarine.anchor = { x: frozenX, y: farMarine.y };
  b.f.update(0.25);
  assert.equal(farMarine.x, frozenX, '#32 Breaking LOS snaps tether and stops pull immediately');
}

// 5. Brood Courier: 9 HP, patrols pads, 1.6s yellow sack telegraph, unloads 2 bugs (finite 3), kill destroys eggs
{
  const b = setup();
  const courier = b.ce.create('brood-courier', 400, 400, { pads: [[400, 400], [520, 400]], eggsRemaining: 3 });
  assert.equal(courier.hp, 9);
  b.s.aliens = [courier];
  makeMarine(b, 50, 700);

  // Starts at first pad -> enters 1.6s telegraph -> unloads 2 bugs -> 1 egg left
  b.f.update(0.1);
  assert.equal(courier.customEnemy.state, 'telegraph', 'Courier pauses with yellow sack telegraph');
  for (let i = 0; i < 34; i++) b.f.update(0.05);
  assert.equal(courier.customEnemy.eggsRemaining, 1, 'Unloaded 2 ground bugs from finite budget');
  assert.equal(b.s.aliens.length, 3, '2 ground bugs spawned alongside courier');

  // Intercept and kill courier before second unload -> destroys remaining eggs
  b.f.damage(courier, 20, 0);
  b.f.update(0.05);
  assert.equal(courier.customEnemy.eggsRemaining, 0, 'Killing courier destroys remaining eggs cleanly');
  const countAfterKill = b.s.aliens.length;
  for (let i = 0; i < 100; i++) b.f.update(0.05);
  assert.equal(b.s.aliens.length, countAfterKill, 'Dead courier spawns no further eggs');
}

// 6. Echo Decoy: 5 HP core projects 1-2 translucent 1-HP decoys within 45px; killing core dissolves decoys
{
  const b = setup();
  const core = b.ce.create('echo-decoy', 450, 400, { nextDecoyAt: 0.1 });
  assert.equal(core.hp, 5);
  b.s.aliens = [core];
  makeMarine(b, 50, 700);

  b.f.update(0.2);
  const decoys = b.s.aliens.filter(a => a.isDecoy);
  assert(decoys.length >= 1 && decoys.length <= 2, 'Projects 1-2 hologram decoys');
  assert(decoys.every(d => d.hp === 1 && Math.hypot(d.x - core.x, d.y - core.y) <= 45), 'Decoys are 1 HP within 45px');

  // Killing real core immediately dissolves its decoys
  b.f.damage(core, 10, 0);
  b.f.update(0.02);
  assert(!b.s.aliens.some(a => a.isDecoy && a.alive), 'Killing real core immediately dissolves decoys');
}

// 7. Rendering parity, multi-color pixel art across all 6 enemies + states, & zero legacy pollution
{
  const pixelArtSrc = fs.readFileSync('src/enemy-pixel-art.js', 'utf8');
  assert(!pixelArtSrc.includes('document.'), 'src/enemy-pixel-art.js must contain zero document. references');
  assert(!pixelArtSrc.includes('Math.random('), 'src/enemy-pixel-art.js must contain zero Math.random( calls');

  const b = setup();
  const pa = b.w.TriumphEnemyPixelArt;
  assert.ok(pa && typeof pa.drawEnemy === 'function', 'TriumphEnemyPixelArt exported');

  function captureEnemyDraw(actor, stateObj) {
    const calls = [];
    const colors = new Set();
    const ctx = new Proxy({}, {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => calls.push([k, ...args])),
      set: (o, k, v) => {
        if (k === 'fillStyle' && typeof v === 'string' && v.startsWith('#')) colors.add(v);
        calls.push(['set', k, v]);
        o[k] = v;
        return true;
      }
    });
    b.ce.drawEnemy(ctx, actor, stateObj);
    return { calls, colors };
  }

  for (const t of b.ce.TYPES) {
    const actor = b.ce.create(t, 320, 400);
    const { calls, colors } = captureEnemyDraw(actor, { t: 1.0 });
    assert.ok(calls.some(c => c[0] === 'fillRect' || c[0] === 'drawImage'), `${t} draws pixel art`);
    assert.ok(colors.size >= 4, `${t} uses >= 4 distinct palette colors (got ${colors.size})`);
    assert.equal(calls.filter(c => c[0] === 'save').length, calls.filter(c => c[0] === 'restore').length, `${t} balances save/restore`);
  }

  // Verify distinct state visuals: braced beetle, courier telegraph, moth pulse, spitter windup, echo decoy ghost
  {
    const beetle = b.ce.create('brace-beetle', 320, 400);
    const unbraced = captureEnemyDraw(beetle, { t: 1.0 });
    beetle.customEnemy.brace.active = true;
    beetle.customEnemy.brace.activeUntil = 2.5;
    const braced = captureEnemyDraw(beetle, { t: 1.0 });
    assert.notDeepEqual(braced.calls, unbraced.calls, 'brace-beetle braced state renders distinct shield arc & stance');
  }
  {
    const courier = b.ce.create('brood-courier', 320, 400);
    const patrolDraw = captureEnemyDraw(courier, { t: 1.0 });
    courier.customEnemy.state = 'telegraph';
    const teleDraw = captureEnemyDraw(courier, { t: 1.0 });
    assert.notDeepEqual(teleDraw.calls, patrolDraw.calls, 'brood-courier telegraph state renders distinct egg-sac pulse');
  }
  {
    const moth = b.ce.create('signal-moth', 320, 400);
    const idleMoth = captureEnemyDraw(moth, { t: 1.0 });
    moth.customEnemy.pulseAt = 1.4;
    const pulsingMoth = captureEnemyDraw(moth, { t: 1.0 });
    assert.notDeepEqual(pulsingMoth.calls, idleMoth.calls, 'signal-moth pulseAt renders rally ring');
  }
  {
    const spitter = b.ce.create('siege-spitter', 320, 400, { nextShotAt: 5.0 });
    const idleSpitter = captureEnemyDraw(spitter, { t: 1.0 });
    spitter.customEnemy.nextShotAt = 1.2;
    const windupSpitter = captureEnemyDraw(spitter, { t: 1.0 });
    assert.notDeepEqual(windupSpitter.calls, idleSpitter.calls, 'siege-spitter windup renders swollen mortar frame');
  }
  {
    const core = b.ce.create('echo-decoy', 320, 400);
    const coreDraw = captureEnemyDraw(core, { t: 1.0 });
    const ghost = { ...b.ce.create('echo-decoy', 350, 400), isDecoy: true };
    const ghostDraw = captureEnemyDraw(ghost, { t: 1.0 });
    assert.notDeepEqual(ghostDraw.calls, coreDraw.calls, 'echo-decoy ghost renders translucent scanline & dashed holo-ring');
  }

  // Verify OffscreenCanvas browser caching path (when OffscreenCanvas is available)
  {
    let created = 0;
    const offscreenCalls = [];
    b.sandbox.OffscreenCanvas = class OffscreenCanvas {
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
    const ctxWithOffscreen = new Proxy({}, {
      get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => { if (k === 'drawImage') drawImageCalls.push(args); }),
      set: (o, k, v) => ((o[k] = v), true)
    });
    const beetle = b.ce.create('brace-beetle', 320, 400);
    b.ce.drawEnemy(ctxWithOffscreen, beetle, { t: 1.0 });
    b.ce.drawEnemy(ctxWithOffscreen, beetle, { t: 1.0 });
    assert.equal(created, 1, 'OffscreenCanvas frame is cached across repeated draws');
    assert.equal(drawImageCalls.length, 2, 'OffscreenCanvas path draws via ctx.drawImage');
    assert.ok(offscreenCalls.length >= 20, 'OffscreenCanvas receives compiled RLE pixel spans');
    delete b.sandbox.OffscreenCanvas;
  }

  b.s.aliens = b.ce.TYPES.map((t, i) => b.ce.create(t, 300 + i * 80, 400));
  b.s.t = 1.0;
  b.f.drawSprites();

  b.w.triumph.loadMission(1);
  const legacy = b.w.__fixture().state;
  assert.equal(legacy.siegeGlobs, undefined);
  assert.equal(legacy.tetherLines, undefined);
  assert.equal(legacy.mothPulses, undefined);
}

console.log('Passed custom enemies checks: Brace Beetle, Signal Moth, Siege Spitter, Tether Hunter, Brood Courier, Echo Decoy, pixel-art states, and legacy isolation.');
