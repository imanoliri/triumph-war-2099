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

const WAVE3_SPECS = [
  {
    id: 'custom-toxic-marsh-reed-fan-m2',
    kind: 'm2',
    env: 'Toxic Marsh',
    terrainId: 'toxic-marsh-reed-fan',
    specialists: ['tracker', 'chemical-trooper'],
    customEnemyTypes: ['signal-moth', 'siege-spitter'],
    terminals: ['reed-north', 'reed-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-toxic-marsh-sluice-diamonds-m3',
    kind: 'm3',
    env: 'Toxic Marsh',
    terrainId: 'toxic-marsh-sluice-diamonds',
    specialists: ['tracker', 'chemical-trooper'],
    customEnemyTypes: ['signal-moth', 'siege-spitter'],
    bossType: 'mire-hydra',
    bossLabel: 'MIRE HYDRA',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-airless-moon-crater-spokes-m2',
    kind: 'm2',
    env: 'Airless Moon',
    terrainId: 'airless-moon-crater-spokes',
    specialists: ['heavy-trooper', 'drone-operator', 'jetpack-infantry'],
    extraRoster: ['jetpack-infantry'],
    hasDrones: true,
    customEnemyTypes: ['echo-decoy', 'brace-beetle'],
    terminals: ['crater-west', 'crater-east'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-airless-moon-dome-necklace-m3',
    kind: 'm3',
    env: 'Airless Moon',
    terrainId: 'airless-moon-dome-necklace',
    specialists: ['heavy-trooper', 'drone-operator', 'jetpack-infantry'],
    extraRoster: ['jetpack-infantry'],
    hasDrones: true,
    customEnemyTypes: ['echo-decoy', 'brace-beetle'],
    bossType: 'crater-tyrant',
    bossLabel: 'CRATER TYRANT',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-floating-habitats-dock-chain-m2',
    kind: 'm2',
    env: 'Floating Habitats',
    terrainId: 'floating-habitats-dock-chain',
    specialists: ['mobile-skirmisher', 'platform-defender', 'jetpack-infantry'],
    extraRoster: ['jetpack-infantry'],
    customEnemyTypes: ['signal-moth', 'tether-hunter'],
    terminals: ['dock-north', 'dock-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-floating-habitats-platform-rings-m3',
    kind: 'm3',
    env: 'Floating Habitats',
    terrainId: 'floating-habitats-platform-rings',
    specialists: ['mobile-skirmisher', 'platform-defender', 'jetpack-infantry'],
    extraRoster: ['jetpack-infantry'],
    customEnemyTypes: ['signal-moth', 'tether-hunter'],
    bossType: 'sky-sovereign',
    bossLabel: 'SKY SOVEREIGN',
    bossAnchors: [[630, 390], [870, 170], [870, 620]],
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-abandoned-collapsed-boulevard-m2',
    kind: 'm2',
    env: 'Abandoned',
    terrainId: 'abandoned-collapsed-boulevard',
    specialists: ['incendiary-trooper', 'recovery-trooper'],
    hasRobot: true,
    customEnemyTypes: ['brace-beetle', 'echo-decoy'],
    terminals: ['boulevard-south', 'boulevard-north'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-abandoned-enclave-spokes-m3',
    kind: 'm3',
    env: 'Abandoned',
    terrainId: 'abandoned-enclave-spokes',
    specialists: ['incendiary-trooper', 'recovery-trooper'],
    hasRobot: true,
    customEnemyTypes: ['brace-beetle', 'echo-decoy'],
    bossType: 'ash-warden',
    bossLabel: 'ASH WARDEN',
    nestCount: 2,
    budgets: [2, 3, 3, 4, 5]
  },
  {
    id: 'custom-orbital-boarding-zigzag-m2',
    kind: 'm2',
    env: 'Orbital Scrapyard',
    terrainId: 'orbital-boarding-zigzag',
    specialists: ['mine-layer', 'breacher'],
    customEnemyTypes: ['brace-beetle', 'brood-courier'],
    terminals: ['zigzag-north', 'zigzag-south'],
    nestCount: 3,
    budgets: [2, 3, 4, 5, 6]
  },
  {
    id: 'custom-orbital-parallel-derelicts-m3',
    kind: 'm3',
    env: 'Orbital Scrapyard',
    terrainId: 'orbital-parallel-derelicts',
    specialists: ['mine-layer', 'breacher'],
    customEnemyTypes: ['brace-beetle', 'brood-courier'],
    bossType: 'void-hull-behemoth',
    bossLabel: 'VOID HULL BEHEMOTH',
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
for (const spec of WAVE3_SPECS) {
  assert(html.includes(`value="${spec.id}"`), `index.html missing <option> for ${spec.id}`);
  const tScriptPos = html.indexOf(`src="assets/custom/${spec.terrainId}/terrain.js"`);
  assert(tScriptPos > 0 && tScriptPos < cmScriptPos, `index.html terrain script for ${spec.terrainId} must precede src/custom-missions.js`);
  const recTScriptPos = recreationCheck.indexOf(`'assets/custom/${spec.terrainId}/terrain.js'`);
  assert(recTScriptPos > 0 && recTScriptPos < recCmPos, `check-recreation.cjs terrain script for ${spec.terrainId} must precede src/custom-missions.js`);
  assert(b.w.TriumphTerrains[spec.terrainId], `Terrain ${spec.terrainId} loaded in VM`);
  assert(b.w.TriumphCustomMissions.get(spec.id), `Mission ${spec.id} registered in TriumphCustomMissions`);
}

// 2. Test all 10 Wave-3 & Orbital missions x all 5 difficulty profiles = 50 configs
for (const spec of WAVE3_SPECS) {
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

    // Difficulty scaling & specialist checks
    assert.equal(s.humans.filter(u => u.type === 'commander').length, 4, `${spec.id} ${diff}: 4 commanders`);
    assert.equal(s.humans.filter(u => u.type === 'soldier').length, EXPECTED_SOLDIERS[dIdx], `${spec.id} ${diff}: soldiers count`);
    for (const spType of spec.specialists) {
      assert.equal(s.humans.filter(u => u.type === spType).length, 2, `${spec.id} ${diff}: 2 ${spType}`);
    }
    if (spec.hasDrones) {
      assert.equal(s.humans.filter(u => u.type === 'combat-drone').length, 2, `${spec.id} ${diff}: 2 companion combat drones`);
    }
    if (spec.hasRobot) {
      const robots = s.humans.filter(u => u.type === 'robot');
      assert.equal(robots.length, 1, `${spec.id} ${diff}: 1 7 HP robot`);
      assert.equal(robots[0].hp, 7, `${spec.id} ${diff}: robot starts with 7 HP`);
    }
    assert.equal(m.nestBudget, spec.budgets[dIdx], `${spec.id} ${diff}: nestBudget`);
    assert(m.nestInterval > 0 && m.nestInterval < prevInterval, `${spec.id} ${diff}: nestInterval strictly tightens`);
    prevInterval = m.nestInterval;
    const waveTotal = s.customWaves.arrivals.length;
    assert(waveTotal > 0 && waveTotal >= prevWaveTotal, `${spec.id} ${diff}: finite wave arrivals monotonic`);
    prevWaveTotal = waveTotal;

    // Non-overlapping deployment (>= 26px apart; companion drone attaches 16px from its own operator) & y >= 48
    for (let i = 0; i < s.humans.length; i++) {
      assert(s.humans[i].y >= 48, `${spec.id} ${diff}: human ${i} (${s.humans[i].type}) y >= 48`);
      for (let j = i + 1; j < s.humans.length; j++) {
        const a = s.humans[i], c = s.humans[j];
        if (a.drone === c || c.drone === a) continue;
        const d = Math.hypot(a.x - c.x, a.y - c.y);
        assert(d >= 26, `${spec.id} ${diff}: actors ${i} (${a.type}) and ${j} (${c.type}) spaced < 26px (d=${d})`);
      }
    }

    // Passability & reachability for every actor, boss, boss anchor, customEnemy, pad, nest, terminal, pickup, route, wave point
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
      if (spec.id === 'custom-orbital-boarding-zigzag-m2') {
        assert.equal(b.w.TriumphNavigation.reachable(origin, { x: 850, y: 170 }, humanBlocked, 'pre'), false, `${spec.id} ${diff}: zigzag-north gated pre-gate`);
      }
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
    if (m.boss) {
      checkPoint(m.boss.x, m.boss.y, `boss:${m.boss.type}`, humanBlocked, postRev);
      for (const anc of m.boss.anchors || []) checkPoint(anc[0], anc[1], `boss-anchor:${m.boss.type}`, humanBlocked, postRev);
    }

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

    // Jetpack Infantry extraRoster opt-in in #reinforcements menu
    s.mode = 'playing';
    b.elements['#reinforcements'].onclick();
    const menuHtml = b.elements['#reinforcement-slots'].innerHTML;
    assert.equal(menuHtml.includes('value="jetpack-infantry"'), Boolean(spec.extraRoster), `${spec.id} ${diff}: jetpack-infantry menu eligibility`);
    b.elements['#reinforcement-close'].onclick();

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
    if (s.vents) s.vents = [];

    if (spec.kind === 'm2') {
      assert.deepEqual(Array.from(s.terminals.map(t => t.key)), spec.terminals, `${spec.id} ${diff}: terminal keys`);
      s.aliens = [];
      assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: M2 gates on terminals`);
      for (let tIdx = 0; tIdx < s.terminals.length; tIdx++) {
        const term = s.terminals[tIdx];
        f.interact({ x: term.x, y: term.y }, term);
        assert.equal(term.active, true);
        if (s.laserGates?.some(g => g.terminalKey === term.key)) {
          assert(s.laserGates.filter(g => g.terminalKey === term.key).every(g => !g.active), `${spec.id} ${diff}: ${term.key} drops laserGate`);
        }
        if (s.alarmTriggered && s.aliens.length) {
          assert.equal(f.missionProgress().ready, false, `${spec.id} ${diff}: alarmReversal enemies gate victory before cleanup`);
          s.aliens = [];
          s.alarmPending = [];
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

      if (spec.bossAnchors) {
        assert.deepEqual(
          JSON.parse(JSON.stringify(boss.boss.anchors)),
          spec.bossAnchors.map(([x, y]) => ({ x, y })),
          `${spec.id} ${diff}: sky-sovereign anchors match terrain nodes`
        );
      }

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

      // Defeat boss
      f.damage(boss, 5000, 1, {
        weakpointTag: true,
        overclockSwarm: true,
        siegeLock: true,
        napalmSweep: true,
        breachingCluster: true,
        ignoreUntargetable: true
      });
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

// 3. Sky Sovereign leaps across all 3 anchors on Platform Rings M3
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-floating-habitats-platform-rings-m3');
  const f = b.w.__fixture();
  const s = f.state;
  s.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (const u of s.humans) u.external = { until: 1e8 };
  const gateTerm = s.terminals.find(t => t.key === 'ring-lock');
  s.humans[0].x = gateTerm.x;
  s.humans[0].y = gateTerm.y;
  f.interact(s.humans[0]);
  s.humans[0].x = 630;
  s.humans[0].y = 460;
  s.humans[0].hp = 999;
  const boss = s.aliens.find(a => a.boss && a.type === 'sky-sovereign');
  const visited = new Set([`${boss.x},${boss.y}`]);
  for (let step = 0; step < 900 && visited.size < 3; step++) {
    f.update(0.05);
    if (!boss.boss.leaping) visited.add(`${boss.x},${boss.y}`);
  }
  assert.deepEqual(
    ['630,390', '870,170', '870,620'].every(pt => visited.has(pt)),
    true,
    `Sky Sovereign visited all 3 ring anchors (${[...visited].join('; ')})`
  );
}

// 4. M1 isolation & non-mutated worldRosters
{
  b.doc.querySelector('#difficulty').value = 'normal';
  const rosters = b.w.TriumphCustomMissions.worldRosters;
  assert.deepEqual(Array.from(rosters['Airless Moon']), ['soldier', 'heavy-trooper', 'drone-operator', 'commando']);
  assert.deepEqual(Array.from(rosters['Floating Habitats']), ['soldier', 'mobile-skirmisher', 'platform-defender', 'commando']);
  const jetpackM1 = new Set(['custom-airless-moon-outpost-strike', 'custom-floating-habitats-station-strike']);
  for (const m1Id of [
    'custom-toxic-marsh-containment-strike',
    'custom-airless-moon-outpost-strike',
    'custom-floating-habitats-station-strike',
    'custom-abandoned-ruin-terraces',
    'custom-orbital-derelict-relay-strike'
  ]) {
    const expectsJetpack = jetpackM1.has(m1Id);
    api.loadCustomMission(m1Id);
    const s = b.w.__fixture().state;
    assert.equal(s.customId, m1Id);
    assert(!s.customMission.veteranStart, `${m1Id}: M1 has no veteranStart`);
    assert(!s.customMission.boss, `${m1Id}: M1 has no boss`);
    assert(!s.humans.some(u => u.veteran), `${m1Id}: M1 units not promoted`);
    assert.equal(Boolean(s.customMission.extraRoster?.includes('jetpack-infantry')), expectsJetpack, `${m1Id}: M1 extraRoster jetpack-infantry=${expectsJetpack}`);
    assert.equal(s.humans.some(u => u.type === 'jetpack-infantry'), expectsJetpack, `${m1Id}: M1 deploys jetpack-infantry=${expectsJetpack}`);
    s.mode = 'playing';
    b.elements['#reinforcements'].onclick();
    assert.equal(b.elements['#reinforcement-slots'].innerHTML.includes('value="jetpack-infantry"'), expectsJetpack, `${m1Id}: M1 menu jetpack-infantry=${expectsJetpack}`);
    b.elements['#reinforcement-close'].onclick();
  }
}

console.log('Passed Wave-3 & Orbital campaign checks: all 10 M2/M3 missions x 5 difficulties, terrain passability/reachability, >=26px staging, Mk-II veterans, Jetpack opt-in/extraRoster, custom enemies, Planet Bosses (including Sky Sovereign 3-anchor leap), objective/victory gates, restart resets, and M1 isolation.');

// 5. Toxic Marsh M2 301 breakable Reed-Dam bulkhead + chained drum test
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-toxic-marsh-reed-fan-m2');
  const fx = b.w.__fixture(), st = fx.state;
  for (const px of [796, 807, 821, 835, 846]) {
    assert(fx.blocked(px, 542, true), `Marsh M2 301 dam sealed pre-blast at x=${px}`);
  }
  const drum = st.props.find(p => !p.wall && p.object === 71 && Math.hypot(p.x - 820, p.y - 490) < 16);
  assert(drum, 'Marsh M2 breach drum present near (820, 490)');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 4; i++) {
    st.bullets.push({ x: drum.x, y: drum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    fx.update(0.02);
  }
  assert(drum.destroyed, 'Marsh M2 breach drum destroyed');
  assert(st.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), 'Marsh M2 all 4 wall 301 chained open');
  assert(!fx.blocked(821, 542, true), 'Marsh M2 301 dam passable post-blast');
}

// 6. Wave 4 dynamic 301 breaches, alarmReversal & vents verification
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-airless-moon-crater-spokes-m2');
  let fx = b.w.__fixture(), st = fx.state;
  for (const px of [490, 500, 514, 528, 540]) {
    assert(fx.blocked(px, 244, true), `Moon M2 301 north bulkhead sealed pre-blast at x=${px}`);
  }
  assert.equal(st.bridges[0].active, false, 'Moon M2 East bridge starts inactive');
  assert.equal(fx.blocked(800, 310, true), true, 'Moon M2 East bridge blocks traversal pre-gate');
  const craterWest = st.terminals.find(t => t.key === 'crater-west');
  fx.interact({ x: craterWest.x, y: craterWest.y }, craterWest);
  assert.equal(st.bridges[0].active, true, 'Moon M2 crater-west activates East bridge');
  assert.equal(fx.blocked(800, 310, true), false, 'Moon M2 East bridge walkable post-gate');
  const moonDrum = st.props.find(p => !p.wall && p.object === 71 && Math.hypot(p.x - 508, p.y - 190) < 16);
  assert(moonDrum, 'Moon M2 breach drum present');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 4; i++) {
    st.bullets.push({ x: moonDrum.x, y: moonDrum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    fx.update(0.02);
  }
  assert(st.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), 'Moon M2 all 4 wall 301 chained open');
  assert(!fx.blocked(514, 244, true), 'Moon M2 301 bulkhead passable post-blast');

  api.loadCustomMission('custom-floating-habitats-platform-rings-m3');
  fx = b.w.__fixture(); st = fx.state;
  const ringDrum = st.props.find(p => !p.wall && p.object === 71 && Math.hypot(p.x - 630, p.y - 220) < 16);
  assert(ringDrum, 'Floating M3 wind-baffle drum present');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  for (let i = 0; i < 4; i++) {
    st.bullets.push({ x: ringDrum.x, y: ringDrum.y, dx: 0, dy: 0, speed: 0, life: 1, team: 'human', damage: 1, owner: 1 });
    fx.update(0.02);
  }
  assert(st.props.filter(p => p.wall && p.object === 301).every(p => p.destroyed), 'Floating M3 wind-baffle 301 chained open');
  const ringTerm = st.terminals.find(t => t.key === 'ring-lock');
  fx.interact({ x: ringTerm.x, y: ringTerm.y }, ringTerm);
  fx.update(0.02);
  assert.equal(st.alarmTriggered, true, 'Floating M3 ring-lock triggers alarmReversal');

  for (const vid of ['custom-floating-habitats-dock-chain-m2', 'custom-abandoned-collapsed-boulevard-m2']) {
    api.loadCustomMission(vid);
    assert.equal(b.w.__fixture().state.vents.length, 2, `${vid}: 2 overhead vents active`);
  }
}

// 7. Wave 5 Orbital M2/M3 & Desert Variant B v2 mechanics verification
{
  b.doc.querySelector('#difficulty').value = 'normal';
  api.loadCustomMission('custom-orbital-boarding-zigzag-m2');
  let fx = b.w.__fixture(), st = fx.state;
  assert.equal(st.vents.length, 2, 'Orbital M2: 2 overhead vents active');
  const neDoor = st.doors.find(d => d.key === 'ne-vault-airlock');
  assert(neDoor && neDoor.locked, 'Orbital M2 ne-vault-airlock starts locked');
  const zigTerm = st.terminals.find(t => t.key === 'zigzag-south');
  st.mode = 'playing';
  if (api.state().paused) b.elements['#pause'].onclick();
  fx.interact({ x: zigTerm.x, y: zigTerm.y }, zigTerm);
  fx.update(0.02);
  assert.equal(neDoor.locked, false, 'Orbital M2 zigzag-south unlocks ne-vault-airlock');
  assert(st.laserGates.every(g => !g.active), 'Orbital M2 zigzag-south drops se-laser-barrier');
  assert.equal(st.alarmTriggered, true, 'Orbital M2 zigzag-south triggers alarmReversal');

  api.loadCustomMission('custom-orbital-parallel-derelicts-m3');
  fx = b.w.__fixture(); st = fx.state;
  assert.equal(st.bridges.length, 1, 'Orbital M3 central umbilical bridge present');
  assert.equal(st.bridges[0].active, false, 'Orbital M3 umbilical bridge starts inactive');
  assert.equal(fx.blocked(500, 390, true), true, 'Orbital M3 umbilical bridge blocks traversal pre-gate');
  assert.equal(b.w.TriumphNavigation.reachable({ x: 500, y: 170 }, { x: 500, y: 390 }, fx.blocked, 'umb-pre'), false, 'Orbital M3 bridge center unreachable pre-gate');
  const umbTerm = st.terminals.find(t => t.key === 'umbilical-west');
  fx.interact({ x: umbTerm.x, y: umbTerm.y }, umbTerm);
  assert.equal(st.bridges[0].active, true, 'Orbital M3 umbilical-west activates umbilical bridge');
  assert.equal(fx.blocked(500, 390, true), false, 'Orbital M3 umbilical bridge walkable post-gate');
  assert.equal(b.w.TriumphNavigation.reachable({ x: 500, y: 170 }, { x: 500, y: 390 }, fx.blocked, 'umb-post'), true, 'Orbital M3 bridge center reachable post-gate');

  api.loadCustomMission('custom-desert-beneath-dunes-variant-b');
  assert.equal(b.w.__fixture().state.props.filter(p => !p.wall && p.object === 70).length, 2, 'Variant B: 2 off-route enemy-only canisters present');
}
