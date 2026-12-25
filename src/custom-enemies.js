'use strict';
// Wave-1 custom enemy archetypes. All mutable mission state and simulation clocks belong to caller.
window.TriumphCustomEnemies = (() => {
  const TYPES = Object.freeze([
    'brace-beetle',
    'signal-moth',
    'siege-spitter',
    'tether-hunter',
    'brood-courier',
    'echo-decoy'
  ]);

  const TYPE_SET = new Set(TYPES);
  const HP_BY_TYPE = Object.freeze({
    'brace-beetle': 8,
    'signal-moth': 5,
    'siege-spitter': 6,
    'tether-hunter': 5,
    'brood-courier': 9,
    'echo-decoy': 5
  });

  const is = a => Boolean(a && (a.customEnemy || TYPE_SET.has(a.type)));

  function normalizePads(x, y, pads) {
    if (Array.isArray(pads) && pads.length) {
      return pads.map(p => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p.x, y: p.y }));
    }
    return [
      { x: Math.max(40, Math.min(984, x - 90)), y },
      { x: Math.max(40, Math.min(984, x + 90)), y }
    ];
  }

  function create(type, x, y, opts = {}) {
    if (!TYPE_SET.has(type)) throw Error('Unknown custom enemy type: ' + type);
    const hp = opts.hp ?? HP_BY_TYPE[type];
    const base = {
      x,
      y,
      team: 'alien',
      type,
      id: 0,
      alive: true,
      angle: opts.angle ?? Math.PI,
      cool: opts.cool ?? 1.0,
      hp,
      maxHp: hp,
      order: 0,
      leader: 1,
      respawn: 0,
      weapon: 0,
      weaponTime: 0,
      grenades: 0,
      external: null
    };
    if (type === 'brace-beetle') {
      base.customEnemy = {
        kind: type,
        brace: { active: false, activeUntil: 0, recoverUntil: 0 }
      };
    } else if (type === 'signal-moth') {
      base.customEnemy = {
        kind: type,
        interval: 5.5,
        radius: 130,
        nextPulseAt: opts.nextPulseAt ?? 5.5,
        pulseAt: null,
        telegraphThreat: null
      };
    } else if (type === 'siege-spitter') {
      base.customEnemy = {
        kind: type,
        interval: 6.0,
        windup: 2.0,
        markRadius: 28,
        impactRadius: 26,
        damage: 1,
        nextShotAt: opts.nextShotAt ?? 2.2
      };
    } else if (type === 'tether-hunter') {
      base.customEnemy = {
        kind: type,
        range: 165,
        windup: 1.1,
        slowDuration: 1.8,
        pullSpeed: opts.pullSpeed ?? 72,
        pullStopDist: opts.pullStopDist ?? 18,
        nextTetherAt: opts.nextTetherAt ?? 0,
        tether: null
      };
    } else if (type === 'brood-courier') {
      base.customEnemy = {
        kind: type,
        pads: normalizePads(x, y, opts.pads),
        padIndex: 0,
        state: 'patrol',
        telegraphUntil: 0,
        nextUnloadAt: opts.nextUnloadAt ?? 0,
        eggsRemaining: opts.eggsRemaining ?? 3
      };
    } else if (type === 'echo-decoy') {
      base.customEnemy = {
        kind: type,
        interval: 4.5,
        nextDecoyAt: opts.nextDecoyAt ?? 0.6,
        decoys: []
      };
    }
    return base;
  }

  function attackAngle(a, attack) {
    if (!attack) return null;
    if (attack.kind === 'projectile' && (attack.dx || attack.dy)) {
      return Math.atan2(-attack.dy, -attack.dx);
    }
    if (attack.x !== undefined && attack.y !== undefined) {
      return Math.atan2(attack.y - a.y, attack.x - a.x);
    }
    return null;
  }

  function absorbDamage(a, n, attack, t = 0) {
    if (!a || a.type !== 'brace-beetle' || !a.customEnemy?.brace) return n;
    const b = a.customEnemy.brace;
    if (b.active && t >= b.activeUntil) b.active = false;
    if (attack?.pierce || attack?.cryoRail) {
      b.active = false;
      b.recoverUntil = Math.max(b.recoverUntil, t + 1.8);
      return n;
    }
    const from = attackAngle(a, attack);
    if (from === null) return n;
    const diff = Math.abs(Math.atan2(Math.sin(from - a.angle), Math.cos(from - a.angle)));
    const frontal = diff <= Math.PI / 3 + 1e-9;
    if (!frontal) return n;
    if (b.active && t < b.activeUntil) return 0;
    if (!b.active && t >= b.recoverUntil) {
      b.active = true;
      b.activeUntil = t + 1.6;
      b.recoverUntil = t + 4.0;
    }
    return n;
  }

  function clearTether(a) {
    const t = a?.customEnemy?.tether;
    if (t?.target && t.target.tetheredBy === a) {
      t.target.tetheredUntil = 0;
      t.target.tetheredBy = null;
    }
    if (a?.customEnemy) a.customEnemy.tether = null;
  }

  function dissolveDecoys(a, s, helpers) {
    if (!a?.customEnemy || a.type !== 'echo-decoy' || a.isDecoy) return;
    for (const d of a.customEnemy.decoys || []) {
      if (d.alive) {
        d.alive = false;
        d.hp = 0;
        helpers?.burst?.(d.x, d.y, 10, '#88d4ff');
      }
    }
    if (s?.aliens) {
      for (const d of s.aliens) {
        if (d.isDecoy && d.decoyOwner === a && d.alive) {
          d.alive = false;
          d.hp = 0;
          helpers?.burst?.(d.x, d.y, 10, '#88d4ff');
        }
      }
    }
    a.customEnemy.decoys = [];
  }

  function onKill(a, s, helpers) {
    if (!a) return;
    if (a.type === 'tether-hunter') clearTether(a);
    if (a.type === 'signal-moth' && a.customEnemy) {
      a.customEnemy.pulseAt = null;
      a.customEnemy.telegraphThreat = null;
    }
    if (a.type === 'brood-courier' && a.customEnemy) {
      a.customEnemy.eggsRemaining = 0;
      a.customEnemy.state = 'dead';
    }
    if (a.type === 'echo-decoy' && !a.isDecoy) {
      dissolveDecoys(a, s, helpers);
    }
  }

  function activeTurrets(s) {
    return (s.powerTurrets || []).filter(pt => pt.alive !== false && !pt.destroyed && pt.hp > 0 && pt.active);
  }

  function nearestVisibleHuman(a, s, maxRange, visible, includeTurrets = false) {
    let best = null;
    let bestDist = maxRange;
    const list = includeTurrets ? [...(s.humans || []), ...activeTurrets(s)] : (s.humans || []);
    for (const h of list) {
      if (!h.alive || h.hp <= 0) continue;
      const d = Math.hypot(h.x - a.x, h.y - a.y);
      if (d <= bestDist && visible(a, h)) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }

  function moveToward(a, goal, dt, speed, helpers) {
    const dx = goal.x - a.x;
    const dy = goal.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d < 1e-6) return;
    const desired = Math.atan2(dy, dx);
    a.angle = desired;
    if (helpers.navigate) {
      helpers.navigate(a, dx, dy, dt, speed);
    } else {
      const stepDist = Math.min(d, speed * dt);
      const nx = a.x + (dx / d) * stepDist;
      const ny = a.y + (dy / d) * stepDist;
      if (!helpers.blocked?.(nx, ny)) {
        a.x = nx;
        a.y = ny;
      }
    }
  }

  function stepBraceBeetle(a, s, dt, helpers) {
    const b = a.customEnemy.brace;
    if (b.active && s.t >= b.activeUntil) b.active = false;
    const target = nearestVisibleHuman(a, s, 265, helpers.visible, true);
    if (target) {
      if (!b.active && s.t >= b.recoverUntil) {
        b.active = true;
        b.activeUntil = s.t + 1.6;
        b.recoverUntil = s.t + 4.0;
      }
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      const desired = Math.atan2(target.y - a.y, target.x - a.x);
      const turn = Math.atan2(Math.sin(desired - a.angle), Math.cos(desired - a.angle));
      const maxTurn = (b.active ? 1.1 : 2.4) * dt;
      a.angle += Math.max(-maxTurn, Math.min(maxTurn, turn));
      if (d > 14) {
        const speed = (b.active ? 16 : 25) * (helpers.mult || 1);
        const dx = target.x - a.x;
        const dy = target.y - a.y;
        if (helpers.navigate) helpers.navigate(a, dx, dy, dt, speed);
      }
      a.cool = Math.max(0, a.cool - dt);
      if (d < (target.isPowerTurret ? 19 : 15) && a.cool <= 0) {
        helpers.damage(target, 1, 0, { kind: 'melee', x: a.x, y: a.y });
        a.cool = 1;
      }
    } else {
      helpers.patrol?.(a, dt, 20 * (helpers.mult || 1));
    }
  }

  function stepSignalMoth(a, s, dt, helpers) {
    const ce = a.customEnemy;
    const threat = nearestVisibleHuman(a, s, 295, helpers.visible, true);
    if (ce.pulseAt !== null) {
      if (!threat || !ce.telegraphThreat?.alive || !helpers.visible(a, ce.telegraphThreat)) {
        ce.pulseAt = null;
        ce.telegraphThreat = null;
        ce.nextPulseAt = s.t + ce.interval;
      } else if (s.t >= ce.pulseAt) {
        const rallyTarget = ce.telegraphThreat;
        s.mothPulses ??= [];
        s.mothPulses.push({ x: a.x, y: a.y, r: ce.radius, until: s.t + 0.6 });
        helpers.burst?.(a.x, a.y, 24, '#7dff8e');
        for (const other of s.aliens) {
          if (!other.alive || other === a || other.type === 'desert-worm') continue;
          if (Math.hypot(other.x - a.x, other.y - a.y) <= ce.radius) {
            other.ai = other.ai || {};
            other.ai.target = rallyTarget;
            other.ai.boredUntil = 0;
            other.ai.hesitateUntil = 0;
            other.ai.focusUntil = Math.max(other.ai.focusUntil || 0, s.t + 3.0);
            other.rallyBoostUntil = s.t + 2.5;
            other.intent = { mode: 'approach', until: s.t + 2.5, goal: { x: rallyTarget.x, y: rallyTarget.y } };
          }
        }
        ce.pulseAt = null;
        ce.telegraphThreat = null;
        ce.nextPulseAt = s.t + ce.interval;
      }
    } else if (s.t >= ce.nextPulseAt - 0.5) {
      if (threat) {
        ce.telegraphThreat = threat;
        ce.pulseAt = Math.max(s.t, ce.nextPulseAt);
        if (s.t >= ce.pulseAt) {
          stepSignalMoth(a, s, 0, helpers);
          return;
        }
      } else {
        ce.nextPulseAt = s.t + 0.5;
      }
    }
    if (threat) {
      const d = Math.hypot(threat.x - a.x, threat.y - a.y);
      a.angle = Math.atan2(threat.y - a.y, threat.x - a.x);
      if (d < 85) {
        helpers.navigate?.(a, a.x - threat.x, a.y - threat.y, dt, 26 * (helpers.mult || 1));
      } else if (d > 155) {
        helpers.navigate?.(a, threat.x - a.x, threat.y - a.y, dt, 24 * (helpers.mult || 1));
      }
    } else {
      helpers.patrol?.(a, dt, 24 * (helpers.mult || 1));
    }
  }

  function stepSiegeSpitter(a, s, dt, helpers) {
    const ce = a.customEnemy;
    const target = nearestVisibleHuman(a, s, 305, helpers.visible, true);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      const d = Math.hypot(target.x - a.x, target.y - a.y);
      if (d > 215) {
        helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 18 * (helpers.mult || 1));
      }
      if (s.t >= ce.nextShotAt) {
        s.siegeGlobs ??= [];
        s.siegeGlobs.push({
          source: a,
          startX: a.x,
          startY: a.y,
          x: target.x,
          y: target.y,
          radius: ce.markRadius,
          impactRadius: ce.impactRadius,
          damage: ce.damage,
          createdAt: s.t,
          impactAt: s.t + ce.windup,
          resolved: false
        });
        ce.nextShotAt = s.t + ce.interval;
      }
    } else {
      helpers.patrol?.(a, dt, 18 * (helpers.mult || 1));
    }
  }

  function stepTetherHunter(a, s, dt, helpers) {
    const ce = a.customEnemy;
    if (ce.tether) {
      const th = ce.tether;
      const target = th.target;
      const valid = target && target.alive && target.hp > 0 && Math.hypot(target.x - a.x, target.y - a.y) <= ce.range && helpers.visible(a, target);
      if (!th.locked) {
        if (!valid) {
          clearTether(a);
          ce.nextTetherAt = s.t + 0.6;
        } else {
          a.angle = Math.atan2(target.y - a.y, target.x - a.x);
          if (s.t >= th.lockAt) {
            th.locked = true;
            th.activeUntil = s.t + ce.slowDuration;
            target.tetheredUntil = s.t + ce.slowDuration;
            target.tetheredBy = a;
          }
        }
      } else if (!target?.alive || target.hp <= 0 || s.t >= th.activeUntil || target.tetheredUntil <= s.t || (helpers.visible && !helpers.visible(a, target))) {
        clearTether(a);
        ce.nextTetherAt = s.t + 1.5;
      } else {
        const dx = a.x - target.x;
        const dy = a.y - target.y;
        const d = Math.hypot(dx, dy);
        a.angle = Math.atan2(target.y - a.y, target.x - a.x);
        const stopDist = ce.pullStopDist ?? 18;
        const pullSpeed = ce.pullSpeed ?? 72;
        if (d > stopDist && target.type !== 'convoy-crawler' && target.type !== 'air' && !target.jetpack?.leap) {
          const stepDist = Math.min(d - stopDist, pullSpeed * dt);
          const nx = Math.max(12, Math.min(1012, target.x + (dx / d) * stepDist));
          const ny = Math.max(38, Math.min(752, target.y + (dy / d) * stepDist));
          const blocked = helpers.blocked;
          if (!blocked || !blocked(nx, target.y)) target.x = nx;
          if (!blocked || !blocked(target.x, ny)) target.y = ny;
          target.movingUntil = Math.max(target.movingUntil || 0, s.t + 0.1);
        }
      }
    } else {
      const target = nearestVisibleHuman(a, s, 255, helpers.visible);
      if (target) {
        const d = Math.hypot(target.x - a.x, target.y - a.y);
        a.angle = Math.atan2(target.y - a.y, target.x - a.x);
        if (d <= ce.range && helpers.visible(a, target) && s.t >= ce.nextTetherAt) {
          ce.tether = {
            target,
            startedAt: s.t,
            lockAt: s.t + ce.windup,
            locked: false,
            activeUntil: 0
          };
        } else if (d > 110) {
          helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 28 * (helpers.mult || 1));
        }
      } else {
        helpers.patrol?.(a, dt, 24 * (helpers.mult || 1));
      }
    }
  }

  function stepBroodCourier(a, s, dt, helpers) {
    const ce = a.customEnemy;
    if (!ce.pads.length) return;
    if (ce.state === 'telegraph') {
      if (s.t >= ce.telegraphUntil) {
        const toSpawn = Math.min(2, ce.eggsRemaining);
        for (let i = 0; i < toSpawn; i++) {
          if (s.aliens.filter(x => x.alive && x.type !== 'queen').length >= (s.rules?.maxAliens || 50)) break;
          const ox = a.x + (i === 0 ? -14 : 14);
          const oy = a.y + 14;
          if (helpers.spawnGroundBug) helpers.spawnGroundBug(ox, oy);
          ce.eggsRemaining--;
        }
        ce.padIndex = (ce.padIndex + 1) % ce.pads.length;
        ce.state = 'patrol';
        ce.nextUnloadAt = s.t + 2.0;
      }
      return;
    }
    const pad = ce.pads[ce.padIndex];
    const d = Math.hypot(pad.x - a.x, pad.y - a.y);
    if (d > 10) {
      moveToward(a, pad, dt, 28 * (helpers.mult || 1), helpers);
    } else if (ce.eggsRemaining > 0 && s.t >= ce.nextUnloadAt) {
      ce.state = 'telegraph';
      ce.telegraphUntil = s.t + 1.6;
    } else {
      ce.padIndex = (ce.padIndex + 1) % ce.pads.length;
    }
  }

  function stepEchoDecoy(a, s, dt, helpers) {
    if (a.isDecoy) {
      const target = nearestVisibleHuman(a, s, 190, helpers.visible, true);
      if (target) {
        a.angle = Math.atan2(target.y - a.y, target.x - a.x);
        if (Math.hypot(target.x - a.x, target.y - a.y) > 40) {
          helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 28 * (helpers.mult || 1));
        }
      } else {
        helpers.patrol?.(a, dt, 22 * (helpers.mult || 1));
      }
      return;
    }
    const ce = a.customEnemy;
    ce.decoys = (ce.decoys || []).filter(d => d.alive && d.hp > 0);
    if (s.t >= ce.nextDecoyAt && ce.decoys.length < 2) {
      const count = ce.decoys.length === 0 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const angle = a.angle + (i === 0 ? 1.2 : -1.2) + (s.t % 1);
        const radius = 34;
        const dx = Math.max(18, Math.min(1006, a.x + Math.cos(angle) * radius));
        const dy = Math.max(46, Math.min(750, a.y + Math.sin(angle) * radius));
        if (helpers.blocked?.(dx, dy)) continue;
        const decoy = {
          x: dx,
          y: dy,
          team: 'alien',
          type: 'echo-decoy',
          id: 0,
          alive: true,
          hp: 1,
          maxHp: 1,
          angle: a.angle,
          cool: 2,
          order: 0,
          leader: 1,
          respawn: 0,
          weapon: 0,
          weaponTime: 0,
          grenades: 0,
          external: null,
          isDecoy: true,
          decoyOwner: a
        };
        ce.decoys.push(decoy);
        s.aliens.push(decoy);
      }
      ce.nextDecoyAt = s.t + ce.interval;
    }
    const target = nearestVisibleHuman(a, s, 210, helpers.visible, true);
    if (target) {
      a.angle = Math.atan2(target.y - a.y, target.x - a.x);
      if (Math.hypot(target.x - a.x, target.y - a.y) > 95) {
        helpers.navigate?.(a, target.x - a.x, target.y - a.y, dt, 24 * (helpers.mult || 1));
      }
    } else {
      helpers.patrol?.(a, dt, 22 * (helpers.mult || 1));
    }
  }

  function step(s, dt, helpers = {}) {
    if (!s || dt <= 0) return;

    // Resolve active siege acid globs even if spitter moved or died after launch.
    if (s.siegeGlobs?.length) {
      for (const g of s.siegeGlobs) {
        if (g.resolved || s.t < g.impactAt) continue;
        g.resolved = true;
        helpers.burst?.(g.x, g.y, g.impactRadius, '#b6f249');
        for (const h of s.humans || []) {
          if (h.alive && h.hp > 0 && Math.hypot(h.x - g.x, h.y - g.y) <= g.impactRadius) {
            helpers.damage?.(h, g.damage, 0, { kind: 'acid', x: g.x, y: g.y });
          }
        }
        for (const pt of activeTurrets(s)) {
          if (Math.hypot(pt.x - g.x, pt.y - g.y) <= g.impactRadius + 8) {
            helpers.damage?.(pt, Math.max(2, g.damage * 2), 0, { kind: 'acid', x: g.x, y: g.y });
          }
        }
      }
      s.siegeGlobs = s.siegeGlobs.filter(g => !g.resolved);
    }

    if (s.mothPulses?.length) {
      s.mothPulses = s.mothPulses.filter(p => p.until > s.t);
    }

    const lines = [];
    for (const a of s.aliens || []) {
      if (!a.alive || a.hp <= 0) {
        if (is(a)) onKill(a, s, helpers);
        continue;
      }
      if (!is(a)) continue;
      if (a.type === 'brace-beetle') stepBraceBeetle(a, s, dt, helpers);
      else if (a.type === 'signal-moth') stepSignalMoth(a, s, dt, helpers);
      else if (a.type === 'siege-spitter') stepSiegeSpitter(a, s, dt, helpers);
      else if (a.type === 'tether-hunter') {
        stepTetherHunter(a, s, dt, helpers);
        if (a.customEnemy?.tether?.target?.alive) {
          const th = a.customEnemy.tether;
          lines.push({
            source: a,
            target: th.target,
            x1: a.x,
            y1: a.y,
            x2: th.target.x,
            y2: th.target.y,
            locked: th.locked,
            progress: th.locked ? 1 : Math.min(1, (s.t - th.startedAt) / a.customEnemy.windup)
          });
        }
      } else if (a.type === 'brood-courier') stepBroodCourier(a, s, dt, helpers);
      else if (a.type === 'echo-decoy') stepEchoDecoy(a, s, dt, helpers);
    }

    if (lines.length || s.tetherLines) {
      s.tetherLines = lines;
    }
  }

  function draw(ctx, s) {
    if (!ctx || !s) return;
    const hasPulses = Boolean(s.mothPulses?.length);
    const hasGlobs = Boolean(s.siegeGlobs?.length);
    const hasTethers = Boolean(s.tetherLines?.length);
    if (!hasPulses && !hasGlobs && !hasTethers) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, 1024, 732);
    ctx.clip();

    if (hasPulses) {
      for (const p of s.mothPulses) {
        const life = Math.max(0, Math.min(1, (p.until - s.t) / 0.6));
        const r = p.r * (1 - life * 0.55);
        ctx.strokeStyle = '#6dff8f';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.7 * life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (hasGlobs) {
      for (const g of s.siegeGlobs) {
        const total = Math.max(0.1, g.impactAt - g.createdAt);
        const progress = Math.max(0, Math.min(1, (s.t - g.createdAt) / total));
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = '#ff6b3d';
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#ffb84d';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#ff4433';
        ctx.beginPath();
        ctx.arc(g.x, g.y, Math.max(4, g.radius * progress), 0, Math.PI * 2);
        ctx.stroke();

        const ax = g.startX + (g.x - g.startX) * progress;
        const ay = g.startY + (g.y - g.startY) * progress - Math.sin(progress * Math.PI) * 32;
        ctx.fillStyle = '#c5ff4d';
        ctx.beginPath();
        ctx.arc(ax, Math.max(39, ay), 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (hasTethers) {
      for (const l of s.tetherLines) {
        ctx.globalAlpha = l.locked ? 0.9 : 0.65;
        ctx.strokeStyle = l.locked ? '#d46bff' : '#f2a2ff';
        ctx.lineWidth = l.locked ? 2.5 : 1.5;
        if (!l.locked) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(l.x1, Math.max(38, l.y1));
        ctx.lineTo(l.x2, Math.max(38, l.y2));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.restore();
  }

  function drawEnemy(ctx, a, s) {
    if (!ctx || !a) return;
    if (window.TriumphEnemyPixelArt?.drawEnemy?.(ctx, a, s)) return;
    const t = s?.t || 0;
    ctx.save();
    ctx.translate(Math.round(a.x), Math.round(a.y));
    if (a.isDecoy) ctx.globalAlpha = 0.45 + 0.12 * Math.sin(t * 14);
    ctx.rotate(a.angle || 0);

    if (a.type === 'brace-beetle') {
      ctx.fillStyle = '#5c462c';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 11, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#997542';
      ctx.fillRect(1, -6, 8, 12);
      if (a.customEnemy?.brace?.active && t < a.customEnemy.brace.activeUntil) {
        ctx.strokeStyle = '#ffbe3d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 14, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
      }
    } else if (a.type === 'signal-moth') {
      const wing = 4 + Math.sin(t * 18) * 2;
      ctx.fillStyle = '#4f9c74';
      ctx.beginPath();
      ctx.ellipse(-2, -7 - wing * 0.2, 6, 9, -0.4, 0, Math.PI * 2);
      ctx.ellipse(-2, 7 + wing * 0.2, 6, 9, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8aff9e';
      ctx.fillRect(-5, -3, 12, 6);
      if (a.customEnemy?.pulseAt !== null) {
        ctx.strokeStyle = '#7dff8e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (a.type === 'siege-spitter') {
      ctx.fillStyle = '#4e592d';
      ctx.beginPath();
      ctx.ellipse(-4, 0, 12, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b4e64c';
      ctx.beginPath();
      ctx.arc(-5, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d4743b';
      ctx.fillRect(4, -3, 8, 6);
    } else if (a.type === 'tether-hunter') {
      ctx.fillStyle = '#47365c';
      ctx.beginPath();
      ctx.ellipse(-1, 0, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d46bff';
      ctx.fillRect(4, -3, 6, 6);
    } else if (a.type === 'brood-courier') {
      ctx.fillStyle = '#6b5b43';
      ctx.beginPath();
      ctx.ellipse(-2, 0, 14, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      const pulse = a.customEnemy?.state === 'telegraph' ? 0.65 + 0.35 * Math.sin(t * 14) : 1;
      ctx.fillStyle = a.customEnemy?.state === 'telegraph' ? '#ffe052' : '#d6b44b';
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(-4, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff59c';
      const eggs = a.customEnemy?.eggsRemaining || 0;
      for (let i = 0; i < eggs; i++) ctx.fillRect(-10 + i * 4, -14, 3, 3);
    } else if (a.type === 'echo-decoy') {
      ctx.fillStyle = a.isDecoy ? '#5bc7ff' : '#4a558f';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9cf0ff';
      ctx.lineWidth = 1.5;
      if (a.isDecoy) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  return Object.freeze({
    TYPES,
    is,
    create,
    absorbDamage,
    onKill,
    step,
    draw,
    drawEnemy
  });
})();
