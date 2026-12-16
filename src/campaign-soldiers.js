'use strict';
// 3 new campaign soldiers + all 27 Veteran Mk-II auto-plus-manual special abilities.
window.TriumphCampaignSoldiers = (() => {
  const NEW_TYPES = Object.freeze([
    'field-medic',
    'flamethrower-trooper',
    'jetpack-infantry'
  ]);
  const NEW_SET = new Set(NEW_TYPES);

  const SPECIALIST_HP = Object.freeze({
    'heavy-trooper': 4,
    'heavy-riveter': 3,
    breacher: 3,
    'shield-trooper': 2,
    'snow-sniper': 2,
    'winter-gunner': 2,
    'demolition-trooper': 2,
    'cooling-trooper': 2,
    recon: 2,
    'field-medic': 2,
    'laser-cannon': 2,
    suppressor: 2,
    grenadier: 2,
    'corner-ambusher': 2,
    'flamethrower-trooper': 2,
    'arc-technician': 2,
    'weapon-specialist': 2,
    'bounty-hunter': 2,
    tracker: 2,
    'chemical-trooper': 2,
    'drone-operator': 2,
    'jetpack-infantry': 2,
    'mobile-skirmisher': 2,
    'platform-defender': 2,
    'incendiary-trooper': 2,
    'recovery-trooper': 2,
    'mine-layer': 2
  });
  const specialistMaxHp = type => SPECIALIST_HP[type] || 1;
  const VEHICLE_TYPES = new Set(['tank', 'robot', 'convoy-crawler']);

  const VEHICLE_HEAVY_CAPS = Object.freeze({
    tank: 8,
    robot: 7,
    'convoy-crawler': 6,
    'combat-drone': 2,
    ...SPECIALIST_HP
  });

  const ABILITY_SPECS = Object.freeze({
    'snow-sniper': { id: 'piercing-cryo-rail', name: 'Piercing Cryo-Rail', cooldown: 6 },
    'winter-gunner': { id: 'frost-suppression', name: 'Frost Suppression', cooldown: 5 },
    'demolition-trooper': { id: 'cluster-magma', name: 'Cluster Magma', cooldown: 7 },
    'cooling-trooper': { id: 'cryo-dome', name: 'Cryo-Dome', cooldown: 7 },
    recon: { id: 'flare-decoy', name: 'Flare & Decoy', cooldown: 6 },
    'field-medic': { id: 'overcharge-shield', name: 'Overcharge Bio-Shield', cooldown: 7 },
    'corner-ambusher': { id: 'instant-setup', name: 'Instant Setup', cooldown: 5 },
    'flamethrower-trooper': { id: 'thermite-surge', name: 'Thermite Surge', cooldown: 6 },
    'jetpack-infantry': { id: 'overboost-leap', name: 'Overboost Leap', cooldown: 4 },
    suppressor: { id: 'lockdown-volley', name: 'Lockdown Volley', cooldown: 5 },
    grenadier: { id: 'cluster-mortar', name: 'Cluster Mortar', cooldown: 7 },
    'shield-trooper': { id: 'aegis-wall', name: 'Aegis Wall', cooldown: 6 },
    'laser-cannon': { id: 'overcharge-beam', name: 'Overcharge Beam', cooldown: 7 },
    'heavy-riveter': { id: 'siege-piercer', name: 'Siege Piercer', cooldown: 6 },
    'arc-technician': { id: 'chain-overload', name: 'Chain Overload', cooldown: 6 },
    'weapon-specialist': { id: 'dual-barrage', name: 'Dual Barrage', cooldown: 5 },
    'bounty-hunter': { id: 'execution-mark', name: 'Execution Mark', cooldown: 6 },
    tracker: { id: 'weakpoint-tag', name: 'Weakpoint Tag', cooldown: 5 },
    'chemical-trooper': { id: 'catalyst-surge', name: 'Catalyst Surge', cooldown: 6 },
    'heavy-trooper': { id: 'bulwark-stance', name: 'Bulwark Stance', cooldown: 6 },
    'drone-operator': { id: 'overclock-swarm', name: 'Overclock Swarm', cooldown: 6 },
    'mobile-skirmisher': { id: 'strafe-dash', name: 'Strafe Dash', cooldown: 4 },
    'platform-defender': { id: 'siege-lock', name: 'Siege Lock', cooldown: 6 },
    'incendiary-trooper': { id: 'napalm-sweep', name: 'Napalm Sweep', cooldown: 6 },
    'recovery-trooper': { id: 'field-overhaul', name: 'Field Overhaul', cooldown: 7 },
    'mine-layer': { id: 'breaching-cluster', name: 'Breaching Cluster', cooldown: 7 },
    breacher: { id: 'hull-crack-blast', name: 'Hull-Crack Blast', cooldown: 5 }
  });

  const AUTO_RANGES = Object.freeze({
    'piercing-cryo-rail': 480,
    'frost-suppression': 280,
    'cluster-magma': 245,
    'cryo-dome': 210,
    'flare-decoy': 245,
    'overcharge-shield': 245,
    'instant-setup': 165,
    'thermite-surge': 180,
    'overboost-leap': 195,
    'lockdown-volley': 240,
    'cluster-mortar': 240,
    'aegis-wall': 140,
    'overcharge-beam': 260,
    'siege-piercer': 220,
    'chain-overload': 165,
    'dual-barrage': 240,
    'execution-mark': 260,
    'weakpoint-tag': 245,
    'catalyst-surge': 150,
    'bulwark-stance': 220,
    'overclock-swarm': 245,
    'strafe-dash': 195,
    'siege-lock': 320,
    'napalm-sweep': 160,
    'field-overhaul': 245,
    'breaching-cluster': 245,
    'hull-crack-blast': 140
  });

  const isNewType = u => Boolean(u && NEW_SET.has(u.type));
  const isLeaping = u => Boolean(u?.jetpack?.leap);
  const isFireImmune = u => u?.type === 'flamethrower-trooper';

  function initialize(u) {
    if (!u) return;
    if (SPECIALIST_HP[u.type]) {
      u.hp = SPECIALIST_HP[u.type];
      u.maxHp = SPECIALIST_HP[u.type];
    }
    if (!NEW_SET.has(u.type)) return;
    if (u.type === 'field-medic') {
      u.medic = { radius: 85, interval: 2.8, nextPulseAt: 0 };
    } else if (u.type === 'flamethrower-trooper') {
      u.flamer = {
        start: null,
        readyAt: 0,
        nextPulse: 0,
        range: 165,
        halfArc: Math.PI / 8,
        fire: 1.2,
        cool: 1.2,
        pulse: 0.25
      };
    } else if (u.type === 'jetpack-infantry') {
      u.jetpack = {
        range: 185,
        leapRange: 120,
        cooldown: 2.8,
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
    if (u.type === 'combat-drone' && (u.overclockUntil || 0) > t) m *= 1.35;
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
        life: 175 / 290,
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

  function clearDashPath(from, to, blocked) {
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(len / 4));
    for (let i = 1; i <= steps; i++) {
      const px = from.x + ((to.x - from.x) * i) / steps;
      const py = from.y + ((to.y - from.y) * i) / steps;
      if (px < 12 || px > 1012 || py < 38 || py > 752 || blocked?.(px, py)) return false;
    }
    return true;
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
      if (cap && ally.hp < cap) {
        ally.hp = Math.min(cap, ally.hp + 1);
      } else if (!VEHICLE_TYPES.has(ally.type)) {
        ally.bioShield = true;
      }
    }
  }

  function snapDiag(ang) {
    return Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
  }

  function firePiercingBeam(u, s, helpers, target, opts) {
    const rawAng = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
    const ang = opts.snap ? snapDiag(rawAng) : rawAng;
    u.angle = ang;
    const c = Math.cos(ang);
    const sn = Math.sin(ang);
    let maxLen = opts.maxRange;
    for (let d = 8; d <= opts.maxRange; d += 4) {
      if (helpers.blocked?.(u.x + c * d, u.y + sn * d)) {
        maxLen = d - 4;
        break;
      }
    }
    const attack = { ...opts.attack, dx: c, dy: sn };
    for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
      if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm') continue;
      const dx = a.x - u.x;
      const dy = a.y - u.y;
      const along = dx * c + dy * sn;
      const across = Math.abs(-dx * sn + dy * c);
      const r = s.nests?.includes(a) ? 26 : a.boss ? 22 : a.type === 'queen' ? 17 : 10;
      if (along >= 0 && along <= maxLen && across <= r + (opts.halfWidth ?? 4)) {
        if (s.nests?.includes(a)) {
          a.hp -= opts.damage;
          if (a.hp <= 0) helpers.burst?.(a.x, a.y, 40);
        } else {
          helpers.damage?.(a, opts.damage, u.id, attack);
        }
      }
    }
    s.railBeams ??= [];
    s.railBeams.push({
      x1: u.x,
      y1: u.y,
      x2: u.x + c * maxLen,
      y2: u.y + sn * maxLen,
      until: s.t + (opts.duration ?? 0.28),
      color: opts.color || '#66f3ff'
    });
  }

  function fortifyAllies(u, s, radius) {
    for (const ally of s.humans || []) {
      if (!ally.alive || ally.hp <= 0 || ally.team !== 'human') continue;
      if (Math.hypot(ally.x - u.x, ally.y - u.y) > radius) continue;
      const cap = VEHICLE_HEAVY_CAPS[ally.type];
      if (cap && ally.hp < cap) ally.hp = Math.min(cap, ally.hp + 1);
      else if (!VEHICLE_TYPES.has(ally.type)) ally.bioShield = true;
    }
  }

  function blastCircle(cx, cy, radius, dmg, u, s, helpers, attack) {
    helpers.burst?.(cx, cy, radius, attack.color || '#ff8d3b');
    for (const a of [...(s.aliens || [])]) {
      if (a.alive && a.hp > 0 && a.type !== 'desert-worm' && Math.hypot(a.x - cx, a.y - cy) <= radius) {
        helpers.damage?.(a, dmg, u.id, attack);
      }
    }
    for (const n of s.nests || []) {
      if (n.hp > 0 && Math.hypot(n.x - cx, n.y - cy) <= radius) {
        n.hp -= dmg;
        if (n.hp <= 0) {
          helpers.burst?.(n.x, n.y, 40);
          if (u.id && s.score) s.score[u.id - 1] += 100;
        }
      }
    }
  }

  function isValidHostileTarget(u, cand, maxRange, helpers = {}) {
    return Boolean(
      cand &&
      cand.team !== 'human' &&
      cand.alive !== false &&
      cand.hp > 0 &&
      cand.type !== 'desert-worm' &&
      !cand.boss?.untargetable &&
      Math.hypot(cand.x - u.x, cand.y - u.y) <= maxRange &&
      (!helpers.visible || helpers.visible(u, cand))
    );
  }

  function resolveValidTarget(u, s, maxRange, helpers = {}, explicitTarget = null) {
    if (explicitTarget && explicitTarget !== u) {
      if (explicitTarget.kind && explicitTarget.x !== undefined) return explicitTarget;
      if (isValidHostileTarget(u, explicitTarget, maxRange, helpers)) return explicitTarget;
    }
    for (const cand of [u.focusTarget, u.ai?.target]) {
      if (isValidHostileTarget(u, cand, maxRange, helpers)) return cand;
    }
    return nearestHostile(u, s, maxRange, helpers);
  }

  function collectCryoTargets(u, s) {
    const aoeKinds = ['lava-slam', 'brine-mortar', 'molten-smash', 'ash-nova', 'kinetic-ring', 'caustic-pool'];
    const targets = [];
    for (const tg of s.bossTelegraphs || []) {
      if (aoeKinds.includes(tg.kind) && !tg.resolved && !tg.quenched && Math.hypot(tg.x - u.x, tg.y - u.y) <= 220) {
        targets.push({ x: tg.x, y: tg.y, radius: tg.radius || 52, remaining: Math.max(0, (tg.fireAt ?? s.t) - s.t), ref: tg });
      }
    }
    for (const h of s.floorHazards || []) {
      if (h.kind !== 'slag' || h.phase !== 'warning') continue;
      if (h.terminalKey && s.terminals?.some(t => t.key === h.terminalKey && t.active)) continue;
      if (Math.hypot(h.x - u.x, h.y - u.y) <= 220) {
        targets.push({ x: h.x, y: h.y, radius: h.radius || 45, remaining: Math.max(0, h.timer || 0), ref: h });
      }
    }
    const calibrated = s.terminals?.length > 0 && s.terminals.every(t => t.active);
    if (!calibrated) {
      for (const h of s.thermalHazards || []) {
        if (h.phase === 'warning' && Math.hypot(h.x - u.x, h.y - u.y) <= 220) {
          targets.push({ x: h.x, y: h.y, radius: 45, remaining: Math.max(0, h.timer || 0), ref: h });
        }
      }
    }
    if (!targets.length) return null;
    targets.sort((a, b) => {
      const aAllies = (s.humans || []).filter(h => h.alive && h.hp > 0 && h.type !== 'air' && Math.hypot(h.x - a.x, h.y - a.y) <= a.radius + 12).length;
      const bAllies = (s.humans || []).filter(h => h.alive && h.hp > 0 && h.type !== 'air' && Math.hypot(h.x - b.x, h.y - b.y) <= b.radius + 12).length;
      if ((bAllies > 0) !== (aAllies > 0)) return bAllies > 0 ? 1 : -1;
      if (bAllies !== aAllies) return bAllies - aAllies;
      if (Math.abs(a.remaining - b.remaining) > 0.05) return a.remaining - b.remaining;
      return Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y);
    });
    return targets[0];
  }

  function activateAbility(u, s, helpers = {}, explicitTarget = null) {
    if (!u?.alive || !u.veteran || !u.ability) return false;
    const ab = u.ability;
    if (s.t < ab.readyAt - 1e-9) return false;
    const maxRange = AUTO_RANGES[ab.id] || 480;
    const target = resolveValidTarget(u, s, maxRange, helpers, explicitTarget);

    if (ab.id === 'piercing-cryo-rail') {
      firePiercingBeam(u, s, helpers, target, {
        maxRange: 480,
        damage: 8,
        halfWidth: 4,
        color: '#66f3ff',
        attack: { kind: 'projectile', pierce: true, cryoRail: true, cryo: true }
      });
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
      const base = target
        ? clampPoint(target.x, target.y)
        : clampPoint(u.x + Math.cos(u.angle || 0) * 120, u.y + Math.sin(u.angle || 0) * 120);
      if (target) u.angle = Math.atan2(base.y - u.y, base.x - u.x);
      const points = [
        base,
        clampPoint(base.x - 32, base.y + 20),
        clampPoint(base.x + 32, base.y - 20)
      ];
      for (const pt of points) {
        blastCircle(pt.x, pt.y, 44, 3, u, s, helpers, { kind: 'cluster', clusterCharge: true, armorCrack: true, x: pt.x, y: pt.y, color: '#ff8d3b' });
      }
      s.clusterBlasts ??= [];
      s.clusterBlasts.push({ points, radius: 44, until: s.t + 0.65 });
      helpers.sound?.(23, 0.22);
    } else if (ab.id === 'cryo-dome') {
      const slam = collectCryoTargets(u, s);
      const dx = slam ? slam.x : target && Math.hypot(target.x - u.x, target.y - u.y) <= 210 ? target.x : u.x;
      const dy = slam ? slam.y : target && Math.hypot(target.x - u.x, target.y - u.y) <= 210 ? target.y : u.y;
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
      fortifyAllies(u, s, 100);
    } else if (ab.id === 'instant-setup') {
      if (u.ambusher) {
        u.ambusher.prepareAt = 0;
        u.ambusher.stationarySince = s.t - 2;
        u.ambusher.rounds = 0;
      }
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(ang);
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
          life: 140 / 290,
          speed: 290,
          damage: 1,
          ambusher: true,
          attack: { instantSetup: true, ambusher: true }
        });
      }
    } else if (ab.id === 'thermite-surge') {
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(ang);
      const halfArc = Math.PI / 6;
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm') continue;
        if (Math.hypot(a.x - u.x, a.y - u.y) > 180) continue;
        const dAng = Math.atan2(a.y - u.y, a.x - u.x);
        if (Math.abs(Math.atan2(Math.sin(dAng - u.angle), Math.cos(dAng - u.angle))) > halfArc) continue;
        if (s.nests?.includes(a)) a.hp -= 3;
        else helpers.damage?.(a, 3, u.id, { kind: 'thermite', thermite: true, thermiteSurge: true, x: u.x, y: u.y });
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
        helpers.burst?.(u.x, u.y, 36, '#7ce8ff');
        for (const a of [...(s.aliens || [])]) {
          if (a.alive && a.hp > 0 && Math.hypot(a.x - u.x, a.y - u.y) <= 36) {
            helpers.damage?.(a, 2, u.id, { kind: 'overboost-leap', overboostLeap: true, x: u.x, y: u.y });
            a.stoppedUntil = Math.max(a.stoppedUntil || 0, s.t + 1.5);
          }
        }
      }
    } else if (ab.id === 'lockdown-volley') {
      const base = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(base);
      for (const off of [-0.15, -0.05, 0.05, 0.15]) {
        const ang = u.angle + off;
        s.bullets.push({
          x: u.x + Math.cos(ang) * 10,
          y: u.y + Math.sin(ang) * 10,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          team: 'human',
          owner: u.id,
          life: 240 / 290,
          speed: 290,
          damage: 1,
          frostSlow: true,
          suppression: true,
          attack: { lockdownVolley: true, suppression: true }
        });
      }
    } else if (ab.id === 'cluster-mortar') {
      const cx = target ? target.x : u.x + Math.cos(u.angle || 0) * 140;
      const cy = target ? target.y : u.y + Math.sin(u.angle || 0) * 140;
      blastCircle(cx, cy, 52, 3, u, s, helpers, {
        kind: 'cluster',
        clusterMortar: true,
        clusterCharge: true,
        x: cx,
        y: cy,
        color: '#ff9d4f'
      });
      helpers.burst?.(cx - 18, cy + 14, 24, '#ffc76c');
      helpers.burst?.(cx + 18, cy - 14, 24, '#ffc76c');
    } else if (ab.id === 'aegis-wall') {
      if (u.shield) {
        u.shield.hp = Math.max(u.shield.hp, 4);
        u.shield.brokenUntil = 0;
        u.shield.lastHit = null;
      }
      for (const ally of s.humans || []) {
        if (!ally.alive || ally.hp <= 0 || ally.team !== 'human') continue;
        if (Math.hypot(ally.x - u.x, ally.y - u.y) > 90) continue;
        if (!VEHICLE_TYPES.has(ally.type)) ally.bioShield = true;
      }
      s.aegisPulses ??= [];
      s.aegisPulses.push({ x: u.x, y: u.y, radius: 90, until: s.t + 0.55, color: '#52dfed' });
    } else if (ab.id === 'overcharge-beam') {
      firePiercingBeam(u, s, helpers, target, {
        maxRange: 260,
        damage: 5,
        halfWidth: 4,
        snap: true,
        color: '#ef6dff',
        attack: { kind: 'laser', overchargeBeam: true, laser: true, pierce: true }
      });
    } else if (ab.id === 'siege-piercer') {
      firePiercingBeam(u, s, helpers, target, {
        maxRange: 220,
        damage: 4,
        halfWidth: 4,
        snap: true,
        color: '#ffbe4d',
        duration: 0.24,
        attack: { kind: 'projectile', siegePiercer: true, riveter: true, pierce: true }
      });
    } else if (ab.id === 'chain-overload') {
      const primary = target && Math.hypot(target.x - u.x, target.y - u.y) <= 165
        ? target
        : nearestHostile(u, s, 165, helpers);
      if (primary) {
        u.angle = snapDiag(Math.atan2(primary.y - u.y, primary.x - u.x));
        const visited = new Set();
        const pool = [...new Set([...(s.aliens || []), ...(s.nests || [])])];
        let prev = u;
        let curr = primary;
        s.chainArcs ??= [];
        for (let hop = 0; hop < 4 && curr; hop++) {
          visited.add(curr);
          if (s.nests?.includes(curr)) {
            curr.hp -= 2;
            if (curr.hp <= 0) helpers.burst?.(curr.x, curr.y, 40);
          } else {
            helpers.damage?.(curr, 2, u.id, { kind: 'arc', chainOverload: true, arc: true, x: prev.x, y: prev.y });
          }
          helpers.burst?.(curr.x, curr.y, 10, '#8ffff1');
          s.chainArcs.push({ x1: prev.x, y1: prev.y, x2: curr.x, y2: curr.y, until: s.t + 0.28 });
          prev = curr;
          let nextBest = null;
          let nextDist = 65;
          for (const cand of pool) {
            if (visited.has(cand) || cand.alive === false || cand.hp <= 0 || cand.type === 'desert-worm' || cand.boss?.untargetable) continue;
            const d = Math.hypot(cand.x - curr.x, cand.y - curr.y);
            if (d <= nextDist) {
              nextBest = cand;
              nextDist = d;
            }
          }
          curr = nextBest;
        }
      } else {
        helpers.burst?.(u.x, u.y, 18, '#8ffff1');
      }
    } else if (ab.id === 'dual-barrage') {
      const base = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(base);
      for (const off of [-0.16, -0.08, 0, 0.08, 0.16]) {
        const ang = u.angle + off;
        s.bullets.push({
          x: u.x + Math.cos(ang) * 10,
          y: u.y + Math.sin(ang) * 10,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          team: 'human',
          owner: u.id,
          life: 240 / 290,
          speed: 290,
          damage: 2,
          mercenary: true,
          attack: { dualBarrage: true }
        });
      }
    } else if (ab.id === 'execution-mark') {
      if (target && target.alive !== false && target.hp > 0) {
        const ang = Math.atan2(target.y - u.y, target.x - u.x);
        u.angle = snapDiag(ang);
        target.markedUntil = s.t + 5;
        if (clearLine(u, target, helpers.blocked, s.props)) {
          if (s.nests?.includes(target)) target.hp -= 4;
          else helpers.damage?.(target, 4, u.id, { kind: 'projectile', dx: Math.cos(ang), dy: Math.sin(ang), executionMark: true });
          s.railBeams ??= [];
          s.railBeams.push({ x1: u.x, y1: u.y, x2: target.x, y2: target.y, until: s.t + 0.22, color: '#c5bef7' });
        } else {
          s.bullets.push({
            x: u.x + Math.cos(ang) * 10,
            y: u.y + Math.sin(ang) * 10,
            dx: Math.cos(ang),
            dy: Math.sin(ang),
            team: 'human',
            owner: u.id,
            life: 260 / 380,
            speed: 380,
            damage: 4,
            mercenary: true,
            attack: { executionMark: true }
          });
        }
      } else {
        const ang = u.angle || 0;
        s.bullets.push({
          x: u.x + Math.cos(ang) * 10,
          y: u.y + Math.sin(ang) * 10,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          team: 'human',
          owner: u.id,
          life: 260 / 380,
          speed: 380,
          damage: 4,
          mercenary: true,
          attack: { executionMark: true }
        });
      }
    } else if (ab.id === 'weakpoint-tag') {
      s.trackerMarks ??= [];
      s.aegisPulses ??= [];
      s.aegisPulses.push({ x: u.x, y: u.y, radius: 245, until: s.t + 0.35, color: '#a7ff75' });
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm' || a.boss?.untargetable) continue;
        if (Math.hypot(a.x - u.x, a.y - u.y) > 245) continue;
        if (helpers.visible && !helpers.visible(u, a)) continue;
        a.markedUntil = s.t + 5;
        a.weakpointUntil = s.t + 5;
        const existing = s.trackerMarks.find(m => m.source === u && m.target === a);
        if (existing) existing.until = s.t + 5;
        else s.trackerMarks.push({ source: u, target: a, until: s.t + 5 });
        if (s.nests?.includes(a)) a.hp -= 2;
        else helpers.damage?.(a, 2, u.id, { kind: 'tag', weakpointTag: true, x: u.x, y: u.y });
      }
    } else if (ab.id === 'catalyst-surge') {
      s.aegisPulses ??= [];
      s.aegisPulses.push({ x: u.x, y: u.y, radius: 150, until: s.t + 0.4, color: '#d5e76f' });
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm' || a.boss?.untargetable) continue;
        if (Math.hypot(a.x - u.x, a.y - u.y) > 150) continue;
        if (s.nests?.includes(a)) {
          a.hp -= 3;
        } else {
          helpers.damage?.(a, 3, u.id, { kind: 'acid', catalystSurge: true, x: u.x, y: u.y });
          if (a.alive && a.hp > 0) a.chemicalDose = { at: s.t + 1, owner: u.id };
        }
      }
    } else if (ab.id === 'bulwark-stance') {
      const cap = VEHICLE_HEAVY_CAPS['heavy-trooper'] || 4;
      u.hp = Math.min(cap, u.hp + 1);
      for (const ally of s.humans || []) {
        if (!ally.alive || ally.hp <= 0 || ally.team !== 'human') continue;
        if (Math.hypot(ally.x - u.x, ally.y - u.y) > 75) continue;
        if (!VEHICLE_TYPES.has(ally.type)) ally.bioShield = true;
      }
      s.aegisPulses ??= [];
      s.aegisPulses.push({ x: u.x, y: u.y, radius: 75, until: s.t + 0.45, color: '#c6f0ff' });
      blastCircle(u.x, u.y, 50, 2, u, s, helpers, { kind: 'melee', bulwarkStance: true, x: u.x, y: u.y, color: '#c6f0ff' });
    } else if (ab.id === 'overclock-swarm') {
      const drone = u.drone && u.drone.alive && u.drone.hp > 0 ? u.drone : null;
      if (drone) {
        drone.overclockUntil = s.t + 5;
        drone.cool = 0;
        drone.bioShield = true;
      }
      const origin = drone || u;
      const ang = target ? Math.atan2(target.y - origin.y, target.x - origin.x) : u.angle || 0;
      origin.angle = snapDiag(ang);
      for (const off of [-0.06, 0, 0.06]) {
        const a = origin.angle + off;
        s.bullets.push({
          x: origin.x + Math.cos(a) * 10,
          y: origin.y + Math.sin(a) * 10,
          dx: Math.cos(a),
          dy: Math.sin(a),
          team: 'human',
          owner: u.id,
          life: 220 / 320,
          speed: 320,
          damage: 2,
          moon: true,
          attack: { overclockSwarm: true }
        });
      }
    } else if (ab.id === 'strafe-dash') {
      const baseAng = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      const candidates = [baseAng + Math.PI / 2, baseAng - Math.PI / 2, baseAng];
      let moved = false;
      for (const dir of candidates) {
        if (moved) break;
        for (const distTry of [64, 48, 32, 16]) {
          const cand = clampPoint(u.x + Math.cos(dir) * distTry, u.y + Math.sin(dir) * distTry);
          if (clearDashPath(u, cand, helpers.blocked)) {
            u.x = cand.x;
            u.y = cand.y;
            u.movingUntil = s.t + 0.2;
            moved = true;
            break;
          }
        }
      }
      const shootAng = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(shootAng);
      for (const off of [-0.04, 0.04]) {
        const a = u.angle + off;
        s.bullets.push({
          x: u.x + Math.cos(a) * 10,
          y: u.y + Math.sin(a) * 10,
          dx: Math.cos(a),
          dy: Math.sin(a),
          team: 'human',
          owner: u.id,
          life: 180 / 290,
          speed: 290,
          damage: 2,
          floating: true,
          attack: { strafeDash: true }
        });
      }
    } else if (ab.id === 'siege-lock') {
      if (u.platform) {
        u.platform.phase = 'deployed';
        u.platform.since = s.t;
        u.platform.packUntil = 0;
      }
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(ang);
      s.bullets.push({
        x: u.x + Math.cos(u.angle) * 10,
        y: u.y + Math.sin(u.angle) * 10,
        dx: Math.cos(u.angle),
        dy: Math.sin(u.angle),
        team: 'human',
        owner: u.id,
        life: 320 / 360,
        speed: 360,
        damage: 4,
        floating: true,
        attack: { siegeLock: true }
      });
    } else if (ab.id === 'napalm-sweep') {
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(ang);
      const halfArc = Math.PI / 4;
      for (const a of [...new Set([...(s.aliens || []), ...(s.nests || [])])]) {
        if (a.alive === false || a.hp <= 0 || a.type === 'desert-worm' || a.boss?.untargetable) continue;
        if (Math.hypot(a.x - u.x, a.y - u.y) > 160) continue;
        const dAng = Math.atan2(a.y - u.y, a.x - u.x);
        if (Math.abs(Math.atan2(Math.sin(dAng - u.angle), Math.cos(dAng - u.angle))) > halfArc) continue;
        if (helpers.blocked && !clearLine(u, a, helpers.blocked, s.props)) continue;
        if (s.nests?.includes(a)) a.hp -= 3;
        else helpers.damage?.(a, 3, u.id, { kind: 'thermite', napalmSweep: true, incendiary: true, x: u.x, y: u.y });
      }
      s.flameCones ??= [];
      s.flameCones.push({
        x: u.x,
        y: u.y,
        angle: u.angle,
        range: 160,
        halfArc,
        thermite: true,
        until: s.t + 0.3
      });
    } else if (ab.id === 'field-overhaul') {
      s.medicPulses ??= [];
      s.medicPulses.push({ x: u.x, y: u.y, radius: 100, until: s.t + 0.55 });
      fortifyAllies(u, s, 100);
      s.overhaulCharges ??= [];
      s.overhaulCharges.push({ x: u.x, y: u.y, owner: u.id, until: s.t + 0.8, fieldOverhaul: true });
      u.cool = 0;
    } else if (ab.id === 'breaching-cluster') {
      let cx = target && Math.hypot(target.x - u.x, target.y - u.y) <= 245
        ? target.x
        : u.x + Math.cos(u.angle || 0) * 120;
      let cy = target && Math.hypot(target.x - u.x, target.y - u.y) <= 245
        ? target.y
        : u.y + Math.sin(u.angle || 0) * 120;
      const clamped = clampPoint(cx, cy);
      cx = clamped.x;
      cy = clamped.y;
      blastCircle(cx, cy, 52, 3, u, s, helpers, {
        kind: 'cluster',
        breachingCluster: true,
        mine: true,
        x: cx,
        y: cy,
        color: '#ffae42'
      });
    } else if (ab.id === 'hull-crack-blast') {
      const ang = target ? Math.atan2(target.y - u.y, target.x - u.x) : u.angle || 0;
      u.angle = snapDiag(ang);
      s.bullets.push({
        x: u.x + Math.cos(u.angle) * 10,
        y: u.y + Math.sin(u.angle) * 10,
        dx: Math.cos(u.angle),
        dy: Math.sin(u.angle),
        team: 'human',
        owner: u.id,
        life: 140 / 290,
        speed: 290,
        damage: 4,
        breacher: true,
        attack: { hullCrackBlast: true, breacher: true }
      });
    } else {
      helpers.burst?.(u.x, u.y, 20, '#ffd85a');
    }

    ab.readyAt = s.t + ab.cooldown;
    ab.activeUntil = s.t + 0.4;
    return true;
  }

  function shouldAutoTrigger(u, s, helpers = {}) {
    const ab = u.ability;
    if (!ab || s.t < ab.readyAt - 1e-9) return null;
    const maxRange = AUTO_RANGES[ab.id] || 180;
    if (ab.id === 'overcharge-shield' || ab.id === 'field-overhaul') {
      const need = (s.humans || []).some(h => {
        if (!h.alive || h.hp <= 0 || Math.hypot(h.x - u.x, h.y - u.y) > 100) return false;
        const cap = VEHICLE_HEAVY_CAPS[h.type];
        return cap ? h.hp < cap || (!VEHICLE_TYPES.has(h.type) && !h.bioShield) : !h.bioShield;
      });
      if (need) return u;
      const selfCap = VEHICLE_HEAVY_CAPS[u.type];
      const selfNeed = !u.bioShield || (selfCap && u.hp < selfCap);
      return selfNeed && nearestHostile(u, s, maxRange, helpers) ? u : null;
    }
    if (ab.id === 'aegis-wall') {
      const needShield = u.shield && u.shield.hp < 4;
      const needAlly = (s.humans || []).some(
        h => h.alive && h.hp > 0 && !VEHICLE_TYPES.has(h.type) && !h.bioShield && Math.hypot(h.x - u.x, h.y - u.y) <= 90
      );
      const telegraph = (s.bossTelegraphs || []).some(tg => !tg.resolved);
      if (needShield || needAlly || telegraph || nearestHostile(u, s, maxRange, helpers)) return u;
      return null;
    }
    if (ab.id === 'bulwark-stance') {
      const nearFoe = nearestHostile(u, s, maxRange, helpers);
      if (nearFoe) return nearFoe;
      const needAlly = (s.humans || []).some(
        h => h.alive && h.hp > 0 && !VEHICLE_TYPES.has(h.type) && !h.bioShield && Math.hypot(h.x - u.x, h.y - u.y) <= 75
      );
      return u.hp < (VEHICLE_HEAVY_CAPS['heavy-trooper'] || 4) || needAlly ? u : null;
    }
    if (ab.id === 'cryo-dome') {
      const slam = collectCryoTargets(u, s);
      if (slam) return slam;
    }
    if (ab.id === 'flare-decoy') {
      const drop = (s.bossTelegraphs || []).find(tg => tg.kind === 'weaver-drop' && !tg.resolved && Math.hypot(tg.x - u.x, tg.y - u.y) <= 260);
      if (drop) return drop;
      if ((s.aliens || []).some(a => a.alive && a.type === 'apex-canopy-weaver')) return null;
    }
    const active = [u.focusTarget, u.ai?.target].find(cand =>
      cand &&
      cand.team !== 'human' &&
      cand.alive !== false &&
      cand.hp > 0 &&
      cand.type !== 'desert-worm' &&
      !cand.boss?.untargetable &&
      Math.hypot(cand.x - u.x, cand.y - u.y) <= maxRange &&
      (!helpers.visible || helpers.visible(u, cand))
    );
    return active || nearestHostile(u, s, maxRange, helpers);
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
    if (s.chainArcs?.length) s.chainArcs = s.chainArcs.filter(a => a.until > s.t);
    if (s.aegisPulses?.length) s.aegisPulses = s.aegisPulses.filter(p => p.until > s.t);
    if (s.overhaulCharges?.length) s.overhaulCharges = s.overhaulCharges.filter(c => c.until > s.t);
    if (s.clusterBlasts?.length) s.clusterBlasts = s.clusterBlasts.filter(b => b.until > s.t);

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

      if (u.drone?.alive && (u.drone.overclockUntil || 0) > s.t) {
        u.drone.cool = Math.min(u.drone.cool || 0, 0.16);
        if (u.drone.burst) {
          u.drone.burst.restUntil = Math.min(u.drone.burst.restUntil || 0, s.t + 0.16);
          u.drone.burst.readyAt = Math.min(u.drone.burst.readyAt || 0, s.t);
        }
      }
      if (u.type === 'combat-drone' && (u.overclockUntil || 0) > s.t) {
        u.cool = Math.min(u.cool || 0, 0.16);
        if (u.burst) {
          u.burst.restUntil = Math.min(u.burst.restUntil || 0, s.t + 0.16);
          u.burst.readyAt = Math.min(u.burst.readyAt || 0, s.t);
        }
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
                  helpers.damage?.(a, 2, u.id, { kind: 'overboost-leap', overboostLeap: true, x: u.x, y: u.y });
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
    const hasChains = Boolean(s.chainArcs?.length);
    const hasAegis = Boolean(s.aegisPulses?.length);
    const hasOverhaul = Boolean(s.overhaulCharges?.length);
    const hasClusters = Boolean(s.clusterBlasts?.length);
    if (!hasDomes && !hasFlares && !hasMedic && !hasFlames && !hasBeams && !hasChains && !hasAegis && !hasOverhaul && !hasClusters) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, 1024, 732);
    ctx.clip();

    if (hasDomes) {
      for (const d of s.cryoDomes) {
        ctx.fillStyle = '#73e5ff';
        ctx.globalAlpha = 0.16;
        ctx.beginPath();
        ctx.arc(d.x, Math.max(38, d.y), d.radius, 0, Math.PI * 2);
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
        ctx.arc(f.x, Math.max(38, f.y), f.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#d4ffb3';
        ctx.beginPath();
        ctx.arc(f.x, Math.max(38, f.y), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (hasMedic) {
      for (const p of s.medicPulses) {
        ctx.strokeStyle = '#6effb8';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, Math.max(38, p.y), p.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (hasAegis) {
      for (const p of s.aegisPulses) {
        ctx.strokeStyle = p.color || '#52dfed';
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, Math.max(38, p.y), p.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (hasOverhaul) {
      for (const c of s.overhaulCharges) {
        ctx.strokeStyle = '#9eff8a';
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(c.x, Math.max(44, c.y), 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d5f0d5';
        ctx.fillRect(c.x - 3, Math.max(41, c.y - 3), 6, 6);
      }
    }

    if (hasFlames) {
      for (const c of s.flameCones) {
        ctx.fillStyle = c.thermite ? '#fff08a' : '#ff8a33';
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(c.x, Math.max(38, c.y));
        ctx.arc(c.x, Math.max(38, c.y), c.range, c.angle - c.halfArc, c.angle + c.halfArc);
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
        ctx.strokeStyle = b.color || '#66f3ff';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(b.x1, Math.max(38, b.y1));
        ctx.lineTo(b.x2, Math.max(38, b.y2));
        ctx.stroke();
      }
    }

    if (hasChains) {
      for (const arc of s.chainArcs) {
        const mx = (arc.x1 + arc.x2) / 2;
        const my = Math.max(38, (arc.y1 + arc.y2) / 2 - 8);
        ctx.strokeStyle = '#8ffff1';
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(arc.x1, Math.max(38, arc.y1));
        ctx.lineTo(mx, my);
        ctx.lineTo(arc.x2, Math.max(38, arc.y2));
        ctx.stroke();
      }
    }

    if (hasClusters) {
      for (const cb of s.clusterBlasts) {
        const life = Math.max(0, Math.min(1, (cb.until - s.t) / 0.65));
        for (const pt of cb.points || []) {
          const cy = Math.max(38, pt.y);
          ctx.fillStyle = '#ff6b2b';
          ctx.globalAlpha = 0.28 * life;
          ctx.beginPath();
          ctx.arc(pt.x, cy, cb.radius * (0.45 + 0.55 * (1 - life)), 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffd166';
          ctx.globalAlpha = 0.9 * life;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(pt.x, cy, cb.radius * (0.35 + 0.65 * (1 - life)), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function range(u) {
    if (!u) return 245;
    if (u.type === 'field-medic') return 175;
    if (u.type === 'flamethrower-trooper') return 165;
    if (u.type === 'jetpack-infantry') return 185;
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
    ABILITY_SPECS,
    SPECIALIST_HP,
    specialistMaxHp,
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
