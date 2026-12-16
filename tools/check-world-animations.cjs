'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('src/world-animations.js', 'utf8');
assert(!source.includes('document.'), 'src/world-animations.js must contain zero document. references');
assert(!source.includes('Math.random('), 'src/world-animations.js must contain zero Math.random( calls');

const ALL_WORLDS = [
  'Desert',
  'Snow',
  'Maritime',
  'Capital',
  'Jungle',
  'Volcanic',
  'Undercity',
  'Industrial',
  'Mercenary',
  'Toxic Marsh',
  'Airless Moon',
  'Floating Habitats',
  'Abandoned',
  'Orbital Scrapyard'
];

// Load full game VM fixture with src/world-animations.js and #world-animations toggle.
let fixture = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function replaceOnce(str, anchor, replacement) {
  assert.equal(str.split(anchor).length - 1, 1, 'Anchor must occur once: ' + anchor);
  return str.replace(anchor, replacement);
}
fixture = replaceOnce(
  fixture,
  "const ctx=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});",
  `const commands=[];const encode=v=>v===canvas?'background-canvas':v instanceof Image?['image',v.src]:v;const ctx=new Proxy({}, {get:(o,k)=>Object.hasOwn(o,k)?o[k]:(...args)=>commands.push(['call',k,...args.map(encode)]),set:(o,k,v)=>(commands.push(['set',k,encode(v)]),o[k]=v,true)});`
);
fixture = replaceOnce(
  fixture,
  "elements['#bots']={checked:true};",
  "elements['#bots']={checked:true};elements['#world-animations']={checked:true};"
);
fixture = replaceOnce(
  fixture,
  "'src/support-lifecycle.js','src/trooper-pixel-art.js','src/rendering.js'",
  "'src/support-lifecycle.js','src/world-animations.js','src/trooper-pixel-art.js','src/rendering.js'"
);
fixture = replaceOnce(
  fixture,
  'window.__fixture=()=>({state:s,',
  'window.__fixture=()=>({draw,state:s,'
);

function createBox() {
  return new Function('require', 'module', '__dirname', fixture + '\nreturn {sandbox,elements,commands};')(require, {}, __dirname);
}

function makeCaptureCtx() {
  const cmds = [];
  const ctx = new Proxy({}, {
    get(o, k) {
      if (Object.hasOwn(o, k)) return o[k];
      return (...args) => cmds.push(['call', k, ...args]);
    },
    set(o, k, v) {
      cmds.push(['set', k, v]);
      o[k] = v;
      return true;
    }
  });
  return { ctx, cmds };
}

function assertHudSafe(cmds, label) {
  let sawClip = false;
  for (const entry of cmds) {
    if (entry[0] !== 'call') continue;
    const [, fn, ...args] = entry;
    if (fn === 'clip') sawClip = true;
    if (fn === 'fillRect' || fn === 'strokeRect' || fn === 'rect') {
      const y = args[1];
      assert(y >= 36, `${label}: ${fn} y=${y} violates HUD strip y < 36`);
    } else if (fn === 'arc') {
      const y = args[1];
      const r = args[2];
      assert(y >= 36 && y - r >= 36, `${label}: arc y=${y}, r=${r} violates HUD strip y < 36`);
    } else if (fn === 'ellipse') {
      const y = args[1];
      const ry = args[3];
      assert(y >= 36 && y - ry >= 36, `${label}: ellipse y=${y}, ry=${ry} violates HUD strip y < 36`);
    } else if (fn === 'moveTo' || fn === 'lineTo') {
      const y = args[1];
      assert(y >= 36, `${label}: ${fn} y=${y} violates HUD strip y < 36`);
    }
  }
  assert(sawClip, `${label}: expected clip() to restrict drawing to y >= 36`);
}

const box = createBox();
const anim = box.sandbox.window.TriumphWorldAnimations;
assert(anim, 'window.TriumphWorldAnimations must be exported');
assert.equal(typeof anim.resolveBiome, 'function');
assert.equal(typeof anim.drawBiome, 'function');
assert.equal(typeof anim.drawUnitMotion, 'function');
assert.equal(typeof anim.drawCombatFx, 'function');

// 1. resolveBiome checks: original missions return null, all 14 worlds map cleanly.
assert.equal(anim.resolveBiome(null), null);
assert.equal(anim.resolveBiome({ level: 0, t: 1 }), null);
assert.equal(anim.resolveBiome({ level: 8, t: 5, customId: null, terrainId: undefined }), null);

for (const world of ALL_WORLDS) {
  assert.equal(anim.resolveBiome({ customMission: { environment: world } }), world, `environment -> ${world}`);
}

const terrainSamples = {
  'beneath-dunes': 'Desert',
  'beneath-dunes-variant-b': 'Desert',
  'whiteout-signal': 'Snow',
  'harbor-watch': 'Maritime',
  'split-ridge': 'Capital',
  'district-twelve': 'Capital',
  'jungle-canopy': 'Jungle',
  'volcanic-forge': 'Volcanic',
  'undercity-tunnels': 'Undercity',
  'industrial-assembly': 'Industrial',
  'mercenary-outpost': 'Mercenary',
  'toxic-marsh': 'Toxic Marsh',
  'airless-moon': 'Airless Moon',
  'floating-habitats': 'Floating Habitats',
  'abandoned-terraces': 'Abandoned',
  'orbital-scrapyard': 'Orbital Scrapyard'
};
for (const [terrainId, world] of Object.entries(terrainSamples)) {
  assert.equal(anim.resolveBiome({ terrainId }), world, `terrainId ${terrainId} -> ${world}`);
}

for (const m of box.sandbox.window.TriumphCustomMissions.list) {
  const resolved = anim.resolveBiome({ customMission: m, customId: m.id, terrainId: m.terrainId });
  assert(ALL_WORLDS.includes(resolved), `Shipped custom mission ${m.id} resolves to valid world (${resolved})`);
}

// 2. drawBiome across all 14 worlds at t=1.0 and t=2.5: non-empty, animated, deterministic, HUD-safe.
const view = { W: 1024, H: 768 };
for (const world of ALL_WORLDS) {
  const cap1 = makeCaptureCtx();
  anim.drawBiome(cap1.ctx, { t: 1.0, customMission: { environment: world }, worldAnimationsEnabled: true }, view);
  assert(cap1.cmds.some(c => c[0] === 'call' && ['fillRect', 'strokeRect', 'arc', 'ellipse', 'moveTo', 'lineTo'].includes(c[1])), `${world}: non-empty draw calls at t=1.0`);
  assertHudSafe(cap1.cmds, `${world} t=1.0`);

  const cap2a = makeCaptureCtx();
  anim.drawBiome(cap2a.ctx, { t: 2.5, customMission: { environment: world }, worldAnimationsEnabled: true }, view);
  assertHudSafe(cap2a.cmds, `${world} t=2.5`);
  assert.notDeepEqual(cap2a.cmds, cap1.cmds, `${world}: frame t=2.5 must differ from t=1.0`);

  const cap2b = makeCaptureCtx();
  anim.drawBiome(cap2b.ctx, { t: 2.5, customMission: { environment: world }, worldAnimationsEnabled: true }, view);
  assert.deepEqual(cap2b.cmds, cap2a.cmds, `${world}: repeating t=2.5 must be deterministic`);
}

// Original mission draws nothing in drawBiome.
{
  const origCap = makeCaptureCtx();
  anim.drawBiome(origCap.ctx, { t: 1.5, level: 0, worldAnimationsEnabled: true }, view);
  assert.equal(origCap.cmds.length, 0, 'Original mission produces zero biome animation draws');
}

// 3. Toggling #world-animations checked=false suppresses all animation draw commands cleanly.
{
  const toggleBox = createBox();
  toggleBox.sandbox.window.triumph.loadCustomMission('custom-snow-whiteout-signal');
  const f = toggleBox.sandbox.window.__fixture();
  f.state.mode = 'playing';
  f.state.t = 2.5;
  assert.equal(toggleBox.elements['#world-animations'].checked, true);
  assert.equal(f.state.worldAnimationsEnabled, undefined, 'worldAnimationsEnabled must not pollute simulation state s');

  toggleBox.commands.length = 0;
  f.draw();
  const enabledFrame = JSON.parse(JSON.stringify(toggleBox.commands));

  // Toggle off via DOM checkbox
  toggleBox.elements['#world-animations'].checked = false;
  toggleBox.elements['#world-animations'].onchange();
  assert.equal(toggleBox.elements['#world-animations'].checked, false);
  toggleBox.commands.length = 0;
  f.draw();
  const disabledFrame = JSON.parse(JSON.stringify(toggleBox.commands));
  assert.notDeepEqual(enabledFrame, disabledFrame, 'Enabled animations must visibly augment custom mission frame');

  // Compare against fresh state with animations disabled from initialization
  const offBox = createBox();
  offBox.elements['#world-animations'].checked = false;
  offBox.sandbox.window.triumph.loadCustomMission('custom-snow-whiteout-signal');
  const offF = offBox.sandbox.window.__fixture();
  offF.state.mode = 'playing';
  offF.state.t = 2.5;
  assert.equal(offBox.elements['#world-animations'].checked, false);
  offBox.commands.length = 0;
  offF.draw();
  const baselineDisabledFrame = JSON.parse(JSON.stringify(offBox.commands));
  assert.deepEqual(disabledFrame, baselineDisabledFrame, 'Toggling #world-animations off suppresses all animation commands (0 diff vs disabled)');

  // Toggle back on
  toggleBox.elements['#world-animations'].checked = true;
  toggleBox.elements['#world-animations'].onchange();
  assert.equal(toggleBox.elements['#world-animations'].checked, true);
  toggleBox.commands.length = 0;
  f.draw();
  const reenabledFrame = JSON.parse(JSON.stringify(toggleBox.commands));
  assert.deepEqual(reenabledFrame, enabledFrame, 'Toggling #world-animations back on restores exact animation commands');

  // Survives mission reload while preserving toggle state
  toggleBox.elements['#world-animations'].checked = false;
  toggleBox.elements['#world-animations'].onchange();
  toggleBox.sandbox.window.triumph.loadCustomMission('custom-volcanic-forge-strike');
  const reloadF = toggleBox.sandbox.window.__fixture();
  reloadF.state.mode = 'playing';
  reloadF.state.t = 2.5;
  assert.equal(toggleBox.elements['#world-animations'].checked, false);
  toggleBox.commands.length = 0;
  reloadF.draw();
  const reloadDisabled = JSON.parse(JSON.stringify(toggleBox.commands));

  const offVolcanicBox = createBox();
  offVolcanicBox.elements['#world-animations'].checked = false;
  offVolcanicBox.sandbox.window.triumph.loadCustomMission('custom-volcanic-forge-strike');
  const offVF = offVolcanicBox.sandbox.window.__fixture();
  offVF.state.mode = 'playing';
  offVF.state.t = 2.5;
  offVolcanicBox.commands.length = 0;
  offVF.draw();
  assert.deepEqual(reloadDisabled, JSON.parse(JSON.stringify(offVolcanicBox.commands)), 'Toggle state survives mission reload without extra animation draws');
}

// 4. drawUnitMotion reacts to REAL initialized custom units and production fields, HUD-safe at y=38, without mutating state.
{
  const unitBox = createBox();
  const api = unitBox.sandbox.window.triumph;
  const drawCalls = cmds => cmds.filter(c => c[0] === 'call' && !['save', 'restore', 'beginPath', 'rect', 'clip'].includes(c[1]));

  function realUnit(missionId, predicate) {
    api.loadCustomMission(missionId);
    const f = unitBox.sandbox.window.__fixture();
    f.state.t = 2.0;
    const u = [...f.state.humans, ...f.state.aliens].find(predicate);
    assert(u, `Expected real unit in ${missionId}`);
    return { u, s: f.state };
  }

  // Real soldier: idle vs moving vs firing (real u.cool) vs veteran
  {
    const { u, s } = realUnit('custom-snow-whiteout-signal', x => x.type === 'soldier');
    const animState = { ...s, worldAnimationsEnabled: true };
    u.cool = 0;
    u.movingUntil = 0;
    const cIdle = makeCaptureCtx();
    anim.drawUnitMotion(cIdle.ctx, u, animState);
    assert.equal(drawCalls(cIdle.cmds).length, 0, 'Idle plain soldier emits no extra FX');

    u.movingUntil = 2.5;
    const cMove = makeCaptureCtx();
    anim.drawUnitMotion(cMove.ctx, u, animState);
    assert(drawCalls(cMove.cmds).length > 0, 'Moving real soldier emits stride/wake FX');
    assertHudSafe(cMove.cmds, 'moving soldier');

    u.cool = 0.36; // just fired ordinary rifle (0.38s interval -> 0.02s elapsed)
    const cShot = makeCaptureCtx();
    anim.drawUnitMotion(cShot.ctx, u, animState);
    assert(drawCalls(cShot.cmds).length > drawCalls(cMove.cmds).length, 'Real u.cool recoil window emits muzzle flash');

    u.veteran = true;
    const cVet = makeCaptureCtx();
    anim.drawUnitMotion(cVet.ctx, u, animState);
    assert(drawCalls(cVet.cmds).length > drawCalls(cShot.cmds).length, 'Veteran hook adds chevron FX');

    // HUD clip & boundary check near y=38
    u.y = 38;
    const cEdge = makeCaptureCtx();
    anim.drawUnitMotion(cEdge.ctx, u, animState);
    assertHudSafe(cEdge.cmds, 'unit at y=38');
  }

  // Real Industrial Arc Technician: reacts to real u.arcReadyAt without mutating unit
  {
    const { u, s } = realUnit('custom-industrial-assembly-plant', x => x.type === 'arc-technician');
    u.cool = 0;
    const baseCap = makeCaptureCtx();
    anim.drawUnitMotion(baseCap.ctx, u, { ...s, worldAnimationsEnabled: true });

    u.arcReadyAt = s.t + 1.1;
    const snapBefore = JSON.stringify(u);
    const cdCap = makeCaptureCtx();
    anim.drawUnitMotion(cdCap.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert.equal(JSON.stringify(u), snapBefore, 'drawUnitMotion must not mutate real unit state');
    assert(cdCap.cmds.some(c => c[0] === 'call' && c[1] === 'fillRect'), 'Real u.arcReadyAt draws cooldown micro-bar');
    assert.notDeepEqual(cdCap.cmds, baseCap.cmds, 'u.arcReadyAt changes arc-technician render');
  }

  // Real Floating Habitats Platform Defender: reacts to real u.platform { phase, since, packUntil }
  {
    const { u, s } = realUnit('custom-floating-habitats-station-strike', x => x.type === 'platform-defender');
    assert(u.platform && 'phase' in u.platform && 'since' in u.platform && 'packUntil' in u.platform, 'Real u.platform fields exist');
    u.cool = 0;
    u.platform.phase = 'setup';
    u.platform.since = s.t - 0.4;
    const capSetup = makeCaptureCtx();
    anim.drawUnitMotion(capSetup.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert(capSetup.cmds.some(c => c[0] === 'call' && c[1] === 'fillRect'), 'platform.phase=setup draws progress micro-bar');

    u.platform.phase = 'deployed';
    const capDep = makeCaptureCtx();
    anim.drawUnitMotion(capDep.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert.notDeepEqual(capDep.cmds, capSetup.cmds, 'platform.phase=deployed updates visual state');
  }

  // Real Snow Winter Gunner: reacts to real u.gunner { reloadUntil, stationarySince }
  {
    const { u, s } = realUnit('custom-snow-whiteout-signal', x => x.type === 'winter-gunner');
    assert(u.gunner && 'reloadUntil' in u.gunner, 'Real u.gunner exists');
    u.cool = 0;
    const capReady = makeCaptureCtx();
    anim.drawUnitMotion(capReady.ctx, u, { ...s, worldAnimationsEnabled: true });
    u.gunner.reloadUntil = s.t + 1.4;
    const capReload = makeCaptureCtx();
    anim.drawUnitMotion(capReload.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert(capReload.cmds.some(c => c[0] === 'call' && c[1] === 'fillRect'), 'u.gunner.reloadUntil draws cooldown micro-bar');
  }

  // Real Undercity Corner Ambusher: reacts to real u.ambusher { prepareAt, nextShot }
  {
    const { u, s } = realUnit('custom-undercity-tunnels-breach', x => x.type === 'corner-ambusher');
    assert(u.ambusher && 'prepareAt' in u.ambusher && 'nextShot' in u.ambusher, 'Real u.ambusher exists');
    u.cool = 0;
    u.ambusher.prepareAt = s.t + 1.2;
    const capPrep = makeCaptureCtx();
    anim.drawUnitMotion(capPrep.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert(capPrep.cmds.some(c => c[0] === 'call' && c[1] === 'fillRect'), 'u.ambusher.prepareAt draws cooldown micro-bar');
  }

  // Real specialist/enemy parity across worlds using actual initialized mission actors
  const realSpecialists = [
    realUnit('custom-airless-moon-outpost-strike', x => x.type === 'combat-drone'),
    realUnit('custom-capital-district-twelve', x => x.type === 'laser-cannon'),
    realUnit('custom-capital-district-twelve', x => x.type === 'shield-trooper'),
    realUnit('custom-abandoned-ruin-terraces', x => x.type === 'incendiary-trooper'),
    realUnit('custom-volcanic-forge-strike', x => x.type === 'cooling-trooper'),
    realUnit('custom-toxic-marsh-containment-strike', x => x.type === 'chemical-trooper'),
    realUnit('custom-maritime-harbor-watch', x => x.type === 'grenadier'),
    realUnit('custom-desert-beneath-dunes', x => x.type === 'desert-worm')
  ];
  const signatures = realSpecialists.map(({ u, s }) => {
    if (u.type === 'laser-cannon') u.laser.readyAt = s.t + 2.0;
    if (u.type === 'incendiary-trooper') u.incendiary.readyAt = s.t + 1.2;
    if (u.type === 'cooling-trooper') u.cooling.readyAt = s.t + 1.0;
    if (u.type === 'chemical-trooper') u.chemical.readyAt = s.t + 0.8;
    if (u.type === 'grenadier') u.grenadier.readyAt = s.t + 2.0;
    if (u.type === 'desert-worm') u.phase = 'warning';
    const cap = makeCaptureCtx();
    anim.drawUnitMotion(cap.ctx, u, { ...s, worldAnimationsEnabled: true });
    assert(drawCalls(cap.cmds).length > 0, `Real ${u.type} emits motion/equipment FX`);
    assertHudSafe(cap.cmds, `real ${u.type}`);
    return JSON.stringify(cap.cmds);
  });
  assert.equal(new Set(signatures).size, realSpecialists.length, 'Each real custom unit type emits distinct motion/ability FX');

  // Edge clip check on combat-drone at y=38
  {
    const { u, s } = realUnit('custom-airless-moon-outpost-strike', x => x.type === 'combat-drone');
    u.y = 38;
    const cap = makeCaptureCtx();
    anim.drawUnitMotion(cap.ctx, u, { ...s, worldAnimationsEnabled: true });
    assertHudSafe(cap.cmds, 'combat-drone at y=38');
  }

  // Disabled suppresses drawUnitMotion completely
  {
    const { u, s } = realUnit('custom-capital-district-twelve', x => x.type === 'laser-cannon');
    const cOff = makeCaptureCtx();
    anim.drawUnitMotion(cOff.ctx, u, { ...s, worldAnimationsEnabled: false });
    assert.equal(cOff.cmds.length, 0);
  }
}

// 5. drawCombatFx emits projectile trails and pulse rings when enabled, zero when disabled, HUD-safe.
{
  const s = {
    t: 2.0,
    worldAnimationsEnabled: true,
    bullets: [{ x: 300, y: 300, dx: 1, dy: 0, plasma: true }, { x: 400, y: 40, dx: 0, dy: 1, sniper: true }],
    effects: [{ x: 350, y: 350, color: '#ff9944', size: 24, t: 0.25 }],
    thermalHazards: [{ x: 420, y: 190, phase: 'warning' }],
    orbitalMines: [{ x: 500, y: 220, age: 1.5 }],
    nests: [{ x: 600, y: 300, hp: 50, breeding: { busy: true } }]
  };
  const cap = makeCaptureCtx();
  anim.drawCombatFx(cap.ctx, s);
  assert(cap.cmds.some(c => c[0] === 'call' && c[1] === 'lineTo'), 'Projectile trails drawn');
  assert(cap.cmds.some(c => c[0] === 'call' && c[1] === 'arc'), 'Combat pulse rings drawn');
  assertHudSafe(cap.cmds, 'drawCombatFx');

  const capOff = makeCaptureCtx();
  anim.drawCombatFx(capOff.ctx, { ...s, worldAnimationsEnabled: false });
  assert.equal(capOff.cmds.length, 0);
}

console.log(`Passed world-animations checks: zero DOM/random, all 14 biomes + null original resolution, deterministic HUD-safe frames, toggle suppression parity, unit motion/ability FX, and combat FX.`);
