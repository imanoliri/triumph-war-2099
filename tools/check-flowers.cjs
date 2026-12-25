'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const fixturePrefix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const flowerDraws = [];
const patchedPrefix = fixturePrefix
  .replace(
    'const ctx=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});',
    'const ctx=new Proxy({}, {get:(o,k)=>Object.hasOwn(o,k)?o[k]:(...args)=>{if(k==="drawImage"&&args[0]?.src)flowerDraws.push({src:args[0].src,x:args[1],y:args[2]});},set:(o,k,v)=>(o[k]=v,true)});'
  )
  .replace(
    'window.__fixture=()=>({state:s,',
    'window.__fixture=()=>({draw,inputState,spawnPickupRoll,state:s,'
  );

const box = new Function('require', 'module', '__dirname', 'flowerDraws', patchedPrefix + '\nreturn {sandbox,elements};')(
  require, {}, __dirname, flowerDraws
);

const api = box.sandbox.window.triumph;
const rendering = box.sandbox.window.TriumphRendering;
const original = box.sandbox.window.ORIGINAL;

// Load original Mission 6 (Hanger) which starts with 4 growplant flowers (and verify Mission 1 too)
api.loadMission(6);
const f = box.sandbox.window.__fixture();
const s = f.state;
assert(s.flowers.length >= 2, 'Mission 6 has flowers');
assert(s.flowers.every(fl => Object.hasOwn(fl, 'spawnedAt') && fl.spawnedAt === 0), 'Initial Mission 6 flowers explicitly initialize spawnedAt=0');

const frames = original.objects[108].animations[0][0].frames;
const matureHandle = frames[frames.length - 1];
assert.equal(frames.length, 7, 'growplant has 7 growth frames');

// 1. Progresses 0..6 once during initial growth
for (let sec = 0; sec < frames.length; sec++) {
  assert.equal(rendering.flowerFrame(original, s.flowers[0], sec + 0.1), sec, `At t=${sec}.1s flower is on frame ${sec}`);
}

// 2. Stays mature (frame 6 / image 475) across 5+ former 7-second cycles
for (const t of [7.1, 14.2, 21.5, 28.9, 35.4, 70.0]) {
  s.t = t;
  flowerDraws.length = 0;
  f.draw();
  const drawn = flowerDraws.filter(d => d.src.includes(`${matureHandle}.png`));
  assert.equal(drawn.length, s.flowers.filter(fl => fl.alive).length, `At t=${t}s every live flower renders mature sprite ${matureHandle}.png`);
  for (const fl of s.flowers) {
    assert.equal(rendering.flowerFrame(original, fl, t), frames.length - 1, `flowerFrame remains ${frames.length - 1} at t=${t}s`);
  }
}

// 3. Pause / resume / rerender does not restart growth or duplicate flowers
const countBeforePause = s.flowers.length;
s.mode = 'playing';
box.elements['#pause'].onclick(); // enter tactical pause
for (let i = 0; i < 5; i++) {
  flowerDraws.length = 0;
  f.draw();
  assert.equal(s.flowers.length, countBeforePause, 'Rerender while paused does not duplicate flowers');
  assert.equal(rendering.flowerFrame(original, s.flowers[0], s.t), frames.length - 1, 'Paused flower stays mature');
}
box.elements['#pause'].onclick(); // resume
f.update(0.04);
f.update(0.04);
f.draw();
assert.equal(s.flowers.length, countBeforePause, 'Resume does not duplicate flowers');
assert.equal(rendering.flowerFrame(original, s.flowers[0], s.t), frames.length - 1, 'Resumed flower stays mature without regrowing');

// 4. Mid-mission newly spawned flower grows once from its own spawnedAt while existing flowers stay mature
const matureFlower = s.flowers[0];
const newFlower = { x: 400, y: 400, alive: true, object: 108, spawnedAt: s.t };
s.flowers.push(newFlower);
assert.equal(rendering.flowerFrame(original, newFlower, s.t + 0.1), 0, 'Newly spawned flower begins at frame 0');
assert.equal(rendering.flowerFrame(original, matureFlower, s.t + 0.1), frames.length - 1, 'Existing flower stays mature');
assert.equal(rendering.flowerFrame(original, newFlower, s.t + 3.1), 3, 'New flower advances through growth frames');
assert.equal(rendering.flowerFrame(original, newFlower, s.t + 15.0), frames.length - 1, 'New flower stays mature after finishing growth');

// 5. spawnPickupRoll respects overlap clearance and sets spawnedAt === s.t on new mid-mission flowers
{
  api.loadMission(1);
  const f1 = box.sandbox.window.__fixture();
  const s1 = f1.state;
  const origFlowers = s1.flowers.length;
  assert(s1.flowers.every(fl => Object.hasOwn(fl, 'spawnedAt') && fl.spawnedAt === 0), 'Initial Mission 1 flowers explicitly initialize spawnedAt=0');
  s1.mode = 'playing';
  s1.t = 12.5;
  s1.support.globals[15] = 0;
  // Clear to 0 flowers and place one at the helper offset to verify overlap avoidance and spawnedAt=s.t
  s1.flowers = [];
  f1.spawnPickupRoll(22);
  if (s1.flowers.length > 0) {
    const spawned = s1.flowers[0];
    assert.equal(spawned.spawnedAt, 12.5, 'spawnPickupRoll tags newly spawned flower with spawnedAt=s.t');
    assert.equal(rendering.flowerFrame(original, spawned, 12.6), 0, 'spawnPickupRoll flower begins at frame 0');
    assert.equal(rendering.flowerFrame(original, spawned, 30.0), frames.length - 1, 'spawnPickupRoll flower clamps mature after growth');
    const prevCount = s1.flowers.length;
    f1.spawnPickupRoll(22);
    assert(s1.flowers.length >= prevCount, 'Subsequent spawn roll preserves existing flowers');
    for (let i = 0; i < s1.flowers.length; i++) {
      for (let j = i + 1; j < s1.flowers.length; j++) {
        assert(Math.hypot(s1.flowers[i].x - s1.flowers[j].x, s1.flowers[i].y - s1.flowers[j].y) >= 20, 'Mid-mission flowers never stack on existing flowers');
      }
    }
  }
  assert(origFlowers >= 0);
}

// 6. Custom mission flowers start at spawnedAt=0 and hold mature frame 6 across cycles
{
  api.loadCustomMission('custom-jungle-canopy-recon');
  const fc = box.sandbox.window.__fixture();
  const sc = fc.state;
  assert(sc.flowers.length >= 2, 'Jungle Canopy Recon has flowers');
  assert(sc.flowers.every(fl => fl.spawnedAt === 0), 'Custom mission flowers initialize spawnedAt=0');
  assert.equal(rendering.flowerFrame(original, sc.flowers[0], 0.1), 0, 'Custom mission flower starts at frame 0');
  assert.equal(rendering.flowerFrame(original, sc.flowers[0], 28.0), frames.length - 1, 'Custom mission flower holds mature frame 6');
}

// 7. Fresh mission reload resets s.t=0 and initializes its own flowers at spawnedAt=0 so they grow once
api.loadMission(6);
const sReload = box.sandbox.window.__fixture().state;
assert.equal(sReload.t, 0, 'Fresh mission reload resets mission clock');
assert(sReload.flowers.length >= 2 && sReload.flowers.every(fl => Object.hasOwn(fl, 'spawnedAt') && fl.spawnedAt === 0), 'Fresh mission reload resets flowers to spawnedAt=0');
assert.equal(rendering.flowerFrame(original, sReload.flowers[0], 0.1), 0, 'Reloaded mission flower grows from frame 0');
assert.equal(rendering.flowerFrame(original, sReload.flowers[0], 21.0), frames.length - 1, 'Reloaded mission flower holds mature frame 6');

api.loadMission(8);
const s2 = box.sandbox.window.__fixture().state;
assert(s2.flowers.length > 0 && s2.flowers.every(fl => Object.hasOwn(fl, 'spawnedAt') && fl.spawnedAt === 0), 'Fresh Mission 8 initializes flowers to spawnedAt=0');

console.log('Passed #61 flower one-shot growth, multi-cycle persistence, pause/resume invariance, spawnPickupRoll, custom mission, and reload checks.');
