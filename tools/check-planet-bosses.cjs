'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function setup(missionId = 'custom-snow-whiteout-signal') {
  const b = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements};')(require, {}, __dirname);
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

// 1. Difficulty HP scaling across all 3 Wave-1 bosses (>= 2x previous BASE_HP)
{
  const b = setup();
  const normCryo = b.pb.create('cryo-matriarch', 600, 400, { difficulty: 'normal' });
  const hardCryo = b.pb.create('cryo-matriarch', 600, 400, { difficulty: 'veryhard' });
  const easyColossus = b.pb.create('magma-colossus', 600, 400, { difficulty: 'veryeasy' });
  const normColossus = b.pb.create('magma-colossus', 600, 400, { difficulty: 'normal' });
  const normWeaver = b.pb.create('apex-canopy-weaver', 600, 400, { difficulty: 'normal' });
  assert.equal(normCryo.hp, 160);
  assert(normCryo.hp >= 75 * 2, 'Cryo Matriarch HP is at least 2x previous (75 -> 160)');
  assert(hardCryo.hp > normCryo.hp);
  assert.equal(normColossus.hp, 185);
  assert(normColossus.hp >= 88 * 2, 'Magma Colossus HP is at least 2x previous (88 -> 185)');
  assert(easyColossus.hp < normColossus.hp);
  assert.equal(normWeaver.hp, 145);
  assert(normWeaver.hp >= 68 * 2, 'Apex Canopy Weaver HP is at least 2x previous (68 -> 145)');
}

// 2. Cryo Matriarch: carapace 50% DR, Cryo-Rail shatter + 4.5s +50% vuln, frost cone telegraph, Phase 1->2
{
  const b = setup('custom-snow-whiteout-signal');
  const boss = b.pb.create('cryo-matriarch', 600, 400, { nextAttackAt: 0.2, broodCap: 4 });
  const sniper = b.f.addTroop(52, 300, 400, 'snow-sniper');
  sniper.hp = 20;
  sniper.cool = 100;
  b.cs.promoteVeteran(sniper, b.s);
  b.s.humans = [sniper];
  b.s.aliens = [boss];

  // Carapace reduces ordinary damage by 30% (0.7x)
  b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(boss.hp, 153, 'Glacial carapace reduces ordinary 10 dmg to 7');

  // Telegraphs 1.4s frost-shard cone with buffed range (>= +50% vs 210)
  b.f.update(0.3);
  const frostCone = b.s.bossTelegraphs?.find(tg => tg.kind === 'frost-cone');
  assert(frostCone, 'Telegraphs frost-shard cone');
  assert(frostCone.range >= 210 * 1.5, `Cryo frost-cone range buffed >= +50% (got ${frostCone.range})`);

  // Snow Sniper Mk-II Piercing Cryo-Rail shatters carapace for 4.5s (+50% vuln window)
  sniper.ability.readyAt = 0;
  sniper.angle = 0;
  assert(b.cs.triggerManual([sniper], b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: b.f.burst }));
  assert(boss.boss.carapaceBrokenUntil > b.s.t + 4.0, 'Cryo-Rail shatters carapace for 4.5s');
  assert.equal(boss.boss.carapaceActive, false);
  const hpAfterRail = boss.hp;
  b.f.damage(boss, 10, 1, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(boss.hp, hpAfterRail - 15, 'Shattered carapace opens +50% vulnerability window');

  // Drop below 50% HP -> Phase 2 double frost cones + capped broodlings
  const dmgToHalf = Math.ceil((boss.hp - boss.maxHp * 0.5) / 1.5) + 1;
  b.f.damage(boss, dmgToHalf, 1, { kind: 'projectile', dx: 1, dy: 0 });
  assert(boss.alive && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5, 'Boss alive and <= 50% HP');
  boss.boss.nextAttackAt = b.s.t;
  boss.boss.nextMinionAt = b.s.t;
  b.s.bossTelegraphs = [];
  b.f.update(0.1);
  assert.equal(boss.boss.phase, 2, 'Transitions to Phase 2 at <= 50% HP');
  assert.equal(b.s.bossTelegraphs.filter(tg => tg.kind === 'frost-cone').length, 2, 'Phase 2 fires double frost cones');
  assert(b.s.aliens.length > 1, 'Phase 2 spawns snow broodlings');
}

// 3. Magma Colossus: 1.4s lava slam (3 dmg), Cryo-Dome quench & chill, Cluster Charge 2x, Phase 2
{
  const b = setup('custom-volcanic-forge-strike');
  const boss = b.pb.create('magma-colossus', 600, 400, { nextAttackAt: 0.1, escortCap: 1 });
  const cooler = b.f.addTroop(52, 420, 400, 'cooling-trooper');
  const demo = b.f.addTroop(52, 380, 400, 'demolition-trooper');
  cooler.hp = 20;
  demo.hp = 20;
  cooler.cool = 100;
  demo.cool = 100;
  b.cs.promoteVeteran(cooler, b.s);
  b.cs.promoteVeteran(demo, b.s);
  b.s.humans = [cooler, demo];
  b.s.aliens = [boss];

  // Step 0.2s -> 1.4s lava slam telegraph spawns at target
  b.f.update(0.2);
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === 'lava-slam'), 'Telegraphs lava slam ring');

  // Cooling Trooper Mk-II Cryo-Dome quenches overlapping slam ring
  cooler.ability.readyAt = 0;
  assert(b.cs.triggerManual([cooler], b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: b.f.burst }));
  assert(b.s.cryoDomes?.length > 0, 'Cryo-Dome deployed');
  for (let i = 0; i < 42; i++) b.f.update(0.05);
  assert.equal(cooler.hp, 20, 'Quenched lava slam deals 0 damage');

  // Demolition Mk-II Cluster Magma deals 2x armor-crack damage
  demo.ability.readyAt = 0;
  const beforeCluster = boss.hp;
  assert(b.cs.triggerManual([demo], b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: b.f.burst }));
  assert(beforeCluster - boss.hp >= 6, 'Cluster Charges deal 2x armor-crack damage to Magma Colossus');

  // Phase 2 transition spawns double slams and capped Brace Beetle escort
  assert.equal(boss.boss.slamRadius, 68, 'Magma Colossus slamRadius buffed to 68');
  boss.hp = Math.floor(boss.maxHp * 0.5);
  boss.boss.nextAttackAt = b.s.t;
  boss.boss.nextMinionAt = b.s.t;
  b.s.cryoDomes = [];
  b.s.bossTelegraphs = [];
  b.f.update(0.1);
  assert.equal(boss.boss.phase, 2);
  assert.equal(b.s.bossTelegraphs.filter(tg => tg.kind === 'lava-slam').length, 2, 'Phase 2 triggers double staggered slams');
  assert(b.s.aliens.some(a => a.type === 'brace-beetle'), 'Phase 2 spawns Brace Beetle escort');
}

// 4. Apex Canopy Weaver: anchor leaps (0.8s untargetable, 1.2s ring), Recon Flare reveal, Phase 2
{
  const b = setup('custom-jungle-canopy-recon');
  const boss = b.pb.create('apex-canopy-weaver', 600, 400, {
    anchors: [[600, 400], [450, 320], [700, 500]],
    nextLeapAt: 0.1
  });
  const recon = b.f.addTroop(52, 430, 340, 'recon');
  recon.hp = 20;
  recon.cool = 100;
  b.cs.promoteVeteran(recon, b.s);
  b.s.humans = [recon];
  b.s.aliens = [boss];

  // Initiate leap -> untargetable mid-leap + 1.2s amber ground drop ring
  b.f.update(0.15);
  assert.equal(boss.boss.leaping, true);
  assert.equal(boss.boss.untargetable, true, 'Weaver is untargetable mid-leap');
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === 'weaver-drop'), 'Shows 1.2s amber drop ring');
  const hpBeforeProtectedShot = boss.hp;
  b.f.damage(boss, 5, 1, { kind: 'projectile', dx: 1, dy: 0 });
  assert.equal(boss.hp, hpBeforeProtectedShot, 'Untargetable mid-leap ignores damage');

  // Recon Mk-II Flare reveals anchor early and strips leap ambush protection
  recon.ability.readyAt = 0;
  assert(b.cs.triggerManual([recon], b.s, { visible: b.f.visible, blocked: b.f.blocked, damage: b.f.damage, burst: b.f.burst }));
  b.f.update(0.1);
  assert.equal(boss.boss.untargetable, false, 'Flare strips mid-leap untargetability');
  assert.equal(boss.boss.ambushProtected, false, 'Flare strips leap ambush protection');

  // Phase 2 transition spawns Signal Moth escort and faster 3.1s leap cadence
  boss.hp = Math.floor(boss.maxHp * 0.5);
  for (let i = 0; i < 25; i++) b.f.update(0.05);
  assert.equal(boss.boss.phase, 2);
  assert(b.s.aliens.some(a => a.type === 'signal-moth'), 'Phase 2 spawns Signal Moth escort');
  assert(boss.boss.nextLeapAt - b.s.t <= 3.2, 'Phase 2 leap cadence buffed to 3.1s (>= +50% faster vs 4.8s)');
}

// 4b. Verify >= +50% aggro range & speed buffs across all 3 Wave-1 bosses
{
  const b = setup('custom-snow-whiteout-signal');
  const cryo = b.pb.create('cryo-matriarch', 800, 400, { nextAttackAt: 0.05 });
  const farCryoTarget = b.f.addTroop(52, 350, 400, 'soldier'); // 450px away (> old 320, <= new 480)
  farCryoTarget.cool = 100;
  b.s.humans = [farCryoTarget];
  b.s.aliens = [cryo];
  b.f.update(0.1);
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === 'frost-cone'), 'Cryo Matriarch aggros at 450px (<= 480px)');
  assert(800 - cryo.x >= 2.7, 'Cryo Matriarch moves at >= 28 px/s (buffed >= +50% vs 18 px/s)');

  const magma = b.pb.create('magma-colossus', 800, 400, { nextAttackAt: 0.05 });
  const farMagmaTarget = b.f.addTroop(52, 350, 400, 'soldier'); // 450px away (> old 320, <= new 480)
  farMagmaTarget.cool = 100;
  b.s.humans = [farMagmaTarget];
  b.s.aliens = [magma];
  b.s.bossTelegraphs = [];
  b.f.update(0.1);
  assert(b.s.bossTelegraphs?.some(tg => tg.kind === 'lava-slam'), 'Magma Colossus aggros at 450px (<= 480px)');
  assert(800 - magma.x >= 2.5, 'Magma Colossus moves at >= 26 px/s (buffed >= +50% vs 17 px/s)');

  const weaver = b.pb.create('apex-canopy-weaver', 600, 400, { nextLeapAt: 99, nextSnareAt: 0.05 });
  const snareTarget = b.f.addTroop(52, 330, 400, 'soldier'); // 270px away (> old 190 snare, <= new 285 snare and <= 420 aggro)
  snareTarget.hp = 20;
  snareTarget.cool = 100;
  b.s.humans = [snareTarget];
  b.s.aliens = [weaver];
  b.f.update(0.1);
  assert(snareTarget.webbedUntil > b.s.t, 'Apex Canopy Weaver snares target at 270px (<= 285px, buffed +50% vs 190px)');
}

// 5. Boss HUD rendering (y >= 36, zero calls when absent) & victory gate in TriumphMissions.progress
{
  const b = setup('custom-snow-whiteout-signal');
  b.s.customMission = { ...b.s.customMission, objective: { clearEnemies: true, defeatBoss: true } };
  const boss = b.pb.create('cryo-matriarch', 600, 400);
  b.s.aliens = [boss];
  b.s.nests = [];

  const cmds = [];
  const ctx = new Proxy({}, {
    get: (o, k) => Object.hasOwn(o, k) ? o[k] : (...args) => cmds.push([k, ...args]),
    set: (o, k, v) => (o[k] = v, true)
  });

  b.pb.drawHud(ctx, b.s, { W: 1024, H: 768 });
  assert(cmds.some(c => c[0] === 'fillRect' && c[2] >= 36), 'Boss HUD bar drawn strictly at y >= 36');
  assert(cmds.some(c => c[0] === 'fillText' && String(c[1]).includes('CRYO MATRIARCH')), 'Boss HUD shows name and phase');

  assert.equal(b.f.missionProgress().ready, false, 'Boss alive gates mission victory');
  assert(b.f.missionProgress().label.includes('CRYO MATRIARCH'), 'Boss status shown in progress label');

  b.f.damage(boss, 500, 1, { cryoRail: true });
  b.f.update(0.05);
  assert.equal(b.f.missionProgress().ready, true, 'Defeating boss clears victory gate');

  cmds.length = 0;
  b.pb.drawHud(ctx, b.s, { W: 1024, H: 768 });
  b.pb.drawWorld(ctx, b.s);
  assert.equal(cmds.length, 0, 'Zero draw calls when no boss or telegraph exists');
}

console.log('Passed planet bosses checks: Cryo Matriarch, Magma Colossus, Apex Canopy Weaver, counterplay, Boss HUD >=36px, and victory gate.');
