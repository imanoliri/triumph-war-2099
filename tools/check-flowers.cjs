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
    'window.__fixture=()=>({draw,inputState,state:s,'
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
assert(s.flowers.every(fl => (fl.spawnedAt ?? 0) === 0), 'Initial flowers start at origin time 0');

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

// 5. Fresh mission initializes its own flowers at spawnedAt=0 so they grow once
api.loadMission(8);
const s2 = box.sandbox.window.__fixture().state;
assert(s2.flowers.length > 0 && s2.flowers.every(fl => (fl.spawnedAt ?? 0) === 0), 'Fresh mission resets flowers to origin time 0');

console.log('Passed #61 flower one-shot growth, multi-cycle persistence, pause/resume invariance, and fresh-spawn checks.');
