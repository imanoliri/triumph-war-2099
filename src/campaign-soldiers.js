'use strict';
// 3 new campaign soldiers + M2 Veteran Mk-II auto-plus-manual special abilities.
window.TriumphCampaignSoldiers = (() => {
  const NEW_TYPES = Object.freeze([
    'field-medic',
    'flamethrower-trooper',
    'jetpack-infantry'
  ]);
  const NEW_SET = new Set(NEW_TYPES);

  const VEHICLE_HEAVY_CAPS = Object.freeze({
    tank: 8,
    robot: 7,
    'convoy-crawler': 6,
    'heavy-trooper': 3
  });

  const ABILITY_SPECS = Object.freeze({
    'snow-sniper': { id: 'piercing-cryo-rail', name: 'Piercing Cryo-Rail', cooldown: 7 },
    'winter-gunner': { id: 'frost-suppression', name: 'Frost Suppression', cooldown: 6 },
    'demolition-trooper': { id: 'cluster-magma', name: 'Cluster Magma', cooldown: 8 },
    'cooling-trooper': { id: 'cryo-dome', name: 'Cryo-Dome', cooldown: 8 },
    recon: { id: 'flare-decoy', name: 'Flare & Decoy', cooldown: 7 },
    'field-medic': { id: 'overcharge-shield', name: 'Overcharge Bio-Shield', cooldown: 8 },
    'corner-ambusher': { id: 'instant-setup', name: 'Instant Setup', cooldown: 6 },
    'flamethrower-trooper': { id: 'thermite-surge', name: 'Thermite Surge', cooldown: 7 },
    'jetpack-infantry': { id: 'overboost-leap', name: 'Overboost Leap', cooldown: 5 }
  });

  const isNewType = u => Boolean(u && NEW_SET.has(u.type));
  const isLeaping = u => Boolean(u?.jetpack?.leap);
  const isFireImmune = u => u?.type === 'flamethrower-trooper';

  function initialize(u) {
    if (!u || !NEW_SET.has(u.type)) return;
    if (u.type === 'field-medic') {
      u.hp = 1;
      u.medic = { radius: 60, interval: 4.0, nextPulseAt: 0 };
    } else if (u.type === 'flamethrower-trooper') {
      u.hp = 1;
      u.flamer = {
        start: null,
        readyAt: 0,
        nextPulse: 0,
        range: 145,
        halfArc: Math.PI / 8,
        fire: 1.2,
        cool: 1.8,
        pulse: 0.35
      };
    } else if (u.type === 'jetpack-infantry') {
      u.hp = 1;
      u.jetpack = {
        range: 160,
        leapRange: 120,
        cooldown: 4.0,
        readyAt: 0,
        leap: null
      };
    }
  }

  function promoteVeteran(u, s) {
    if (!u || u.team !== 'human') return false;
    const spec = ABILITY_SPECS[u.type] || {
      id: 'tactical-surge',
      name: 'Tactical Surge',
      cooldown: 7
    };
    u.veteran = true;
    u.ability = {
      id: spec.id,
      name: spec.name,
      cooldown: spec.cooldown,
      readyAt: s?.t || 0,
      activeUntil: 0
    };
    return true;
  }

  function absorbBioShield(u, n) {
    if (!u || !u.bioShield || n <= 0) return n;
    u.bioShield = false;
    return 0;
  }

  function humanSpeedMultiplier(u, t = 0) {
    if (!u) return 1;
    let m = 1;
    if (u.type === 'jetpack-infantry') m *= 40 / 36;
    if ((u.tetheredUntil || 0) > t && (!u.tetheredBy || u.tetheredBy.alive)) m *= 0.45;
    if ((u.webbedUntil || 0) > t) m *= 0.6;
    return m;
  }

  function alienSpeedMultiplier(a, t = 0, cryoDomes) {
    if (!a) return 1;
    let m = 1;
    if ((a.rallyBoostUntil || 0) > t) m *= 1.35;
    if ((a.frostSlowUntil || 0) > t) m *= 0.6;
    if (cryoDomes?.length) {
      for (const d of cryoDomes) {
        if (d.until > t && Math.hypot(a.x - d.x, a.y - d.y) <= d.radius) {
          m *= 0.65;
          break;
        }
      }
    }
    return m;
  }

  function clearLine(a, b, blocked, props = []) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.ceil(d);
    for (let i = 0; i <= steps; i++) {
      const f = steps ? i / steps : 0;
      const x = a.x + (b.x - a.x) * f;
      const y = a.y + (b.y - a.y) * f;
      if (blocked?.(x, y)) return false;
      if (props?.some(p => p.hp > 0 && x >= p.left && x < p.left + p.w && y >= p.top && y < p.top + p.h)) {
        return false;
      }
    }
    return true;
  }

  function sprayFlamer(u, s, services = {}) {
    const q = u?.flamer;
    if (!q || !s) return false;
    if (s.t < q.readyAt - 1e-9) return false;
    if (q.start !== null && s.t >= q.start + q.fire - 1e-9) {
      q.readyAt = q.start + q.fire + q.cool;
      q.start = null;
      return false;
    }
    if (s.t < q.nextPulse - 1e-9) return false;
    if (q.start === null) q.start = s.t;
    q.nextPulse = s.t + q.pulse;

    const targets = [...new Set([...(s.aliens || []), ...(s.nests || [])])];
    for (const a of targets) {
      if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm' || a.boss?.untargetable) continue;
      const d = Math.hypot(a.x - u.x, a.y - u.y);
      if (d > q.range + 1e-9) continue;
      const ang = Math.atan2(a.y - u.y, a.x - u.x);
      if (Math.abs(Math.atan2(Math.sin(ang - u.angle), Math.cos(ang - u.angle))) > q.halfArc + 1e-9) continue;
      if (services.visible && !services.visible(u, a)) continue;
      if (!clearLine(u, a, services.blocked, s.props)) continue;
      if (s.nests?.includes(a)) {
        a.hp -= 1;
        services.emitAcousticEvent?.(a, 280);
        if (a.hp <= 0) {
          services.burst?.(a.x, a.y, 40);
          if (u.id) s.score[u.id - 1] += 100;
        }
      } else {
        services.damage?.(a, 1, u.id);
      }
    }

    s.flameCones ??= [];
    s.flameCones.push({
      x: u.x,
      y: u.y,
      angle: u.angle,
      range: q.range,
      halfArc: q.halfArc,
      until: s.t + 0.2
    });
    services.emitAcousticEvent?.(u, 280);
    return true;
  }

  function fireSmg(u, s, services = {}) {
    if (!u || u.type !== 'jetpack-infantry' || !s) return false;
    if (u.jetpack?.leap) return false;
    for (const offset of [-0.04, 0.04]) {
      const ang = u.angle + offset;
      s.bullets.push({
        x: u.x + Math.cos(ang) * 10,
        y: u.y + Math.sin(ang) * 10,
        dx: Math.cos(ang),
        dy: Math.sin(ang),
        team: 'human',
        owner: u.id,
        life: 150 / 290,
        speed: 290,
        damage: 1,
        plasma: false
      });
    }
    u.cool = 0.32;
    services.emitAcousticEvent?.(u, 280);
    return true;
  }

  function clampPoint(x, y) {
    return {
      x: Math.max(12, Math.min(1012, x)),
      y: Math.max(38, Math.min(752, y))
    };
  }

  function tryJetpackLeap(u, goal, s, helpers = {}, maxRange = 120, isOverboost = false) {
    if (!u?.alive || !u.jetpack || u.jetpack.leap) return false;
    if (!isOverboost && s.t < u.jetpack.readyAt - 1e-9) return false;
    const blocked = helpers.blocked || (() => false);
    const gx = goal?.x ?? u.x + Math.cos(u.angle || 0) * maxRange;
    const gy = goal?.y ?? u.y + Math.sin(u.angle || 0) * maxRange;
    const dx = gx - u.x;
    const dy = gy - u.y;
    const d = Math.hypot(dx, dy);
    const angle = d > 1e-6 ? Math.atan2(dy, dx) : u.angle || 0;
    const targetDist = d > 1e-6 ? Math.min(maxRange, d) : maxRange;

    let landing = null;
    for (let distTry = targetDist; distTry >= 24; distTry -= 8) {
      const cand = clampPoint(u.x + Math.cos(angle) * distTry, u.y + Math.sin(angle) * distTry);
      if (!blocked(cand.x, cand.y)) {
        landing = cand;
        break;
      }
    }
    if (!landing) return false;

    u.angle = Math.atan2(landing.y - u.y, landing.x - u.x);
    u.jetpack.leap = {
      from: { x: u.x, y: u.y },
      to: landing,
      start: s.t,
      duration: 0.24,
      overboost: isOverboost
    };
    if (!isOverboost) {
      u.jetpack.readyAt = s.t + u.jetpack.cooldown;
    }
    return true;
  }

  function nearestHostile(u, s, maxRange = 480, helpers = {}) {
    let best = null;
    let bestDist = maxRange;
    const list = [...(s.aliens || []), ...(s.nests || [])];
    for (const a of list) {
      if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm' || a.boss?.untargetable) continue;
      const d = Math.hypot(a.x - u.x, a.y - u.y);
      if (d <= bestDist && (!helpers.visible || helpers.visible(u, a))) {
        best = a;
        bestDist = d;
      }
    }
    return best;
  }

  function runMedicAura(u, s) {
    const m = u.medic;
    if (!m || s.t < m.nextPulseAt - 1e-9) return;
    m.nextPulseAt = s.t + m.interval;
    s.medicPulses ??= [];
    s.medicPulses.push({ x: u.x, y: u.y, radius: m.radius, until: s.t + 0.45 });

    for (const ally of s.humans || []) {
      if (!ally.alive || ally.hp <= 0 || ally.team !== 'human') continue;
      if (Math.hypot(ally.x - u.x, ally.y - u.y) > m.radius) continue;
      const cap = VEHICLE_HEAVY_CAPS[ally.type];
      if (cap) {
        if (ally.hp < cap) ally.hp = Math.min(cap, ally.hp + 1);
      } else {
        ally.bioShield = true;
      }
    }
  }

  function activateAbility(u, s, helpers = {}, explicitTarget = null) {
    if (!u?.alive || !u.veteran || !u.ability) return false;
    const ab = u.ability;
    if (s.t < ab.readyAt - 1e-9) return false;
    const target = explicitTarget || u.focusTarget || u.ai?.target || nearestHostile(u, s, 480, helpers);

    if (ab.id === 'piercing-cryo-rail') {
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = ang;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      let maxLen = 480;
      for (let d = 8; d <= 480; d += 4) {
        if (helpers.blocked?.(u.x + c * d, u.y + sn * d)) {
          maxLen = d - 4;
          break;
        }
      }
      const attack = { kind: 'projectile', dx: c, dy: sn, pierce: true, cryoRail: true, cryo: true };
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm') continue;
        const dx = a.x - u.x;
        const dy = a.y - u.y;
        const along = dx * c + dy * sn;
        const across = Math.abs(-dx * sn + dy * c);
        const r = s.nests?.includes(a) ? 26 : a.boss ? 22 : a.type === 'queen' ? 17 : 10;
        if (along >= 0 && along <= maxLen && across <= r + 4) {
          if (s.nests?.includes(a)) {
            a.hp -= 8;
            if (a.hp <= 0) helpers.burst?.(a.x, a.y, 40);
          } else {
            helpers.damage?.(a, 8, u.id, attack);
          }
        }
      }
      s.railBeams ??= [];
      s.railBeams.push({ x1: u.x, y1: u.y, x2: u.x + c * maxLen, y2: u.y + sn * maxLen, until: s.t + 0.28 });
    } else if (ab.id === 'frost-suppression') {
      const base = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = base;
      for (const off of [-0.30, -0.15, 0, 0.15, 0.30]) {
        const ang = base + off;
        s.bullets.push({
          x: u.x + Math.cos(ang) * 10,
          y: u.y + Math.sin(ang) * 10,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          team: 'human',
          owner: u.id,
          life: 280 / 290,
          speed: 290,
          damage: 1,
          frostSlow: true
        });
      }
    } else if (ab.id === 'cluster-magma') {
      const cx = target ? target.x : u.x + Math.cos(u.angle || 0) * 120;
      const cy = target ? target.y : u.y + Math.sin(u.angle || 0) * 120;
      const points = [
        { x: cx, y: cy },
        { x: cx - 32, y: cy + 20 },
        { x: cx + 32, y: cy - 20 }
      ];
      for (const pt of points) {
        helpers.burst?.(pt.x, pt.y, 42, '#ff8d3b');
        for (const a of [...(s.aliens || [])]) {
          if (a.alive && a.hp > 0 && Math.hypot(a.x - pt.x, a.y - pt.y) <= 44) {
            helpers.damage?.(a, 3, u.id, { kind: 'cluster', clusterCharge: true, armorCrack: true, x: pt.x, y: pt.y });
          }
        }
        for (const n of s.nests || []) {
          if (n.hp > 0 && Math.hypot(n.x - pt.x, n.y - pt.y) <= 44) n.hp -= 3;
        }
      }
    } else if (ab.id === 'cryo-dome') {
      const slam = (s.bossTelegraphs || []).find(tg => tg.kind === 'lava-slam' && !tg.quenched && Math.hypot(tg.x - u.x, tg.y - u.y) <= 220);
      const dx = slam ? slam.x : target && Math.hypot(target.x - u.x, target.y - u.y) <= 160 ? target.x : u.x;
      const dy = slam ? slam.y : target && Math.hypot(target.x - u.x, target.y - u.y) <= 160 ? target.y : u.y;
      s.cryoDomes ??= [];
      s.cryoDomes.push({ x: dx, y: dy, radius: 70, until: s.t + 4.0, owner: u.id });
    } else if (ab.id === 'flare-decoy') {
      const drop = (s.bossTelegraphs || []).find(tg => tg.kind === 'weaver-drop' && !tg.resolved && Math.hypot(tg.x - u.x, tg.y - u.y) <= 260);
      const fx = drop ? drop.x : target ? target.x : u.x + Math.cos(u.angle || 0) * 90;
      const fy = drop ? drop.y : target ? target.y : u.y + Math.sin(u.angle || 0) * 90;
      s.revealFlares ??= [];
      s.revealFlares.push({ x: fx, y: fy, radius: 160, until: s.t + 5.0, owner: u.id });
      helpers.burst?.(fx, fy, 36, '#9eff8a');
    } else if (ab.id === 'overcharge-shield') {
      s.medicPulses ??= [];
      s.medicPulses.push({ x: u.x, y: u.y, radius: 100, until: s.t + 0.55 });
      for (const ally of s.humans || []) {
        if (!ally.alive || ally.hp <= 0 || ally.team !== 'human') continue;
        if (Math.hypot(ally.x - u.x, ally.y - u.y) > 100) continue;
        const cap = VEHICLE_HEAVY_CAPS[ally.type];
        if (cap) ally.hp = Math.min(cap, ally.hp + 1);
        else ally.bioShield = true;
      }
    } else if (ab.id === 'instant-setup') {
      if (u.ambusher) {
        u.ambusher.prepareAt = 0;
        u.ambusher.stationarySince = s.t - 2;
        u.ambusher.rounds = 0;
      }
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
      for (let i = 0; i < 4; i++) {
        const offset = (i - 1.5) * 0.03;
        const a = u.angle + offset;
        s.bullets.push({
          x: u.x + Math.cos(a) * (10 + i * 3),
          y: u.y + Math.sin(a) * (10 + i * 3),
          dx: Math.cos(a),
          dy: Math.sin(a),
          team: 'human',
          owner: u.id,
          life: 110 / 290,
          speed: 290,
          damage: 1,
          ambusher: true
        });
      }
    } else if (ab.id === 'thermite-surge') {
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
      const halfArc = Math.PI / 6;
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm') continue;
        if (Math.hypot(a.x - u.x, a.y - u.y) > 180) continue;
        const dAng = Math.atan2(a.y - u.y, a.x - u.x);
        if (Math.abs(Math.atan2(Math.sin(dAng - u.angle), Math.cos(dAng - u.angle))) > halfArc) continue;
        if (s.nests?.includes(a)) a.hp -= 3;
        else helpers.damage?.(a, 3, u.id, { kind: 'thermite', x: u.x, y: u.y });
      }
      s.flameCones ??= [];
      s.flameCones.push({
        x: u.x,
        y: u.y,
        angle: u.angle,
        range: 180,
        halfArc,
        thermite: true,
        until: s.t + 0.3
      });
    } else if (ab.id === 'overboost-leap') {
      const goal = target || {
        x: u.x + Math.cos(u.angle || 0) * 140,
        y: u.y + Math.sin(u.angle || 0) * 140
      };
      if (!tryJetpackLeap(u, goal, s, helpers, 140, true)) {
        // Fallback radial landing shockwave in place if completely boxed in
        helpers.burst?.(u.x, u.y, 36, '#7ce8ff');
        for (const a of [...(s.aliens || [])]) {
          if (a.alive && a.hp > 0 && Math.hypot(a.x - u.x, a.y - u.y) <= 36) {
            helpers.damage?.(a, 2, u.id);
            a.stoppedUntil = Math.max(a.stoppedUntil || 0, s.t + 1.5);
          }
        }
      }
    } else {
      helpers.burst?.(u.x, u.y, 20, '#ffd85a');
    }

    ab.readyAt = s.t + ab.cooldown;
    ab.activeUntil = s.t + 0.4;
    return true;
  }

  function shouldAutoTrigger(u, s, helpers) {
    const ab = u.ability;
    if (!ab || s.t < ab.readyAt - 1e-9) return null;
    if (ab.id === 'overcharge-shield') {
      const need = (s.humans || []).some(
        h => h.alive && h.hp > 0 && !VEHICLE_HEAVY_CAPS[h.type] && !h.bioShield && Math.hypot(h.x - u.x, h.y - u.y) <= 100
      );
      return need ? u : null;
    }
    if (ab.id === 'cryo-dome') {
      const slam = (s.bossTelegraphs || []).find(tg => tg.kind === 'lava-slam' && !tg.quenched && Math.hypot(tg.x - u.x, tg.y - u.y) <= 220);
      if (slam) return slam;
    }
    if (ab.id === 'flare-decoy') {
      const drop = (s.bossTelegraphs || []).find(tg => tg.kind === 'weaver-drop' && !tg.resolved && Math.hypot(tg.x - u.x, tg.y - u.y) <= 260);
      if (drop) return drop;
    }
    const maxRange = ab.id === 'piercing-cryo-rail' ? 480
      : ab.id === 'frost-suppression' ? 280
      : ab.id === 'cluster-magma' ? 220
      : ab.id === 'thermite-surge' ? 180
      : ab.id === 'instant-setup' ? 140
      : ab.id === 'overboost-leap' ? 140
      : 180;
    return nearestHostile(u, s, maxRange, helpers);
  }

  function triggerManual(selectedUnits, s, helpers = {}) {
    if (!s || s.mode !== 'playing') return false;
    const units = Array.isArray(selectedUnits) ? selectedUnits : [...(selectedUnits || [])];
    let fired = false;
    for (const u of units) {
      if (!u?.alive || !u.veteran || !u.ability) continue;
      if (activateAbility(u, s, helpers)) fired = true;
    }
    return fired;
  }

  function step(s, dt, helpers = {}) {
    if (!s || dt <= 0) return;

    if (s.cryoDomes?.length) s.cryoDomes = s.cryoDomes.filter(d => d.until > s.t);
    if (s.revealFlares?.length) s.revealFlares = s.revealFlares.filter(f => f.until > s.t);
    if (s.medicPulses?.length) s.medicPulses = s.medicPulses.filter(p => p.until > s.t);
    if (s.flameCones?.length) s.flameCones = s.flameCones.filter(c => c.until > s.t);
    if (s.railBeams?.length) s.railBeams = s.railBeams.filter(b => b.until > s.t);

    for (const u of s.humans || []) {
      if (!u.alive || u.hp <= 0) continue;

      if (u.flamer) {
        const q = u.flamer;
        if (q.start !== null && s.t >= q.start + q.fire - 1e-9) {
          q.readyAt = q.start + q.fire + q.cool;
          q.start = null;
        }
      }

      if (u.medic) {
        runMedicAura(u, s);
      }

      if (u.jetpack) {
        const leap = u.jetpack.leap;
        if (leap) {
          const f = Math.min(1, Math.max(0, (s.t - leap.start) / leap.duration));
          u.x = leap.from.x + (leap.to.x - leap.from.x) * f;
          u.y = leap.from.y + (leap.to.y - leap.from.y) * f;
          u.movingUntil = s.t + 0.1;
          if (f >= 1) {
            u.x = leap.to.x;
            u.y = leap.to.y;
            u.jetpack.leap = null;
            if (leap.overboost) {
              helpers.burst?.(u.x, u.y, 36, '#7ce8ff');
              for (const a of [...(s.aliens || [])]) {
                if (a.alive && a.hp > 0 && Math.hypot(a.x - u.x, a.y - u.y) <= 36) {
                  helpers.damage?.(a, 2, u.id);
                  a.stoppedUntil = Math.max(a.stoppedUntil || 0, s.t + 1.5);
                }
              }
            }
          }
          continue;
        }
        const goal = u.attackMove || u.useOrder || u.focusTarget;
        if (goal && s.t >= u.jetpack.readyAt - 1e-9 && Math.hypot(goal.x - u.x, goal.y - u.y) > 20) {
          const ang = Math.atan2(goal.y - u.y, goal.x - u.x);
          const probeX = u.x + Math.cos(ang) * 14;
          const probeY = u.y + Math.sin(ang) * 14;
          if (helpers.blocked?.(probeX, probeY)) {
            tryJetpackLeap(u, goal, s, helpers, u.jetpack.leapRange, false);
          }
        }
      }

      if (u.veteran && u.ability && s.t >= u.ability.readyAt - 1e-9) {
        const autoTarget = shouldAutoTrigger(u, s, helpers);
        if (autoTarget) {
          activateAbility(u, s, helpers, autoTarget === u ? null : autoTarget);
        }
      }
    }
  }

  function drawFx(ctx, s) {
    if (!ctx || !s) return;
    const hasDomes = Boolean(s.cryoDomes?.length);
    const hasFlares = Boolean(s.revealFlares?.length);
    const hasMedic = Boolean(s.medicPulses?.length);
    const hasFlames = Boolean(s.flameCones?.length);
    const hasBeams = Boolean(s.railBeams?.length);
    if (!hasDomes && !hasFlares && !hasMedic && !hasFlames && !hasBeams) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, 1024, 732);
    ctx.clip();

    if (hasDomes) {
      for (const d of s.cryoDomes) {
        ctx.fillStyle = '#73e5ff';
        ctx.globalAlpha = 0.16;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9cf5ff';
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    if (hasFlares) {
      for (const f of s.revealFlares) {
        ctx.strokeStyle = '#a3ff7a';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#d4ffb3';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (hasMedic) {
      for (const p of s.medicPulses) {
        ctx.strokeStyle = '#6effb8';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (hasFlames) {
      for (const c of s.flameCones) {
        ctx.fillStyle = c.thermite ? '#fff08a' : '#ff8a33';
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.arc(c.x, c.y, c.range, c.angle - c.halfArc, c.angle + c.halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = c.thermite ? '#ff5e2b' : '#ffc966';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    if (hasBeams) {
      for (const b of s.railBeams) {
        ctx.strokeStyle = '#66f3ff';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(b.x1, Math.max(38, b.y1));
        ctx.lineTo(b.x2, Math.max(38, b.y2));
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function range(u) {
    if (!u) return 245;
    if (u.type === 'field-medic') return 175;
    if (u.type === 'flamethrower-trooper') return 145;
    if (u.type === 'jetpack-infantry') return 160;
    return 245;
  }

  function hasFiringLane(u, target, s, blocked) {
    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const c = Math.cos(u.angle);
    const sn = Math.sin(u.angle);
    const along = dx * c + dy * sn;
    const across = dx * sn - dy * c;
    const r = s.nests?.includes(target) ? 26 : target.boss ? 22 : target.type === 'queen' || target.type === 'tank' ? 17 : 8;
    const reach = range(u);
    if (u.type === 'flamethrower-trooper') {
      const ang = Math.atan2(dy, dx);
      return Math.hypot(dx, dy) <= reach + 1e-9 &&
        Math.abs(Math.atan2(Math.sin(ang - u.angle), Math.cos(ang - u.angle))) <= Math.PI / 8 + 1e-9 &&
        clearLine(u, target, blocked, s.props);
    }
    if (Math.abs(across) >= r - 1 || along + r <= 10) return false;
    const entry = Math.max(10, along - Math.sqrt(r * r - across * across) + 1);
    if (entry > reach + 10) return false;
    for (let travel = 10; travel <= entry; travel += Math.min(4, entry - travel || 4)) {
      const x = u.x + c * travel;
      const y = u.y + sn * travel;
      if (blocked?.(x, y) || s.props?.some(p => p.hp > 0 && x >= p.left && x < p.left + p.w && y >= p.top && y < p.top + p.h)) {
        return false;
      }
    }
    return true;
  }

  function fire(u, s, services = {}) {
    if (!isNewType(u) || !s) return false;
    if (u.cool > 0) return true;
    const diag = services.diagonal || (a => Math.round(a / (Math.PI / 4)) * (Math.PI / 4));
    u.angle = diag(u.angle || 0);
    if (u.type === 'flamethrower-trooper') {
      if (sprayFlamer(u, s, services)) services.sound?.(13, 0.08);
      return true;
    }
    if (u.type === 'jetpack-infantry') {
      if (fireSmg(u, s, services)) services.sound?.(11, 0.08);
      return true;
    }
    if (u.type === 'field-medic') {
      const ang = u.angle;
      s.bullets.push({
        x: u.x + Math.cos(ang) * 10,
        y: u.y + Math.sin(ang) * 10,
        dx: Math.cos(ang),
        dy: Math.sin(ang),
        team: 'human',
        owner: u.id,
        life: 165 / 290,
        speed: 290,
        damage: 1,
        plasma: false
      });
      u.cool = u.order === 3 ? 0.20 : 0.38;
      services.emitAcousticEvent?.(u, 280);
      services.sound?.(11, 0.08);
      return true;
    }
    return false;
  }

  function aim(u, target, dt, s, services = {}) {
    if (!isNewType(u) || !target || !s) return false;
    const diag = services.diagonal || (a => Math.round(a / (Math.PI / 4)) * (Math.PI / 4));
    const reach = range(u);
    const computeHeading = () => {
      const direct = diag(Math.atan2(target.y - u.y, target.x - u.x));
      if (u.type !== 'flamethrower-trooper') return direct;
      const targetAngle = Math.atan2(target.y - u.y, target.x - u.x);
      let best = direct;
      let bestCount = -1;
      for (let i = 0; i < 8; i++) {
        const h = i * Math.PI / 4;
        if (Math.abs(Math.atan2(Math.sin(targetAngle - h), Math.cos(targetAngle - h))) > Math.PI / 3) continue;
        let count = 0;
        for (const a of [...(s.aliens || []), ...(s.nests || [])]) {
          if (a.alive === false || a.hp <= 0 || Math.hypot(a.x - u.x, a.y - u.y) > reach) continue;
          if (services.visible && !services.visible(u, a)) continue;
          const ang = Math.atan2(a.y - u.y, a.x - u.x);
          if (Math.abs(Math.atan2(Math.sin(ang - h), Math.cos(ang - h))) <= Math.PI / 8 + 1e-9) count++;
        }
        if (count > bestCount || (count === bestCount && h === direct)) {
          bestCount = count;
          best = h;
        }
      }
      return best;
    };

    u.angle = computeHeading();
    if (!hasFiringLane(u, target, s, services.blocked) && dt > 0) {
      const c = Math.cos(u.angle);
      const sn = Math.sin(u.angle);
      const dx = target.x - u.x;
      const dy = target.y - u.y;
      const offset = -dx * sn + dy * c;
      const r = s.nests?.includes(target) ? 26 : target.boss ? 22 : target.type === 'queen' || target.type === 'tank' ? 17 : 8;
      let stepX = 0;
      let stepY = 0;
      if (Math.hypot(dx, dy) > reach) {
        stepX = dx;
        stepY = dy;
      } else if (Math.abs(offset) >= r - 1 && u.type !== 'flamethrower-trooper') {
        stepX = -sn * offset;
        stepY = c * offset;
      } else {
        stepX = dx;
        stepY = dy;
      }
      const speed = u.type === 'jetpack-infantry' ? 40 : 36;
      const stepLen = Math.hypot(stepX, stepY);
      const anchor = u.anchor || { x: u.x, y: u.y };
      const nx = stepLen ? u.x + (stepX / stepLen) * speed * dt : u.x;
      const ny = stepLen ? u.y + (stepY / stepLen) * speed * dt : u.y;
      const nextDist = Math.hypot(nx - anchor.x, ny - anchor.y);
      const curDist = Math.hypot(u.x - anchor.x, u.y - anchor.y);
      if (u.order !== 3 || nextDist <= 50 || nextDist < curDist) {
        services.navigate?.(u, stepX, stepY, dt, 36);
        u.angle = computeHeading();
      }
    }

    if (
      Math.hypot(target.x - u.x, target.y - u.y) <= reach + 1e-9 &&
      (!services.visible || services.visible(u, target)) &&
      hasFiringLane(u, target, s, services.blocked) &&
      u.cool <= 0
    ) {
      fire(u, s, services);
    }
    return true;
  }

  return Object.freeze({
    NEW_TYPES,
    isNewType,
    isLeaping,
    isFireImmune,
    range,
    initialize,
    promoteVeteran,
    absorbBioShield,
    humanSpeedMultiplier,
    alienSpeedMultiplier,
    sprayFlamer,
    fireSmg,
    tryJetpackLeap,
    activateAbility,
    triggerManual,
    fire,
    aim,
    step,
    drawFx
  });
})();
