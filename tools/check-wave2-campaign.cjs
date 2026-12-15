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

const WAVE2_SPECS = [
  {
    id: 'custom-undercity-service-ladder-m2',
    kind: 'm2',
    env: 'Undercity',
    terrainId: 'undercity-service-ladder',
    specialists: ['corner-ambusher', 'flamethrower-trooper'],
    customEnemyTypes: ['tether-hunter', 'brace-beetle'],
    terminals: ['ladder-north', 'ladder-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-undercity-fan-galleries-m3',
    kind: 'm3',
    env: 'Undercity',
    terrainId: 'undercity-fan-galleries',
    specialists: ['corner-ambusher', 'flamethrower-trooper'],
    customEnemyTypes: ['tether-hunter', 'brace-beetle'],
    bossType: 'chitin-stalker-queen',
    bossLabel: 'CHITIN STALKER QUEEN',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-maritime-breakwater-crescent-m2',
    kind: 'm2',
    env: 'Maritime',
    terrainId: 'maritime-breakwater-crescent',
    specialists: ['suppressor', 'grenadier'],
    customEnemyTypes: ['siege-spitter', 'brood-courier'],
    terminals: ['breakwater-north', 'breakwater-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-maritime-twin-basins-m3',
    kind: 'm3',
    env: 'Maritime',
    terrainId: 'maritime-twin-basins',
    specialists: ['suppressor', 'grenadier'],
    customEnemyTypes: ['siege-spitter', 'brood-courier'],
    bossType: 'abyssal-leviathan',
    bossLabel: 'ABYSSAL LEVIATHAN',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-capital-courtyard-succession-m2',
    kind: 'm2',
    env: 'Capital',
    terrainId: 'capital-courtyard-succession',
    specialists: ['shield-trooper', 'laser-cannon'],
    customEnemyTypes: ['echo-decoy', 'signal-moth'],
    terminals: ['courtyard-north', 'courtyard-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-capital-transit-loop-m3',
    kind: 'm3',
    env: 'Capital',
    terrainId: 'capital-transit-loop',
    specialists: ['shield-trooper', 'laser-cannon'],
    customEnemyTypes: ['echo-decoy', 'signal-moth'],
    bossType: 'spire-overmind',
    bossLabel: 'SPIRE OVERMIND',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-industrial-conveyor-braid-m2',
    kind: 'm2',
    env: 'Industrial',
    terrainId: 'industrial-conveyor-braid',
    specialists: ['heavy-riveter', 'arc-technician'],
    customEnemyTypes: ['brace-beetle', 'siege-spitter'],
    terminals: ['conveyor-north', 'conveyor-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-industrial-horseshoe-foundry-m3',
    kind: 'm3',
    env: 'Industrial',
    terrainId: 'industrial-horseshoe-foundry',
    specialists: ['heavy-riveter', 'arc-technician'],
    customEnemyTypes: ['brace-beetle', 'siege-spitter'],
    bossType: 'foundry-juggernaut',
    bossLabel: 'FOUNDRY JUGGERNAUT',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-mercenary-broken-escarpment-m2',
    kind: 'm2',
    env: 'Mercenary',
    terrainId: 'mercenary-broken-escarpment',
    specialists: ['weapon-specialist', 'bounty-hunter'],
    customEnemyTypes: ['brood-courier', 'tether-hunter'],
    terminals: ['escarpment-north', 'escarpment-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-mercenary-landing-pincer-m3',
    kind: 'm3',
    env: 'Mercenary',
    terrainId: 'mercenary-landing-pincer',
    specialists: ['weapon-specialist', 'bounty-hunter'],
    customEnemyTypes: ['brood-courier', 'tether-hunter'],
    bossType: 'dune-dreadnought',
    bossLabel: 'DUNE DREADNOUGHT',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  }
];

const html = fs.readFileSync('index.html', 'utf8');
const recreationCheck = fs.readFileSync('tools/check-recreation.cjs', 'utf8');
const b = createBox();
const api = b.w.triumph;

// 1. Verify HTML options & script registration before src/custom-missions.js in both index.html and check-recreation.cjs
const cmScriptPos = html.indexOf('src="src/custom-missions.js"');
const recCmPos = recreationCheck.indexOf("'src/custom-missions.js'");
assert(cmScriptPos > 0 && recCmPos > 0);
for (const spec of WAVE2_SPECS) {
  assert(html.includes(`value="${spec.id}"`), `index.html missing <option> for ${spec.id}`);
  const tScriptPos = html.indexOf(`src="assets/custom/${spec.terrainId}/terrain.js"`);
  assert(tScriptPos > 0 && tScriptPos < cmScriptPos, `index.html terrain script for ${spec.terrainId} must precede src/custom-missions.js`);
  const recTScriptPos = recreationCheck.indexOf(`'assets/custom/${spec.terrainId}/terrain.js'`);
  assert(recTScriptPos > 0 && recTScriptPos < recCmPos, `check-recreation.cjs terrain script for ${spec.terrainId} must precede src/custom-missions.js`);
  assert(b.w.TriumphTerrains[spec.terrainId], `Terrain ${spec.terrainId} loaded in VM`);
  assert(b.w.TriumphCustomMissions.get(spec.id), `Mission ${spec.id} registered in TriumphCustomMissions`);
}

// 2. Test all 10 Wave-2 missions x all 5 difficulty profiles
for (const spec of WAVE2_SPECS) {
  let prevInterval = Infinity;
  let prevWaveTotal = 0;

  for (const [dIdx, diff] of DIFFICULTIES.entries()) {
    b.doc.querySelector('#difficulty').value = diff;
    api.loadCustomMission(spec.id);
    let f = b.w.__fixture();
    let s = f.state;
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

    // Non-overlapping deployment (>= 26px apart) & y >= 48
    for (let i = 0; i < s.humans.length; i++) {
      assert(s.humans[i].y >= 48, `${spec.id} ${diff}: human ${i} y >= 48`);
      for (let j = i + 1; j < s.humans.length; j++) {
        const d = Math.hypot(s.humans[i].x - s.humans[j].x, s.humans[i].y - s.humans[j].y);
        assert(d >= 26, `${spec.id} ${diff}: actors ${i} and ${j} spaced < 26px (d=${d})`);
      }
    }

    // Passability & reachability for every actor, boss, customEnemy, pad, nest, terminal, pickup, route, wave point
    const humanBlocked = (x, y) => f.blocked(x, y, true);
    const origin = s.humans[0];
    const gateKeys = new Set([
      ...(s.laserGates || []).map(g => g.terminalKey).filter(Boolean),
      ...(s.bridges || []).map(br => br.terminalKey).filter(Boolean),
      ...(s.doors || []).filter(d => d.locked && d.terminalKey).map(d => d.terminalKey),
      ...(m.objective?.bossGateTerminal ? [m.objective.bossGateTerminal] : [])
    ]);
    const isGated = (s.laserGates?.length || 0) > 0 || (s.bridges?.length || 0) > 0 || (s.doors || []).some(d => d.locked);
    const checkPoint = (x, y, label, routeFn = humanBlocked, rev = 'pre') => {
      assert(x >= 0 && x < 1024 && y >= 48 && y < 768, `${spec.id} ${diff} ${label} bounds (${x},${y})`);
      assert(!routeFn(x, y), `${spec.id} ${diff} ${label} passable (${x},${y})`);
      assert(b.w.TriumphNavigation.reachable(origin, { x, y }, routeFn, rev), `${spec.id} ${diff} ${label} reachable (${x},${y})`);
    };

    if (isGated) {
      assert(s.laserGates.every(g => g.active), `${spec.id} ${diff}: laserGates start active`);
      assert((s.bridges || []).every(br => !br.active), `${spec.id} ${diff}: bridges start inactive`);
      for (const ld of (s.doors || []).filter(d => d.locked)) {
        assert.equal(ld.open, false, `${spec.id} ${diff}: locked door starts closed`);
        if (ld.w >= ld.h) {
          const midY = ld.y + ld.h / 2;
          for (let px = ld.x + 6; px <= ld.x + ld.w - 6; px += 12) {
            assert(humanBlocked(px, midY), `${spec.id} ${diff}: locked door blocks width x=${px}`);
          }
        } else {
          const midX = ld.x + ld.w / 2;
          for (let py = ld.y + 6; py <= ld.y + ld.h - 6; py += 12) {
            assert(humanBlocked(midX, py), `${spec.id} ${diff}: locked door blocks height y=${py}`);
          }
        }
      }
      for (const u of s.humans) checkPoint(u.x, u.y, `pre-gate human:${u.type}`, humanBlocked, 'pre');
      for (const sp of m.support || []) checkPoint(sp.x, sp.y, `pre-gate support:${sp.type}`, humanBlocked, 'pre');
      for (const t of s.terminals.filter(t => gateKeys.has(t.key))) {
        checkPoint(t.x, t.y, `pre-gate terminal:${t.key}`, humanBlocked, 'pre');
      }
      for (const d of s.doors || []) {
        if (!d.locked && !d.destroyed) d.open = true;
      }
      for (const t of s.terminals) {
        if (gateKeys.has(t.key)) f.interact({ x: t.x, y: t.y }, t);
      }
      assert(s.laserGates.every(g => !g.active), `${spec.id} ${diff}: gate-unlock terminal drops laserGates`);
      assert((s.bridges || []).every(br => br.active), `${spec.id} ${diff}: gate/bridge terminal activates bridges`);
    }

    const postRev = isGated ? 'post' : 'base';
    for (const u of s.humans) checkPoint(u.x, u.y, `human:${u.type}`, humanBlocked, postRev);
    for (const a of s.aliens) checkPoint(a.x, a.y, `alien:${a.type}`, humanBlocked, postRev);
    for (const n of s.nests) {
      checkPoint(n.x, n.y, 'nest', humanBlocked, postRev);
      for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
        assert(!f.blocked(n.x + dx, n.y + dy), `${spec.id} ${diff} nest birth clearance (${n.x + dx},${n.y + dy})`);
      }
    }
    for (const t of s.terminals) checkPoint(t.x, t.y, `terminal:${t.key}`, humanBlocked, postRev);
    assert.equal(s.pickups.filter(p => p.type === 'troops').length, 2, `${spec.id} ${diff}: 2 finite troops eagles`);
    assert.equal(s.pickups.filter(p => p.type === 'plasma').length, 1, `${spec.id} ${diff}: 1 plasma pickup`);
    for (const p of s.pickups) checkPoint(p.x, p.y, `pickup:${p.type}`, humanBlocked, postRev);
    for (const rp of m.route || []) checkPoint(rp[0], rp[1], 'route', humanBlocked, postRev);
    for (const w of s.customWaves.arrivals) checkPoint(w.x, w.y, 'wave-arrival', humanBlocked, postRev);
    for (const ce of m.customEnemies || []) {
      checkPoint(ce.x, ce.y, `customEnemy:${ce.type}`, humanBlocked, postRev);
      for (const pad of ce.pads || []) checkPoint(pad[0], pad[1], `courier-pad:${ce.type}`, humanBlocked, postRev);
    }
    if (m.boss) checkPoint(m.boss.x, m.boss.y, `boss:${m.boss.type}`, humanBlocked, postRev);

    if (isGated) {
      b.elements['#reset'].onclick();
      f = b.w.__fixture();
      s = f.state;
      assert(s.laserGates.every(g => g.active), `${spec.id} ${diff}: reset restores laserGates`);
      assert((s.bridges || []).every(br => !br.active), `${spec.id} ${diff}: reset restores bridges`);
    }

    // Mk-II Veteran Specialist promotion checks
    for (const u of s.humans) {
      if (spec.specialists.includes(u.type)) {
        assert.equal(u.veteran, true, `${spec.id} ${diff}: ${u.type} promoted veteran`);
        assert(u.ability && u.ability.id && u.ability.cooldown > 0, `${spec.id} ${diff}: ${u.type} has Mk-II ability`);
      } else {
        assert(!u.veteran, `${spec.id} ${diff}: non-specialist ${u.type} not promoted`);
      }
    }

    // Signature custom enemies present
    for (const ceType of spec.customEnemyTypes) {
      assert(s.aliens.some(a => a.alive && a.type === ceType), `${spec.id} ${diff}: spawns ${ceType}`);
    }

    // M2 vs M3 objective & victory gate checks
    assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: initially not ready`);

    // Objective initially not ready
    assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: initially not ready`);

    // Unpause & run one real update + render frame
    s.mode = 'playing';
    if (api.state().paused) b.elements['#pause'].onclick();
    for (const u of s.humans) u.external = { until: 1e8 };
    f.update(0.04);
    f.drawSprites();
    assert.equal(s.mode, 'playing');

    // Exhaust custom waves and clear nests & regular/custom enemies
    s.customWaves.emitted = s.customWaves.arrivals.length;
    s.customWaves.index = s.customWaves.arrivals.length;
    s.customWaves.queue = [];
    for (const n of s.nests) n.hp = 0;

    if (spec.kind === 'm2') {
      assert.deepEqual(Array.from(s.terminals.map(t => t.key)), spec.terminals, `${spec.id} ${diff}: terminal keys`);
      s.aliens = [];
      if (s.vents) s.vents = [];
      assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: M2 gates on terminals`);
      for (let tIdx = 0; tIdx < s.terminals.length; tIdx++) {
        const term = s.terminals[tIdx];
        f.interact({ x: term.x, y: term.y }, term);
        assert.equal(term.active, true);
        if (s.laserGates?.some(g => g.terminalKey === term.key)) {
          assert(s.laserGates.filter(g => g.terminalKey === term.key).every(g => !g.active), `${spec.id} ${diff}: ${term.key} drops laserGate`);
        }
        if (s.bridges?.some(br => br.terminalKey === term.key)) {
          assert(s.bridges.filter(br => br.terminalKey === term.key).every(br => br.active), `${spec.id} ${diff}: ${term.key} activates energy bridge`);
        }
        assert.equal(f.missionProgress().ready, tIdx === s.terminals.length - 1, `${spec.id} ${diff}: M2 terminal ${tIdx + 1}`);
      }
      f.update(0.02);
      assert.equal(s.mode, 'victory', `${spec.id} ${diff}: M2 reaches victory`);
    } else {
      for (const t of s.terminals || []) f.interact({ x: t.x, y: t.y }, t);
      const boss = s.aliens.find(a => a.boss && a.type === spec.bossType);
      assert(boss, `${spec.id} ${diff}: spawns boss ${spec.bossType}`);
      assert.equal(boss.boss.phase, 1, `${spec.id} ${diff}: boss starts in phase 1`);

      // HUD bar renders boss label, phase & HP
      const texts = [];
      const hudCtx = { save() {}, restore() {}, fillRect() {}, strokeRect() {}, fillText(txt) { texts.push(txt); } };
      b.w.TriumphPlanetBosses.drawHud(hudCtx, s, { W: 1024, H: 768 });
      assert(texts.some(t => t.includes(spec.bossLabel) && t.includes('P1')), `${spec.id} ${diff}: Boss HUD bar shows ${spec.bossLabel} P1`);

      // Clear all non-boss enemies -> ready must remain false while boss alive
      for (const a of s.aliens) {
        if (!a.boss) { a.alive = false; a.hp = 0; }
      }
      s.aliens = s.aliens.filter(a => a.boss);
      assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: M3 stays ready=false while boss alive`);
      f.update(0.02);
      assert.equal(s.mode, 'playing', `${spec.id} ${diff}: M3 stays playing while boss alive`);

      // Drop boss below 50% HP -> transitions to phase 2
      boss.hp = Math.ceil(boss.maxHp * 0.4);
      f.update(0.02);
      assert.equal(boss.boss.phase, 2, `${spec.id} ${diff}: boss enters phase 2 below 50% HP`);
      texts.length = 0;
      b.w.TriumphPlanetBosses.drawHud(hudCtx, s, { W: 1024, H: 768 });
      assert(texts.some(t => t.includes(spec.bossLabel) && t.includes('P2')), `${spec.id} ${diff}: Boss HUD bar shows P2`);

      // Defeat boss (ignore any remaining spawned phase-2 minions first, then clear all)
      f.damage(boss, 5000, 1, { thermiteSurge: true, lockdownVolley: true, overchargeBeam: true, siegePiercer: true, executionMark: true, ignoreUntargetable: true });
      assert(!boss.alive && s.bossDefeated, `${spec.id} ${diff}: boss defeated`);
      for (const a of s.aliens) { a.alive = false; a.hp = 0; }
      s.aliens = [];
      if (s.vents) s.vents = [];
      assert.equal(f.missionProgress().ready, true, `${spec.id} ${diff}: M3 ready after boss + enemies/nests cleared`);
      f.update(0.02);
      assert.equal(s.mode, 'victory', `${spec.id} ${diff}: M3 reaches victory`);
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
for (const m1Id of [
  'custom-undercity-tunnels-breach',
  'custom-maritime-harbor-watch',
  'custom-capital-district-twelve',
  'custom-industrial-assembly-plant',
  'custom-mercenary-outpost-strike'
]) {
  api.loadCustomMission(m1Id);
  const s = b.w.__fixture().state;
  assert.equal(s.customId, m1Id);
  assert(!s.customMission.veteranStart, `${m1Id}: M1 has no veteranStart`);
  assert(!s.customMission.boss, `${m1Id}: M1 has no boss`);
  assert(!s.humans.some(u => u.veteran), `${m1Id}: M1 units not promoted`);
}

console.log('Passed Wave-2 campaign checks: all 10 M2/M3 missions x 5 difficulties, terrain passability/reachability, Mk-II veterans, custom enemies, Planet Bosses, objective/victory gates, restart resets, and M1 isolation.');

// 4. Verify v2 301 breakable walls & crystal alarmReversal across Wave 2 maps
b.doc.querySelector('#difficulty').value = 'normal';
for (const breachCase of [
  { id: 'custom-undercity-service-ladder-m2', xList: [788, 799, 813, 827, 838], y: 514, cx: 812, cy: 554, obj: 70 },
  { id: 'custom-maritime-breakwater-crescent-m2', xList: [240, 251, 265, 279, 288], y: 454, cx: 264, cy: 400, obj: 70 },
  { id: 'custom-capital-transit-loop-m3', xList: [488, 499, 513, 527, 536], y: 244, cx: 512, cy: 190, obj: 70 },
  { id: 'custom-mercenary-broken-escarpment-m2', xList: [664, 675, 689, 703, 714], y: 266, cx: 688, cy: 308, obj: 71 }
]) {
  api.loadCustomMission(breachCase.id);
  const fx = b.w.__fixture(), st = fx.state;
  for (const px of breachCase.xList) {
    assert(fx.blocked(px, breachCase.y, true), `${breachCase.id} 301 breach sealed pre-blast at x=${px}`);
  }
  const can = st.props.find(p => !p.wall && p.object === breachCase.obj && Math.hypot(p.x - breachCase.cx, p.y - breachCase.cy) < 16);
  assert(can, `${breachCase.id} barrel present`);
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 4; i++) {
    st.bullets.push({ x: can.x, y: can.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    fx.update(0.02);
  }
  assert(can.destroyed, `${breachCase.id} barrel destroyed`);
  assert(st.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), `${breachCase.id} all 4 wall 301 chained open`);
  assert(!fx.blocked(breachCase.xList[2], breachCase.y, true), `${breachCase.id} breach passable post-blast`);
}
{
  api.loadCustomMission('custom-capital-transit-loop-m3');
  const fx = b.w.__fixture(), st = fx.state;
  const eastDoor = st.doors.find(d => d.key === 'concourse-east-door');
  assert(eastDoor && eastDoor.locked, 'Capital M3 concourse-east-door starts locked');
  assert(fx.blocked(eastDoor.x + eastDoor.w / 2, eastDoor.y + eastDoor.h / 2, true), 'Capital M3 eastDoor blocks humans pre-crystal');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  st.humans[0].x = st.crystal.x;
  st.humans[0].y = st.crystal.y;
  fx.update(0.5);
  assert.equal(st.alarmTriggered, true, 'Capital M3 crystal contact triggers alarmReversal');
  assert(!eastDoor.locked && eastDoor.open, 'Capital M3 alarmReversal unlocks concourse-east-door');
  assert(!fx.blocked(eastDoor.x + eastDoor.w / 2, eastDoor.y + eastDoor.h / 2, true), 'Capital M3 eastDoor passable post-alarm');
}
{
  api.loadCustomMission('custom-industrial-horseshoe-foundry-m3');
  const fx = b.w.__fixture(), st = fx.state;
  const gateDoor = st.doors.find(d => d.key === 'foundry-east-gate');
  assert(gateDoor && gateDoor.locked, 'Industrial M3 foundry-east-gate starts locked');
  assert(fx.blocked(gateDoor.x + gateDoor.w / 2, gateDoor.y + gateDoor.h / 2, true), 'Industrial M3 gateDoor blocks humans pre-alarm');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  st.humans[0].x = 512;
  st.humans[0].y = 384;
  fx.update(0.5);
  assert.equal(st.alarmTriggered, true, 'Industrial M3 proximity triggers alarmReversal');
  assert(!gateDoor.locked && gateDoor.open, 'Industrial M3 alarmReversal unlocks foundry-east-gate');
  assert(!fx.blocked(gateDoor.x + gateDoor.w / 2, gateDoor.y + gateDoor.h / 2, true), 'Industrial M3 gateDoor passable post-alarm');
}
