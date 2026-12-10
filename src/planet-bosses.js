'use strict';
// Wave-1 multi-phase Arena Boss framework & 3 Planet Bug Bosses.
window.TriumphPlanetBosses = (() => {
  const BOSS_TYPES = Object.freeze([
    'cryo-matriarch',
    'magma-colossus',
    'apex-canopy-weaver'
  ]);
  const BOSS_SET = new Set(BOSS_TYPES);

  const BASE_HP = Object.freeze({
    'cryo-matriarch': 110,
    'magma-colossus': 130,
    'apex-canopy-weaver': 100
  });

  const LABELS = Object.freeze({
    'cryo-matriarch': 'CRYO MATRIARCH',
    'magma-colossus': 'MAGMA COLOSSUS',
    'apex-canopy-weaver': 'APEX CANOPY WEAVER'
  });

  const DIFFICULTY_SCALE = Object.freeze({
    veryeasy: 0.75,
    easy: 0.85,
    normal: 1.0,
    hard: 1.2,
    veryhard: 1.4
  });

  const is = a => Boolean(a && (a.boss || BOSS_SET.has(a.type)));

  function normalizeAnchors(x, y, anchors) {
    if (Array.isArray(anchors) && anchors.length) {
      return anchors.map(p => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
    }
    return [
      { x: Math.max(80, Math.min(940, x)), y: Math.max(90, Math.min(680, y)) },
      { x: Math.max(80, Math.min(940, x - 220)), y: Math.max(90, Math.min(680, y - 120)) },
      { x: Math.max(80, Math.min(940, x - 200)), y: Math.max(90, Math.min(680, y + 140)) }
    ];
  }

  function create(type, x, y, opts = {}) {
    if (!BOSS_SET.has(type)) throw Error('Unknown boss type: ' + type);
    const scale = DIFFICULTY_SCALE[opts.difficulty] ?? 1.0;
    const maxHp = opts.hp ?? Math.round(BASE_HP[type] * scale);
    const bossData = {
      kind: type,
      label: LABELS[type],
      phase: 1,
      nextAttackAt: opts.nextAttackAt ?? 1.4,
      nextMinionAt: opts.nextMinionAt ?? 3.5,
      minionsSpawned: 0
    };
    if (type === 'cryo-matriarch') {
      bossData.carapaceActive = true;
      bossData.carapaceBrokenUntil = 0;
      bossData.broodCap = opts.broodCap ?? 6;
    } else if (type === 'magma-colossus') {
      bossData.slamRadius = 65;
      bossData.slamDamage = 3;
      bossData.escortCap = opts.escortCap ?? 2;
      bossData.chilledUntil = 0;
    } else if (type === 'apex-canopy-weaver') {
      bossData.anchors = normalizeAnchors(x, y, opts.anchors);
      bossData.anchorIndex = 0;
      bossData.nextLeapAt = opts.nextLeapAt ?? 2.0;
      bossData.leaping = false;
      bossData.leapStart = 0;
      bossData.leapEnd = 0;
      bossData.landAt = 0;
      bossData.untargetable = false;
      bossData.ambushProtected = false;
      bossData.targetAnchor = null;
      bossData.spiderlingCap = opts.spiderlingCap ?? 6;
      bossData.escortSpawned = false;
      bossData.nextSnareAt = opts.nextSnareAt ?? 2.4;
    }

    return {
      x,
      y,
      team: 'alien',
      type,
      id: 0,
      alive: true,
      angle: opts.angle ?? Math.PI,
      cool: 1.0,
      hp: maxHp,
      maxHp,
      order: 0,
      leader: 1,
      respawn: 0,
      weapon: 0,
      weaponTime: 0,
      grenades: 0,
      external: null,
      boss: bossData
    };
  }

  function isUntargetable(a) {
    return Boolean(a?.boss?.untargetable);
  }

  function absorbDamage(a, n, attack, s) {
    if (!a?.boss || !a.alive) return n;
    const b = a.boss;
    const t = s?.t || 0;
    if (b.untargetable && !attack?.ignoreUntargetable) return 0;

    let dmg = n;
    if (b.kind === 'cryo-matriarch') {
      if (attack?.cryoRail || (attack?.pierce && attack?.cryo)) {
        b.carapaceActive = false;
        b.carapaceBrokenUntil = t + 4.5;
        return dmg * 1.5;
      }
      if (t < b.carapaceBrokenUntil) {
        return dmg * 1.5;
      }
      b.carapaceActive = true;
      return dmg * 0.5;
    }

    if (b.kind === 'magma-colossus') {
      if (attack?.clusterCharge || attack?.armorCrack) {
        return dmg * 2;
      }
    }
    return dmg;
  }

  function onKill(a, s) {
    if (!a?.boss || !s) return;
    s.bossDefeated = true;
    if (s.bossTelegraphs) {
      s.bossTelegraphs = s.bossTelegraphs.filter(tg => tg.boss !== a);
    }
  }

  function nearestHuman(a, s, maxRange = 360) {
    let best = null;
    let bestDist = maxRange;
    for (const h of s.humans || []) {
      if (!h.alive || h.hp <= 0) continue;
      const d = Math.hypot(h.x - a.x, h.y - a.y);
      if (d <= bestDist) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }

  function checkCryoDomeQuench(tg, s) {
    if (!s.cryoDomes?.length) return false;
    for (const d of s.cryoDomes) {
      if (d.until <= s.t) continue;
      if (Math.hypot(tg.x - d.x, tg.y - d.y) <= tg.radius + d.radius) {
        tg.quenched = true;
        tg.resolved = true;
        return true;
      }
    }
    return false;
  }

  function checkFlareReveal(tg, a, s) {
    if (!s.revealFlares?.length) return false;
    for (const f of s.revealFlares) {
      if (f.until <= s.t) continue;
      if (
        Math.hypot(tg.x - f.x, tg.y - f.y) <= f.radius + (tg.radius || 0) ||
        Math.hypot(a.x - f.x, a.y - f.y) <= f.radius
      ) {
        tg.revealed = true;
        if (a.boss) {
          a.boss.ambushProtected = false;
          a.boss.untargetable = false;
        }
        return true;
      }
    }
    return false;
  }

  function spawnMinion(a, type, x, y, s, helpers) {
    if (s.aliens.filter(u => u.alive && u.type !== 'queen' && !u.boss).length >= (s.rules?.maxAliens || 50)) {
      return null;
    }
    const nx = Math.max(24, Math.min(1000, x));
    const ny = Math.max(48, Math.min(744, y));
    if (helpers.customEnemies && helpers.customEnemies.TYPES.includes(type)) {
      const m = helpers.customEnemies.create(type, nx, ny);
      s.aliens.push(m);
      return m;
    }
    if (helpers.spawnGroundBug) {
      return helpers.spawnGroundBug(nx, ny);
    }
    return null;
  }

  function stepCryoMatriarch(a, s, dt, helpers) {
    const b = a.boss;
    if (b.carapaceBrokenUntil > 0 && s.t >= b.carapaceBrokenUntil) {
      b.carapaceActive = true;
    }
    const target = nearestHuman(a, s, 320);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 140) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 18 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        s.bossTelegraphs ??= [];
        const angles = b.phase === 2 ? [a.angle - 0.35, a.angle + 0.35] : [a.angle];
        for (const ang of angles) {
          s.bossTelegraphs.push({
            kind: 'frost-cone',
            boss: a,
            x: a.x,
            y: a.y,
            angle: ang,
            halfArc: Math.PI / 5,
            range: 210,
            damage: 2,
            createdAt: s.t,
            fireAt: s.t + 1.1,
            resolved: false
          });
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 3.5 : 4.2);
      }
    }
    if (b.phase === 2 && b.minionsSpawned < b.broodCap && s.t >= b.nextMinionAt) {
      for (let i = 0; i < 2 && b.minionsSpawned < b.broodCap; i++) {
        if (spawnMinion(a, 'soldier', a.x + (i ? 24 : -24), a.y + 20, s, helpers)) {
          b.minionsSpawned++;
        }
      }
      b.nextMinionAt = s.t + 5.5;
    }
  }

  function stepMagmaColossus(a, s, dt, helpers) {
    const b = a.boss;
    if (s.cryoDomes?.length) {
      for (const d of s.cryoDomes) {
        if (d.until > s.t && Math.hypot(a.x - d.x, a.y - d.y) <= d.radius + 22) {
          b.chilledUntil = Math.max(b.chilledUntil || 0, s.t + 2.5);
        }
      }
    }
    const chilled = (b.chilledUntil || 0) > s.t || (a.cooledUntil || 0) > s.t;
    const speed = (chilled ? 11 : 17) * (helpers.mult || 1);
    const target = nearestHuman(a, s, 320);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 55) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, speed);
      if (s.t >= b.nextAttackAt) {
        s.bossTelegraphs ??= [];
        const slams = b.phase === 2
          ? [{ x: target.x, y: target.y, delay: 1.4 }, { x: a.x, y: a.y, delay: 1.9 }]
          : [{ x: target.x, y: target.y, delay: 1.4 }];
        for (const sl of slams) {
          const tg = {
            kind: 'lava-slam',
            boss: a,
            x: sl.x,
            y: sl.y,
            radius: b.slamRadius,
            damage: b.slamDamage,
            createdAt: s.t,
            fireAt: s.t + sl.delay,
            quenched: false,
            resolved: false
          };
          checkCryoDomeQuench(tg, s);
          s.bossTelegraphs.push(tg);
        }
        b.nextAttackAt = s.t + (chilled ? 5.2 : 4.2);
      }
    }
    if (b.phase === 2 && b.minionsSpawned < b.escortCap && s.t >= b.nextMinionAt) {
      if (spawnMinion(a, 'brace-beetle', a.x - 32, a.y + 24, s, helpers)) {
        b.minionsSpawned++;
      }
      b.nextMinionAt = s.t + 6.0;
    }
  }

  function stepApexCanopyWeaver(a, s, dt, helpers) {
    const b = a.boss;
    if (b.leaping) {
      const tg = (s.bossTelegraphs || []).find(t => t.boss === a && t.kind === 'weaver-drop' && !t.resolved);
      if (tg) checkFlareReveal(tg, a, s);
      if (s.t >= b.leapEnd) b.untargetable = false;
      if (s.t >= b.landAt) {
        if (b.targetAnchor) {
          a.x = b.targetAnchor.x;
          a.y = b.targetAnchor.y;
        }
        b.leaping = false;
        b.untargetable = false;
        if (tg) tg.resolved = true;
        if (b.ambushProtected) {
          for (const h of s.humans || []) {
            if (h.alive && h.hp > 0 && Math.hypot(h.x - a.x, h.y - a.y) <= 44) {
              helpers.damage?.(h, 1, 0, { kind: 'melee', x: a.x, y: a.y });
              h.webbedUntil = Math.max(h.webbedUntil || 0, s.t + 2.0);
            }
          }
        }
        b.ambushProtected = false;
        b.nextLeapAt = s.t + (b.phase === 2 ? 4.8 : 6.5);
      }
      return;
    }

    if (s.t >= b.nextLeapAt && b.anchors.length > 1) {
      b.anchorIndex = (b.anchorIndex + 1) % b.anchors.length;
      const dest = b.anchors[b.anchorIndex];
      b.leaping = true;
      b.leapStart = s.t;
      b.leapEnd = s.t + 0.8;
      b.landAt = s.t + 1.2;
      b.targetAnchor = dest;
      b.untargetable = true;
      b.ambushProtected = true;
      const tg = {
        kind: 'weaver-drop',
        boss: a,
        x: dest.x,
        y: dest.y,
        radius: 42,
        createdAt: s.t,
        fireAt: b.landAt,
        revealed: false,
        resolved: false
      };
      checkFlareReveal(tg, a, s);
      s.bossTelegraphs ??= [];
      s.bossTelegraphs.push(tg);
      return;
    }

    const target = nearestHuman(a, s, 280);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      if (s.t >= b.nextSnareAt) {
        const halfArc = b.phase === 2 ? Math.PI / 4 : Math.PI / 6;
        for (const h of s.humans || []) {
          if (!h.alive || h.hp <= 0) continue;
          const d = Math.hypot(h.x - a.x, h.y - a.y);
          if (d <= 190) {
            const ang = Math.atan2(h.y - a.y, h.x - a.x);
            if (Math.abs(Math.atan2(Math.sin(ang - a.angle), Math.cos(ang - a.angle))) <= halfArc) {
              h.webbedUntil = Math.max(h.webbedUntil || 0, s.t + 2.0);
              helpers.damage?.(h, 1, 0, { kind: 'web', x: a.x, y: a.y });
            }
          }
        }
        helpers.burst?.(a.x, a.y, 18, '#e3e8a8');
        b.nextSnareAt = s.t + (b.phase === 2 ? 2.4 : 3.2);
      }
    }

    if (b.minionsSpawned < b.spiderlingCap && s.t >= b.nextMinionAt) {
      if (spawnMinion(a, 'soldier', a.x + 20, a.y + 18, s, helpers)) {
        b.minionsSpawned++;
      }
      b.nextMinionAt = s.t + 5.0;
    }
    if (b.phase === 2 && !b.escortSpawned) {
      b.escortSpawned = true;
      spawnMinion(a, 'signal-moth', a.x - 28, a.y - 24, s, helpers);
    }
  }

  function resolveTelegraphs(s, helpers) {
    if (!s.bossTelegraphs?.length) return;
    for (const tg of s.bossTelegraphs) {
      if (tg.resolved) continue;
      if (tg.kind === 'lava-slam') checkCryoDomeQuench(tg, s);
      if (tg.resolved || s.t < tg.fireAt) continue;

      tg.resolved = true;
      if (tg.kind === 'frost-cone') {
        helpers.burst?.(tg.x, tg.y, 26, '#96f0ff');
        for (const h of s.humans || []) {
          if (!h.alive || h.hp <= 0) continue;
          const d = Math.hypot(h.x - tg.x, h.y - tg.y);
          if (d <= tg.range) {
            const ang = Math.atan2(h.y - tg.y, h.x - tg.x);
            if (Math.abs(Math.atan2(Math.sin(ang - tg.angle), Math.cos(ang - tg.angle))) <= tg.halfArc) {
              helpers.damage?.(h, tg.damage, 0, { kind: 'frost', x: tg.x, y: tg.y });
              h.cooledUntil = Math.max(h.cooledUntil || 0, s.t + 1.5);
            }
          }
        }
      } else if (tg.kind === 'lava-slam' && !tg.quenched) {
        helpers.burst?.(tg.x, tg.y, tg.radius, '#ff6a2b');
        for (const h of s.humans || []) {
          if (h.alive && h.hp > 0 && Math.hypot(h.x - tg.x, h.y - tg.y) <= tg.radius) {
            helpers.damage?.(h, tg.damage, 0, { kind: 'lava', x: tg.x, y: tg.y });
          }
        }
      }
    }
    s.bossTelegraphs = s.bossTelegraphs.filter(tg => !tg.resolved);
  }

  function step(s, dt, helpers = {}) {
    if (!s || dt <= 0) return;
    resolveTelegraphs(s, helpers);

    for (const a of s.aliens || []) {
      if (!is(a)) continue;
      if (!a.alive || a.hp <= 0) {
        onKill(a, s);
        continue;
      }
      const b = a.boss;
      if (a.hp <= a.maxHp * 0.5 && b.phase === 1) {
        b.phase = 2;
        helpers.burst?.(a.x, a.y, 32, '#ffd666');
      }
      if (b.kind === 'cryo-matriarch') stepCryoMatriarch(a, s, dt, helpers);
      else if (b.kind === 'magma-colossus') stepMagmaColossus(a, s, dt, helpers);
      else if (b.kind === 'apex-canopy-weaver') stepApexCanopyWeaver(a, s, dt, helpers);
    }
  }

  function drawBoss(ctx, a, s) {
    const b = a.boss;
    const t = s?.t || 0;
    ctx.save();
    ctx.translate(Math.round(a.x), Math.round(a.y));
    if (b.untargetable) ctx.globalAlpha = 0.4;
    ctx.rotate(a.angle || 0);

    if (b.kind === 'cryo-matriarch') {
      ctx.fillStyle = '#386480';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t < b.carapaceBrokenUntil ? '#ff8f70' : '#9eeeff';
      ctx.strokeStyle = t < b.carapaceBrokenUntil ? '#ff5442' : '#d9fbff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, -Math.PI * 0.75, Math.PI * 0.75);
      ctx.stroke();
      ctx.fillRect(8, -6, 12, 12);
    } else if (b.kind === 'magma-colossus') {
      ctx.fillStyle = '#4f281f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = (b.chilledUntil || 0) > t ? '#7de6ff' : '#ff6b2b';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.fillStyle = '#ffcf66';
      ctx.fillRect(12, -5, 10, 10);
    } else if (b.kind === 'apex-canopy-weaver') {
      ctx.strokeStyle = '#334a2b';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 6, -8);
        ctx.lineTo(i * 10 - 6, -24);
        ctx.moveTo(i * 6, 8);
        ctx.lineTo(i * 10 - 6, 24);
        ctx.stroke();
      }
      ctx.fillStyle = '#476938';
      ctx.beginPath();
      ctx.ellipse(-3, 0, 18, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d4ff66';
      ctx.fillRect(8, -5, 6, 4);
      ctx.fillRect(8, 1, 6, 4);
    }

    ctx.restore();
  }

  function drawWorld(ctx, s) {
    if (!ctx || !s) return;
    const bosses = (s.aliens || []).filter(a => a.alive && a.hp > 0 && is(a));
    const telegraphs = s.bossTelegraphs || [];
    if (!bosses.length && !telegraphs.length) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, 1024, 732);
    ctx.clip();

    for (const tg of telegraphs) {
      const total = Math.max(0.1, tg.fireAt - tg.createdAt);
      const frac = Math.max(0, Math.min(1, (s.t - tg.createdAt) / total));
      if (tg.kind === 'frost-cone') {
        ctx.fillStyle = '#73e5ff';
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(tg.x, tg.y);
        ctx.arc(tg.x, tg.y, tg.range, tg.angle - tg.halfArc, tg.angle + tg.halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#b4f6ff';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (tg.kind === 'lava-slam') {
        ctx.fillStyle = tg.quenched ? '#75ecff' : '#ff5522';
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = tg.quenched ? '#9ef5ff' : '#ffae42';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, Math.max(6, tg.radius * frac), 0, Math.PI * 2);
        ctx.stroke();
      } else if (tg.kind === 'weaver-drop') {
        ctx.strokeStyle = tg.revealed ? '#70ffbd' : '#ffbe3d';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    for (const boss of bosses) {
      drawBoss(ctx, boss, s);
    }

    ctx.restore();
  }

  function drawHud(ctx, s, view) {
    if (!ctx || !s) return;
    const boss = (s.aliens || []).find(a => a.alive && a.hp > 0 && is(a));
    if (!boss) return;

    const W = view?.W || 1024;
    const x = Math.round(W / 2 - 190);
    const y = 40;
    const w = 380;
    const h = 16;
    const ratio = Math.max(0, Math.min(1, boss.hp / Math.max(1, boss.maxHp)));

    ctx.save();
    ctx.fillStyle = '#12181df0';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = boss.boss.phase === 2 ? '#ff5e4d' : '#f2b84b';
    ctx.fillRect(x + 2, y + 2, Math.round((w - 4) * ratio), h - 4);
    ctx.strokeStyle = '#d4e1bf';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${boss.boss.label} · P${boss.boss.phase} (${Math.ceil(boss.hp)}/${boss.maxHp})`,
      W / 2,
      y + 12
    );
    ctx.textAlign = 'left';
    ctx.restore();
  }

  return Object.freeze({
    BOSS_TYPES,
    is,
    create,
    isUntargetable,
    absorbDamage,
    onKill,
    step,
    drawBoss,
    drawWorld,
    drawHud
  });
})();
