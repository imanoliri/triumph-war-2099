'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
function createBox() {
  const box = new Function('require', 'module', '__dirname', source + ';return {sandbox,elements,handlers};')(require, {}, __dirname);
  return {
    w: box.sandbox.window,
    doc: box.sandbox.document,
    elements: box.elements,
    handlers: box.handlers
  };
}

const DIFFICULTIES = ['veryeasy', 'easy', 'normal', 'hard', 'veryhard'];
const EXPECTED_SOLDIERS = [6, 6, 5, 4, 3];

const WAVE1_SPECS = [
  {
    id: 'custom-snow-glacier-fork-m2',
    kind: 'm2',
    env: 'Snow',
    terrainId: 'snow-glacier-fork',
    specialists: ['snow-sniper', 'winter-gunner'],
    customEnemyTypes: ['brace-beetle', 'brood-courier'],
    terminals: ['sec-override', 'vault-core'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-snow-ice-teeth-m3',
    kind: 'm3',
    env: 'Snow',
    terrainId: 'snow-ice-teeth',
    specialists: ['snow-sniper', 'winter-gunner'],
    customEnemyTypes: ['brace-beetle', 'brood-courier'],
    bossType: 'cryo-matriarch',
    bossGateTerminal: 'citadel-gate',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-volcanic-fissure-bridges-m2',
    kind: 'm2',
    env: 'Volcanic',
    terrainId: 'volcanic-fissure-bridges',
    specialists: ['demolition-trooper', 'cooling-trooper'],
    customEnemyTypes: ['brace-beetle', 'siege-spitter'],
    terminals: ['fissure-west', 'fissure-east'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-volcanic-quarry-trident-m3',
    kind: 'm3',
    env: 'Volcanic',
    terrainId: 'volcanic-quarry-trident',
    specialists: ['demolition-trooper', 'cooling-trooper'],
    customEnemyTypes: ['brace-beetle', 'siege-spitter'],
    bossType: 'magma-colossus',
    bossGateTerminal: 'obsidian-gate',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-jungle-ruin-spiral-m2',
    kind: 'm2',
    env: 'Jungle',
    terrainId: 'jungle-ruin-spiral',
    specialists: ['recon', 'field-medic'],
    customEnemyTypes: ['signal-moth', 'tether-hunter'],
    terminals: ['spiral-outer', 'spiral-core'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-jungle-three-clearings-m3',
    kind: 'm3',
    env: 'Jungle',
    terrainId: 'jungle-three-clearings',
    specialists: ['recon', 'field-medic'],
    customEnemyTypes: ['signal-moth', 'tether-hunter'],
    bossType: 'apex-canopy-weaver',
    bossGateTerminal: 'glade-lock',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  }
];

const html = fs.readFileSync('index.html', 'utf8');
const b = createBox();
const api = b.w.triumph;

// 1. Verify HTML options & script registration before src/custom-missions.js
const cmScriptPos = html.indexOf('src="src/custom-missions.js"');
assert(cmScriptPos > 0);
for (const spec of WAVE1_SPECS) {
  assert(html.includes(`value="${spec.id}"`), `index.html missing <option> for ${spec.id}`);
  const tScriptPos = html.indexOf(`src="assets/custom/${spec.terrainId}/terrain.js"`);
  assert(tScriptPos > 0 && tScriptPos < cmScriptPos, `index.html terrain script for ${spec.terrainId} must precede src/custom-missions.js`);
  assert(b.w.TriumphTerrains[spec.terrainId], `Terrain ${spec.terrainId} loaded in VM`);
  assert(b.w.TriumphCustomMissions.get(spec.id), `Mission ${spec.id} registered in TriumphCustomMissions`);
}

// 2. Test all 6 Wave-1 missions x all 5 difficulty profiles
for (const spec of WAVE1_SPECS) {
  let prevInterval = Infinity;
  let prevWaveTotal = 0;

  for (const [dIdx, diff] of DIFFICULTIES.entries()) {
    b.doc.querySelector('#difficulty').value = diff;
    api.loadCustomMission(spec.id);
    const f = b.w.__fixture();
    const s = f.state;
    const m = s.customMission;

    assert.equal(s.customId, spec.id);
    assert.equal(m.environment, spec.env);
    assert.equal(m.terrainId, spec.terrainId);
    assert.equal(s.nests.length, spec.nestCount);

    // Difficulty scaling checks
    assert.equal(s.humans.filter(u => u.type === 'commander').length, 4, `${spec.id} ${diff}: 4 commanders`);
    assert.equal(s.humans.filter(u => u.type === 'soldier').length, EXPECTED_SOLDIERS[dIdx], `${spec.id} ${diff}: soldiers count`);
    for (const spType of spec.specialists) {
      assert.equal(s.humans.filter(u => u.type === spType).length, 2, `${spec.id} ${diff}: 2 ${spType}`);
    }
    assert.equal(m.nestBudget, spec.budgets[dIdx], `${spec.id} ${diff}: nestBudget`);
    assert(m.nestInterval > 0 && m.nestInterval < prevInterval, `${spec.id} ${diff}: nestInterval strictly tightens`);
    prevInterval = m.nestInterval;
    const waveTotal = s.customWaves.arrivals.length;
    assert(waveTotal > 0 && waveTotal >= prevWaveTotal, `${spec.id} ${diff}: finite wave arrivals monotonic`);
    prevWaveTotal = waveTotal;

    // Non-overlapping deployment & y >= 48
    for (let i = 0; i < s.humans.length; i++) {
      assert(s.humans[i].y >= 48, `${spec.id} ${diff}: human ${i} y >= 48`);
      for (let j = i + 1; j < s.humans.length; j++) {
        const d = Math.hypot(s.humans[i].x - s.humans[j].x, s.humans[i].y - s.humans[j].y);
        assert(d >= 20, `${spec.id} ${diff}: actors ${i} and ${j} stacked (d=${d})`);
      }
    }

    // Passability & reachability for every actor, boss, anchor, customEnemy, pad, nest, terminal, pickup, wave point
    let curF = f;
    let curS = s;
    let curM = m;
    const origin = curS.humans[0];
    const humanBlocked = (x, y) => curF.blocked(x, y, true);
    const gateKeys = new Set([
      ...(curS.laserGates || []).map(g => g.terminalKey).filter(Boolean),
      ...(curS.bridges || []).map(b => b.terminalKey).filter(Boolean),
      ...(curS.doors || []).filter(d => d.locked && d.terminalKey).map(d => d.terminalKey),
      ...(curM.objective?.bossGateTerminal ? [curM.objective.bossGateTerminal] : [])
    ]);
    const isGated = (curS.laserGates?.length || 0) > 0 || (curS.bridges?.length || 0) > 0 || (curS.doors || []).some(d => d.locked);
    const checkPoint = (x, y, label, routeFn = humanBlocked, rev = 'pre') => {
      assert(x >= 0 && x < 1024 && y >= 48 && y < 768, `${spec.id} ${diff} ${label} bounds (${x},${y})`);
      assert(!routeFn(x, y), `${spec.id} ${diff} ${label} passable (${x},${y})`);
      assert(b.w.TriumphNavigation.reachable(origin, { x, y }, routeFn, rev), `${spec.id} ${diff} ${label} reachable (${x},${y})`);
    };

    if (isGated) {
      assert(curS.laserGates.every(g => g.active), `${spec.id} ${diff}: laserGates start active`);
      assert((curS.bridges || []).every(br => !br.active), `${spec.id} ${diff}: bridges start inactive`);
      for (const ld of (curS.doors || []).filter(d => d.locked && !d.terminalKey)) {
        assert.equal(ld.open, false, `${spec.id} ${diff}: alarm-locked door starts closed`);
        const doorMidY = ld.y + ld.h / 2;
        for (let px = ld.x + 6; px <= ld.x + ld.w - 6; px += 12) {
          assert(humanBlocked(px, doorMidY), `${spec.id} ${diff}: alarm-locked door blocks width x=${px}`);
        }
      }
      for (const u of curS.humans) checkPoint(u.x, u.y, `pre-gate human:${u.type}`, humanBlocked, 'pre');
      for (const sp of curM.support || []) checkPoint(sp.x, sp.y, `pre-gate support:${sp.type}`, humanBlocked, 'pre');
      for (const t of curS.terminals.filter(t => gateKeys.has(t.key))) {
        checkPoint(t.x, t.y, `pre-gate terminal:${t.key}`, humanBlocked, 'pre');
      }
      for (const d of curS.doors || []) {
        if (!d.locked && !d.destroyed) d.open = true;
      }
      for (const t of curS.terminals) {
        if (gateKeys.has(t.key)) curF.interact({ x: t.x, y: t.y }, t);
      }
      assert(curS.laserGates.every(g => !g.active), `${spec.id} ${diff}: gate-unlock terminal drops laserGates`);
      assert((curS.bridges || []).every(br => br.active), `${spec.id} ${diff}: gate/bridge terminal activates bridges`);
    }

    const postRev = isGated ? 'post' : 'base';
    for (const u of curS.humans) checkPoint(u.x, u.y, `human:${u.type}`, humanBlocked, postRev);
    for (const a of curS.aliens) checkPoint(a.x, a.y, `alien:${a.type}`, humanBlocked, postRev);
    for (const n of curS.nests) {
      checkPoint(n.x, n.y, 'nest', humanBlocked, postRev);
      for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
        assert(!curF.blocked(n.x + dx, n.y + dy), `${spec.id} ${diff} nest birth clearance (${n.x + dx},${n.y + dy})`);
      }
    }
    for (const t of curS.terminals) checkPoint(t.x, t.y, `terminal:${t.key}`, humanBlocked, postRev);
    for (const p of curS.pickups) checkPoint(p.x, p.y, `pickup:${p.type}`, humanBlocked, postRev);
    for (const w of curS.customWaves.arrivals) checkPoint(w.x, w.y, 'wave-arrival', humanBlocked, postRev);
    for (const ce of curM.customEnemies || []) {
      for (const pad of ce.pads || []) checkPoint(pad[0], pad[1], `courier-pad:${ce.type}`, humanBlocked, postRev);
    }
    for (const anc of curM.boss?.anchors || []) checkPoint(anc[0], anc[1], 'boss-anchor', humanBlocked, postRev);

    if (isGated) {
      b.elements['#reset'].onclick();
      curF = b.w.__fixture();
      curS = curF.state;
      curM = curS.customMission;
      assert(curS.laserGates.every(g => g.active), `${spec.id} ${diff}: reset restores laserGates`);
      assert((curS.bridges || []).every(br => !br.active), `${spec.id} ${diff}: reset restores bridges`);
    }

    // Mk-II Veteran Specialist promotion checks
    for (const u of curS.humans) {
      if (spec.specialists.includes(u.type)) {
        assert.equal(u.veteran, true, `${spec.id} ${diff}: ${u.type} promoted veteran`);
        assert(u.ability && u.ability.id && u.ability.cooldown > 0, `${spec.id} ${diff}: ${u.type} has Mk-II ability`);
      } else {
        assert(!u.veteran, `${spec.id} ${diff}: non-specialist ${u.type} not promoted`);
      }
    }

    // Signature custom enemies present
    for (const ceType of spec.customEnemyTypes) {
      assert(curS.aliens.some(a => a.alive && a.type === ceType), `${spec.id} ${diff}: spawns ${ceType}`);
    }

    // M2 vs M3 objective & victory gate checks
    assert.equal(curF.missionProgress().ready, false, `${spec.id} ${diff}: initially not ready`);

    // Unpause & run one real update + render frame
    curS.mode = 'playing';
    if (api.state().paused) b.elements['#pause'].onclick();
    for (const u of curS.humans) u.external = { until: 1e8 };
    curF.update(0.04);
    curF.drawSprites();
    assert.equal(curS.mode, 'playing');

    // Exhaust custom waves and clear nests & regular/custom enemies
    curS.customWaves.emitted = curS.customWaves.arrivals.length;
    curS.customWaves.index = curS.customWaves.arrivals.length;
    curS.customWaves.queue = [];
    for (const n of curS.nests) n.hp = 0;

    if (spec.kind === 'm2') {
      assert.deepEqual(Array.from(curS.terminals, t => t.key), spec.terminals, `${spec.id} ${diff}: expected terminal keys`);
      // Clear enemies first -> still blocked by terminals
      curS.aliens = [];
      assert.equal(curF.missionProgress().ready, false, `${spec.id} ${diff}: M2 gates on terminals`);
      for (let tIdx = 0; tIdx < curS.terminals.length; tIdx++) {
        const term = curS.terminals[tIdx];
        curF.interact({ x: term.x, y: term.y }, term);
        assert.equal(term.active, true);
        if (curS.laserGates?.some(g => g.terminalKey === term.key)) {
          assert(curS.laserGates.filter(g => g.terminalKey === term.key).every(g => !g.active), `${spec.id} ${diff}: ${term.key} drops laserGate`);
        }
        if (curS.bridges?.some(br => br.terminalKey === term.key)) {
          assert(curS.bridges.filter(br => br.terminalKey === term.key).every(br => br.active), `${spec.id} ${diff}: ${term.key} activates energy bridge`);
        }
        if (curS.powerTurrets?.some(pt => pt.terminalKey === term.key)) {
          assert(curS.powerTurrets.filter(pt => pt.terminalKey === term.key).every(pt => pt.active), `${spec.id} ${diff}: ${term.key} energizes auto-turret`);
        }
        if (curS.alarmReversal?.trigger === 'terminal' && curS.alarmReversal.triggerKey === term.key) {
          assert.equal(curS.alarmTriggered, true, `${spec.id} ${diff}: ${term.key} triggers alarmReversal`);
          assert(curS.doors.every(d => !d.locked), `${spec.id} ${diff}: alarmReversal unlocks escape door`);
          for (const ed of (curS.doors || []).filter(d => d.key === 'south-escape-door' || d.id === 'south-escape-door')) {
            assert(!humanBlocked(ed.x + ed.w / 2, ed.y + ed.h / 2), `${spec.id} ${diff}: unlocked escape door becomes passable for humans`);
          }
          curF.update(1.5);
          assert(curS.aliens.length > 0, `${spec.id} ${diff}: alarmReversal spawns pursuit bugs`);
          curS.aliens = [];
          curS.alarmPending = [];
        }
        assert.equal(curF.missionProgress().ready, tIdx === curS.terminals.length - 1, `${spec.id} ${diff}: M2 terminal ${tIdx + 1}`);
      }
      curF.update(0.02);
      assert.equal(curS.mode, 'victory', `${spec.id} ${diff}: M2 reaches victory`);
    } else {
      const boss = curS.aliens.find(a => a.boss && a.type === spec.bossType);
      assert(boss, `${spec.id} ${diff}: spawns boss ${spec.bossType}`);

      // Clear all non-boss enemies -> ready must remain false while boss alive
      for (const a of curS.aliens) {
        if (!a.boss) { a.alive = false; a.hp = 0; }
      }
      curS.aliens = curS.aliens.filter(a => a.boss);
      assert.equal(curF.missionProgress().ready, false, `${spec.id} ${diff}: M3 stays ready=false while boss alive`);
      curF.update(0.02);
      assert.equal(curS.mode, 'playing', `${spec.id} ${diff}: M3 stays playing while boss alive`);

      if (spec.bossGateTerminal) {
        const gateTerm = curS.terminals.find(t => t.key === spec.bossGateTerminal);
        assert(gateTerm && !gateTerm.active, `${spec.id} ${diff}: bossGateTerminal starts inactive`);
        curF.interact({ x: gateTerm.x, y: gateTerm.y }, gateTerm);
        assert.equal(gateTerm.active, true, `${spec.id} ${diff}: bossGateTerminal activates`);
        assert(curS.laserGates.every(g => !g.active), `${spec.id} ${diff}: bossGateTerminal drops sanctum laserGate`);
        assert.equal(curF.missionProgress().ready, false, `${spec.id} ${diff}: M3 still waits on boss after gate drop`);
      }

      // Defeat boss -> ready becomes true and update transitions to victory
      curF.damage(boss, 5000, 1, { cryoRail: true, clusterCharge: true, ignoreUntargetable: true });
      assert(!boss.alive && curS.bossDefeated, `${spec.id} ${diff}: boss defeated`);
      assert.equal(curF.missionProgress().ready, true, `${spec.id} ${diff}: M3 ready after boss + enemies/nests cleared`);
      curF.update(0.02);
      assert.equal(curS.mode, 'victory', `${spec.id} ${diff}: M3 reaches victory`);
    }

    // Restart cleanly resets counts, terminals, boss, nests, waves
    b.elements['#reset'].onclick();
    const rs = b.w.__fixture().state;
    assert.equal(rs.t, 0, `${spec.id} ${diff}: restart resets time`);
    assert.equal(rs.customWaves.emitted, 0, `${spec.id} ${diff}: restart resets wave emitted`);
    assert.equal(rs.nests.length, spec.nestCount, `${spec.id} ${diff}: restart restores nests`);
    assert(rs.nests.every(n => n.hp === 50 && n.birthsRemaining === spec.budgets[dIdx]), `${spec.id} ${diff}: restart restores nest budgets`);
    assert(rs.terminals.every(t => !t.active), `${spec.id} ${diff}: restart resets terminals`);
    assert.equal(rs.humans.filter(u => u.type === 'soldier').length, EXPECTED_SOLDIERS[dIdx], `${spec.id} ${diff}: restart restores soldiers`);
    if (spec.kind === 'm3') {
      assert(!rs.bossDefeated, `${spec.id} ${diff}: restart clears bossDefeated`);
      assert(rs.aliens.some(a => a.alive && a.type === spec.bossType), `${spec.id} ${diff}: restart respawns boss`);
    }
  }
}

// 3. Existing M1 missions remain untouched
b.doc.querySelector('#difficulty').value = 'normal';
for (const m1Id of ['custom-snow-whiteout-signal', 'custom-volcanic-forge-strike', 'custom-jungle-canopy-recon']) {
  api.loadCustomMission(m1Id);
  const s = b.w.__fixture().state;
  assert.equal(s.customId, m1Id);
  assert(!s.customMission.veteranStart, `${m1Id}: M1 has no veteranStart`);
  assert(!s.customMission.boss, `${m1Id}: M1 has no boss`);
  assert(!s.humans.some(u => u.veteran), `${m1Id}: M1 units not promoted`);
}

// 4. Volcanic M2 opening-survivability regression check (TRI-112)
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-volcanic-fissure-bridges-m2');
  const f = b.w.__fixture();
  const s = f.state;
  const startHumans = [...s.humans];
  assert(startHumans.length > 0, 'Volcanic M2 spawns starting squad');
  s.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 40; i++) {
    f.update(0.05);
    const globs = s.siegeGlobs || [];
    for (const g of globs) {
      for (const u of startHumans) {
        assert(Math.hypot(g.x - u.x, g.y - u.y) > (g.impactRadius || 26), 'No siegeGlob targets/impacts starting squad in first 2.0s');
      }
    }
  }
  assert(startHumans.every(u => u.alive && u.hp > 0), 'All Volcanic M2 starting squad members survive first 2.0s without player input');
}

// 5. Volcanic M3 SW bunker wall 301 completely seals 56px breach and canister chains all 4 segments open
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-volcanic-quarry-trident-m3');
  const f = b.w.__fixture();
  const s = f.state;
  for (const px of [174, 185, 199, 213, 224]) {
    assert(f.blocked(px, 548, true), `Volcanic M3 SW bunker breach sealed pre-blast at x=${px}`);
  }
  const can = s.props.find(p => !p.wall && p.object === 70 && Math.hypot(p.x - 200, p.y - 504) < 16);
  assert(can, 'Volcanic M3 breach canister present near (200, 504)');
  s.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 4; i++) {
    s.bullets.push({ x: can.x, y: can.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    f.update(0.02);
  }
  assert(can.destroyed, 'Volcanic M3 breach canister destroyed');
  assert(s.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), 'Volcanic M3 all 4 wall 301 segments chained open');
  assert(!f.blocked(200, 548, true), 'Volcanic M3 SW bunker breach passable post-blast');
}

console.log('Passed Wave-1 campaign checks: all 6 M2/M3 missions x 5 difficulties, terrain passability/reachability, Mk-II veterans, custom enemies, Planet Bosses, objective/victory gates, restart resets, M1 isolation, Volcanic M2 opening survivability, and Volcanic M3 wall-301 seal.');
