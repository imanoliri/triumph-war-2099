'use strict';
// Declarative interactive map-element toolkit: doors, props, cannons, flowers, crystal, pickups, laserGates, telepads, floorHazards.
window.TriumphMapElements = (() => {
  const PICKUP_OBJECTS = Object.freeze({
    troops: 63,
    air: 64,
    tank: 65,
    blitz: 99,
    auto: 53,
    plasma: 54,
    flame: 55,
    rapid: 55,
    grenade: 56
  });

  const PROP_OBJECTS = Object.freeze({
    canister: 70,
    drum: 71,
    wall: 301
  });

  function imageInfo(original, objectId) {
    const o = original?.objects?.[objectId];
    if (!o) return null;
    const anim = o.animations?.[0] || Object.values(o.animations || {})[0];
    const dir = anim ? Object.values(anim)[0] : null;
    const handle = dir?.frames?.[0] ?? o.image;
    return handle !== undefined ? (original?.images?.[handle] || null) : null;
  }

  function isDisarmed(s, hazard) {
    return Boolean(hazard.terminalKey && s?.terminals?.some(t => t.key === hazard.terminalKey && t.active));
  }

  function isInteractiveTelepad(pad) {
    return Boolean(pad && (pad.id !== undefined || pad.targetId !== undefined || pad.lastWarpAt !== undefined));
  }

  function isGroundUnit(u) {
    return Boolean(u && u.alive && (u.hp === undefined || u.hp > 0) && u.type !== 'air' && !u.jetpack?.leap);
  }

  function distance(a, b, distFn) {
    return distFn ? distFn(a, b) : Math.hypot(a.x - b.x, a.y - b.y);
  }

  function findWarpDestination(target, blocked) {
    if (!blocked || !blocked(target.x, target.y)) return { x: target.x, y: target.y };
    for (const r of [4, 8, 12, 14]) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const x = target.x + Math.cos(a) * r;
        const y = target.y + Math.sin(a) * r;
        if (!blocked(x, y)) return { x, y };
      }
    }
    return null;
  }

  function initialize(s, m, { original, sourceRules } = {}) {
    if (!s || !m) return;

    if (Array.isArray(m.doors)) {
      s.doors = m.doors.map(d => {
        const obj = d.object || 244;
        const info = imageInfo(original, obj) || { width: 30, height: 23, hx: 0, hy: 23 };
        const x = d.x - info.hx;
        const y = d.y - info.hy;
        const w = d.w || info.width;
        const h = d.h || info.height;
        return {
          ...d,
          object: obj,
          x,
          y,
          w,
          h,
          cx: d.x,
          cy: d.y,
          drawX: d.x,
          drawY: d.y,
          spriteW: info.width,
          spriteH: info.height,
          hx: info.hx,
          hy: info.hy,
          open: false,
          locked: !!d.locked,
          damage: 0
        };
      });
    }

    if (Array.isArray(m.props)) {
      s.props = m.props.map(p => {
        const kind = p.kind || (p.wall ? 'wall' : 'drum');
        const wall = kind === 'wall' || !!p.wall;
        const obj = p.object || PROP_OBJECTS[kind] || (wall ? 301 : 71);
        const fallback = wall
          ? { width: 15, height: 60, hx: 0, hy: 0 }
          : kind === 'canister'
            ? { width: 9, height: 13, hx: 4, hy: 9 }
            : { width: 16, height: 25, hx: 8, hy: 18 };
        const info = imageInfo(original, obj) || fallback;
        const w = p.w || info.width;
        const h = p.h || info.height;
        return {
          ...p,
          kind,
          object: obj,
          x: p.x,
          y: p.y,
          hp: p.hp ?? (wall ? 12 : 4),
          wall,
          left: p.x - info.hx,
          top: p.y - info.hy,
          w,
          h,
          spriteW: info.width,
          spriteH: info.height,
          hx: info.hx,
          hy: info.hy
        };
      });
    }

    if (Array.isArray(m.cannons)) {
      s.cannons = m.cannons.map(c => ({
        ...c,
        x: c.x,
        y: c.y,
        object: c.object || 341,
        occupant: null,
        cool: 0
      }));
    }

    s.flowers = (m.flowers || []).map(f =>
      Array.isArray(f)
        ? { x: f[0], y: f[1], alive: true, object: 108, spawnedAt: 0 }
        : { ...f, alive: f.alive ?? true, object: f.object || 108, spawnedAt: f.spawnedAt ?? 0 }
    );

    if (m.crystal) {
      const c = Array.isArray(m.crystal) ? { x: m.crystal[0], y: m.crystal[1] } : m.crystal;
      s.crystal = {
        ...c,
        x: c.x,
        y: c.y,
        hp: c.hp || sourceRules?.crystalHealth || 7,
        object: c.object || 547,
        recovered: false
      };
    } else {
      s.crystal = null;
    }

    const rawPickups = [...(m.support || []), ...(m.weapons || []), ...(m.pickups || [])];
    s.pickups = rawPickups.map(p => ({
      ...p,
      ...(p.object ? {} : PICKUP_OBJECTS[p.type] ? { object: PICKUP_OBJECTS[p.type] } : {})
    }));

    s.laserGates = (m.laserGates || []).map(g => ({
      ...g,
      active: g.active ?? true,
      color: g.color || '#ff4d6d'
    }));

    s.bridges = (m.bridges || []).map(b => ({
      ...b,
      active: b.active ?? false,
      color: b.color || '#38e8ff'
    }));

    s.powerTurrets = (m.powerTurrets || []).map(t => {
      const hp = t.hp ?? 14;
      return {
        ...t,
        hp,
        maxHp: t.maxHp ?? hp,
        alive: t.alive ?? true,
        destroyed: Boolean(t.destroyed),
        team: 'human',
        isPowerTurret: true,
        active: t.active ?? !t.terminalKey,
        angle: t.angle ?? 0,
        cool: 0,
        range: t.range ?? 230,
        interval: t.interval ?? 0.55,
        damage: t.damage ?? 2
      };
    });

    s.alarmReversal = m.alarmReversal ? { ...m.alarmReversal } : null;
    s.alarmTriggered = false;
    s.alarmTriggeredAt = -10;
    s.alarmPending = [];

    s.telepads = (m.telepads || []).map(p => ({
      ...p,
      radius: p.radius || 20,
      cooldown: p.cooldown || 2.5,
      object: p.object || 386,
      lastWarpAt: -10
    }));

    s.floorHazards = (m.floorHazards || []).map(h => {
      const kind = h.kind || 'cryo';
      if (kind === 'slag') {
        const cooldownDuration = h.cooldownDuration ?? 1.5;
        return {
          ...h,
          kind,
          radius: h.radius || 45,
          damage: h.damage ?? 1,
          interval: h.interval ?? 0.5,
          warningDuration: h.warningDuration ?? 1.0,
          activeDuration: h.activeDuration ?? 1.5,
          cooldownDuration,
          phase: h.phase || 'cooldown',
          timer: h.timer ?? cooldownDuration,
          damageTimer: h.damageTimer ?? 0
        };
      }
      if (kind === 'acid') {
        return {
          ...h,
          kind,
          radius: h.radius || 42,
          damage: h.damage ?? 1,
          interval: h.interval ?? 1.8,
          active: h.active ?? true
        };
      }
      return {
        ...h,
        kind: 'cryo',
        radius: h.radius || 46,
        slowFactor: h.slowFactor ?? 0.58,
        active: h.active ?? true
      };
    });
  }

  function blocksPoint(s, x, y) {
    if (s?.laserGates?.some(g => g.active && x >= g.x - 2 && x <= g.x + g.w + 2 && y >= g.y - 2 && y <= g.y + g.h + 2)) {
      return true;
    }
    if (s?.bridges?.some(b => !b.active && x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y - 2 && y <= b.y + b.h + 2)) {
      return true;
    }
    return false;
  }

  function revision(s) {
    const gates = s?.laserGates?.length ? s.laserGates.map(g => Number(!!g.active)).join('') : '';
    const bridges = s?.bridges?.length ? s.bridges.map(b => Number(!!b.active)).join('') : '';
    if (!gates && !bridges) return '';
    return gates + (bridges ? '|' + bridges : '');
  }

  function terminalHasLink(s, terminal) {
    const key = terminal?.key;
    if (!key || !s) return false;
    return Boolean(
      (s.laserGates || []).some(g => g.terminalKey === key) ||
      (s.doors || []).some(d => d.terminalKey === key) ||
      (s.floorHazards || []).some(h => h.terminalKey === key) ||
      (s.bridges || []).some(b => b.terminalKey === key) ||
      (s.powerTurrets || []).some(pt => pt.terminalKey === key) ||
      (s.alarmReversal?.trigger === 'terminal' && s.alarmReversal.triggerKey === key)
    );
  }

  function flushAlarmSpawns(s, { spawn, burst } = {}) {
    if (!s?.alarmPending?.length || !spawn) return;
    const maxAliens = s.rules?.maxAliens || 50;
    while (s.alarmPending.length && s.alarmPending[0].at <= s.t) {
      if ((s.aliens?.filter(a => a.alive).length || 0) >= maxAliens) {
        s.alarmPending[0].at = s.t + 0.5;
        break;
      }
      const next = s.alarmPending.shift();
      spawn(next.x, next.y);
      burst?.(next.x, next.y, 12, '#ff4d4d');
    }
  }

  function triggerAlarm(s, services = {}) {
    const ar = s?.alarmReversal;
    if (!ar || s.alarmTriggered) return false;
    const { sound, burst } = services;
    s.alarmTriggered = true;
    s.alarmTriggeredAt = s.t || 0;
    for (const d of s.doors || []) {
      if (d.key && ar.unlockDoors?.includes(d.key)) {
        d.locked = false;
        d.open = true;
        burst?.(d.cx, d.cy, 14, '#ffb347');
      }
    }
    for (const g of s.laserGates || []) {
      if (g.active && g.key && ar.dropLaserGates?.includes(g.key)) {
        g.active = false;
        burst?.(g.x + g.w / 2, g.y + g.h / 2, 16, '#7ce8ff');
      }
    }
    for (const b of s.bridges || []) {
      if (!b.active && b.key && ar.openBridges?.includes(b.key)) {
        b.active = true;
        burst?.(b.x + b.w / 2, b.y + b.h / 2, 20, b.color || '#38e8ff');
      }
    }
    if (ar.wave?.points?.length) {
      const count = ar.wave.bugsPerPoint ?? 2;
      s.alarmPending = s.alarmPending || [];
      let delayIdx = 0;
      for (let i = 0; i < count; i++) {
        for (const [x, y] of ar.wave.points) {
          s.alarmPending.push({ at: (s.t || 0) + (delayIdx === 0 ? 0 : i * 0.35), x, y });
          delayIdx++;
        }
      }
      flushAlarmSpawns(s, services);
    }
    sound?.(46, 0.5);
    return true;
  }

  function onTerminalActivated(s, terminal, services = {}) {
    if (!s || !terminal) return;
    const { sound, burst } = services;
    const key = terminal.key;
    for (const d of s.doors || []) {
      const byList = Boolean(d.key && terminal.unlocksDoors?.includes(d.key));
      const byTerm = Boolean(key && d.terminalKey && d.terminalKey === key);
      if (byList || byTerm) d.locked = false;
    }
    let activated = false;
    for (const g of s.laserGates || []) {
      if (g.active && key && g.terminalKey === key) {
        g.active = false;
        activated = true;
        burst?.(g.x + g.w / 2, g.y + g.h / 2, 16, '#7ce8ff');
      }
    }
    for (const b of s.bridges || []) {
      if (!b.active && key && b.terminalKey === key) {
        b.active = true;
        activated = true;
        burst?.(b.x + b.w / 2, b.y + b.h / 2, 22, b.color || '#38e8ff');
      }
    }
    for (const pt of s.powerTurrets || []) {
      if (!pt.active && pt.alive !== false && !pt.destroyed && key && pt.terminalKey === key) {
        pt.active = true;
        activated = true;
        burst?.(pt.x, pt.y, 18, '#7ce8ff');
      }
    }
    if (s.alarmReversal?.trigger === 'terminal' && key && s.alarmReversal.triggerKey === key) {
      triggerAlarm(s, services);
    }
    if (activated) sound?.(46, 0.4);
  }

  function speedMultiplier(s, u) {
    if (!s?.floorHazards?.length || !u || u.type === 'air' || u.jetpack?.leap) return 1;
    let mult = 1;
    for (const h of s.floorHazards) {
      if (h.kind !== 'cryo' || h.active === false || isDisarmed(s, h)) continue;
      if (Math.hypot(u.x - h.x, u.y - h.y) <= h.radius) {
        const cryoMult = (u.type === 'winter-gunner' || u.type === 'snow-sniper') ? 0.85 : (h.slowFactor ?? 0.58);
        if (cryoMult < mult) mult = cryoMult;
      }
    }
    return mult;
  }

  function useTelepad(s, u, pad, { sound, burst, blocked } = {}) {
    if (!s || !u || !pad) return false;
    if (u.team !== 'human' || !u.alive || (u.hp !== undefined && u.hp <= 0)) return false;
    if (u.type === 'air' || u.type === 'convoy-crawler' || u.type === 'combat-drone' || u.cannon !== undefined) return false;
    if (!isInteractiveTelepad(pad) || pad.targetId === undefined) return false;
    if (s.t - (pad.lastWarpAt ?? -10) < 0.4) return false;
    if ((u.teleportCooldownUntil || 0) > s.t) return false;
    const target = (s.telepads || []).find(p => isInteractiveTelepad(p) && p.id !== undefined && p.id === pad.targetId);
    if (!target) return false;
    const dest = findWarpDestination(target, blocked);
    if (!dest) return false;
    const ox = u.x;
    const oy = u.y;
    u.x = dest.x;
    u.y = dest.y;
    u.teleportCooldownUntil = s.t + (pad.cooldown || 2.5);
    pad.lastWarpAt = s.t;
    target.lastWarpAt = s.t;
    u.attackMove = null;
    u.anchor = { x: dest.x, y: dest.y };
    burst?.(ox, oy, 18, '#7ce8ff');
    burst?.(dest.x, dest.y, 18, '#7ce8ff');
    sound?.(46, 0.35);
    return true;
  }

  function updateFloorHazards(s, dt, { damage, sound, burst, dist }) {
    const hazards = s.floorHazards;
    if (!hazards?.length) return;
    const units = [...(s.humans || []), ...(s.aliens || [])];
    const acidHazards = hazards.filter(h => h.kind === 'acid' && h.active !== false && !isDisarmed(s, h));
    if (acidHazards.length) {
      for (const u of units) {
        if (!isGroundUnit(u)) continue;
        const hit = acidHazards.find(h => distance(u, h, dist) <= h.radius);
        if (hit) {
          u.acidTimer = (u.acidTimer || 0) + dt;
          const interval = hit.interval ?? 1.8;
          if (u.acidTimer >= interval) {
            u.acidTimer -= interval;
            damage?.(u, hit.damage ?? 1, 0);
            burst?.(u.x, u.y, 8, '#a6ff4d');
          }
        } else if (u.acidTimer) {
          u.acidTimer = 0;
        }
      }
    } else {
      for (const u of units) if (u.acidTimer) u.acidTimer = 0;
    }

    for (const h of hazards) {
      if (h.kind !== 'slag') continue;
      if (isDisarmed(s, h)) {
        h.phase = 'cooldown';
        h.damageTimer = 0;
        continue;
      }
      if (h.phase === 'warning' && s.cryoDomes?.some(d => d.until > s.t && Math.hypot(h.x - d.x, h.y - d.y) <= (h.radius || 45) + d.radius)) {
        h.phase = 'cooldown';
        h.timer = (h.cooldownDuration ?? 1.5) + 1.5;
        h.damageTimer = 0;
        h.quenchedUntil = s.t + 1.5;
        burst?.(h.x, h.y, Math.round((h.radius || 45) * 0.65), '#96ecff');
        continue;
      }
      h.timer -= dt;
      if (h.phase === 'cooldown') {
        if (h.timer <= 0) {
          h.phase = 'warning';
          h.timer = h.warningDuration ?? 1.0;
        }
      } else if (h.phase === 'warning') {
        if (h.timer <= 0) {
          h.phase = 'active';
          h.timer = h.activeDuration ?? 1.5;
          h.damageTimer = 0;
          sound?.(15, 0.3);
        }
      } else if (h.phase === 'active') {
        h.damageTimer -= dt;
        if (h.damageTimer <= 0) {
          h.damageTimer = h.interval ?? 0.5;
          for (const u of units) {
            if (isGroundUnit(u) && distance(u, h, dist) <= h.radius) {
              damage?.(u, h.damage ?? 1, 0);
              burst?.(u.x, u.y, 8, '#ff4500');
            }
          }
        }
        if (h.timer <= 0) {
          h.phase = 'cooldown';
          h.timer = h.cooldownDuration ?? 1.5;
        }
      }
    }
  }

  function damageTurret(s, pt, amount, { burst, sound } = {}) {
    if (!pt || pt.alive === false || pt.destroyed || !(pt.hp > 0) || !(amount > 0)) return false;
    pt.hp = Math.max(0, pt.hp - amount);
    pt.lastHitAt = s?.t || 0;
    if (pt.hp <= 0) {
      pt.hp = 0;
      pt.alive = false;
      pt.active = false;
      pt.destroyed = true;
      burst?.(pt.x, pt.y, 28, '#ff9248');
      sound?.(25, 0.4);
    } else {
      burst?.(pt.x, pt.y, 10, '#ffae52');
    }
    return true;
  }

  function updatePowerTurrets(s, dt, { visible, dist, sound, bullets }) {
    for (const pt of s.powerTurrets || []) {
      if (!pt.active || pt.alive === false || pt.destroyed || pt.hp <= 0) continue;
      pt.cool = Math.max(0, (pt.cool || 0) - dt);
      if (pt.cool > 0) continue;
      let best = null;
      let bestD = pt.range ?? 230;
      for (const a of s.aliens || []) {
        if (!a.alive || a.hp <= 0) continue;
        if (a.type === 'desert-worm' && window.TriumphDesertWorm && !window.TriumphDesertWorm.exposed(a)) continue;
        if (a.boss?.untargetable) continue;
        const d = distance(pt, a, dist);
        if (d <= bestD && (!visible || visible(pt, a))) {
          bestD = d;
          best = a;
        }
      }
      if (!best) continue;
      pt.angle = Math.atan2(best.y - pt.y, best.x - pt.x);
      pt.cool = pt.interval ?? 0.55;
      bullets?.push({
        x: pt.x + Math.cos(pt.angle) * 12,
        y: pt.y + Math.sin(pt.angle) * 12,
        dx: Math.cos(pt.angle),
        dy: Math.sin(pt.angle),
        team: 'human',
        owner: 0,
        life: (pt.range ?? 230) / 340,
        speed: 340,
        damage: pt.damage ?? 2,
        plasma: true
      });
      sound?.(12, 0.14);
    }
  }

  function updateAlarmReversal(s, services = {}) {
    const ar = s.alarmReversal;
    if (!ar || s.alarmTriggered) return;
    const { dist } = services;
    if (ar.trigger === 'crystal' && s.crystal) {
      const r = ar.radius ?? 48;
      if (s.crystal.recovered || (s.humans || []).some(u => u.alive && distance(u, s.crystal, dist) <= r)) {
        triggerAlarm(s, services);
      }
    } else if (ar.trigger === 'proximity') {
      const r = ar.radius ?? 52;
      if ((s.humans || []).some(u => u.alive && distance(u, ar, dist) <= r)) {
        triggerAlarm(s, services);
      }
    }
  }

  function update(s, dt, services = {}) {
    if (!s) return;
    updateFloorHazards(s, dt, services);
    updatePowerTurrets(s, dt, services);
    updateAlarmReversal(s, services);
    flushAlarmSpawns(s, services);
  }

  function draw(ctx, s, { sprite } = {}) {
    const telepads = (s?.telepads || []).filter(isInteractiveTelepad);
    if (!s?.floorHazards?.length && !telepads.length && !s?.laserGates?.length && !s?.bridges?.length && !s?.powerTurrets?.length && !s?.alarmTriggered) return;
    const t = s.t || 0;
    ctx.save();
    for (const b of s.bridges || []) {
      const color = b.color || '#38e8ff';
      const horiz = b.w >= b.h;
      if (b.active) {
        ctx.fillStyle = color + '33';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#d4faff99';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (horiz) {
          ctx.moveTo(b.x, b.y + 4);
          ctx.lineTo(b.x + b.w, b.y + 4);
          ctx.moveTo(b.x, b.y + b.h - 4);
          ctx.lineTo(b.x + b.w, b.y + b.h - 4);
        } else {
          ctx.moveTo(b.x + 4, b.y);
          ctx.lineTo(b.x + 4, b.y + b.h);
          ctx.moveTo(b.x + b.w - 4, b.y);
          ctx.lineTo(b.x + b.w - 4, b.y + b.h);
        }
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#ff6b5766';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.setLineDash([]);
      }
      ctx.fillStyle = b.active ? color : '#ff6b57';
      ctx.fillRect(b.x - 3, b.y - 3, 6, 6);
      ctx.fillRect(b.x + b.w - 3, b.y - 3, 6, 6);
      ctx.fillRect(b.x - 3, b.y + b.h - 3, 6, 6);
      ctx.fillRect(b.x + b.w - 3, b.y + b.h - 3, 6, 6);
    }
    for (const h of s.floorHazards || []) {
      const disarmed = isDisarmed(s, h);
      if (h.kind === 'cryo') {
        ctx.fillStyle = disarmed ? '#3a506022' : '#6ee7ff2b';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = disarmed ? '#58788a55' : '#9cf3ffaa';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (h.kind === 'acid') {
        ctx.fillStyle = disarmed ? '#485a3822' : '#8ef54233';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = disarmed ? '#687a5855' : '#b7ff5ca8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (h.kind === 'slag') {
        if (disarmed) {
          ctx.fillStyle = '#22558833';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#4488cc66';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (h.phase === 'warning') {
          ctx.fillStyle = '#ff880033';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffaa00aa';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (h.phase === 'active') {
          ctx.fillStyle = '#ff330055';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ff0000dd';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          ctx.fillStyle = (h.quenchedUntil || 0) > t ? '#2a6f8f33' : '#33110022';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();
          if ((h.quenchedUntil || 0) > t) {
            ctx.strokeStyle = '#96ecffaa';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
    }

    for (const pad of telepads) {
      sprite?.(pad.object || 386, pad.x - 15, pad.y - 15);
      const pulse = (Math.sin(t * 4) + 1) * 0.5;
      ctx.strokeStyle = '#7ce8ffaa';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pad.x, pad.y, Math.max(8, (pad.radius || 20) * (0.65 + pulse * 0.3)), 0, Math.PI * 2);
      ctx.stroke();
      if (pad.targetId !== undefined) {
        ctx.strokeStyle = `rgba(124, 232, 255, ${(0.28 + pulse * 0.25).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, (pad.radius || 20) + 2, 0, Math.PI * 2);
        ctx.stroke();
        const cy = pad.y - (pad.radius || 20) - 5 - pulse * 2;
        ctx.strokeStyle = '#9ef3ffcc';
        ctx.lineWidth = 1.5;
        for (const dy of [0, 4]) {
          ctx.beginPath();
          ctx.moveTo(pad.x - 4, cy + dy + 3);
          ctx.lineTo(pad.x, cy + dy);
          ctx.lineTo(pad.x + 4, cy + dy + 3);
          ctx.stroke();
        }
      }
    }

    for (const g of s.laserGates || []) {
      const horizontal = g.w >= g.h;
      const color = g.color || '#ff4d6d';
      const e1 = horizontal ? { x: g.x, y: g.y + g.h / 2 } : { x: g.x + g.w / 2, y: g.y };
      const e2 = horizontal ? { x: g.x + g.w, y: g.y + g.h / 2 } : { x: g.x + g.w / 2, y: g.y + g.h };
      if (g.active) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(e1.x, e1.y);
        ctx.lineTo(e2.x, e2.y);
        ctx.stroke();
        ctx.strokeStyle = '#ffd6e0cc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(e1.x, e1.y);
        ctx.lineTo(e2.x, e2.y);
        ctx.stroke();
      }
      ctx.fillStyle = g.active ? '#2b313a' : '#3a4652';
      ctx.fillRect(e1.x - 4, e1.y - 4, 8, 8);
      ctx.fillRect(e2.x - 4, e2.y - 4, 8, 8);
      ctx.fillStyle = g.active ? color : '#7ce8ff';
      ctx.fillRect(e1.x - 2, e1.y - 2, 4, 4);
      ctx.fillRect(e2.x - 2, e2.y - 2, 4, 4);
    }

    for (const pt of s.powerTurrets || []) {
      ctx.save();
      ctx.translate(Math.round(pt.x), Math.round(pt.y));
      if (pt.destroyed || pt.alive === false || pt.hp <= 0) {
        ctx.fillStyle = '#1d1b1a';
        ctx.fillRect(-10, -10, 20, 20);
        ctx.strokeStyle = '#5c4236';
        ctx.lineWidth = 2;
        ctx.strokeRect(-10, -10, 20, 20);
        ctx.strokeStyle = '#8c4b35';
        ctx.beginPath();
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);
        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      ctx.fillStyle = '#242b33';
      ctx.fillRect(-10, -10, 20, 20);
      const damaged = pt.maxHp && pt.hp < pt.maxHp;
      ctx.strokeStyle = !pt.active ? '#856552' : damaged && pt.hp <= pt.maxHp * 0.4 ? '#ff7d47' : '#66e8ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.rotate(pt.angle || 0);
      ctx.fillStyle = pt.active ? '#416376' : '#4a4742';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillStyle = '#1b2228';
      ctx.fillRect(2, -4, 12, 3);
      ctx.fillRect(2, 1, 12, 3);
      ctx.fillStyle = pt.active ? (damaged ? '#ffd166' : '#8cf4ff') : '#c27b52';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }

    if (s.alarmTriggered) {
      ctx.strokeStyle = Math.sin(t * 6) > 0 ? '#ff4438cc' : '#ff443855';
      ctx.lineWidth = 3;
      for (const [cx, cy, dx, dy] of [[8, 42, 1, 1], [1016, 42, -1, 1], [8, 760, 1, -1], [1016, 760, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(cx + 28 * dx, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + 28 * dy);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  return Object.freeze({
    initialize,
    blocksPoint,
    revision,
    terminalHasLink,
    onTerminalActivated,
    speedMultiplier,
    isInteractiveTelepad,
    useTelepad,
    damageTurret,
    update,
    draw
  });
})();
