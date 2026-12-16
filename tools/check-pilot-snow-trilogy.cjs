'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

let source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
source = source.replace(
  'window.__fixture=()=>({state:s,',
  'window.__fixture=()=>({navigationRevision,humanRouteBlocked,state:s,'
);

function createBox() {
  const box = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements,handlers};')(
    require,
    {},
    __dirname
  );
  return {
    w: box.sandbox.window,
    doc: box.sandbox.document,
    elements: box.elements,
    handlers: box.handlers
  };
}

const DIFFICULTIES = ['veryeasy', 'easy', 'normal', 'hard', 'veryhard'];
const TRILOGY_SPECS = [
  {
    id: 'custom-snow-whiteout-signal',
    terrainId: 'whiteout-signal',
    soldiers: [6, 6, 5, 3, 2],
    nestCount: 4,
    eagleCount: 3,
    terminals: ['station-relay'],
    cannons: 1,
    props: 3,
    flowers: 0,
    doors: 0,
    laserGates: 0,
    telepads: 0,
    floorHazards: 2,
    extraPickups: ['grenade', 'flame']
  },
  {
    id: 'custom-snow-glacier-fork-m2',
    terrainId: 'snow-glacier-fork',
    soldiers: [6, 6, 5, 4, 3],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6],
    eagleCount: 2,
    terminals: ['sec-override', 'vault-core'],
    veteranStart: ['snow-sniper', 'winter-gunner'],
    customEnemies: ['brace-beetle', 'brood-courier'],
    cannons: 0,
    props: 6,
    flowers: 2,
    doors: 1,
    laserGates: 1,
    telepads: 2,
    floorHazards: 0,
    extraPickups: ['grenade', 'flame', 'blitz']
  },
  {
    id: 'custom-snow-ice-teeth-m3',
    terrainId: 'snow-ice-teeth',
    soldiers: [6, 6, 5, 4, 3],
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5],
    eagleCount: 2,
    terminals: ['citadel-gate'],
    veteranStart: ['snow-sniper', 'winter-gunner'],
    customEnemies: ['brace-beetle', 'brood-courier'],
    bossType: 'cryo-matriarch',
    cannons: 2,
    props: 5,
    flowers: 0,
    doors: 0,
    laserGates: 1,
    telepads: 2,
    floorHazards: 2,
    extraPickups: []
  }
];

function unpauseAndFreezeAI(b, f, s) {
  s.mode = 'playing';
  if (b.w.triumph.state().paused) b.elements['#pause'].onclick();
  for (const u of s.humans) u.external = { until: 1e8 };
}

function testBarrelEnemyOnlyBlast(f, s, propIndex = 0) {
  const barrel = s.props.find((p, idx) => idx >= propIndex && !p.wall && !p.destroyed && p.hp > 0);
  assert(barrel, 'Expected intact explosive canister or drum');
  const soldier = s.humans.find(u => u.type === 'soldier' && u.alive);
  assert(soldier, 'Expected living soldier for enemy-only blast check');
  soldier.x = barrel.x + 22;
  soldier.y = barrel.y;
  soldier.shieldUntil = 0;
  const hpBefore = soldier.hp;
  const bug = {
    x: barrel.x - 22,
    y: barrel.y,
    team: 'alien',
    type: 'soldier',
    alive: true,
    hp: 6,
    angle: 0,
    cool: 100
  };
  s.aliens.push(bug);
  const firesBefore = s.fires.length;
  for (let i = 0; i < 4; i++) {
    s.bullets.push({
      x: barrel.x,
      y: barrel.y,
      dx: 0,
      dy: 0,
      speed: 0,
      life: 1,
      team: 'human',
      damage: 1,
      owner: 1
    });
    f.update(0.02);
  }
  assert(barrel.destroyed, 'Explosive barrel destroyed at 4 HP');
  assert(!bug.alive && bug.hp <= 0, 'Barrel blast kills nearby alien');
  assert.equal(soldier.hp, hpBefore, 'Barrel blast preserves enemy-only human immunity');
  assert(s.fires.length > firesBefore, 'Barrel blast spawns ground fire');
}

function testCannonMountAndFire(b, f, s, cannon, targetOffset = { dx: -100, dy: -41 }) {
  assert.equal(cannon.object, 341);
  const soldier = s.humans.find(u => u.type === 'soldier' && u.alive && u.cannon === undefined);
  assert(soldier, 'Expected available soldier to mount cannon');
  soldier.x = cannon.x;
  soldier.y = cannon.y;
  soldier.order = 0;
  f.selection.clear();
  f.selection.add(soldier);
  f.useOrderTo({ kind: 'cannon', target: cannon, x: cannon.x, y: cannon.y });
  f.useOrderStep(soldier, 0.02);
  assert.equal(cannon.occupant, soldier, 'Soldier mounts 16-dir plasma cannon');
  assert.equal(soldier.weapon, 2);
  const targetBug = {
    x: cannon.x + targetOffset.dx,
    y: cannon.y + targetOffset.dy,
    team: 'alien',
    type: 'soldier',
    alive: true,
    hp: 10,
    angle: 0,
    cool: 100
  };
  assert(!f.blocked(targetBug.x, targetBug.y), 'Cannon test target is unblocked');
  assert(f.visible(cannon, targetBug), 'Cannon test target is visible');
  const prevAliens = s.aliens;
  s.aliens = [targetBug];
  soldier.cool = 0;
  s.bullets = [];
  for (let i = 0; i < 40 && !s.bullets.some(p => p.plasma && p.team === 'human'); i++) {
    f.update(0.05);
  }
  assert(s.bullets.some(p => p.plasma && p.team === 'human'), 'Mounted cannon fires 16-dir plasma shots');
  // Dismount cleanly and restore aliens so subsequent tests have a clean state
  s.aliens = prevAliens;
  cannon.occupant = null;
  delete soldier.cannon;
  soldier.weapon = 0;
}

function testBreakableWallBreach(b, f, s, wall, westPt, eastPt) {
  assert.equal(wall.wall, true);
  assert.equal(wall.object, 301);
  assert.equal(wall.hp, 12);
  const cx = wall.left + Math.floor(wall.w / 2);
  const cy = wall.top + Math.floor(wall.h / 2);
  assert(f.blocked(cx, cy), 'Breakable wall 301 blocks center before destruction');
  const revBefore = f.navigationRevision();
  for (let i = 0; i < 12; i++) {
    s.bullets.push({
      x: cx,
      y: cy,
      dx: 0,
      dy: 0,
      speed: 0,
      life: 1,
      team: 'human',
      damage: 1,
      owner: 1
    });
    f.update(0.02);
  }
  assert(wall.hp <= 0 && wall.destroyed, 'Breakable wall 301 destroyed at 12 HP');
  assert(!f.blocked(cx, cy), 'Destroyed breakable wall 301 unblocks flank gap');
  const revAfter = f.navigationRevision();
  assert.notEqual(revAfter, revBefore, 'Destroying breakable wall updates navigationRevision()');
  assert(
    b.w.TriumphNavigation.reachable(westPt, eastPt, f.humanRouteBlocked, revAfter),
    'Destroyed breakable wall opens navigable flank route'
  );
}

// 1. Validate all 3 Snow missions x all 5 difficulty profiles: placements, clearances, pre/post-gate reachability
const b = createBox();
const api = b.w.triumph;

for (const spec of TRILOGY_SPECS) {
  for (const [dIdx, diff] of DIFFICULTIES.entries()) {
    b.doc.querySelector('#difficulty').value = diff;
    api.loadCustomMission(spec.id);
    const f = b.w.__fixture();
    const s = f.state;
    const m = s.customMission;

    assert.equal(s.customId, spec.id);
    assert.equal(m.environment, 'Snow');
    assert.equal(m.terrainId, spec.terrainId);
    assert.equal(s.nests.length, spec.nestCount);
    assert.equal(s.humans.filter(u => u.type === 'commander').length, 4, `${spec.id} ${diff}: 4 commanders`);
    assert.equal(s.humans.filter(u => u.type === 'soldier').length, spec.soldiers[dIdx], `${spec.id} ${diff}: soldier count`);
    assert.equal(s.humans.filter(u => u.type === 'snow-sniper').length, 2, `${spec.id} ${diff}: 2 snow-snipers`);
    assert.equal(s.humans.filter(u => u.type === 'winter-gunner').length, 2, `${spec.id} ${diff}: 2 winter-gunners`);
    assert.equal(s.pickups.filter(p => p.type === 'troops').length, spec.eagleCount, `${spec.id} ${diff}: finite troop eagles`);
    assert.deepEqual(Array.from(s.terminals, t => t.key), spec.terminals, `${spec.id} ${diff}: terminal keys`);
    assert.equal(s.cannons.length, spec.cannons, `${spec.id} ${diff}: cannons count`);
    assert.equal(s.props.length, spec.props, `${spec.id} ${diff}: props count`);
    assert.equal(s.flowers.length, spec.flowers, `${spec.id} ${diff}: growplants count`);
    assert.equal(s.doors.length, spec.doors, `${spec.id} ${diff}: doors count`);
    assert.equal(s.laserGates.length, spec.laserGates, `${spec.id} ${diff}: laserGates count`);
    assert.equal(s.telepads.length, spec.telepads, `${spec.id} ${diff}: telepads count`);
    assert.equal(s.floorHazards.length, spec.floorHazards, `${spec.id} ${diff}: floorHazards count`);

    for (const extraType of spec.extraPickups) {
      assert(s.pickups.some(p => p.type === extraType), `${spec.id} ${diff}: has pickup ${extraType}`);
    }
    if (spec.budgets) assert.equal(m.nestBudget, spec.budgets[dIdx], `${spec.id} ${diff}: nestBudget`);
    if (spec.veteranStart) {
      assert.deepEqual(Array.from(m.veteranStart), spec.veteranStart);
      for (const sp of spec.veteranStart) {
        assert(s.humans.filter(u => u.type === sp).every(u => u.veteran === true), `${spec.id} ${diff}: ${sp} veteran`);
      }
    } else {
      assert(!m.veteranStart, `${spec.id} ${diff}: M1 keeps no veteranStart`);
    }
    for (const ceType of spec.customEnemies || []) {
      assert(s.aliens.some(a => a.alive && a.type === ceType), `${spec.id} ${diff}: spawns ${ceType}`);
    }
    if (spec.bossType) {
      assert(s.aliens.some(a => a.alive && a.boss && a.type === spec.bossType), `${spec.id} ${diff}: spawns boss ${spec.bossType}`);
    }

    // Actor HUD exclusion (y >= 48) and pairwise spacing (>= 20 px)
    for (let i = 0; i < s.humans.length; i++) {
      assert(s.humans[i].y >= 48, `${spec.id} ${diff}: actor ${i} y >= 48`);
      for (let j = i + 1; j < s.humans.length; j++) {
        const d = Math.hypot(s.humans[i].x - s.humans[j].x, s.humans[i].y - s.humans[j].y);
        assert(d >= 20, `${spec.id} ${diff}: actors ${i},${j} spacing d=${d} >= 20`);
      }
    }

    // Passability & pre/post-gate reachability
    const origin = s.humans[0];
    const gateKeys = new Set([
      ...s.laserGates.map(g => g.terminalKey).filter(Boolean),
      ...(m.objective?.bossGateTerminal ? [m.objective.bossGateTerminal] : [])
    ]);
    const checkClear = (x, y, label, rev = 'pre') => {
      assert(x >= 0 && x < 1024 && y >= 48 && y < 768, `${spec.id} ${diff} ${label} y>=48 (${x},${y})`);
      assert(!f.humanRouteBlocked(x, y), `${spec.id} ${diff} ${label} !blocked (${x},${y})`);
      assert(b.w.TriumphNavigation.reachable(origin, { x, y }, f.humanRouteBlocked, rev), `${spec.id} ${diff} ${label} reachable (${x},${y})`);
    };

    for (const u of s.humans) checkClear(u.x, u.y, `human:${u.type}`);
    for (const sp of m.support || []) checkClear(sp.x, sp.y, `support:${sp.type}`);
    for (const wp of m.weapons || []) checkClear(wp.x, wp.y, `weapon:${wp.type}`);
    for (const c of s.cannons) checkClear(c.x, c.y, 'cannon');
    for (const fl of s.flowers) checkClear(fl.x, fl.y, 'growplant');
    if (s.telepads.length) checkClear(s.telepads[0].x, s.telepads[0].y, `pre-gate telepad:${s.telepads[0].id}`, 'pre');
    for (const p of s.props) {
      assert(p.y >= 48, `${spec.id} ${diff} prop y>=48`);
      if (p.wall) {
        const cx = p.left + Math.floor(p.w / 2);
        const cy = p.top + Math.floor(p.h / 2);
        assert(f.blocked(cx, cy), `${spec.id} ${diff} breakable wall blocks while intact`);
      } else {
        assert(!f.humanRouteBlocked(p.x, p.y), `${spec.id} ${diff} barrel clear (${p.x},${p.y})`);
      }
    }
    for (const d of s.doors) {
      assert(d.cy >= 48 && d.y >= 48, `${spec.id} ${diff} door y>=48`);
      assert(!d.locked && !d.open, `${spec.id} ${diff} door starts closed & unlocked`);
    }
    for (const g of s.laserGates) {
      assert(g.y >= 48 && g.active, `${spec.id} ${diff} laserGate starts active`);
      assert(f.blocked(g.x + g.w / 2, g.y + g.h / 2), `${spec.id} ${diff} laserGate blocks while active`);
    }
    for (const t of s.terminals.filter(t => gateKeys.has(t.key))) {
      checkClear(t.x, t.y, `gate-terminal:${t.key}`, 'pre');
    }

    if (s.laserGates.length > 0) {
      // Unlock gate terminals for post-gate checks
      for (const t of s.terminals.filter(t => gateKeys.has(t.key))) {
        f.interact({ x: t.x, y: t.y }, t);
      }
      assert(s.laserGates.every(g => !g.active), `${spec.id} ${diff} gate terminals drop laserGates`);
    }

    const postRev = s.laserGates.length > 0 ? 'post' : 'base';
    for (const h of s.floorHazards) checkClear(h.x, h.y, `hazard:${h.kind}`, postRev);
    for (const a of s.aliens) checkClear(a.x, a.y, `alien:${a.type}`, postRev);
    for (const n of s.nests) {
      checkClear(n.x, n.y, 'nest', postRev);
      for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
        assert(!f.blocked(n.x + dx, n.y + dy), `${spec.id} ${diff} nest birth corner (${n.x + dx},${n.y + dy})`);
      }
    }
    for (const t of s.terminals) checkClear(t.x, t.y, `terminal:${t.key}`, postRev);
    for (const p of s.pickups) checkClear(p.x, p.y, `pickup:${p.type}`, postRev);
    for (const pad of s.telepads) checkClear(pad.x, pad.y, `telepad:${pad.id}`, postRev);
    for (const wv of s.customWaves.arrivals) checkClear(wv.x, wv.y, 'wave-arrival', postRev);
    for (const ce of m.customEnemies || []) {
      for (const pad of ce.pads || []) checkClear(pad[0], pad[1], `courier-pad:${ce.type}`, postRev);
    }
    if (m.boss) checkClear(m.boss.x, m.boss.y, `boss:${m.boss.type}`, postRev);
  }
}

// 2. M1 Whiteout Signal real gameplay interactions
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-snow-whiteout-signal');
  const f = b.w.__fixture();
  const s = f.state;
  unpauseAndFreezeAI(b, f, s);
  s.customWaves = b.w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
  for (const n of s.nests) n.hp = 0;

  // 2a. Mount & fire 16-dir plasma cannon (341)
  testCannonMountAndFire(b, f, s, s.cannons[0]);

  // 2b. Destroy canister/drum with enemy-only blast
  testBarrelEnemyOnlyBlast(f, s);

  // 2c. Cryo floor hazard slows soldier (0.58x) vs snow-sniper / winter-gunner (0.85x), safe northern rim (1.0x)
  const hazard = s.floorHazards[0];
  const soldier = s.humans.find(u => u.type === 'soldier' && u.alive);
  const sniper = s.humans.find(u => u.type === 'snow-sniper' && u.alive);
  const gunner = s.humans.find(u => u.type === 'winter-gunner' && u.alive);
  soldier.x = hazard.x;
  soldier.y = hazard.y;
  sniper.x = hazard.x;
  sniper.y = hazard.y;
  gunner.x = hazard.x;
  gunner.y = hazard.y;
  assert(Math.abs(b.w.TriumphMapElements.speedMultiplier(s, soldier) - 0.58) < 1e-6, 'M1 cryo slows soldier to 0.58x');
  assert(Math.abs(b.w.TriumphMapElements.speedMultiplier(s, sniper) - 0.85) < 1e-6, 'M1 cryo slows snow-sniper to 0.85x');
  assert(Math.abs(b.w.TriumphMapElements.speedMultiplier(s, gunner) - 0.85) < 1e-6, 'M1 cryo slows winter-gunner to 0.85x');
  const startX = soldier.x;
  f.move(soldier, 1, 0, 1.0, 100);
  assert(Math.abs(soldier.x - startX - 58) < 1e-4, 'M1 move() applies 0.58x cryo slow');
  soldier.x = hazard.x;
  soldier.y = 100;
  assert.equal(b.w.TriumphMapElements.speedMultiplier(s, soldier), 1, 'M1 safe northern rim bypasses cryo');

  // 2d. Collect grenade and flame pickups
  const grenadePickup = s.pickups.find(p => p.type === 'grenade');
  const flamePickup = s.pickups.find(p => p.type === 'flame');
  const collector = s.humans.find(u => u.type === 'soldier' && u.alive);
  const gBefore = collector.grenades;
  assert(f.pickup(collector, grenadePickup), 'Collect M1 grenade pickup');
  assert.equal(collector.grenades, gBefore + 1);
  assert(f.pickup(collector, flamePickup), 'Collect M1 flame pickup');
  assert.equal(collector.weapon, 1);

  // 2e. Station relay + rescue + extraction reaches victory
  s.aliens = [];
  const relay = s.terminals[0];
  f.interact({ x: relay.x, y: relay.y }, relay);
  assert.equal(relay.active, true);
  collector.x = 865;
  collector.y = 205;
  f.update(0.02);
  assert.equal(s.rescueAcquired, true, 'M1 rescue party acquired');
  const survivor = s.humans.find(u => u.rescueSurvivor);
  assert(survivor);
  survivor.x = 120;
  survivor.y = 390;
  f.update(0.02);
  assert.equal(s.mode, 'victory', 'M1 rescue + extraction reaches victory');
}

// 3. M2 Polar Research Compound real gameplay interactions
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-snow-glacier-fork-m2');
  const f = b.w.__fixture();
  const s = f.state;
  unpauseAndFreezeAI(b, f, s);
  s.customWaves = b.w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
  for (const n of s.nests) n.hp = 0;

  // 3a. Unlocked door 427 opens automatically when human navigates near it
  const door = s.doors[0];
  assert.equal(door.object, 427);
  assert.equal(door.locked, false);
  assert.equal(door.open, false);
  assert(f.blocked(door.cx, door.cy - 20), 'Closed door 427 blocks non-door-opening check');
  const walker = s.humans.find(u => u.type === 'soldier' && u.alive);
  walker.x = 285;
  walker.y = 384;
  f.navigate(walker, 40, 0, 0.04, 36);
  assert.equal(door.open, true, 'Unlocked door 427 opens on human approach/navigation');
  assert(!f.blocked(door.cx, door.cy - 20), 'Opened door 427 clears central airlock');

  // 3b. Breakable wall 301 blocks until destroyed at 12 HP, then opens south armory flank & updates navigationRevision
  const wall = s.props.find(p => p.wall && p.object === 301);
  assert(wall, 'M2 has breakable wall 301');
  testBreakableWallBreach(b, f, s, wall, { x: 276, y: 585 }, { x: 360, y: 585 });

  // 3c. sec-override drops vault laserGate enabling vault-core reachability
  const origin = s.humans[0];
  const vaultCore = s.terminals.find(t => t.key === 'vault-core');
  const secOverride = s.terminals.find(t => t.key === 'sec-override');
  assert(!b.w.TriumphNavigation.reachable(origin, vaultCore, f.humanRouteBlocked, f.navigationRevision()), 'Vault core unreachable while laserGate active');
  const revPreGate = f.navigationRevision();
  f.interact({ x: secOverride.x, y: secOverride.y }, secOverride);
  assert.equal(secOverride.active, true);
  assert.equal(s.laserGates[0].active, false, 'sec-override drops M2 vault laserGate');
  assert.notEqual(f.navigationRevision(), revPreGate, 'Dropping laserGate updates navigationRevision()');
  assert(b.w.TriumphNavigation.reachable(origin, vaultCore, f.humanRouteBlocked, f.navigationRevision()), 'Vault core reachable after sec-override');

  // 3d. Paired telepads pad-armory <-> pad-vault-flank: no passive auto-warp; explicit useOrderTo warps human with cooldown
  const padArmory = s.telepads.find(p => p.id === 'pad-armory');
  const padVault = s.telepads.find(p => p.id === 'pad-vault-flank');
  assert(padArmory && padVault);
  walker.order = 3;
  walker.anchor = { x: padArmory.x, y: padArmory.y };
  walker.x = padArmory.x;
  walker.y = padArmory.y;
  f.update(0.04);
  assert(Math.hypot(walker.x - padArmory.x, walker.y - padArmory.y) < 10 && Math.hypot(walker.x - padVault.x, walker.y - padVault.y) > 50, 'M2 telepad does NOT passively auto-warp on standing/walking');
  f.selection.clear();
  f.selection.add(walker);
  f.useOrderTo(f.usableAt({ x: padArmory.x, y: padArmory.y }));
  f.update(0.02);
  assert.equal(walker.x, padVault.x, 'M2 telepad warps soldier from Armory to Vault Flank on explicit useOrderTo');
  assert.equal(walker.y, padVault.y);
  assert(walker.teleportCooldownUntil > s.t + 1.5, 'M2 telepad applies cooldown');
  walker.order = 3;
  walker.anchor = { x: padVault.x, y: padVault.y };
  f.update(0.5);
  assert.equal(walker.x, padVault.x, 'M2 telepad prevents immediate bounce-back');
  s.t += 2.2;
  f.update(0.02);
  assert.equal(walker.x, padVault.x, 'M2 telepad does NOT auto-return after cooldown expires without explicit command');
  f.selection.clear();
  f.selection.add(walker);
  f.useOrderTo({ kind: 'telepad', target: padVault, x: padVault.x, y: padVault.y });
  f.update(0.02);
  assert.equal(walker.x, padArmory.x, 'M2 telepad returns soldier after cooldown on explicit useOrderTo');

  // 3e. Growplants present & destroyable by commander contact
  assert.equal(s.flowers.length, 2);
  const cmd = s.humans[0];
  cmd.x = s.flowers[0].x;
  cmd.y = s.flowers[0].y;
  f.update(0.02);
  assert.equal(s.flowers[0].alive, false, 'M2 growplant destroyed on commander contact');

  // 3f. Barrel enemy-only blast
  testBarrelEnemyOnlyBlast(f, s);

  // 3g. M2 reaches victory after sec-override + vault-core + cleanup
  s.aliens = [];
  f.interact({ x: vaultCore.x, y: vaultCore.y }, vaultCore);
  assert.equal(vaultCore.active, true);
  assert.equal(f.missionProgress().ready, true);
  f.update(0.02);
  assert.equal(s.mode, 'victory', 'M2 reaches victory');
}

// 4. M3 Glacier Cryo-Citadel real gameplay interactions
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-snow-ice-teeth-m3');
  const f = b.w.__fixture();
  const s = f.state;
  unpauseAndFreezeAI(b, f, s);
  s.customWaves = b.w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
  for (const n of s.nests) n.hp = 0;

  // 4a. 2 Outer Bailey plasma cannons mount & fire
  assert.equal(s.cannons.length, 2);
  testCannonMountAndFire(b, f, s, s.cannons[0], { dx: -100, dy: 41 });
  testCannonMountAndFire(b, f, s, s.cannons[1], { dx: -100, dy: -41 });

  // 4b. Breakable wall 301 opens northern ridge flank
  const wall = s.props.find(p => p.wall && p.object === 301);
  assert(wall, 'M3 has breakable wall 301');
  testBreakableWallBreach(b, f, s, wall, { x: 520, y: 129 }, { x: 604, y: 129 });

  // 4c. citadel-gate drops sanctum laserGate
  const citadelGate = s.terminals.find(t => t.key === 'citadel-gate');
  assert(citadelGate);
  const gate = s.laserGates[0];
  assert.equal(gate.active, true);
  assert(f.blocked(gate.x + gate.w / 2, gate.y + gate.h / 2), 'M3 sanctum laserGate blocks before citadel-gate');
  const revPre = f.navigationRevision();
  f.interact({ x: citadelGate.x, y: citadelGate.y }, citadelGate);
  assert.equal(citadelGate.active, true);
  assert.equal(gate.active, false, 'citadel-gate drops M3 sanctum laserGate');
  assert.notEqual(f.navigationRevision(), revPre, 'M3 gate drop updates navigationRevision()');
  assert(!f.blocked(gate.x + gate.w / 2, gate.y + gate.h / 2), 'M3 sanctum breach unblocked');

  // 4d. Paired telepads pad-bailey <-> pad-perch warp sniper to elevated perch with clear LOS to boss via explicit useOrderTo
  const padBailey = s.telepads.find(p => p.id === 'pad-bailey');
  const padPerch = s.telepads.find(p => p.id === 'pad-perch');
  const sniper = s.humans.find(u => u.type === 'snow-sniper' && u.alive);
  const boss = s.aliens.find(a => a.boss && a.type === 'cryo-matriarch');
  assert(padBailey && padPerch && sniper && boss);
  sniper.order = 3;
  sniper.anchor = { x: padBailey.x, y: padBailey.y };
  sniper.x = padBailey.x;
  sniper.y = padBailey.y;
  f.update(0.04);
  assert(Math.hypot(sniper.x - padBailey.x, sniper.y - padBailey.y) < 10 && Math.hypot(sniper.x - padPerch.x, sniper.y - padPerch.y) > 50, 'M3 telepad does NOT passively auto-warp sniper');
  f.selection.clear();
  f.selection.add(sniper);
  f.useOrderTo(f.usableAt({ x: padBailey.x, y: padBailey.y }));
  f.update(0.02);
  assert.equal(sniper.x, padPerch.x, 'M3 telepad warps snow-sniper to south perch');
  assert.equal(sniper.y, padPerch.y);
  assert(f.visible(sniper, boss), 'M3 perch sniper has unobstructed LOS to Cryo Matriarch');

  // 4e. Cryo floor hazards apply chill in Sanctum arena
  const arenaCryo = s.floorHazards[0];
  const regular = s.humans.find(u => u.type === 'soldier' && u.alive);
  regular.x = arenaCryo.x;
  regular.y = arenaCryo.y;
  sniper.x = arenaCryo.x;
  sniper.y = arenaCryo.y;
  assert(Math.abs(b.w.TriumphMapElements.speedMultiplier(s, regular) - 0.58) < 1e-6, 'M3 arena cryo slows soldier to 0.58x');
  assert(Math.abs(b.w.TriumphMapElements.speedMultiplier(s, sniper) - 0.85) < 1e-6, 'M3 arena cryo slows snow-sniper to 0.85x');

  // 4f. Cryo Matriarch defeat + cleanup reaches victory
  for (const a of s.aliens) {
    if (!a.boss) {
      a.alive = false;
      a.hp = 0;
    }
  }
  s.aliens = [boss];
  assert.equal(f.missionProgress().ready, false, 'M3 waits on Cryo Matriarch');
  f.damage(boss, 5000, 1, { cryoRail: true, ignoreUntargetable: true });
  assert(!boss.alive && s.bossDefeated, 'Cryo Matriarch defeated');
  assert.equal(f.missionProgress().ready, true, 'M3 ready after citadel-gate + boss + cleanup');
  f.update(0.02);
  assert.equal(s.mode, 'victory', 'M3 reaches victory');
}

console.log('Passed TRI-123 Pilot Snow Trilogy checks: all 3 Snow missions x 5 difficulties, clearances, pre/post-gate reachability, cannons, enemy-only barrels, cryo hazards, pickups, unlocked door 427, breakable walls 301, laserGates, telepads, growplants, Cryo Matriarch, and victory gates.');
