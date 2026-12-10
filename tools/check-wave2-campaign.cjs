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

    // Non-overlapping deployment (>= 26px apart) & y >= 48
    for (let i = 0; i < s.humans.length; i++) {
      assert(s.humans[i].y >= 48, `${spec.id} ${diff}: human ${i} y >= 48`);
      for (let j = i + 1; j < s.humans.length; j++) {
        const d = Math.hypot(s.humans[i].x - s.humans[j].x, s.humans[i].y - s.humans[j].y);
        assert(d >= 26, `${spec.id} ${diff}: actors ${i} and ${j} spaced < 26px (d=${d})`);
      }
    }

    // Passability & reachability for every actor, boss, customEnemy, pad, nest, terminal, pickup, route, wave point
    const checkPoint = (x, y, label) => {
      assert(x >= 0 && x < 1024 && y >= 48 && y < 768, `${spec.id} ${diff} ${label} bounds (${x},${y})`);
      assert(!f.blocked(x, y), `${spec.id} ${diff} ${label} passable (${x},${y})`);
      assert(s.humans.some(h => b.w.TriumphNavigation.reachable(h, { x, y }, f.blocked)), `${spec.id} ${diff} ${label} reachable (${x},${y})`);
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
    assert.equal(s.pickups.filter(p => p.type === 'troops').length, 2, `${spec.id} ${diff}: 2 finite troops eagles`);
    assert.equal(s.pickups.filter(p => p.type === 'plasma').length, 1, `${spec.id} ${diff}: 1 plasma pickup`);
    for (const p of s.pickups) checkPoint(p.x, p.y, `pickup:${p.type}`);
    for (const rp of m.route || []) checkPoint(rp[0], rp[1], 'route');
    for (const w of s.customWaves.arrivals) checkPoint(w.x, w.y, 'wave-arrival');
    for (const ce of m.customEnemies || []) {
      checkPoint(ce.x, ce.y, `customEnemy:${ce.type}`);
      for (const pad of ce.pads || []) checkPoint(pad[0], pad[1], `courier-pad:${ce.type}`);
    }
    if (m.boss) checkPoint(m.boss.x, m.boss.y, `boss:${m.boss.type}`);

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
      assert.deepEqual(Array.from(s.terminals.map(t => t.key)), spec.terminals, `${spec.id} ${diff}: terminal keys`);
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
