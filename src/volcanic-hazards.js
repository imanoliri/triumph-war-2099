'use strict';
// Custom Volcanic Forge Strike mechanics: thermal hazard choke points and pressure calibration.
window.TriumphVolcanicHazards = (() => {
  const rules = Object.freeze({
    triggerRadius: 45,
    warningDuration: 1.0,
    activeDuration: 1.5,
    cooldownDuration: 1.5,
    damageInterval: 0.5,
    baseDamage: 1,
  });

  function initialize(s) {
    if (!s.customMission || s.customMission.id !== 'custom-volcanic-forge-strike') {
      s.thermalHazards = [];
      return;
    }
    const points = s.customMission.thermalHazards || [
      [420, 190], [520, 390], [420, 590]
    ];
    s.thermalHazards = points.map(entry => {
      const cfg = Array.isArray(entry) ? { x: entry[0], y: entry[1] } : entry;
      const cooldownDuration = cfg.cooldownDuration ?? rules.cooldownDuration;
      return {
        x: cfg.x,
        y: cfg.y,
        radius: cfg.radius ?? rules.triggerRadius,
        warningDuration: cfg.warningDuration ?? rules.warningDuration,
        activeDuration: cfg.activeDuration ?? rules.activeDuration,
        cooldownDuration,
        phase: 'cooldown', // 'cooldown' | 'warning' | 'active'
        timer: cfg.initialTimer ?? cooldownDuration,
        damageTimer: 0
      };
    });
  }

  function update(s, dt, { random, blocked, damage, sound, burst }) {
    if (!s.thermalHazards || !s.thermalHazards.length) return;

    // Check if terminals calibrated / disarmed
    const calibrated = s.terminals && s.terminals.length > 0 && s.terminals.every(t => t.active);

    for (const haz of s.thermalHazards) {
      const radius = haz.radius ?? rules.triggerRadius;
      const warningDuration = haz.warningDuration ?? rules.warningDuration;
      const activeDuration = haz.activeDuration ?? rules.activeDuration;
      const cooldownDuration = haz.cooldownDuration ?? rules.cooldownDuration;
      if (!calibrated && haz.phase === 'warning' && s.cryoDomes?.some(d => d.until > s.t && Math.hypot(haz.x - d.x, haz.y - d.y) <= radius + d.radius)) {
        haz.phase = 'cooldown';
        haz.timer = cooldownDuration + 1.5;
        haz.damageTimer = 0;
        haz.quenchedUntil = s.t + 1.5;
        burst?.(haz.x, haz.y, Math.round(radius * 0.65), '#96ecff');
        continue;
      }
      haz.timer -= dt;
      if (haz.phase === 'cooldown') {
        if (haz.timer <= 0) {
          haz.phase = 'warning';
          haz.timer = warningDuration;
        }
      } else if (haz.phase === 'warning') {
        if (haz.timer <= 0) {
          haz.phase = 'active';
          haz.timer = activeDuration;
          haz.damageTimer = 0;
          if (sound) sound(15, 0.3);
        }
      } else if (haz.phase === 'active') {
        haz.damageTimer -= dt;
        if (haz.damageTimer <= 0) {
          haz.damageTimer = rules.damageInterval;
          // Apply damage to ground humans within radius if not disarmed/calibrated
          if (!calibrated) {
            const targets = s.humans.filter(u => u.alive && u.hp > 0 && u.type !== 'air' && Math.hypot(u.x - haz.x, u.y - haz.y) <= radius);
            for (const target of targets) {
              damage(target, rules.baseDamage, 0);
              if (burst) burst(target.x, target.y, 8, '#ff4500');
            }
          }
        }
        if (haz.timer <= 0) {
          haz.phase = 'cooldown';
          haz.timer = cooldownDuration;
        }
      }
    }
  }

  function draw(ctx, s) {
    if (!s.thermalHazards || !s.thermalHazards.length) return;
    const calibrated = s.terminals && s.terminals.length > 0 && s.terminals.every(t => t.active);

    ctx.save();
    for (const haz of s.thermalHazards) {
      const radius = haz.radius ?? rules.triggerRadius;
      const warningDuration = haz.warningDuration ?? rules.warningDuration;
      const quenched = (haz.quenchedUntil || 0) > (s.t || 0);
      if (calibrated || quenched) {
        // Calibrated or quenched cool blue-steel vent grate & frost ring
        ctx.fillStyle = '#1b3f5e44';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5eb8e888';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Slotted vent grate bars
        ctx.fillStyle = '#2a4a6399';
        const gw = Math.max(10, Math.round(radius * 0.65));
        for (let i = -1; i <= 1; i++) {
          ctx.fillRect(Math.round(haz.x - gw / 2), Math.round(haz.y + i * 5 - 1.5), gw, 3);
        }
        if (quenched) {
          ctx.strokeStyle = '#96ecffcc';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(haz.x, haz.y, radius * 0.55, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (haz.phase === 'warning') {
        // Warning pulsing amber/orange zone + dashed border + radial countdown arc
        const progress = Math.max(0, Math.min(1, 1 - haz.timer / Math.max(0.01, warningDuration)));
        const pulse = 0.2 + 0.14 * Math.abs(Math.sin((s.t || 0) * 10));
        ctx.fillStyle = `rgba(255, 136, 0, ${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffaa00cc';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        // Radial progress arc showing time to eruption
        ctx.strokeStyle = '#ffdd66ee';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, Math.max(4, radius - 3), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        ctx.stroke();
        // Warm inner ember core
        ctx.fillStyle = '#ff7711aa';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, Math.max(4, radius * (0.18 + 0.22 * progress)), 0, Math.PI * 2);
        ctx.fill();
      } else if (haz.phase === 'active') {
        // Active molten magma eruption fill + crisp glowing rim + hot inner core
        ctx.fillStyle = '#ff330066';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff5500ee';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ff8811bb';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe066dd';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius * 0.26, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cooldown / dormant dark-iron slotted vent grate & faint ember crack
        ctx.fillStyle = '#1f161255';
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6b493899';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        const gw = Math.max(10, Math.round(radius * 0.68));
        ctx.fillStyle = '#24201ecc';
        ctx.fillRect(Math.round(haz.x - gw / 2 - 2), Math.round(haz.y - 9), gw + 4, 18);
        ctx.strokeStyle = '#4e423d';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(haz.x - gw / 2 - 2), Math.round(haz.y - 9), gw + 4, 18);
        ctx.fillStyle = '#ff6a1a55';
        ctx.fillRect(Math.round(haz.x - gw / 2), Math.round(haz.y - 6), gw, 12);
        ctx.fillStyle = '#2d2826';
        for (let i = -1; i <= 1; i++) {
          ctx.fillRect(Math.round(haz.x - gw / 2), Math.round(haz.y + i * 4 - 1), gw, 2);
        }
      }
    }
    ctx.restore();
  }

  return Object.freeze({ rules, initialize, update, draw });
})();
