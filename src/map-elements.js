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
        return {
          ...d,
          object: obj,
          x: d.x - info.hx,
          y: d.y - info.hy,
          w: info.width,
          h: info.height,
          cx: d.x,
          cy: d.y,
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
          w: info.width,
          h: info.height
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
        ? { x: f[0], y: f[1], alive: true, object: 108 }
        : { ...f, alive: f.alive ?? true, object: f.object || 108 }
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
    if (!s?.laserGates?.length) return false;
    return s.laserGates.some(g => g.active && x >= g.x - 2 && x <= g.x + g.w + 2 && y >= g.y - 2 && y <= g.y + g.h + 2);
  }

  function revision(s) {
    if (!s?.laserGates?.length) return '';
    return s.laserGates.map(g => Number(!!g.active)).join('');
  }

  function onTerminalActivated(s, terminal, { sound, burst } = {}) {
    if (!s || !terminal) return;
    const key = terminal.key;
    for (const d of s.doors || []) {
      const byList = Boolean(d.key && terminal.unlocksDoors?.includes(d.key));
      const byTerm = Boolean(key && d.terminalKey && d.terminalKey === key);
      if (byList || byTerm) d.locked = false;
    }
    let dropped = false;
    for (const g of s.laserGates || []) {
      if (g.active && key && g.terminalKey === key) {
        g.active = false;
        dropped = true;
        burst?.(g.x + g.w / 2, g.y + g.h / 2, 16, '#7ce8ff');
      }
    }
    if (dropped) sound?.(46, 0.4);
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

  function updateTelepads(s, { sound, burst, blocked, dist }) {
    const pads = (s.telepads || []).filter(isInteractiveTelepad);
    if (!pads.length) return;
    for (const pad of pads) {
      if (pad.targetId === undefined || s.t - (pad.lastWarpAt ?? -10) < 0.4) continue;
      const target = pads.find(p => p.id !== undefined && p.id === pad.targetId);
      if (!target) continue;
      for (const u of s.humans || []) {
        if (s.t - (pad.lastWarpAt ?? -10) < 0.4) break;
        if (u.team !== 'human' || !u.alive || u.type === 'air' || u.type === 'convoy-crawler' || u.type === 'combat-drone') continue;
        if (u.cannon !== undefined || (u.teleportCooldownUntil || 0) > s.t) continue;
        if (distance(u, pad, dist) > pad.radius) continue;
        const dest = findWarpDestination(target, blocked);
        if (!dest) continue;
        const ox = u.x;
        const oy = u.y;
        u.x = dest.x;
        u.y = dest.y;
        u.teleportCooldownUntil = s.t + pad.cooldown;
        pad.lastWarpAt = s.t;
        target.lastWarpAt = s.t;
        burst?.(ox, oy, 18, '#7ce8ff');
        burst?.(dest.x, dest.y, 18, '#7ce8ff');
        sound?.(46, 0.35);
      }
    }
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

  function update(s, dt, services = {}) {
    if (!s) return;
    updateTelepads(s, services);
    updateFloorHazards(s, dt, services);
  }

  function draw(ctx, s, { sprite } = {}) {
    const telepads = (s?.telepads || []).filter(isInteractiveTelepad);
    if (!s?.floorHazards?.length && !telepads.length && !s?.laserGates?.length) return;
    const t = s.t || 0;
    ctx.save();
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
          ctx.fillStyle = '#33110022';
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();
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
    ctx.restore();
  }

  return Object.freeze({
    initialize,
    blocksPoint,
    revision,
    onTerminalActivated,
    speedMultiplier,
    update,
    draw
  });
})();
