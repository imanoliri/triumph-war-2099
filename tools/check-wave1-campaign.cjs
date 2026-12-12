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
    terminals: ['north-relay', 'south-relay'],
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
    const origin = s.humans[0];
    const checkPoint = (x, y, label) => {
      assert(x >= 0 && x < 1024 && y >= 48 && y < 768, `${spec.id} ${diff} ${label} bounds (${x},${y})`);
      assert(!f.blocked(x, y), `${spec.id} ${diff} ${label} passable (${x},${y})`);
      assert(b.w.TriumphNavigation.reachable(origin, { x, y }, f.blocked), `${spec.id} ${diff} ${label} reachable (${x},${y})`);
    };

    for (const u of s.humans) checkPoint(u.x, u.y, `human:${u.type}`);
    for (const a of s.aliens) checkPoint(a.x, a.y, `alien:${a.type}`);
    for (const n of s.nests) {
      checkPoint(n.x, n.y, 'nest');
      for (const [dx, dy] of [[-8, -8], [8, 8], [-25, 20], [25, 20]]) {
        assert(!f.blocked(n.x + dx, n.y + dy), `${spec.id} ${diff} nest birth clearance (${n.x + dx},${n.y + dy})`);
      }
    }
    for (const t of s.terminals) checkPoint(t.x, t.y, `terminal:${t.key}`);
    for (const p of s.pickups) checkPoint(p.x, p.y, `pickup:${p.type}`);
    for (const w of s.customWaves.arrivals) checkPoint(w.x, w.y, 'wave-arrival');
    for (const ce of m.customEnemies || []) {
      for (const pad of ce.pads || []) checkPoint(pad[0], pad[1], `courier-pad:${ce.type}`);
    }
    for (const anc of m.boss?.anchors || []) checkPoint(anc[0], anc[1], 'boss-anchor');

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
      // Clear enemies first -> still blocked by terminals
      s.aliens = [];
      assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: M2 gates on terminals`);
      for (let tIdx = 0; tIdx < s.terminals.length; tIdx++) {
        const term = s.terminals[tIdx];
        f.interact({ x: term.x, y: term.y }, term);
        assert.equal(term.active, true);
        assert.equal(f.missionProgress().ready, tIdx === s.terminals.length - 1, `${spec.id} ${diff}: M2 terminal ${tIdx + 1}`);
      }
      f.update(0.02);
      assert.equal(s.mode, 'victory', `${spec.id} ${diff}: M2 reaches victory`);
    } else {
      const boss = s.aliens.find(a => a.boss && a.type === spec.bossType);
      assert(boss, `${spec.id} ${diff}: spawns boss ${spec.bossType}`);

      // Clear all non-boss enemies -> ready must remain false while boss alive
      for (const a of s.aliens) {
        if (!a.boss) { a.alive = false; a.hp = 0; }
      }
      s.aliens = s.aliens.filter(a => a.boss);
      assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: M3 stays ready=false while boss alive`);
      f.update(0.02);
      assert.equal(s.mode, 'playing', `${spec.id} ${diff}: M3 stays playing while boss alive`);

      // Defeat boss -> ready becomes true and update transitions to victory
      f.damage(boss, 5000, 1, { cryoRail: true, clusterCharge: true, ignoreUntargetable: true });
      assert(!boss.alive && s.bossDefeated, `${spec.id} ${diff}: boss defeated`);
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

console.log('Passed Wave-1 campaign checks: all 6 M2/M3 missions x 5 difficulties, terrain passability/reachability, Mk-II veterans, custom enemies, Planet Bosses, objective/victory gates, restart resets, M1 isolation, and Volcanic M2 opening survivability.');
