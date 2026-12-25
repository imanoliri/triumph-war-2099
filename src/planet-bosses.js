'use strict';
// Wave-1..3 & Orbital multi-phase Arena Boss framework & 13 Planet Bug Bosses.
window.TriumphPlanetBosses = (() => {
  const BOSS_TYPES = Object.freeze([
    'cryo-matriarch',
    'magma-colossus',
    'apex-canopy-weaver',
    'chitin-stalker-queen',
    'abyssal-leviathan',
    'spire-overmind',
    'foundry-juggernaut',
    'dune-dreadnought',
    'mire-hydra',
    'crater-tyrant',
    'sky-sovereign',
    'ash-warden',
    'void-hull-behemoth'
  ]);
  const BOSS_SET = new Set(BOSS_TYPES);

  const BASE_HP = Object.freeze({
    'cryo-matriarch': 160,
    'magma-colossus': 185,
    'apex-canopy-weaver': 145,
    'chitin-stalker-queen': 165,
    'abyssal-leviathan': 140,
    'spire-overmind': 165,
    'foundry-juggernaut': 190,
    'dune-dreadnought': 175,
    'mire-hydra': 170,
    'crater-tyrant': 185,
    'sky-sovereign': 155,
    'ash-warden': 175,
    'void-hull-behemoth': 185
  });

  const LABELS = Object.freeze({
    'cryo-matriarch': 'CRYO MATRIARCH',
    'magma-colossus': 'MAGMA COLOSSUS',
    'apex-canopy-weaver': 'APEX CANOPY WEAVER',
    'chitin-stalker-queen': 'CHITIN STALKER QUEEN',
    'abyssal-leviathan': 'ABYSSAL LEVIATHAN',
    'spire-overmind': 'SPIRE OVERMIND',
    'foundry-juggernaut': 'FOUNDRY JUGGERNAUT',
    'dune-dreadnought': 'DUNE DREADNOUGHT',
    'mire-hydra': 'MIRE HYDRA',
    'crater-tyrant': 'CRATER TYRANT',
    'sky-sovereign': 'SKY SOVEREIGN',
    'ash-warden': 'ASH WARDEN',
    'void-hull-behemoth': 'VOID HULL BEHEMOTH'
  });

  const DIFFICULTY_SCALE = Object.freeze({
    veryeasy: 0.75,
    easy: 0.85,
    normal: 1.0,
    hard: 1.2,
    veryhard: 1.4
  });

  const ARMOR_SPECS = Object.freeze({
    'chitin-stalker-queen': {
      ordinary: 0.7,
      broken: 1.65,
      duration: 4.5,
      brokenKey: 'carapaceBrokenUntil',
      activeKey: 'carapaceActive',
      match: atk => Boolean(atk?.kind === 'thermite' || atk?.thermite || atk?.thermiteSurge || atk?.instantSetup || atk?.ambusher)
    },
    'abyssal-leviathan': {
      ordinary: 0.85,
      broken: 1.75,
      duration: 5.5,
      brokenKey: 'shellBrokenUntil',
      activeKey: 'shellActive',
      match: atk => Boolean(atk?.lockdownVolley || atk?.clusterMortar || atk?.suppression),
      onBreak: (a, b, t) => {
        b.slowedUntil = Math.max(b.slowedUntil || 0, t + 5.5);
        a.frostSlowUntil = Math.max(a.frostSlowUntil || 0, t + 5.5);
      }
    },
    'spire-overmind': {
      ordinary: 0.7,
      broken: 1.8,
      duration: 4.5,
      brokenKey: 'barrierBrokenUntil',
      activeKey: 'barrierActive',
      match: atk => Boolean(atk?.overchargeBeam || atk?.laser)
    },
    'foundry-juggernaut': {
      ordinary: 0.7,
      broken: 1.85,
      duration: 4.5,
      brokenKey: 'armorBrokenUntil',
      activeKey: 'armorActive',
      match: atk => Boolean(atk?.siegePiercer || atk?.chainOverload || atk?.riveter || atk?.arc)
    },
    'dune-dreadnought': {
      ordinary: 0.75,
      broken: 1.75,
      duration: 4.5,
      brokenKey: 'armorBrokenUntil',
      activeKey: 'armorActive',
      match: atk => Boolean(atk?.executionMark || atk?.dualBarrage)
    },
    'mire-hydra': {
      ordinary: 0.75,
      broken: 1.7,
      duration: 4.5,
      brokenKey: 'membraneBrokenUntil',
      activeKey: 'membraneActive',
      match: atk => Boolean(atk?.weakpointTag || atk?.catalystSurge)
    },
    'crater-tyrant': {
      ordinary: 0.75,
      broken: 1.7,
      duration: 4.5,
      brokenKey: 'carapaceBrokenUntil',
      activeKey: 'carapaceActive',
      match: atk => Boolean(atk?.overclockSwarm || atk?.overboostLeap || atk?.bulwarkStance)
    },
    'ash-warden': {
      ordinary: 0.7,
      broken: 1.75,
      duration: 4.5,
      brokenKey: 'carapaceBrokenUntil',
      activeKey: 'carapaceActive',
      match: atk => Boolean(atk?.napalmSweep || atk?.incendiary || atk?.thermite || atk?.kind === 'thermite')
    },
    'void-hull-behemoth': {
      ordinary: 0.7,
      broken: 1.85,
      duration: 4.5,
      brokenKey: 'armorBrokenUntil',
      activeKey: 'armorActive',
      match: atk => Boolean(atk?.breachingCluster || atk?.hullCrackBlast || atk?.breacher || atk?.mine)
    }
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
      engaged: false,
      nextAttackAt: opts.nextAttackAt ?? 0.9,
      nextMinionAt: opts.nextMinionAt ?? 3.5,
      minionsSpawned: 0
    };
    if (type === 'cryo-matriarch') {
      bossData.carapaceActive = true;
      bossData.carapaceBrokenUntil = 0;
      bossData.broodCap = opts.broodCap ?? 6;
    } else if (type === 'magma-colossus') {
      bossData.slamRadius = 68;
      bossData.slamDamage = 2;
      bossData.escortCap = opts.escortCap ?? 1;
      bossData.chilledUntil = 0;
    } else if (type === 'apex-canopy-weaver') {
      bossData.anchors = normalizeAnchors(x, y, opts.anchors);
      bossData.anchorIndex = 0;
      bossData.nextLeapAt = opts.nextLeapAt ?? 2.0;
      bossData.nextSnareAt = opts.nextSnareAt ?? 1.6;
      bossData.nextMeleeAt = 0;
      bossData.leaping = false;
      bossData.leapStart = 0;
      bossData.leapEnd = 0;
      bossData.landAt = 0;
      bossData.untargetable = false;
      bossData.ambushProtected = false;
      bossData.targetAnchor = null;
      bossData.spiderlingCap = opts.spiderlingCap ?? 6;
      bossData.escortSpawned = false;
    } else if (type === 'sky-sovereign') {
      bossData.anchors = normalizeAnchors(x, y, opts.anchors);
      bossData.anchorIndex = 0;
      bossData.nextLeapAt = opts.nextLeapAt ?? 2.2;
      bossData.leaping = false;
      bossData.leapStart = 0;
      bossData.leapEnd = 0;
      bossData.landAt = 0;
      bossData.untargetable = false;
      bossData.targetAnchor = null;
      bossData.groundedUntil = 0;
      bossData.exposedUntil = 0;
      bossData.minionCap = opts.minionCap ?? 3;
    } else if (ARMOR_SPECS[type]) {
      const spec = ARMOR_SPECS[type];
      bossData[spec.activeKey] = true;
      bossData[spec.brokenKey] = 0;
      bossData.minionCap = opts.minionCap ?? (type === 'chitin-stalker-queen' ? 4 : type === 'abyssal-leviathan' ? 1 : type === 'dune-dreadnought' ? 2 : 3);
      if (type === 'abyssal-leviathan') bossData.slowedUntil = 0;
      if (type === 'mire-hydra') bossData.nextRegenAt = opts.nextRegenAt ?? 2.5;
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
    if (!b.untargetable || attack?.ignoreUntargetable) b.engaged = true;

    if (b.kind === 'sky-sovereign') {
      if (attack?.siegeLock || attack?.strafeDash || attack?.overboostLeap) {
        b.untargetable = false;
        b.leaping = false;
        b.groundedUntil = t + 4.5;
        b.exposedUntil = t + 4.5;
        if (s?.bossTelegraphs?.length) {
          for (const tg of s.bossTelegraphs) {
            if (tg.boss === a && tg.kind === 'aerial-dive' && !tg.resolved) {
              tg.resolved = true;
            }
          }
        }
        return n * 1.7;
      }
      if (b.untargetable && !attack?.ignoreUntargetable) return 0;
      return t < (b.exposedUntil || 0) ? n * 1.7 : n;
    }

    if (b.untargetable && !attack?.ignoreUntargetable) return 0;

    const dmg = n;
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
      return dmg * 0.7;
    }

    if (b.kind === 'magma-colossus') {
      if (attack?.clusterCharge || attack?.armorCrack) {
        return dmg * 2;
      }
      return dmg;
    }

    const spec = ARMOR_SPECS[b.kind];
    if (spec) {
      if (spec.match(attack)) {
        b[spec.activeKey] = false;
        b[spec.brokenKey] = t + spec.duration;
        spec.onBreak?.(a, b, t);
        return dmg * spec.broken;
      }
      if (t < (b[spec.brokenKey] || 0)) {
        return dmg * spec.broken;
      }
      b[spec.activeKey] = true;
      return dmg * spec.ordinary;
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

  function activeTurrets(s) {
    return (s?.powerTurrets || []).filter(pt => pt.alive !== false && !pt.destroyed && pt.hp > 0 && pt.active);
  }

  function bossTargets(s) {
    return [...(s?.humans || []).filter(h => h.alive && h.hp > 0), ...activeTurrets(s)];
  }

  function bossEncounterGateClosed(a, s) {
    const gateKey = s?.customMission?.objective?.bossGateTerminal;
    if (!gateKey) return false;
    return !s?.terminals?.some(t => t.key === gateKey && t.active);
  }

  function nearestHuman(a, s, maxRange = 580, helpers = null) {
    const b = a.boss;
    const gateClosed = bossEncounterGateClosed(a, s);
    // Never aggro before the scripted bossGateTerminal opens (even with clear LOS).
    if (gateClosed && a.hp >= a.maxHp) return null;
    const vis = helpers?.visible;
    const candidates = bossTargets(s);
    let bestVisible = null;
    let bestVisDist = maxRange;
    let bestAny = null;
    let bestAnyDist = maxRange;
    for (const h of candidates) {
      const d = Math.hypot(h.x - a.x, h.y - a.y);
      if (d > maxRange) continue;
      if (d <= bestAnyDist) {
        bestAny = h;
        bestAnyDist = d;
      }
      if (!vis || vis(a, h)) {
        if (d <= bestVisDist) {
          bestVisible = h;
          bestVisDist = d;
        }
      }
    }
    if (bestVisible) {
      if (b) b.engaged = true;
      return bestVisible;
    }
    // Never aggro through solid walls before the encounter has started.
    if (b?.engaged || a.hp < a.maxHp) return bestAny;
    return null;
  }

  function clampAnchorPoint(x, y, helpers) {
    const cx = Math.max(48, Math.min(976, x));
    const cy = Math.max(64, Math.min(720, y));
    if (!helpers?.blocked || !helpers.blocked(cx, cy)) return { x: cx, y: cy };
    for (const r of [24, 38, 52]) {
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const px = Math.max(48, Math.min(976, cx + Math.cos(ang) * r));
        const py = Math.max(64, Math.min(720, cy + Math.sin(ang) * r));
        if (!helpers.blocked(px, py)) return { x: px, y: py };
      }
    }
    return null;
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

  function refreshArmorFlag(b, t) {
    const spec = ARMOR_SPECS[b.kind];
    if (spec && (b[spec.brokenKey] || 0) > 0 && t >= b[spec.brokenKey]) {
      b[spec.activeKey] = true;
    }
  }

  function spawnPhase2Minion(a, b, s, helpers, type, interval = 5.5) {
    if (b.phase === 2 && b.minionsSpawned < (b.minionCap ?? 3) && s.t >= b.nextMinionAt) {
      const mType = typeof type === 'function' ? type(b) : type;
      const offsetX = b.minionsSpawned % 2 === 0 ? -28 : 28;
      if (spawnMinion(a, mType, a.x + offsetX, a.y + 22, s, helpers)) {
        b.minionsSpawned++;
      }
      b.nextMinionAt = s.t + interval;
    }
  }

  function pushCone(a, s, kind, angle, halfArc, range, damage, delay) {
    s.bossTelegraphs ??= [];
    s.bossTelegraphs.push({
      kind,
      boss: a,
      x: a.x,
      y: a.y,
      angle,
      halfArc,
      range,
      damage,
      createdAt: s.t,
      fireAt: s.t + delay,
      resolved: false
    });
  }

  function pushRing(a, s, kind, x, y, radius, damage, delay, extra = {}) {
    s.bossTelegraphs ??= [];
    s.bossTelegraphs.push({
      kind,
      boss: a,
      x,
      y,
      radius,
      damage,
      createdAt: s.t,
      fireAt: s.t + delay,
      resolved: false,
      ...extra
    });
  }

  function stepCryoMatriarch(a, s, dt, helpers) {
    const b = a.boss;
    if (b.carapaceBrokenUntil > 0 && s.t >= b.carapaceBrokenUntil) {
      b.carapaceActive = true;
    }
    const target = nearestHuman(a, s, 620, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 140) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 34 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        const angles = b.phase === 2 ? [a.angle - 0.35, a.angle + 0.35] : [a.angle];
        for (const ang of angles) {
          pushCone(a, s, 'frost-cone', ang, Math.PI / 5, 390, b.phase === 2 ? 2 : 1, 1.4);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.7 : 3.4);
      }
    }
    if (b.phase === 2 && b.minionsSpawned < b.broodCap && s.t >= b.nextMinionAt) {
      for (let i = 0; i < 2 && b.minionsSpawned < b.broodCap; i++) {
        if (spawnMinion(a, 'soldier', a.x + (i ? 24 : -24), a.y + 20, s, helpers)) {
          b.minionsSpawned++;
        }
      }
      b.nextMinionAt = s.t + 7.0;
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
    const speed = (chilled ? 20 : 33) * (helpers.mult || 1);
    const target = nearestHuman(a, s, 600, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 55) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, speed);
      if (s.t >= b.nextAttackAt) {
        s.bossTelegraphs ??= [];
        const slams = b.phase === 2
          ? [{ x: target.x, y: target.y, delay: 1.8 }, { x: a.x, y: a.y, delay: 2.3 }]
          : [{ x: target.x, y: target.y, delay: 1.8 }];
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
        b.nextAttackAt = s.t + (chilled ? 4.3 : 3.3);
      }
    }
    if (b.phase === 2 && b.minionsSpawned < b.escortCap && s.t >= b.nextMinionAt) {
      if (spawnMinion(a, 'brace-beetle', a.x - 32, a.y + 24, s, helpers)) {
        b.minionsSpawned++;
      }
      b.nextMinionAt = s.t + 7.5;
    }
  }

  function stepApexCanopyWeaver(a, s, dt, helpers) {
    const b = a.boss;
    const gateLocked = bossEncounterGateClosed(a, s) && a.hp >= a.maxHp;
    const priorityTurret = gateLocked ? null : activeTurrets(s).find(pt => Math.hypot(pt.x - a.x, pt.y - a.y) <= 580 && (!helpers.visible || helpers.visible(a, pt) || b.engaged || a.hp < a.maxHp));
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
            if (h.alive && h.hp > 0 && Math.hypot(h.x - a.x, h.y - a.y) <= 48) {
              helpers.damage?.(h, 1, 0, { kind: 'melee', x: a.x, y: a.y });
              h.webbedUntil = Math.max(h.webbedUntil || 0, s.t + 2.0);
            }
          }
          for (const pt of activeTurrets(s)) {
            if (Math.hypot(pt.x - a.x, pt.y - a.y) <= 56) {
              helpers.damage?.(pt, 8, 0, { kind: 'melee', x: a.x, y: a.y });
            }
          }
        }
        b.ambushProtected = false;
        b.nextLeapAt = s.t + (b.phase === 2 ? 2.5 : 3.4);
      }
      return;
    }

    const target = priorityTurret || nearestHuman(a, s, 580, helpers);

    if ((target || b.engaged) && s.t >= b.nextLeapAt && (b.anchors.length > 1 || priorityTurret)) {
      let dest = null;
      if (priorityTurret) {
        dest = clampAnchorPoint(priorityTurret.x, priorityTurret.y, helpers);
      }
      if (!dest) {
        b.anchorIndex = (b.anchorIndex + 1) % b.anchors.length;
        dest = b.anchors[b.anchorIndex];
      }
      b.leaping = true;
      b.leapStart = s.t;
      b.leapEnd = s.t + 0.7;
      b.landAt = s.t + 1.1;
      b.targetAnchor = dest;
      b.untargetable = true;
      b.ambushProtected = true;
      const tg = {
        kind: 'weaver-drop',
        boss: a,
        x: dest.x,
        y: dest.y,
        radius: 44,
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

    if (target) {
      b.engaged = true;
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > (target.isPowerTurret ? 28 : 95)) {
        helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, (b.phase === 2 ? 48 : 38) * (helpers.mult || 1));
      }
      if (target.isPowerTurret && d <= 36 && s.t >= (b.nextMeleeAt || 0)) {
        helpers.damage?.(target, 7, 0, { kind: 'melee', x: a.x, y: a.y });
        b.nextMeleeAt = s.t + 0.9;
      }
      if (s.t >= b.nextSnareAt) {
        const halfArc = b.phase === 2 ? Math.PI / 4 : Math.PI / 6;
        for (const h of s.humans || []) {
          if (!h.alive || h.hp <= 0) continue;
          const hd = Math.hypot(h.x - a.x, h.y - a.y);
          if (hd <= 350) {
            const ang = Math.atan2(h.y - a.y, h.x - a.x);
            if (Math.abs(Math.atan2(Math.sin(ang - a.angle), Math.cos(ang - a.angle))) <= halfArc) {
              h.webbedUntil = Math.max(h.webbedUntil || 0, s.t + 2.0);
              helpers.damage?.(h, 1, 0, { kind: 'web', x: a.x, y: a.y });
            }
          }
        }
        for (const pt of activeTurrets(s)) {
          const ptd = Math.hypot(pt.x - a.x, pt.y - a.y);
          if (ptd <= 350) {
            const ang = Math.atan2(pt.y - a.y, pt.x - a.x);
            if (Math.abs(Math.atan2(Math.sin(ang - a.angle), Math.cos(ang - a.angle))) <= halfArc) {
              helpers.damage?.(pt, 7, 0, { kind: 'web', x: a.x, y: a.y });
            }
          }
        }
        helpers.burst?.(a.x, a.y, 18, '#e3e8a8');
        b.nextSnareAt = s.t + (b.phase === 2 ? 1.85 : 2.5);
      }
    }

    if ((target || b.engaged) && b.minionsSpawned < b.spiderlingCap && s.t >= b.nextMinionAt) {
      if (spawnMinion(a, 'soldier', a.x + 20, a.y + 18, s, helpers)) {
        b.minionsSpawned++;
      }
      b.nextMinionAt = s.t + 6.0;
    }
    if (b.phase === 2 && !b.escortSpawned) {
      b.escortSpawned = true;
      spawnMinion(a, 'signal-moth', a.x - 28, a.y - 24, s, helpers);
    }
  }

  function stepChitinStalkerQueen(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 640, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 110) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, (b.phase === 2 ? 46 : 38) * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        s.bossTelegraphs ??= [];
        const len = Math.min(360, Math.max(70, d));
        const tx = Math.max(24, Math.min(1000, a.x + Math.cos(a.angle) * len));
        const ty = Math.max(46, Math.min(744, a.y + Math.sin(a.angle) * len));
        s.bossTelegraphs.push({
          kind: 'dash-ambush',
          boss: a,
          x: a.x,
          y: a.y,
          tx,
          ty,
          angle: a.angle,
          width: 28,
          damage: b.phase === 2 ? 2 : 1,
          createdAt: s.t,
          fireAt: s.t + (b.phase === 2 ? 1.25 : 1.45),
          resolved: false
        });
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.5 : 3.3);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'tether-hunter', 7.0);
  }

  function stepAbyssalLeviathan(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const slowed = (b.slowedUntil || 0) > s.t || (a.frostSlowUntil || 0) > s.t;
    const stopped = (a.stoppedUntil || 0) > s.t;
    const speed = stopped ? 0 : (slowed ? 15 : 26) * (helpers.mult || 1);
    const target = nearestHuman(a, s, 620, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 120 && speed > 0) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, speed);
      if (s.t >= b.nextAttackAt) {
        const rings = b.phase === 2
          ? [{ x: target.x, y: target.y, delay: 2.05 }, { x: Math.max(40, Math.min(984, target.x - 68)), y: target.y, delay: 2.55 }]
          : [{ x: target.x, y: target.y, delay: 2.1 }];
        for (const r of rings) {
          pushRing(a, s, 'brine-mortar', r.x, r.y, b.phase === 2 ? 60 : 54, 1, r.delay);
        }
        b.nextAttackAt = s.t + (slowed ? 5.0 : 3.9);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'siege-spitter', 14.0);
  }

  function stepSpireOvermind(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 650, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 150) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 30 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        pushRing(a, s, 'psionic-pulse', a.x, a.y, b.phase === 2 ? 270 : 220, b.phase === 2 ? 2 : 1, 1.55);
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.7 : 3.4);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'echo-decoy', 7.5);
  }

  function stepFoundryJuggernaut(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 620, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 60) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, (b.phase === 2 ? 38 : 31) * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        if (b.phase === 2) {
          pushRing(a, s, 'molten-smash', target.x, target.y, 96, 2, 1.55);
          pushRing(a, s, 'molten-smash', a.x, a.y, 96, 2, 2.05);
        } else {
          pushRing(a, s, 'molten-smash', target.x, target.y, 84, 1, 1.65);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.7 : 3.3);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'brace-beetle', 7.5);
  }

  function stepDuneDreadnought(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 660, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 150) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 30 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        const offsets = b.phase === 2 ? [-0.28, 0, 0.28] : [-0.22, 0.22];
        for (const off of offsets) {
          pushCone(a, s, 'twin-salvo', a.angle + off, Math.PI / 10, 430, b.phase === 2 ? 2 : 1, 1.35);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.5 : 3.2);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'brood-courier', 8.2);
  }

  function stepMireHydra(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    if (b.membraneActive && s.t >= (b.membraneBrokenUntil || 0) && a.hp < a.maxHp && s.t >= b.nextRegenAt) {
      a.hp = Math.min(a.maxHp, a.hp + 1);
      b.nextRegenAt = s.t + 3.0;
    }
    const target = nearestHuman(a, s, 630, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 130) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 32 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        pushRing(a, s, 'caustic-pool', target.x, target.y, 72, b.phase === 2 ? 2 : 1, 1.55);
        if (b.phase === 2) {
          pushRing(a, s, 'caustic-pool', Math.max(40, Math.min(984, target.x + 48)), target.y, 72, 2, 1.85);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.6 : 3.3);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'signal-moth', 7.0);
  }

  function stepCraterTyrant(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 620, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 70) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 34 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        pushRing(a, s, 'kinetic-ring', a.x, a.y, b.phase === 2 ? 235 : 185, b.phase === 2 ? 2 : 1, 1.55);
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.5 : 3.2);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'echo-decoy', 7.5);
  }

  function stepSkySovereign(a, s, dt, helpers) {
    const b = a.boss;
    const gateLocked = bossEncounterGateClosed(a, s) && a.hp >= a.maxHp;
    const priorityTurret = gateLocked ? null : activeTurrets(s).find(pt => Math.hypot(pt.x - a.x, pt.y - a.y) <= 640 && (!helpers.visible || helpers.visible(a, pt) || b.engaged || a.hp < a.maxHp));
    if (b.leaping) {
      const tg = (s.bossTelegraphs || []).find(t => t.boss === a && t.kind === 'aerial-dive' && !t.resolved);
      if (s.t >= b.leapEnd) b.untargetable = false;
      if (s.t >= b.landAt) {
        if (b.targetAnchor) {
          a.x = b.targetAnchor.x;
          a.y = b.targetAnchor.y;
        }
        b.leaping = false;
        b.untargetable = false;
        if (tg && !tg.resolved) {
          tg.resolved = true;
          helpers.burst?.(a.x, a.y, 44, '#7be8ff');
          for (const h of s.humans || []) {
            if (h.alive && h.hp > 0 && Math.hypot(h.x - a.x, h.y - a.y) <= tg.radius) {
              helpers.damage?.(h, tg.damage, 0, { kind: 'melee', x: a.x, y: a.y });
            }
          }
          for (const pt of activeTurrets(s)) {
            if (Math.hypot(pt.x - a.x, pt.y - a.y) <= tg.radius + 8) {
              helpers.damage?.(pt, Math.max(6, tg.damage * 4), 0, { kind: 'melee', x: a.x, y: a.y });
            }
          }
        }
        b.nextLeapAt = s.t + (b.phase === 2 ? 2.4 : 3.1);
      }
      return;
    }

    const target = priorityTurret || nearestHuman(a, s, 640, helpers);

    if ((target || b.engaged) && s.t >= (b.groundedUntil || 0) && s.t >= b.nextLeapAt && (b.anchors.length > 1 || priorityTurret)) {
      let dest = priorityTurret ? clampAnchorPoint(priorityTurret.x, priorityTurret.y, helpers) : null;
      if (!dest) {
        b.anchorIndex = (b.anchorIndex + 1) % b.anchors.length;
        dest = b.anchors[b.anchorIndex];
      }
      b.leaping = true;
      b.leapStart = s.t;
      b.leapEnd = s.t + 0.7;
      b.landAt = s.t + 1.45;
      b.targetAnchor = dest;
      b.untargetable = true;
      pushRing(a, s, 'aerial-dive', dest.x, dest.y, 48, b.phase === 2 ? 2 : 1, 1.45);
      return;
    }

    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      if (s.t >= b.nextAttackAt) {
        const angles = b.phase === 2 ? [a.angle - 0.3, a.angle + 0.3] : [a.angle];
        for (const ang of angles) {
          pushCone(a, s, 'wind-slash', ang, Math.PI / 6, 400, b.phase === 2 ? 2 : 1, 1.35);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.3 : 3.0);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'signal-moth', 7.0);
  }

  function stepAshWarden(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 630, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 80) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 33 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        pushRing(a, s, 'ash-nova', a.x, a.y, b.phase === 2 ? 210 : 165, b.phase === 2 ? 2 : 1, 1.55);
        if (b.phase === 2) {
          pushRing(a, s, 'ash-nova', target.x, target.y, 70, 2, 1.95);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.6 : 3.3);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, 'brace-beetle', 7.5);
  }

  function stepVoidHullBehemoth(a, s, dt, helpers) {
    const b = a.boss;
    refreshArmorFlag(b, s.t);
    const target = nearestHuman(a, s, 640, helpers);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 110) helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 30 * (helpers.mult || 1));
      if (s.t >= b.nextAttackAt) {
        const angles = b.phase === 2 ? [a.angle - 0.35, a.angle + 0.35] : [a.angle];
        for (const ang of angles) {
          pushCone(a, s, 'shrapnel-cone', ang, Math.PI / 5, b.phase === 2 ? 425 : 380, b.phase === 2 ? 2 : 1, 1.45);
        }
        b.nextAttackAt = s.t + (b.phase === 2 ? 2.5 : 3.2);
      }
    }
    spawnPhase2Minion(a, b, s, helpers, br => (br.minionsSpawned % 2 === 0 ? 'brace-beetle' : 'brood-courier'), 7.5);
  }

  const STEPPERS = {
    'cryo-matriarch': stepCryoMatriarch,
    'magma-colossus': stepMagmaColossus,
    'apex-canopy-weaver': stepApexCanopyWeaver,
    'chitin-stalker-queen': stepChitinStalkerQueen,
    'abyssal-leviathan': stepAbyssalLeviathan,
    'spire-overmind': stepSpireOvermind,
    'foundry-juggernaut': stepFoundryJuggernaut,
    'dune-dreadnought': stepDuneDreadnought,
    'mire-hydra': stepMireHydra,
    'crater-tyrant': stepCraterTyrant,
    'sky-sovereign': stepSkySovereign,
    'ash-warden': stepAshWarden,
    'void-hull-behemoth': stepVoidHullBehemoth
  };

  const CONE_COLORS = {
    'frost-cone': { burst: '#96f0ff', atkKind: 'frost', cool: true },
    'twin-salvo': { burst: '#ffb366', atkKind: 'projectile', cool: false },
    'wind-slash': { burst: '#88f2ff', atkKind: 'wind', cool: false },
    'shrapnel-cone': { burst: '#d4b483', atkKind: 'shrapnel', cool: false }
  };

  const RING_COLORS = {
    'lava-slam': { burst: '#ff6a2b', atkKind: 'lava', cool: false },
    'brine-mortar': { burst: '#42d4c8', atkKind: 'brine', cool: true },
    'psionic-pulse': { burst: '#c87aff', atkKind: 'melee', cool: false },
    'molten-smash': { burst: '#ff8a3d', atkKind: 'lava', cool: false },
    'caustic-pool': { burst: '#b4f056', atkKind: 'acid', cool: false },
    'kinetic-ring': { burst: '#d6dce6', atkKind: 'kinetic', cool: false },
    'ash-nova': { burst: '#ff7040', atkKind: 'fire', cool: false }
  };

  function resolveTelegraphs(s, helpers) {
    if (!s.bossTelegraphs?.length) return;
    for (const tg of s.bossTelegraphs) {
      if (tg.resolved) continue;
      if (tg.kind === 'aerial-dive' && !tg.boss?.boss?.leaping) {
        tg.resolved = true;
        continue;
      }
      if (tg.kind === 'lava-slam') checkCryoDomeQuench(tg, s);
      if (tg.resolved || s.t < tg.fireAt) continue;

      tg.resolved = true;
      const cone = CONE_COLORS[tg.kind];
      if (cone) {
        helpers.burst?.(tg.x, tg.y, 26, cone.burst);
        for (const h of s.humans || []) {
          if (!h.alive || h.hp <= 0) continue;
          const d = Math.hypot(h.x - tg.x, h.y - tg.y);
          if (d <= tg.range) {
            const ang = Math.atan2(h.y - tg.y, h.x - tg.x);
            if (Math.abs(Math.atan2(Math.sin(ang - tg.angle), Math.cos(ang - tg.angle))) <= tg.halfArc) {
              helpers.damage?.(h, tg.damage, 0, { kind: cone.atkKind, x: tg.x, y: tg.y });
              if (cone.cool) h.cooledUntil = Math.max(h.cooledUntil || 0, s.t + 1.5);
            }
          }
        }
        for (const pt of activeTurrets(s)) {
          const d = Math.hypot(pt.x - tg.x, pt.y - tg.y);
          if (d <= tg.range + 10) {
            const ang = Math.atan2(pt.y - tg.y, pt.x - tg.x);
            if (Math.abs(Math.atan2(Math.sin(ang - tg.angle), Math.cos(ang - tg.angle))) <= tg.halfArc + 0.12) {
              helpers.damage?.(pt, Math.max(4, tg.damage * 4), 0, { kind: cone.atkKind, x: tg.x, y: tg.y });
            }
          }
        }
        continue;
      }

      const ring = RING_COLORS[tg.kind];
      if (ring && !tg.quenched) {
        helpers.burst?.(tg.x, tg.y, tg.radius, ring.burst);
        for (const h of s.humans || []) {
          if (h.alive && h.hp > 0 && Math.hypot(h.x - tg.x, h.y - tg.y) <= tg.radius) {
            helpers.damage?.(h, tg.damage, 0, { kind: ring.atkKind, x: tg.x, y: tg.y });
            if (ring.cool) h.cooledUntil = Math.max(h.cooledUntil || 0, s.t + 1.5);
          }
        }
        for (const pt of activeTurrets(s)) {
          if (Math.hypot(pt.x - tg.x, pt.y - tg.y) <= tg.radius + 10) {
            helpers.damage?.(pt, Math.max(4, tg.damage * 4), 0, { kind: ring.atkKind, x: tg.x, y: tg.y });
          }
        }
        continue;
      }

      if (tg.kind === 'dash-ambush' && tg.boss?.alive) {
        const a = tg.boss;
        const dx = tg.tx - a.x;
        const dy = tg.ty - a.y;
        const len = Math.hypot(dx, dy);
        let landX = a.x;
        let landY = a.y;
        const steps = Math.ceil(len / 8);
        for (let i = 1; i <= steps; i++) {
          const px = a.x + (dx * i) / Math.max(1, steps);
          const py = a.y + (dy * i) / Math.max(1, steps);
          if (helpers.blocked?.(px, py)) break;
          landX = px;
          landY = py;
        }
        const sx = a.x;
        const sy = a.y;
        a.x = landX;
        a.y = landY;
        helpers.burst?.(landX, landY, 24, '#e07aff');
        for (const h of s.humans || []) {
          if (!h.alive || h.hp <= 0) continue;
          const segLen = Math.hypot(landX - sx, landY - sy);
          let distToDash = Math.hypot(h.x - landX, h.y - landY);
          if (segLen > 1e-6) {
            const proj = Math.max(0, Math.min(1, ((h.x - sx) * (landX - sx) + (h.y - sy) * (landY - sy)) / (segLen * segLen)));
            distToDash = Math.hypot(h.x - (sx + (landX - sx) * proj), h.y - (sy + (landY - sy) * proj));
          }
          if (distToDash <= tg.width) {
            helpers.damage?.(h, tg.damage, 0, { kind: 'melee', x: landX, y: landY });
          }
        }
        for (const pt of activeTurrets(s)) {
          const segLen = Math.hypot(landX - sx, landY - sy);
          let distToDash = Math.hypot(pt.x - landX, pt.y - landY);
          if (segLen > 1e-6) {
            const proj = Math.max(0, Math.min(1, ((pt.x - sx) * (landX - sx) + (pt.y - sy) * (landY - sy)) / (segLen * segLen)));
            distToDash = Math.hypot(pt.x - (sx + (landX - sx) * proj), pt.y - (sy + (landY - sy) * proj));
          }
          if (distToDash <= tg.width + 10) {
            helpers.damage?.(pt, Math.max(5, tg.damage * 5), 0, { kind: 'melee', x: landX, y: landY });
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
        if (!['cryo-matriarch', 'magma-colossus', 'apex-canopy-weaver'].includes(b.kind)) {
          b.nextMinionAt = Math.min(b.nextMinionAt, s.t);
        }
        helpers.burst?.(a.x, a.y, 32, '#ffd666');
      }
      STEPPERS[b.kind]?.(a, s, dt, helpers);
    }
  }

  function drawBoss(ctx, a, s) {
    if (!ctx || !a?.boss) return;
    if (window.TriumphBossPixelArt?.drawBoss?.(ctx, a, s)) return;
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
    } else if (b.kind === 'chitin-stalker-queen') {
      ctx.fillStyle = '#492d59';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t < b.carapaceBrokenUntil ? '#ff7d5c' : '#b77aff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, -10);
      ctx.lineTo(24, -14);
      ctx.moveTo(10, 10);
      ctx.lineTo(24, 14);
      ctx.stroke();
    } else if (b.kind === 'abyssal-leviathan') {
      ctx.fillStyle = '#1f5e6e';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 25, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t < b.shellBrokenUntil ? '#ffb469' : '#58f0e2';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 23, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
      ctx.fillStyle = '#99fff3';
      ctx.fillRect(12, -5, 10, 10);
    } else if (b.kind === 'spire-overmind') {
      ctx.fillStyle = '#533b7a';
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t < b.barrierBrokenUntil ? '#ff6984' : '#d28aff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd97a';
      ctx.fillRect(6, -4, 8, 8);
    } else if (b.kind === 'foundry-juggernaut') {
      ctx.fillStyle = '#594236';
      ctx.fillRect(-20, -18, 40, 36);
      ctx.fillStyle = t < b.armorBrokenUntil ? '#ff6a42' : '#9aa3b2';
      ctx.fillRect(-14, -12, 28, 24);
      ctx.fillStyle = '#ff9d3b';
      ctx.fillRect(10, -6, 12, 12);
    } else if (b.kind === 'dune-dreadnought') {
      ctx.fillStyle = '#735b38';
      ctx.beginPath();
      ctx.ellipse(0, 0, 23, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t < b.armorBrokenUntil ? '#ff7c52' : '#d4b468';
      ctx.fillRect(4, -12, 18, 6);
      ctx.fillRect(4, 6, 18, 6);
    } else if (b.kind === 'mire-hydra') {
      ctx.fillStyle = '#3d6336';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t < b.membraneBrokenUntil ? '#ff9466' : '#a7f24b';
      ctx.fillRect(8, -11, 12, 5);
      ctx.fillRect(10, -2, 14, 5);
      ctx.fillRect(8, 7, 12, 5);
    } else if (b.kind === 'crater-tyrant') {
      ctx.fillStyle = '#5c6370';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t < b.carapaceBrokenUntil ? '#ff8559' : '#c7d2e6';
      ctx.lineWidth = 3;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.fillStyle = '#8ef5ff';
      ctx.fillRect(10, -4, 9, 8);
    } else if (b.kind === 'sky-sovereign') {
      ctx.fillStyle = '#3a6f8c';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-14, -22);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-14, 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = t < (b.exposedUntil || 0) ? '#ffaa5c' : '#a8f8ff';
      ctx.fillRect(4, -4, 12, 8);
    } else if (b.kind === 'ash-warden') {
      ctx.fillStyle = '#4a3530';
      ctx.beginPath();
      ctx.ellipse(0, 0, 23, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t < b.carapaceBrokenUntil ? '#ffd366' : '#ff6a33';
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = '#ffb870';
      ctx.fillRect(10, -5, 10, 10);
    } else if (b.kind === 'void-hull-behemoth') {
      ctx.fillStyle = '#434b5c';
      ctx.fillRect(-22, -18, 44, 36);
      ctx.strokeStyle = t < b.armorBrokenUntil ? '#ff7c4d' : '#a6b8d4';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-22, -18, 44, 36);
      ctx.fillStyle = '#e0a958';
      ctx.fillRect(12, -7, 11, 14);
    }

    ctx.restore();
  }

  const CONE_STYLES = {
    'frost-cone': { fill: '#73e5ff', stroke: '#b4f6ff' },
    'twin-salvo': { fill: '#ffb366', stroke: '#ffe0a3' },
    'wind-slash': { fill: '#88f2ff', stroke: '#d6fcff' },
    'shrapnel-cone': { fill: '#d4b483', stroke: '#ffe09c' }
  };

  const RING_STYLES = {
    'lava-slam': { fill: '#ff5522', stroke: '#ffae42' },
    'brine-mortar': { fill: '#2ac7ba', stroke: '#8efaf0' },
    'psionic-pulse': { fill: '#b85eff', stroke: '#e3b8ff' },
    'molten-smash': { fill: '#ff702b', stroke: '#ffc670' },
    'caustic-pool': { fill: '#9fe03d', stroke: '#d9ff8c' },
    'kinetic-ring': { fill: '#9eb2cc', stroke: '#e1edff' },
    'aerial-dive': { fill: '#57d4ff', stroke: '#b8f3ff' },
    'ash-nova': { fill: '#ff5c33', stroke: '#ffb87a' }
  };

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
      const cone = CONE_STYLES[tg.kind];
      if (cone) {
        ctx.fillStyle = cone.fill;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(tg.x, Math.max(38, tg.y));
        ctx.arc(tg.x, Math.max(38, tg.y), tg.range, tg.angle - tg.halfArc, tg.angle + tg.halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = cone.stroke;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
        continue;
      }

      const ring = RING_STYLES[tg.kind];
      if (ring) {
        const cy = Math.max(38 + tg.radius, tg.y);
        ctx.fillStyle = tg.quenched ? '#75ecff' : ring.fill;
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.arc(tg.x, cy, tg.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = tg.quenched ? '#9ef5ff' : ring.stroke;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tg.x, cy, Math.max(6, tg.radius * frac), 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }

      if (tg.kind === 'weaver-drop') {
        ctx.strokeStyle = tg.revealed ? '#70ffbd' : '#ffbe3d';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(tg.x, Math.max(38 + tg.radius, tg.y), tg.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (tg.kind === 'dash-ambush') {
        ctx.strokeStyle = '#e07aff';
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = tg.width || 24;
        ctx.beginPath();
        ctx.moveTo(tg.x, Math.max(38, tg.y));
        ctx.lineTo(tg.tx, Math.max(38, tg.ty));
        ctx.stroke();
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
    const portrait = view?.loadImage ? view.loadImage(`assets/menu/bosses/${boss.type}.png`) : null;
    if (portrait && portrait.complete && portrait.naturalWidth > 0) {
      const pw = 56;
      const ph = 32;
      const px = x - pw - 8;
      const py = 38;
      ctx.fillStyle = '#12181df0';
      ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(portrait, px, py, pw, ph);
      ctx.strokeStyle = boss.boss.phase === 2 ? '#ff5e4d' : '#e5bd60';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, pw, ph);
    }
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
