'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

// Zero DOM & zero Math.random invariants
for (const file of ['src/planet-bosses.js', 'src/campaign-soldiers.js']) {
  const src = fs.readFileSync(file, 'utf8');
  assert(!src.includes('document.'), `${file} must not reference document.`);
  assert(!src.includes('Math.random('), `${file} must not call Math.random()`);
}

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup(missionId = 'custom-snow-whiteout-signal') {
  const b = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements,handlers};')(require, {}, __dirname);
  b.w = b.sandbox.window;
  b.w.triumph.loadCustomMission(missionId);
  b.f = b.w.__fixture();
  b.s = b.f.state;
  b.pb = b.w.TriumphPlanetBosses;
  b.cs = b.w.TriumphCampaignSoldiers;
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
  b.s.rules.maxAliens = 50;
  return b;
}

const NEW_BOSS_SPECS = [
  {
    type: 'chitin-stalker-queen',
    label: 'CHITIN STALKER QUEEN',
    oldHp: 78,
    hp: 165,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.7,
    brokenMult: 1.65,
    counters: [{ thermite: true }, { thermiteSurge: true }, { instantSetup: true }, { ambusher: true }],
    telegraph: 'dash-ambush',
    minion: 'tether-hunter'
  },
  {
    type: 'abyssal-leviathan',
    label: 'ABYSSAL LEVIATHAN',
    oldHp: 62,
    hp: 140,
    oldAggro: 265,
    newAggro: 400,
    ordinaryMult: 0.85,
    brokenMult: 1.75,
    duration: 5.5,
    counters: [{ lockdownVolley: true }, { clusterMortar: true }, { suppression: true }],
    telegraph: 'brine-mortar',
    minion: 'siege-spitter'
  },
  {
    type: 'spire-overmind',
    label: 'SPIRE OVERMIND',
    oldHp: 78,
    hp: 165,
    oldAggro: 360,
    newAggro: 540,
    ordinaryMult: 0.7,
    brokenMult: 1.8,
    counters: [{ overchargeBeam: true }, { laser: true }],
    telegraph: 'psionic-pulse',
    minion: 'echo-decoy'
  },
  {
    type: 'foundry-juggernaut',
    label: 'FOUNDRY JUGGERNAUT',
    oldHp: 90,
    hp: 190,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.7,
    brokenMult: 1.85,
    counters: [{ siegePiercer: true }, { chainOverload: true }, { riveter: true }, { arc: true }],
    telegraph: 'molten-smash',
    minion: 'brace-beetle'
  },
  {
    type: 'dune-dreadnought',
    label: 'DUNE DREADNOUGHT',
    oldHp: 84,
    hp: 175,
    oldAggro: 360,
    newAggro: 540,
    ordinaryMult: 0.75,
    brokenMult: 1.75,
    counters: [{ executionMark: true }, { dualBarrage: true }],
    telegraph: 'twin-salvo',
    minion: 'brood-courier'
  },
  {
    type: 'mire-hydra',
    label: 'MIRE HYDRA',
    oldHp: 80,
    hp: 170,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.75,
    brokenMult: 1.7,
    counters: [{ weakpointTag: true }, { catalystSurge: true }],
    telegraph: 'caustic-pool',
    minion: 'signal-moth'
  },
  {
    type: 'crater-tyrant',
    label: 'CRATER TYRANT',
    oldHp: 88,
    hp: 185,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.75,
    brokenMult: 1.7,
    counters: [{ overclockSwarm: true }, { overboostLeap: true }, { bulwarkStance: true }],
    telegraph: 'kinetic-ring',
    minion: 'echo-decoy'
  },
  {
    type: 'sky-sovereign',
    label: 'SKY SOVEREIGN',
    oldHp: 74,
    hp: 155,
    oldAggro: 320,
    newAggro: 480,
    ordinaryMult: 1.0,
    brokenMult: 1.7,
    counters: [{ siegeLock: true }, { strafeDash: true }, { overboostLeap: true }],
    telegraph: 'wind-slash',
    minion: 'signal-moth'
  },
  {
    type: 'ash-warden',
    label: 'ASH WARDEN',
    oldHp: 84,
    hp: 175,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.7,
    brokenMult: 1.75,
    counters: [{ napalmSweep: true }, { incendiary: true }, { thermite: true }],
    telegraph: 'ash-nova',
    minion: 'brace-beetle'
  },
  {
    type: 'void-hull-behemoth',
    label: 'VOID HULL BEHEMOTH',
    oldHp: 88,
    hp: 185,
    oldAggro: 340,
    newAggro: 510,
    ordinaryMult: 0.7,
    brokenMult: 1.85,
    counters: [{ breachingCluster: true }, { hullCrackBlast: true }, { breacher: true }, { mine: true }],
    telegraph: 'shrapnel-cone',
    minion: 'brace-beetle'
  }
];

// 1. BOSS_TYPES count = 13, 2x+ HP buffs, and 5-difficulty scaling for all 10 new bosses
{
  const b = setup();
  assert.equal(b.pb.BOSS_TYPES.length, 13, '13 total bosses (3 Wave-1 + 10 Waves 2-3 & Orbital)');
  const scales = { veryeasy: 0.75, easy: 0.85, normal: 1.0, hard: 1.2, veryhard: 1.4 };
  for (const spec of NEW_BOSS_SPECS) {
    assert(b.pb.BOSS_TYPES.includes(spec.type), `BOSS_TYPES includes ${spec.type}`);
    assert(spec.hp >= spec.oldHp * 2, `${spec.type} HP >= 2x old (${spec.oldHp} -> ${spec.hp})`);
    assert(spec.newAggro >= spec.oldAggro * 1.5, `${spec.type} aggro >= +50% (${spec.oldAggro} -> ${spec.newAggro})`);
    for (const [diff, mult] of Object.entries(scales)) {
      const boss = b.pb.create(spec.type, 600, 400, { difficulty: diff });
      assert.equal(boss.hp, Math.round(spec.hp * mult), `${spec.type} ${diff} HP`);
      assert.equal(boss.boss.label, spec.label);
    }
  }
}

// 2. Test all 10 new bosses: ordinary armor, exact counterplay tags + 4.5s window, telegraphs, Phase 1->2, minions, HUD >= 36px, victory gate
for (const spec of NEW_BOSS_SPECS) {
  // Check every counterplay tag individually
  for (const atk of spec.counters) {
    const b = setup();
    const boss = b.pb.create(spec.type, 600, 400, { nextAttackAt: 0.2, nextLeapAt: 5.0 });
    const dummy = b.f.addTroop(52, 480, 400, 'soldier');
    dummy.hp = 30;
    dummy.cool = 100;
    b.s.humans = [dummy];
    b.s.aliens = [boss];

    const hp0 = boss.hp;
    b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0 });
    assert(Math.abs((hp0 - boss.hp) - 10 * spec.ordinaryMult) < 1e-6, `${spec.type} ordinary damage mult=${spec.ordinaryMult}`);

    const hp1 = boss.hp;
    b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0, ...atk });
    assert(Math.abs((hp1 - boss.hp) - 10 * spec.brokenMult) < 1e-6, `${spec.type} counter ${Object.keys(atk)[0]} mult=${spec.brokenMult}`);

    // Vulnerability persists inside armor-break window for follow-up ordinary hits
    b.s.t += 2.0;
    const hp2 = boss.hp;
    b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0 });
    assert(Math.abs((hp2 - boss.hp) - 10 * spec.brokenMult) < 1e-6, `${spec.type} remains vulnerable at +2.0s`);

    // Restores after duration
    const dur = spec.duration || 4.5;
    b.s.t += dur - 2.0 + 0.1;
    const hp3 = boss.hp;
    b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0 });
    assert(Math.abs((hp3 - boss.hp) - 10 * spec.ordinaryMult) < 1e-6, `${spec.type} restores armor after ${dur}s`);
  }

  // Telegraph, Phase 2 transition, minion summoning, rendering >= 36px, kill & victory gate
  const b = setup();
  b.s.customMission = { ...b.s.customMission, objective: { clearEnemies: true, defeatBoss: true } };
  const boss = b.pb.create(spec.type, 600, 400, { nextAttackAt: 0.1, nextLeapAt: 5.0 });
  const target = b.f.addTroop(52, 500, 400, 'soldier');
  target.hp = 50;
  target.cool = 100;
  b.s.humans = [target];
  b.s.aliens = [boss];

  b.f.update(0.2);
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === spec.telegraph), `${spec.type} spawns ${spec.telegraph} telegraph`);

  // Render world + HUD >= 36px
  const cmds = [];
  const ctx = new Proxy({}, {
    get: (o, k) => Object.hasOwn(o, k) ? o[k] : (...args) => cmds.push([k, ...args]),
    set: (o, k, v) => (o[k] = v, true)
  });
  b.pb.drawWorld(ctx, b.s);
  b.pb.drawHud(ctx, b.s, { W: 1024, H: 768 });
  assert(cmds.some(c => c[0] === 'clip'), `${spec.type} drawWorld clips`);
  assert(cmds.some(c => c[0] === 'fillRect' && c[2] >= 36), `${spec.type} HUD bar y >= 36`);
  assert(cmds.some(c => c[0] === 'fillText' && String(c[1]).includes(spec.label)), `${spec.type} HUD shows label`);

  // Advance until telegraph resolves and hurts target in range
  if (spec.type === 'chitin-stalker-queen') {
    target.x = 550;
    target.y = 400;
  } else if (spec.type === 'spire-overmind' || spec.type === 'crater-tyrant' || spec.type === 'ash-warden') {
    target.x = 540;
    target.y = 400;
  }
  const steps = spec.type === 'abyssal-leviathan' ? 48 : 40;
  for (let i = 0; i < steps; i++) b.f.update(0.05);
  assert(target.hp < 50, `${spec.type} telegraph deals damage on resolution`);

  // Phase 1 -> Phase 2 at <= 50% HP + minion summoning
  boss.hp = Math.floor(boss.maxHp * 0.5);
  b.f.update(0.1);
  assert.equal(boss.boss.phase, 2, `${spec.type} transitions to Phase 2 at <= 50% HP`);
  assert(b.s.aliens.some(a => a.type === spec.minion), `${spec.type} summons ${spec.minion} in Phase 2`);

  // Kill boss -> s.bossDefeated + victory gate ready (once minions cleared)
  for (const a of b.s.aliens) {
    if (a !== boss) { a.alive = false; a.hp = 0; }
  }
  b.f.damage(boss, 999, 1, { kind: 'projectile', ...spec.counters[0], ignoreUntargetable: true });
  b.f.update(0.05);
  assert.equal(b.s.bossDefeated, true, `${spec.type} sets s.bossDefeated on kill`);
  assert.equal(b.f.missionProgress().ready, true, `${spec.type} death opens victory gate`);
}

// 3. Boss-specific mechanics: Abyssal Leviathan slowed, Spire Overmind Aegis absorb, Mire Hydra regen pause, Sky Sovereign leap & ground, plus >= +50% aggro/range/speed buffs
{
  // Abyssal Leviathan slowed on counterplay + tuned reach/cadence (#63: aggro 620, rings 54/60, dmg 1, minionCap 1, 5.5s slow)
  const b = setup();
  const lev = b.pb.create('abyssal-leviathan', 800, 400, { nextAttackAt: 0.05 });
  assert.equal(lev.boss.minionCap, 1, 'Abyssal Leviathan minionCap is 1');
  const farDummy = b.f.addTroop(52, 800 - 650, 400, 'soldier');
  farDummy.cool = 100;
  b.s.humans = [farDummy];
  b.s.aliens = [lev];
  b.f.update(0.1);
  assert(!(b.s.bossTelegraphs || []).some(tg => tg.kind === 'brine-mortar'), 'Abyssal Leviathan ignores target at 650px (>620px aggro)');
  farDummy.x = 400; // 400px away (<= 620px aggro)
  b.f.update(0.1);
  const p1Ring = (b.s.bossTelegraphs || []).find(tg => tg.kind === 'brine-mortar');
  assert(p1Ring && p1Ring.radius === 54 && p1Ring.damage === 1, 'Abyssal Leviathan P1 brine-mortar radius=54 dmg=1');
  lev.boss.phase = 2;
  lev.boss.nextAttackAt = b.s.t;
  b.s.bossTelegraphs = [];
  b.f.update(0.05);
  const p2Rings = (b.s.bossTelegraphs || []).filter(tg => tg.kind === 'brine-mortar');
  assert.equal(p2Rings.length, 2, 'Abyssal Leviathan P2 spawns 2 rings');
  assert(p2Rings.every(r => r.radius === 60 && r.damage === 1), 'Abyssal Leviathan P2 rings radius=60 dmg=1');
  b.f.damage(lev, 5, 1, { lockdownVolley: true });
  assert(lev.boss.slowedUntil >= b.s.t + 5.4, 'Abyssal Leviathan slowed 5.5s on counterplay');
}
{
  // Verify >= +50% aggro range & attack range/speed across all 10 Wave 2-3 & Orbital bosses
  for (const spec of NEW_BOSS_SPECS) {
    const b = setup();
    const boss = b.pb.create(spec.type, 700, 400, { nextAttackAt: 0.05, nextLeapAt: 99 });
    // Target placed between oldAggro and newAggro (specifically newAggro - 20 > oldAggro)
    const testDist = spec.newAggro - 20;
    assert(testDist > spec.oldAggro, `${spec.type} testDist=${testDist} exceeds oldAggro=${spec.oldAggro}`);
    const farTarget = b.f.addTroop(52, 700 - testDist, 400, 'soldier');
    farTarget.cool = 100;
    b.s.humans = [farTarget];
    b.s.aliens = [boss];
    b.f.update(0.1);
    const tg = (b.s.bossTelegraphs || []).find(t => t.kind === spec.telegraph);
    assert(tg, `${spec.type} aggros & telegraphs ${spec.telegraph} at ${testDist}px (> old ${spec.oldAggro}px)`);
  }
}
{
  // Spire Overmind psionic-pulse absorbed by Aegis Wall bioShield
  const b = setup();
  const spire = b.pb.create('spire-overmind', 600, 400, { nextAttackAt: 0.05 });
  const shield = b.f.addTroop(52, 540, 400, 'shield-trooper');
  const ally = b.f.addTroop(52, 550, 400, 'soldier');
  shield.cool = 100;
  ally.cool = 100;
  b.cs.promoteVeteran(shield, b.s);
  b.s.humans = [shield, ally];
  b.s.aliens = [spire];
  b.f.update(0.1); // spawns psionic-pulse and auto-triggers aegis-wall
  assert(ally.bioShield, 'Aegis Wall grants bioShield to ally');
  const hpBefore = ally.hp;
  for (let i = 0; i < 30; i++) b.f.update(0.05);
  assert.equal(ally.hp, hpBefore, 'bioShield absorbs psionic-pulse shockwave');
}
{
  // Mire Hydra regenerates when unexposed, paused when exposed
  const b = setup();
  const hydra = b.pb.create('mire-hydra', 600, 400, { nextRegenAt: 0.1, nextAttackAt: 10 });
  hydra.hp = 60;
  b.s.aliens = [hydra];
  b.f.update(0.2);
  assert.equal(hydra.hp, 61, 'Mire Hydra regenerates when membrane intact');
  b.f.damage(hydra, 5, 1, { weakpointTag: true });
  const hpExposed = hydra.hp;
  hydra.boss.nextRegenAt = b.s.t;
  b.f.update(0.2);
  assert.equal(hydra.hp, hpExposed, 'Mire Hydra regeneration paused while exposed');
}
{
  // Sky Sovereign leaps with untargetable window, grounded/exposed by siegeLock
  const b = setup();
  const sky = b.pb.create('sky-sovereign', 600, 400, {
    anchors: [[600, 400], [420, 320], [720, 480]],
    nextLeapAt: 0.05
  });
  const defender = b.f.addTroop(52, 300, 320, 'platform-defender');
  defender.cool = 100;
  b.cs.promoteVeteran(defender, b.s);
  b.s.humans = [defender];
  b.s.aliens = [sky];
  b.f.update(0.1);
  assert.equal(sky.boss.leaping, true);
  assert.equal(sky.boss.untargetable, true, 'Sky Sovereign untargetable mid-leap');
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === 'aerial-dive'), 'Sky Sovereign telegraphs aerial-dive');
  const hpMidLeap = sky.hp;
  b.f.damage(sky, 5, 1, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(sky.hp, hpMidLeap, 'Ordinary damage ignored mid-leap');
  b.f.damage(sky, 10, 1, { siegeLock: true });
  assert.equal(sky.boss.untargetable, false, 'siegeLock grounds Sky Sovereign');
  assert.equal(sky.hp, hpMidLeap - 17, 'siegeLock deals 1.7x grounded/exposed damage');
  b.f.update(0.05);
  assert(!b.s.bossTelegraphs?.some(tg => tg.boss === sky && tg.kind === 'aerial-dive'), 'Cancelled aerial-dive telegraph cleared after grounding');
}

// 4. All 27 specialists in ABILITY_SPECS + all 18 new Mk-II abilities in real VM
const ALL_27_SPECIALISTS = [
  'snow-sniper', 'winter-gunner', 'demolition-trooper', 'cooling-trooper', 'recon',
  'field-medic', 'corner-ambusher', 'flamethrower-trooper', 'jetpack-infantry',
  'suppressor', 'grenadier', 'shield-trooper', 'laser-cannon', 'heavy-riveter',
  'arc-technician', 'weapon-specialist', 'bounty-hunter', 'tracker',
  'chemical-trooper', 'heavy-trooper', 'drone-operator', 'mobile-skirmisher',
  'platform-defender', 'incendiary-trooper', 'recovery-trooper', 'mine-layer', 'breacher'
];

{
  const b = setup();
  assert.equal(Object.keys(b.cs.ABILITY_SPECS).length, 27, '27 specialists registered in ABILITY_SPECS');
  const vets = ALL_27_SPECIALISTS.map((t, i) => {
    const u = b.f.addTroop(52, 120 + i * 25, 400, t);
    assert(b.cs.promoteVeteran(u, b.s), `promoteVeteran succeeds for ${t}`);
    return u;
  });
  assert.equal(new Set(vets.map(u => u.ability.id)).size, 27, 'All 27 abilities have unique IDs');
}

const NEW_18_SPECS = [
  { type: 'suppressor', id: 'lockdown-volley', cooldown: 5, boss: 'abyssal-leviathan' },
  { type: 'grenadier', id: 'cluster-mortar', cooldown: 7, boss: 'abyssal-leviathan' },
  { type: 'shield-trooper', id: 'aegis-wall', cooldown: 6 },
  { type: 'laser-cannon', id: 'overcharge-beam', cooldown: 7, boss: 'spire-overmind' },
  { type: 'heavy-riveter', id: 'siege-piercer', cooldown: 6, boss: 'foundry-juggernaut' },
  { type: 'arc-technician', id: 'chain-overload', cooldown: 6, boss: 'foundry-juggernaut' },
  { type: 'weapon-specialist', id: 'dual-barrage', cooldown: 5, boss: 'dune-dreadnought' },
  { type: 'bounty-hunter', id: 'execution-mark', cooldown: 6, boss: 'dune-dreadnought' },
  { type: 'tracker', id: 'weakpoint-tag', cooldown: 5, boss: 'mire-hydra' },
  { type: 'chemical-trooper', id: 'catalyst-surge', cooldown: 6, boss: 'mire-hydra' },
  { type: 'heavy-trooper', id: 'bulwark-stance', cooldown: 6, boss: 'crater-tyrant' },
  { type: 'drone-operator', id: 'overclock-swarm', cooldown: 6, boss: 'crater-tyrant' },
  { type: 'mobile-skirmisher', id: 'strafe-dash', cooldown: 4, boss: 'sky-sovereign' },
  { type: 'platform-defender', id: 'siege-lock', cooldown: 6, boss: 'sky-sovereign' },
  { type: 'incendiary-trooper', id: 'napalm-sweep', cooldown: 6, boss: 'ash-warden' },
  { type: 'recovery-trooper', id: 'field-overhaul', cooldown: 7 },
  { type: 'mine-layer', id: 'breaching-cluster', cooldown: 7, boss: 'void-hull-behemoth' },
  { type: 'breacher', id: 'hull-crack-blast', cooldown: 5, boss: 'void-hull-behemoth' }
];

for (const spec of NEW_18_SPECS) {
  const b = setup();
  const u = b.f.addTroop(52, 300, 400, spec.type);
  u.cool = 100;
  u.hp = spec.type === 'heavy-trooper' ? 3 : 1;
  b.cs.promoteVeteran(u, b.s);
  assert.equal(u.ability.id, spec.id);
  assert.equal(u.ability.cooldown, spec.cooldown);

  const ally = b.f.addTroop(52, 330, 400, 'soldier');
  ally.cool = 100;
  const tank = { x: 340, y: 400, type: 'tank', team: 'human', alive: true, hp: 5, cool: 100, order: 3 };
  b.s.humans = [u, ally, tank];
  if (spec.type === 'drone-operator') {
    b.w.TriumphAirlessMoonTroopers.attach(u, b.s, { unit: b.f.addTroop ? (x, y, tm, tp) => ({ x, y, team: tm, type: tp, alive: true, hp: 1, cool: 100, angle: 0, order: 0 }) : null, blocked: b.f.blocked });
  }
  if (spec.type === 'shield-trooper' && u.shield) {
    u.shield.hp = 1;
  }

  const enemy = spec.boss
    ? b.pb.create(spec.boss, 345, 400, { nextAttackAt: 99, nextLeapAt: 99 })
    : { x: 345, y: 400, hp: 50, maxHp: 50, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  const chain2 = { x: 390, y: 400, hp: 20, maxHp: 20, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  const chain3 = { x: 430, y: 400, hp: 20, maxHp: 20, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  const chain4 = { x: 470, y: 400, hp: 20, maxHp: 20, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  b.s.aliens = [enemy, chain2, chain3, chain4];
  u.focusTarget = enemy;

  // Tactical freeze blocks KeyQ and #special-ability
  b.elements['#pause'].onclick(); // paused = true
  b.f.selection.clear();
  b.f.selection.add(u);
  b.handlers.keydown({ code: 'KeyQ', preventDefault() {} });
  b.handlers.keyup({ code: 'KeyQ' });
  assert.equal(u.ability.readyAt, 0, `${spec.id} blocked by tactical freeze KeyQ`);
  b.elements['#special-ability'].onclick();
  assert.equal(u.ability.readyAt, 0, `${spec.id} blocked by tactical freeze button`);

  // Unpause & trigger via KeyQ
  b.elements['#pause'].onclick();
  b.handlers.keydown({ code: 'KeyQ', preventDefault() {} });
  b.handlers.keyup({ code: 'KeyQ' });
  assert(u.ability.readyAt > b.s.t, `${spec.id} KeyQ triggers ability and starts cooldown`);

  // Cooldown blocks immediate retrigger
  const readySnap = u.ability.readyAt;
  b.elements['#special-ability'].onclick();
  assert.equal(u.ability.readyAt, readySnap, `${spec.id} cooldown prevents immediate retrigger`);

  // Step simulation so any fired projectiles travel & hit target
  const hpBefore = enemy.hp;
  for (let i = 0; i < 12; i++) b.f.update(0.05);

  if (spec.type === 'suppressor') {
    assert(enemy.stoppedUntil > b.s.t, 'lockdown-volley stops enemy for 1.5s');
    assert(enemy.frostSlowUntil > b.s.t, 'lockdown-volley applies frostSlow');
    assert(enemy.boss.shellBrokenUntil > b.s.t, 'lockdown-volley cracks Abyssal Leviathan shell via projectile tag propagation');
  } else if (spec.type === 'shield-trooper') {
    assert.equal(u.shield.hp, 4, 'aegis-wall restores shield.hp to 4');
    assert.equal(ally.bioShield, true, 'aegis-wall grants bioShield within 90px');
  } else if (spec.type === 'recovery-trooper') {
    assert.equal(tank.hp, 6, 'field-overhaul heals tank up to cap');
    assert.equal(ally.bioShield, true, 'field-overhaul grants bioShield');
  } else if (spec.type === 'heavy-trooper') {
    assert.equal(u.hp, 4, 'bulwark-stance heals heavy-trooper +1 up to cap 4');
    assert.equal(ally.bioShield, true, 'bulwark-stance fortifies allies within 75px');
    assert(enemy.hp < enemy.maxHp, 'bulwark-stance kinetic bash damages & cracks Crater Tyrant');
  } else if (spec.type === 'arc-technician') {
    assert(chain2.hp < 20 && chain3.hp < 20 && chain4.hp < 20, 'chain-overload jumps across 4 targets within 65px');
  } else if (spec.type === 'bounty-hunter') {
    assert(enemy.markedUntil > b.s.t, 'execution-mark sets markedUntil');
    assert(enemy.boss.armorBrokenUntil > b.s.t, 'execution-mark cracks Dune Dreadnought');
    const markedFoe = { x: 360, y: 400, hp: 20, maxHp: 20, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI, markedUntil: b.s.t + 5 };
    b.f.damage(markedFoe, 2, 1);
    assert.equal(markedFoe.hp, 17, 'markedUntil grants +1 bonus damage on subsequent hit');
  } else if (spec.type === 'tracker') {
    assert(enemy.markedUntil > b.s.t && enemy.weakpointUntil > b.s.t, 'weakpoint-tag marks & tags visible hostiles');
    assert(enemy.boss.membraneBrokenUntil > b.s.t, 'weakpoint-tag exposes Mire Hydra');
    const weakFoe = { x: 360, y: 400, hp: 20, maxHp: 20, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI, weakpointUntil: b.s.t + 5 };
    b.f.damage(weakFoe, 2, 1);
    assert.equal(weakFoe.hp, 17, 'weakpointUntil grants +1 bonus damage on subsequent hit');
  } else if (spec.type === 'chemical-trooper') {
    assert(enemy.chemicalDose, 'catalyst-surge refreshes delayed bio dose');
    assert(enemy.boss.membraneBrokenUntil > b.s.t, 'catalyst-surge exposes Mire Hydra');
  } else if (spec.type === 'drone-operator') {
    assert(u.drone.overclockUntil > b.s.t, 'overclock-swarm empowers companion drone');
    assert(enemy.boss.carapaceBrokenUntil > b.s.t, 'overclock-swarm bolts crack Crater Tyrant via projectile propagation');
    u.drone.cool = 0.8;
    b.cs.step(b.s, 0.05);
    assert(u.drone.cool <= 0.16, 'overclockUntil accelerates cooling u.drone.cool <= 0.16 during step()');
  } else if (spec.type === 'mobile-skirmisher') {
    assert(u.y >= 38 && u.y <= 752 && u.x >= 12 && u.x <= 1012, 'strafe-dash stays inside bounds');
    assert(enemy.boss.exposedUntil > b.s.t, 'strafe-dash shots expose Sky Sovereign');
  } else if (spec.type === 'platform-defender') {
    assert.equal(u.platform.phase, 'deployed', 'siege-lock sets platform.phase=deployed');
    assert.equal(b.w.TriumphFloatingHabitatsTroopers.ready(u), true, 'siege-lock makes platform-defender ready');
    assert(enemy.boss.exposedUntil > b.s.t, 'siege-lock shot exposes Sky Sovereign');
  } else if (spec.boss) {
    assert(hpBefore <= enemy.maxHp, `${spec.id} engaged ${spec.boss}`);
    assert(enemy.hp < enemy.maxHp, `${spec.id} damaged ${spec.boss}`);
  }

  // Auto-trigger verification when ready again
  if (spec.type === 'shield-trooper' || spec.type === 'recovery-trooper') {
    ally.bioShield = false;
  }
  u.ability.readyAt = b.s.t;
  b.f.update(0.05);
  assert(u.ability.readyAt > b.s.t, `${spec.id} auto-triggers when ready`);
}

// 4b. Exhaustive 27/27 Mk-II AI auto-trigger test at realistic engagement distance (NO manual triggerManual / KeyQ)
const AUTO_ENGAGE_DIST = {
  'snow-sniper': 420,
  'winter-gunner': 250,
  'demolition-trooper': 220,
  'cooling-trooper': 180,
  recon: 220,
  'field-medic': 220,
  'corner-ambusher': 155,
  'flamethrower-trooper': 165,
  'jetpack-infantry': 185,
  suppressor: 210,
  grenadier: 230,
  'shield-trooper': 125,
  'laser-cannon': 220,
  'heavy-riveter': 210,
  'arc-technician': 155,
  'weapon-specialist': 220,
  'bounty-hunter': 250,
  tracker: 230,
  'chemical-trooper': 140,
  'heavy-trooper': 210,
  'drone-operator': 220,
  'mobile-skirmisher': 185,
  'platform-defender': 300,
  'incendiary-trooper': 155,
  'recovery-trooper': 220,
  'mine-layer': 220,
  breacher: 130
};
for (const type of Object.keys(setup().cs.ABILITY_SPECS)) {
  const bx = setup();
  const u = bx.f.addTroop(52, 300, 400, type);
  u.cool = 100;
  u.order = 3;
  u.anchor = { x: 300, y: 400 };
  bx.cs.promoteVeteran(u, bx.s);
  const injuredAlly = bx.f.addTroop(52, 340, 400, 'heavy-trooper');
  injuredAlly.hp = 2;
  injuredAlly.cool = 100;
  injuredAlly.order = 3;
  injuredAlly.anchor = { x: 340, y: 400 };
  bx.s.humans = [u, injuredAlly];
  if (type === 'drone-operator') {
    bx.w.TriumphAirlessMoonTroopers.attach(u, bx.s, { unit: (x, y, tm, tp) => ({ x, y, team: tm, type: tp, alive: true, hp: 2, cool: 100, angle: 0, order: 0 }), blocked: bx.f.blocked });
  }
  const d = AUTO_ENGAGE_DIST[type];
  assert(d > 0, `Test distance specified for ${type}`);
  const enemy = { x: 300 + d, y: 400, hp: 50, maxHp: 50, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  bx.s.aliens = [enemy];
  bx.f.update(0.1);
  assert(u.ability.readyAt > bx.s.t, `Auto-trigger fired without manual input for ${type} (${u.ability.id}) at ${d}px`);
}

// 4c. Reinforcement specialists delivered via addTroop() on veteranStart M2/M3 missions gain Mk-II auto-abilities; M1 remains unpromoted
{
  const m3 = setup('custom-maritime-twin-basins-m3');
  const arriving = m3.f.addTroop(52, 300, 400, 'suppressor');
  assert.equal(arriving.veteran, true, 'addTroop promotes specialist on veteranStart mission');
  assert.equal(arriving.ability?.id, 'lockdown-volley', 'Arriving Suppressor gets Lockdown Volley');
  arriving.cool = 100;
  arriving.order = 3;
  arriving.anchor = { x: 300, y: 400 };
  m3.s.humans = [arriving];
  m3.s.aliens = [{ x: 500, y: 400, hp: 40, maxHp: 40, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI }];
  m3.f.update(0.1);
  assert(arriving.ability.readyAt > m3.s.t, 'Arriving reinforcement specialist auto-triggers Mk-II ability');

  const m1 = setup('custom-maritime-harbor-watch');
  const m1Sup = m1.f.addTroop(52, 300, 400, 'suppressor');
  assert(!m1Sup.veteran && !m1Sup.ability, 'M1 addTroop does not promote specialists without veteranStart');
}

// 5. Strafe-dash wall/top-edge safety check
{
  const b = setup();
  const skir = b.f.addTroop(52, 300, 50, 'mobile-skirmisher');
  skir.angle = -Math.PI / 2;
  b.cs.promoteVeteran(skir, b.s);
  b.s.rocks = [{ x: 250, y: 36, w: 100, h: 6 }];
  b.s.humans = [skir];
  b.s.aliens = [];
  assert(b.cs.triggerManual([skir], b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: b.f.burst }));
  assert(skir.y >= 38 && !b.f.blocked(skir.x, skir.y), 'strafe-dash never lands inside wall or y < 38');
}

// 6. Legacy M1..M9 zero pollution check
{
  const b = setup();
  for (let m = 1; m <= 9; m++) {
    b.w.triumph.loadMission(m);
    const leg = b.w.__fixture().state;
    assert(!leg.humans.some(u => u.veteran || u.ability), `M${m} has no veteran/ability fields`);
    assert(!leg.aliens.some(a => a.boss), `M${m} has no boss fields`);
  }
}

console.log('Passed Waves 2-3 & Orbital 10 bosses, counterplay tags, projectile propagation, all 27 Mk-II abilities, HUD >=36px, and zero M1..M9 pollution.');
