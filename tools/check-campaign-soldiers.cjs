'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup(missionId = 'custom-jungle-canopy-recon') {
  const b = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements,handlers};')(require, {}, __dirname);
  b.w = b.sandbox.window;
  b.w.triumph.loadCustomMission(missionId);
  b.f = b.w.__fixture();
  b.s = b.f.state;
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
  return b;
}

// 1. Field Medic: 1 HP, 175px 8-dir rifle, 60px triage bio-shield aura & vehicle/heavy +1 HP heal
{
  const b = setup('custom-jungle-canopy-recon');
  const medic = b.f.addTroop(52, 400, 400, 'field-medic');
  const ally = b.f.addTroop(52, 440, 400, 'soldier');
  const tank = { x: 430, y: 420, type: 'tank', team: 'human', alive: true, hp: 5, cool: 100, order: 3 };
  b.s.humans = [medic, ally, tank];
  assert.equal(medic.hp, 2);
  assert.equal(ally.hp, 1);
  assert(b.f.selectable(medic), 'Field Medic is selectable');

  b.f.update(0.05);
  assert.equal(ally.bioShield, true, 'Triage aura grants bioShield to nearby 1-HP infantry');
  assert.equal(ally.hp, 1, 'Base 1-HP health unchanged');
  assert.equal(tank.hp, 6, 'Triage aura restores +1 HP to injured vehicle up to cap');

  // Bio-shield absorbs 1 ordinary hit without killing 1-HP infantry; second hit kills
  b.f.damage(ally, 1, 0, { kind: 'melee', x: 450, y: 400 });
  assert.equal(ally.alive, true, 'Bio-shield absorbs 1 ordinary hit');
  assert.equal(ally.bioShield, false);
  b.f.damage(ally, 1, 0, { kind: 'melee', x: 450, y: 400 });
  assert.equal(ally.alive, false, 'Second hit after shield consumed is lethal');

  // 175px 8-dir rifle reach
  const foe = { x: 570, y: 400, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  b.s.aliens = [foe];
  medic.cool = 0;
  b.f.aimHuman(medic, foe, 0);
  assert.equal(b.s.bullets.length, 1, 'Field Medic fires within 175px');
  assert(Math.abs(b.s.bullets[0].life - 165 / 290) < 1e-6);
}

// 2. Flamethrower Trooper: 2 HP, 165px piercing 45-deg flame cone (1.2s burn / 1.2s cool, 0.25s pulse) & fire immunity
{
  const b = setup('custom-undercity-tunnels-breach');
  const flamer = b.f.addTroop(52, 400, 400, 'flamethrower-trooper');
  flamer.cool = 0;
  b.s.humans = [flamer];
  assert.equal(flamer.hp, 2);
  assert(b.cs.isFireImmune(flamer), 'Flamethrower Trooper is fire immune');

  const bugA = { x: 470, y: 400, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  const bugB = { x: 520, y: 410, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  b.s.aliens = [bugA, bugB];
  b.f.aimHuman(flamer, bugA, 0);
  assert.equal(bugA.hp, 9, 'Piercing flame cone hits front bug');
  assert.equal(bugB.hp, 9, 'Piercing flame cone hits behind-line bug in 45-deg arc');

  // Verify 1.2s burn then 1.2s cooling cycle
  for (let i = 0; i < 5; i++) {
    b.s.t += 0.25;
    b.f.aimHuman(flamer, bugA, 0);
  }
  assert.equal(flamer.flamer.start, null, 'Enters 1.2s cool cycle after 1.2s burn');
  assert(flamer.flamer.readyAt > b.s.t + 1.0);

  // Barrel explosion / s.fires immunity
  b.s.fires = [{ x: flamer.x, y: flamer.y, until: b.s.t + 4 }];
  b.f.update(0.1);
  assert.equal(flamer.alive, true, 'Immune to barrel fire');
}

// 3. Jetpack Infantry: 2 HP, 40 px/s, 185px dual SMG burst, 120px obstacle leap within y>=38, extraRoster opt-in
{
  const b = setup('custom-snow-whiteout-signal');
  const jet = b.f.addTroop(52, 300, 400, 'jetpack-infantry');
  b.s.humans = [jet];
  assert.equal(jet.hp, 2);

  // 40 px/s speed check
  b.f.move(jet, 1, 0, 1.0, 36);
  assert(Math.abs(jet.x - 340) < 0.01, 'Jetpack Infantry moves at 40 px/s');

  // 160px dual SMG burst
  const foe = { x: 450, y: 400, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  b.s.aliens = [foe];
  jet.cool = 0;
  b.f.aimHuman(jet, foe, 0);
  assert.equal(b.s.bullets.length, 2, 'Dual SMG fires 2 bullets');

  // 120px obstacle leap over wall within bounds (y >= 38)
  b.s.rocks = [{ x: 360, y: 360, w: 20, h: 80 }];
  jet.x = 340;
  jet.y = 400;
  jet.attackMove = { x: 430, y: 400, force: true };
  for (let i = 0; i < 15; i++) b.f.update(0.04);
  assert(jet.x > 380, 'Jetpack vaulted over wall obstacle');
  assert(jet.y >= 38, 'Remains inside world bounds y >= 38');

  // Clamped near top edge y >= 38
  jet.x = 300;
  jet.y = 45;
  jet.jetpack.readyAt = 0;
  jet.jetpack.leap = null;
  b.s.rocks = [];
  assert(b.cs.tryJetpackLeap(jet, { x: 300, y: 5 }, b.s, { blocked: b.f.blocked }));
  for (let i = 0; i < 10; i++) b.f.update(0.05);
  assert(jet.y >= 38, 'Jetpack leap respects top HUD boundary y >= 38');

  // extraRoster opt-in works without altering existing Airless Moon / Orbital M1 worldRosters
  b.s.customMission = { ...b.s.customMission, extraRoster: ['jetpack-infantry'] };
  b.s.mode = 'playing';
  b.elements['#reinforcements'].onclick();
  assert(b.elements['#reinforcement-slots'].innerHTML.includes('value="jetpack-infantry"'), 'extraRoster exposes Jetpack Infantry in reinforcement menu');
  b.elements['#reinforcement-close'].onclick();
}

// 4. Jungle & Undercity reinforcement menus offer and deliver Field Medic & Flamethrower Trooper
for (const [missionId, type] of [['custom-jungle-canopy-recon', 'field-medic'], ['custom-undercity-tunnels-breach', 'flamethrower-trooper']]) {
  const b = setup(missionId);
  b.s.mode = 'playing';
  b.elements['#reinforcements'].onclick();
  assert(b.elements['#reinforcement-slots'].innerHTML.includes(`value="${type}"`), `${missionId} menu offers ${type}`);
  b.elements['#reinforcement-close'].onclick();

  b.s.rules.maxAliens = 50;
  b.s.reinforcementCompositions.troops = Array(5).fill(type);
  const before = b.s.humans.length;
  assert(b.f.reinforce('troops'));
  for (let i = 0; i < 1800; i++) {
    b.s.t += 0.04;
    b.f.updateSupport(0.04);
  }
  const delivered = b.s.humans.slice(before);
  assert.equal(delivered.length, 5, `${type} delivered via ground reinforcement carrier`);
  assert(delivered.every(u => u.type === type));
}

// 5. M2 Veteran Mk-II upgrade & auto-plus-manual (KeyQ / #special-ability), cooldown & tactical freeze
{
  const b = setup('custom-snow-whiteout-signal');
  const types = [
    'snow-sniper',
    'winter-gunner',
    'demolition-trooper',
    'cooling-trooper',
    'recon',
    'field-medic',
    'corner-ambusher',
    'flamethrower-trooper',
    'jetpack-infantry'
  ];
  const vets = types.map((t, i) => {
    const u = b.f.addTroop(52, 200 + i * 25, 400, t);
    b.cs.promoteVeteran(u, b.s);
    return u;
  });
  assert(vets.every(u => u.veteran && u.ability && u.ability.cooldown > 0), 'All 9 veteran specialists receive distinct Mk-II abilities');
  assert.equal(new Set(vets.map(u => u.ability.id)).size, 9);

  // Manual trigger via KeyQ while playing & unpaused
  const target = { x: 350, y: 400, hp: 50, alive: true, type: 'soldier', team: 'alien', cool: 100, angle: Math.PI };
  b.s.aliens = [target];
  b.s.humans = [vets[0]]; // snow-sniper
  b.f.selection.clear();
  b.f.selection.add(vets[0]);
  b.handlers.keydown({ code: 'KeyQ', preventDefault() {} });
  assert(vets[0].ability.readyAt > b.s.t, 'KeyQ triggers Mk-II ability and starts cooldown');
  assert(target.hp < 50, 'Piercing Cryo-Rail damaged enemy target');

  // Cooldown prevents immediate retrigger
  const hpNow = target.hp;
  b.handlers.keydown({ code: 'KeyQ', preventDefault() {} });
  assert.equal(target.hp, hpNow, 'Cooldown blocks immediate retrigger');

  // Tactical freeze blocks KeyQ and #special-ability
  vets[0].ability.readyAt = 0;
  b.elements['#pause'].onclick(); // pause -> tactical mode
  b.handlers.keydown({ code: 'KeyQ', preventDefault() {} });
  assert.equal(vets[0].ability.readyAt, 0, 'Tactical freeze prevents manual KeyQ trigger');
  b.elements['#special-ability'].onclick();
  assert.equal(vets[0].ability.readyAt, 0, 'Tactical freeze prevents #special-ability button trigger');

  // Auto-tactical AI triggers ready veteran ability when unpaused
  b.elements['#pause'].onclick(); // unpause
  b.f.update(0.05);
  assert(vets[0].ability.readyAt > b.s.t, 'Auto-tactical AI triggers veteran ability when ready');

  // Zero effect on legacy Mission 1
  b.w.triumph.loadMission(1);
  const leg = b.w.__fixture().state;
  assert(!leg.humans.some(u => u.veteran || u.ability || u.medic || u.flamer || u.jetpack));
}

// 6. #28 Demolition Trooper Cluster Magma: valid target activation, stale focus fallback, nest death burst, out-of-range & cooldown
{
  const b = setup('custom-volcanic-forge-strike');
  const demo = b.f.addTroop(52, 300, 400, 'demolition-trooper');
  b.cs.promoteVeteran(demo, b.s);
  demo.ability.readyAt = 0;

  // Auto-tactical AI out of range (>170px) must NOT waste cooldown or trigger
  const farBug = { x: 600, y: 400, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100 };
  b.s.aliens = [farBug];
  b.s.nests = [];
  b.s.humans = [demo];
  if (b.w.triumph.state().paused) b.elements['#pause'].onclick();
  b.f.update(0.05);
  assert.equal(demo.ability.readyAt, 0, '#28 Out-of-range target does not auto-trigger Cluster Magma');

  // Stale focusTarget far away (out of splash range) + valid live target -> falls back to valid target and activates cleanly
  const stale = { x: 200, y: 200, hp: 0, alive: false, type: 'soldier', team: 'alien' };
  const liveBug = { x: 390, y: 400, hp: 10, alive: true, type: 'soldier', team: 'alien', cool: 100 };
  const nest = { x: 400, y: 400, hp: 2 };
  demo.focusTarget = stale;
  b.s.aliens = [liveBug];
  b.s.nests = [nest];
  const fired = b.cs.activateAbility(demo, b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: () => {}, sound: () => {}, dist: (a, c) => Math.hypot(a.x - c.x, a.y - c.y), emitAcousticEvent: () => {} });
  assert.equal(fired, true, '#28 Cluster Magma activates with stale focus + valid target');
  assert(liveBug.hp < 10, '#28 Cluster Magma damages live bug (fell back from stale focus)');
  assert(nest.hp <= 0, '#28 Cluster Magma destroys nearby nest');
  assert((b.s.clusterBlasts || []).length === 1 && b.s.clusterBlasts[0].points.length === 3, '#28 Records visual cluster crater rings');
  assert(demo.ability.readyAt > b.s.t, '#28 Starts 7s cooldown');
  // Cooldown blocks re-trigger
  assert.equal(b.cs.activateAbility(demo, b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: () => {}, sound: () => {}, dist: (a, c) => Math.hypot(a.x - c.x, a.y - c.y), emitAcousticEvent: () => {} }), false, '#28 Cooldown prevents immediate re-trigger');
}

console.log('Passed campaign soldiers checks: Field Medic, Flamethrower Trooper, Jetpack Infantry, Jungle/Undercity rosters, #28 Cluster Magma, and all 9 Mk-II auto-plus-manual abilities.');
