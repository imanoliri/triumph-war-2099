'use strict';
// Subtle, deterministic, zero-DOM ambient world, unit motion, and combat animations.
window.TriumphWorldAnimations = (() => {
  const WORLDS = Object.freeze([
    'Desert',
    'Snow',
    'Maritime',
    'Capital',
    'Jungle',
    'Volcanic',
    'Undercity',
    'Industrial',
    'Mercenary',
    'Toxic Marsh',
    'Airless Moon',
    'Floating Habitats',
    'Abandoned',
    'Orbital Scrapyard'
  ]);

  const WORLD_SET = new Set(WORLDS);
  const WORLD_LOWER = Object.fromEntries(WORLDS.map(w => [w.toLowerCase(), w]));

  const TERRAIN_TO_WORLD = Object.freeze({
    'beneath-dunes': 'Desert',
    'beneath-dunes-variant-b': 'Desert',
    'whiteout-signal': 'Snow',
    'harbor-watch': 'Maritime',
    'split-ridge': 'Capital',
    'relay-basin': 'Capital',
    'switchback-mesa': 'Capital',
    'district-twelve': 'Capital',
    'jungle-canopy': 'Jungle',
    'volcanic-forge': 'Volcanic',
    'undercity-tunnels': 'Undercity',
    'industrial-assembly': 'Industrial',
    'mercenary-outpost': 'Mercenary',
    'toxic-marsh': 'Toxic Marsh',
    'airless-moon': 'Airless Moon',
    'floating-habitats': 'Floating Habitats',
    'abandoned-terraces': 'Abandoned',
    'orbital-scrapyard': 'Orbital Scrapyard'
  });

  const CUSTOM_PREFIXES = Object.freeze([
    ['custom-desert-', 'Desert'],
    ['custom-snow-', 'Snow'],
    ['custom-maritime-', 'Maritime'],
    ['custom-capital-', 'Capital'],
    ['custom-rocks-', 'Capital'],
    ['custom-base-', 'Capital'],
    ['custom-flash-', 'Capital'],
    ['custom-jungle-', 'Jungle'],
    ['custom-volcanic-', 'Volcanic'],
    ['custom-undercity-', 'Undercity'],
    ['custom-industrial-', 'Industrial'],
    ['custom-mercenary-', 'Mercenary'],
    ['custom-toxic-marsh-', 'Toxic Marsh'],
    ['custom-airless-moon-', 'Airless Moon'],
    ['custom-floating-habitats-', 'Floating Habitats'],
    ['custom-abandoned-', 'Abandoned'],
    ['custom-orbital-', 'Orbital Scrapyard']
  ]);

  const SHOT_INTERVALS = Object.freeze({
    breacher: 2,
    'platform-defender': 1.5,
    'arc-technician': 1.5,
    'heavy-riveter': 1.2,
    'snow-sniper': 1.2,
    'dune-guard': 1.1,
    'mobile-skirmisher': 0.75,
    'heavy-trooper': 0.75,
    'field-medic': 0.38,
    'flamethrower-trooper': 0.35,
    'jetpack-infantry': 0.32,
    'rider-scout': 0.6,
    'field-mechanic': 0.6,
    grenadier: 3,
    'laser-cannon': 4,
    tank: 0.2,
    air: 0.3
  });

  function hash01(i, salt = 0) {
    let n = Math.imul((i | 0) + 0x9e3779b9, 0x85ebca6b) ^ Math.imul((salt | 0) + 17, 0xc2b2ae35);
    n ^= n >>> 15;
    n = Math.imul(n, 0x2c1b3c6d);
    n ^= n >>> 12;
    return (n >>> 0) / 4294967296;
  }

  function wrap(val, min, max) {
    const span = max - min;
    if (span <= 0) return min;
    return min + ((((val - min) % span) + span) % span);
  }

  function clampY(y, minY = 40, maxY = 762) {
    return y < minY ? minY : y > maxY ? maxY : y;
  }

  function resolveBiome(s) {
    if (!s || (!s.customMission && !s.customId && !s.terrainId)) return null;
    const env = s.customMission?.environment;
    if (typeof env === 'string') {
      if (WORLD_SET.has(env)) return env;
      const normalized = WORLD_LOWER[env.trim().toLowerCase()];
      if (normalized) return normalized;
    }
    const terrainId = s.terrainId || s.customMission?.terrainId;
    if (typeof terrainId === 'string' && TERRAIN_TO_WORLD[terrainId]) {
      return TERRAIN_TO_WORLD[terrainId];
    }
    const cid = s.customId || s.customMission?.id;
    if (typeof cid === 'string') {
      for (const [prefix, world] of CUSTOM_PREFIXES) {
        if (cid.startsWith(prefix)) return world;
      }
      const lower = cid.toLowerCase();
      for (const world of WORLDS) {
        if (lower.includes(world.toLowerCase().replace(/\s+/g, '-'))) return world;
      }
    }
    return null;
  }

  function drawDesert(ctx, t, W, H) {
    ctx.strokeStyle = '#f3d8a4';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const x = wrap(hash01(i, 1) * W + t * (48 + hash01(i, 2) * 32), 10, W - 40);
      const baseY = clampY(46 + hash01(i, 3) * (H - 64), 46, H - 14);
      const y = clampY(baseY + Math.sin(t * 1.4 + i) * 4, 42, H - 10);
      const len = 18 + hash01(i, 4) * 24;
      ctx.globalAlpha = 0.14 + 0.08 * Math.sin(t * 1.7 + i);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, clampY(y - 3, 40, H - 8));
      ctx.stroke();
    }
    ctx.fillStyle = '#ffe5b0';
    for (let i = 0; i < 8; i++) {
      const x = 60 + hash01(i, 5) * (W - 160);
      const y = clampY(90 + hash01(i, 6) * (H - 130) + Math.sin(t * 2.2 + i) * 5, 44, H - 12);
      ctx.globalAlpha = 0.07 + 0.05 * Math.sin(t * 2.5 + i * 1.3);
      ctx.fillRect(x, y, 42 + hash01(i, 7) * 28, 2);
    }
  }

  function drawSnow(ctx, t, W, H) {
    for (let i = 0; i < 24; i++) {
      const speedY = 22 + hash01(i, 11) * 18;
      const speedX = 10 + hash01(i, 12) * 12;
      const x = wrap(hash01(i, 13) * W + t * speedX + Math.sin(t * 1.5 + i) * 8, 8, W - 8);
      const y = wrap(44 + hash01(i, 14) * (H - 54) + t * speedY, 44, H - 8);
      const sz = hash01(i, 15) > 0.65 ? 3 : 2;
      ctx.fillStyle = i % 3 === 0 ? '#d8f4ff' : '#ffffff';
      ctx.globalAlpha = 0.22 + 0.12 * Math.sin(t * 2.4 + i);
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.fillStyle = '#bceeff';
    for (let i = 0; i < 9; i++) {
      const x = 32 + hash01(i, 16) * (W - 64);
      const y = clampY(56 + hash01(i, 17) * (H - 80), 46, H - 12);
      const pulse = Math.max(0, Math.sin(t * 2.8 + i * 1.7));
      if (pulse <= 0.1) continue;
      ctx.globalAlpha = 0.28 * pulse;
      ctx.beginPath();
      ctx.arc(x, y, 2.2 + pulse * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMaritime(ctx, t, W, H) {
    ctx.strokeStyle = '#7de6ff';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const x = 40 + hash01(i, 21) * (W - 80);
      const y = clampY(60 + hash01(i, 22) * (H - 90), 50, H - 16);
      const phase = (t * 0.55 + hash01(i, 23)) % 1;
      const rx = 8 + phase * 18;
      const ry = 3 + phase * 6;
      ctx.globalAlpha = 0.26 * (1 - phase);
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#c4f5ff';
    for (let i = 0; i < 8; i++) {
      const x = wrap(hash01(i, 24) * W + t * 26, 12, W - 40);
      const y = clampY(54 + hash01(i, 25) * (H - 76), 44, H - 10);
      ctx.globalAlpha = 0.12 + 0.06 * Math.sin(t * 1.9 + i);
      ctx.fillRect(x, y, 24, 2);
    }
  }

  function drawCapital(ctx, t, W, H) {
    const scanY = wrap(44 + t * 52, 44, H - 10);
    ctx.fillStyle = '#5ee8e0';
    ctx.globalAlpha = 0.09;
    ctx.fillRect(8, scanY, W - 16, 2);
    ctx.fillStyle = '#9cf5ef';
    ctx.globalAlpha = 0.14;
    ctx.fillRect(8, clampY(scanY + 2, 44, H - 8), W - 16, 1);

    const beacons = [
      [36, 56], [W - 36, 56], [36, H - 24], [W - 36, H - 24],
      [W * 0.5, 52], [W * 0.5, H - 20]
    ];
    for (let i = 0; i < beacons.length; i++) {
      const [bx, by] = beacons[i];
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.1);
      ctx.fillStyle = i % 2 === 0 ? '#5ee8e0' : '#ffcf6b';
      ctx.globalAlpha = 0.12 + 0.24 * pulse;
      ctx.beginPath();
      ctx.arc(bx, clampY(by, 44, H - 12), 2.5 + pulse * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawJungle(ctx, t, W, H) {
    for (let i = 0; i < 18; i++) {
      const baseX = 30 + hash01(i, 41) * (W - 60);
      const baseY = 58 + hash01(i, 42) * (H - 80);
      const x = Math.max(12, Math.min(W - 12, baseX + Math.sin(t * 1.1 + i * 1.7) * 18));
      const y = clampY(baseY + Math.cos(t * 0.9 + i * 2.1) * 14, 44, H - 10);
      const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.4 + i * 2.3));
      ctx.fillStyle = i % 3 === 0 ? '#c8ff75' : '#ffe878';
      ctx.globalAlpha = 0.26 * glow;
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + glow * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawVolcanic(ctx, t, W, H) {
    for (let i = 0; i < 8; i++) {
      const x = 48 + hash01(i, 51) * (W - 96);
      const y = clampY(68 + hash01(i, 52) * (H - 96), 54, H - 22);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.5);
      ctx.fillStyle = '#ff541f';
      ctx.globalAlpha = 0.08 + 0.09 * pulse;
      ctx.beginPath();
      ctx.ellipse(x, y, 16 + pulse * 6, 7 + pulse * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 20; i++) {
      const rise = 28 + hash01(i, 53) * 24;
      const x = Math.max(10, Math.min(W - 10, hash01(i, 54) * W + Math.sin(t * 2.1 + i) * 10));
      const y = wrap(H - 12 - (hash01(i, 55) * (H - 60) + t * rise), 44, H - 10);
      ctx.fillStyle = i % 2 === 0 ? '#ff9d3b' : '#ff4d24';
      ctx.globalAlpha = 0.24 + 0.2 * Math.sin(t * 4.5 + i);
      ctx.fillRect(x, y, 2, 3);
    }
  }

  function drawUndercity(ctx, t, W, H) {
    for (let i = 0; i < 10; i++) {
      const sx = 64 + hash01(i, 61) * (W - 128);
      const sy = clampY(76 + hash01(i, 62) * (H - 110), 56, H - 16);
      const phase = (t * 0.45 + hash01(i, 63)) % 1;
      const y = clampY(sy - phase * 22, 48, H - 12);
      ctx.fillStyle = '#9bb8c7';
      ctx.globalAlpha = 0.18 * (1 - phase);
      ctx.beginPath();
      ctx.arc(sx + Math.sin(t * 2 + i) * 4, y, 4 + phase * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      const lx = 50 + hash01(i, 64) * (W - 100);
      const ly = clampY(58 + hash01(i, 65) * (H - 86), 46, H - 14);
      const flicker = Math.sin(t * 11 + i * 3.1) > -0.65 ? 1 : 0.2;
      ctx.fillStyle = i % 2 === 0 ? '#ffbe63' : '#73d6e8';
      ctx.globalAlpha = 0.2 * flicker;
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawIndustrial(ctx, t, W, H) {
    ctx.strokeStyle = '#ffd15c';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) {
      const cycle = (t * 1.3 + hash01(i, 71)) % 1;
      if (cycle > 0.35) continue;
      const ox = 60 + hash01(i, 72) * (W - 120);
      const oy = clampY(68 + hash01(i, 73) * (H - 96), 52, H - 18);
      const burst = cycle / 0.35;
      ctx.globalAlpha = 0.42 * (1 - burst);
      for (let k = 0; k < 4; k++) {
        const a = hash01(i * 7 + k, 74) * Math.PI * 2;
        const r1 = 3 + burst * 8;
        const r2 = r1 + 6;
        ctx.beginPath();
        ctx.moveTo(ox + Math.cos(a) * r1, clampY(oy + Math.sin(a) * r1, 42, H - 8));
        ctx.lineTo(ox + Math.cos(a) * r2, clampY(oy + Math.sin(a) * r2, 42, H - 8));
        ctx.stroke();
      }
    }
    for (let i = 0; i < 6; i++) {
      const bx = 70 + i * ((W - 140) / 5);
      const by = i % 2 === 0 ? 48 : H - 18;
      const pulse = Math.max(0, Math.sin(t * 4.2 + i * 1.3));
      ctx.fillStyle = '#ff9c2a';
      ctx.globalAlpha = 0.14 + 0.26 * pulse;
      ctx.beginPath();
      ctx.arc(bx, clampY(by, 44, H - 12), 3 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMercenary(ctx, t, W, H) {
    ctx.strokeStyle = '#d9b578';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) {
      const x = wrap(hash01(i, 81) * W + t * (65 + hash01(i, 82) * 35), 10, W - 44);
      const y = clampY(48 + hash01(i, 83) * (H - 66), 44, H - 10);
      ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 2.5 + i);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 26, y);
      ctx.stroke();
    }
    const activeLight = Math.floor(t * 4) % 6;
    for (let i = 0; i < 6; i++) {
      const rx = 90 + i * 165;
      const ry = clampY(48, 44, H - 12);
      const ry2 = clampY(H - 16, 44, H - 12);
      ctx.fillStyle = i === activeLight ? '#ffe999' : '#c98a3b';
      ctx.globalAlpha = i === activeLight ? 0.42 : 0.12;
      ctx.fillRect(rx, ry, 6, 3);
      ctx.fillRect(rx, ry2, 6, 3);
    }
  }

  function drawToxicMarsh(ctx, t, W, H) {
    for (let i = 0; i < 8; i++) {
      const x = 60 + hash01(i, 91) * (W - 120);
      const y = clampY(70 + hash01(i, 92) * (H - 100), 54, H - 20);
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 + i);
      ctx.fillStyle = '#97db4f';
      ctx.globalAlpha = 0.07 + 0.06 * pulse;
      ctx.beginPath();
      ctx.ellipse(x, y, 18 + pulse * 5, 9 + pulse * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c8ff6e';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const phase = (t * 0.5 + hash01(i, 93)) % 1;
      const bx = 40 + hash01(i, 94) * (W - 80) + Math.sin(t * 2 + i) * 3;
      const baseY = clampY(76 + hash01(i, 95) * (H - 104), 58, H - 14);
      const by = clampY(baseY - phase * 18, 44, H - 10);
      ctx.globalAlpha = 0.34 * (1 - phase);
      ctx.beginPath();
      ctx.arc(bx, by, 2 + phase * 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawAirlessMoon(ctx, t, W, H) {
    for (let i = 0; i < 20; i++) {
      const x = 20 + hash01(i, 101) * (W - 40);
      const y = clampY(44 + hash01(i, 102) * (H - 56), 42, H - 8);
      const glint = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + i * 1.9));
      ctx.fillStyle = '#e4f0ff';
      ctx.globalAlpha = 0.28 * glint;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = '#d4e9ff';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.75 + hash01(i, 103)) % 1;
      if (phase > 0.32) continue;
      const f = phase / 0.32;
      const sx = 80 + hash01(i, 104) * (W - 220) + f * 90;
      const sy = clampY(54 + hash01(i, 105) * (H - 140) + f * 38, 44, H - 16);
      ctx.globalAlpha = 0.45 * (1 - f);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 18, clampY(sy - 8, 42, H - 10));
      ctx.stroke();
    }
  }

  function drawFloatingHabitats(ctx, t, W, H) {
    for (let i = 0; i < 9; i++) {
      const x = wrap(hash01(i, 111) * W + t * (16 + hash01(i, 112) * 14), 30, W - 30);
      const y = clampY(60 + hash01(i, 113) * (H - 88), 52, H - 18);
      ctx.fillStyle = '#dff6ff';
      ctx.globalAlpha = 0.1 + 0.05 * Math.sin(t * 1.2 + i);
      ctx.beginPath();
      ctx.ellipse(x, y, 26 + hash01(i, 114) * 18, 8 + hash01(i, 115) * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const bx = 80 + hash01(i, 116) * (W - 160);
      const by = clampY(56 + hash01(i, 117) * (H - 82), 46, H - 12);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.5 + i * 1.4);
      ctx.fillStyle = '#73f2ff';
      ctx.globalAlpha = 0.16 + 0.24 * pulse;
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 + pulse * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAbandoned(ctx, t, W, H) {
    for (let i = 0; i < 18; i++) {
      const x = wrap(hash01(i, 121) * W + t * 14 + Math.sin(t + i) * 6, 8, W - 8);
      const y = wrap(44 + hash01(i, 122) * (H - 54) + t * 11, 44, H - 8);
      ctx.fillStyle = '#cfd3c8';
      ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 1.8 + i);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = '#9beeff';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const cycle = (t * 1.6 + hash01(i, 123)) % 1;
      if (cycle > 0.22) continue;
      const cx = 64 + hash01(i, 124) * (W - 128);
      const cy = clampY(64 + hash01(i, 125) * (H - 96), 50, H - 16);
      ctx.globalAlpha = 0.45 * (1 - cycle / 0.22);
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx, clampY(cy - 5, 42, H - 10));
      ctx.lineTo(cx + 5, clampY(cy + 4, 42, H - 10));
      ctx.stroke();
    }
  }

  function drawOrbitalScrapyard(ctx, t, W, H) {
    for (let i = 0; i < 16; i++) {
      const x = wrap(hash01(i, 131) * W + t * (14 + hash01(i, 132) * 18), 10, W - 14);
      const y = clampY(wrap(46 + hash01(i, 133) * (H - 60) + Math.sin(t * 0.9 + i) * 10, 44, H - 12), 42, H - 10);
      ctx.fillStyle = i % 2 === 0 ? '#aeb7c4' : '#7f8996';
      ctx.globalAlpha = 0.24 + 0.1 * Math.sin(t * 2.2 + i);
      ctx.fillRect(x, y, 3, 2);
    }
    for (let i = 0; i < 6; i++) {
      const bx = 56 + hash01(i, 134) * (W - 112);
      const by = clampY(56 + hash01(i, 135) * (H - 80), 46, H - 12);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.7 + i * 1.6);
      ctx.fillStyle = '#ff4f4f';
      ctx.globalAlpha = 0.14 + 0.28 * pulse;
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 + pulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const BIOME_DRAWERS = Object.freeze({
    'Desert': drawDesert,
    'Snow': drawSnow,
    'Maritime': drawMaritime,
    'Capital': drawCapital,
    'Jungle': drawJungle,
    'Volcanic': drawVolcanic,
    'Undercity': drawUndercity,
    'Industrial': drawIndustrial,
    'Mercenary': drawMercenary,
    'Toxic Marsh': drawToxicMarsh,
    'Airless Moon': drawAirlessMoon,
    'Floating Habitats': drawFloatingHabitats,
    'Abandoned': drawAbandoned,
    'Orbital Scrapyard': drawOrbitalScrapyard
  });

  function drawBiome(ctx, s, view) {
    if (!ctx || s?.worldAnimationsEnabled === false) return;
    const biome = resolveBiome(s);
    if (!biome) return;
    const drawer = BIOME_DRAWERS[biome];
    if (!drawer) return;
    const W = view?.W || 1024;
    const H = view?.H || 768;
    const t = Number(s?.t) || 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, W, H - 36);
    ctx.clip();
    drawer(ctx, t, W, H);
    ctx.restore();
  }

  function shotInterval(u) {
    if (u.type === 'commander') return u.weapon === 1 ? 0.18 : 0.25;
    return SHOT_INTERVALS[u.type] ?? (u.weapon === 1 ? 0.18 : u.order === 3 ? 0.20 : 0.38);
  }

  function muzzleFlashStrength(u, t) {
    if (u.lastShotAt !== undefined && t - u.lastShotAt >= 0 && t - u.lastShotAt < 0.14) {
      return 1 - (t - u.lastShotAt) / 0.14;
    }
    if (u.team === 'human' && (u.cool || 0) > 0) {
      const elapsed = shotInterval(u) - u.cool;
      if (elapsed >= -1e-6 && elapsed < 0.14) {
        return Math.max(0, 1 - elapsed / 0.14);
      }
    }
    if (u.ambusher && u.ambusher.nextShot > t) {
      const elapsed = 0.1 - (u.ambusher.nextShot - t);
      if (elapsed >= -1e-6 && elapsed < 0.1) {
        return Math.max(0, 1 - elapsed / 0.1);
      }
    }
    if (u.cooling && u.cooling.start !== null && u.cooling.nextPulse > t) {
      const elapsed = 0.18 - (u.cooling.nextPulse - t);
      if (elapsed >= -1e-6 && elapsed < 0.14) {
        return Math.max(0, 1 - elapsed / 0.14);
      }
    }
    if (u.incendiary && u.incendiary.start !== null && u.incendiary.nextPulse > t) {
      const elapsed = 0.18 - (u.incendiary.nextPulse - t);
      if (elapsed >= -1e-6 && elapsed < 0.14) {
        return Math.max(0, 1 - elapsed / 0.14);
      }
    }
    return 0;
  }

  // Compute normalized [0..1] remaining cooldown/setup ratio from real production actor fields.
  function abilityCooldownRatio(u, t) {
    if (u.laser && u.laser.readyAt > t) return Math.min(1, (u.laser.readyAt - t) / 4);
    if (u.shield && u.shield.lastHit !== null && u.shield.lastHit !== undefined && u.shield.hp < 3) {
      return Math.max(0, Math.min(1, 1 - (t - u.shield.lastHit) / 6));
    }
    if (u.grenadier && u.grenadier.readyAt > t) return Math.min(1, (u.grenadier.readyAt - t) / 3);
    if (u.suppressor && u.suppressor.readyAt > t) {
      const span = u.suppressor.rounds === 0 ? 1.5 : 0.38;
      return Math.min(1, (u.suppressor.readyAt - t) / span);
    }
    if ((u.arcReadyAt || 0) > t) return Math.min(1, (u.arcReadyAt - t) / 1.5);
    if (u.cooling && u.cooling.readyAt > t) return Math.min(1, (u.cooling.readyAt - t) / 2);
    if (u.incendiary && u.incendiary.readyAt > t) return Math.min(1, (u.incendiary.readyAt - t) / 2);
    if (u.chemical && u.chemical.readyAt > t) return Math.min(1, (u.chemical.readyAt - t) / 1.25);
    if (u.tracker && u.tracker.readyAt > t) return Math.min(1, (u.tracker.readyAt - t) / 3);
    if (u.recon && u.recon.readyAt > t) return Math.min(1, (u.recon.readyAt - t) / 3);
    if (u.evadeCool > 0) return Math.min(1, u.evadeCool / (u.type === 'convoy-crawler' ? 2 : 2.5));
    if (u.ambusher) {
      if (u.ambusher.prepareAt > t) return Math.min(1, (u.ambusher.prepareAt - t) / 2);
      if (u.ambusher.stationarySince !== null && u.ambusher.stationarySince !== undefined && t < u.ambusher.stationarySince + 1) {
        return Math.min(1, (u.ambusher.stationarySince + 1 - t) / 1);
      }
    }
    if (u.gunner) {
      if (u.gunner.reloadUntil > t) return Math.min(1, (u.gunner.reloadUntil - t) / 2);
      if (u.gunner.stationarySince !== null && u.gunner.stationarySince !== undefined && t < u.gunner.stationarySince + 0.5) {
        return Math.min(1, (u.gunner.stationarySince + 0.5 - t) / 0.5);
      }
    }
    if (u.specialist?.pending && u.specialist.readyAt > t) {
      return Math.min(1, (u.specialist.readyAt - t) / 0.6);
    }
    if (u.specialist && u.specialist.lockUntil > t) return Math.min(1, (u.specialist.lockUntil - t) / 1);
    if (u.bounty && u.bounty.since !== null && u.bounty.since !== undefined) {
      return Math.max(0, Math.min(1, 1 - (t - u.bounty.since)));
    }
    if (u.platform) {
      if (u.platform.phase === 'packing' && u.platform.packUntil > t) {
        return Math.min(1, (u.platform.packUntil - t) / 0.5);
      }
      if (u.platform.phase === 'setup' && u.platform.since !== null && u.platform.since !== undefined) {
        return Math.max(0, Math.min(1, 1 - (t - u.platform.since) / 1));
      }
    }
    if (u.recovery && u.recovery.progress > 0) return Math.max(0, Math.min(1, 1 - u.recovery.progress));
    if (u.demolition && (u.placeCharge?.planting || 0) > 0) {
      return Math.max(0, Math.min(1, 1 - u.placeCharge.planting / 0.75));
    }
    if (u.ability && u.ability.readyAt > t) return Math.min(1, (u.ability.readyAt - t) / Math.max(1, u.ability.cooldown || 7));
    if (u.jetpack && u.jetpack.readyAt > t) return Math.min(1, (u.jetpack.readyAt - t) / 4);
    if (u.flamer && u.flamer.readyAt > t) return Math.min(1, (u.flamer.readyAt - t) / 1.8);
    if (u.abilityReadyAt > t) return Math.min(1, (u.abilityReadyAt - t) / 3);
    return 0;
  }

  function drawUnitMotion(ctx, u, s) {
    if (!ctx || !s?.worldAnimationsEnabled || !u || u.alive === false) return;
    const t = Number(s.t) || 0;
    const ux = Math.round(u.x || 0);
    const uy = clampY(Math.round(u.y || 0), 38, 758);
    const angle = u.angle || 0;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const moving = (u.movingUntil || 0) > t;
    const phase = t * 14 + (u.id || 0) * 1.3 + (ux + uy) * 0.03;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, 1024, 732);
    ctx.clip();

    // 1. Stride bob & motion wake when moving
    if (moving) {
      const stride = Math.sin(phase);
      const bobY = clampY(uy - 10 + Math.abs(stride) * -2, 36, 756);
      if (u.type === 'tank' || u.type === 'convoy-crawler' || u.type === 'robot') {
        const r = 2.5 + Math.abs(stride) * 1.5;
        ctx.fillStyle = '#c8be9a';
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(ux - cos * 11, clampY(uy - sin * 11 + 4, 37 + r, 760 - r), r, 0, Math.PI * 2);
        ctx.fill();
      } else if (u.team === 'alien') {
        ctx.strokeStyle = '#9e8b68';
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.38;
        ctx.beginPath();
        ctx.arc(ux - cos * 6, clampY(uy - sin * 6 + stride * 2, 40, 758), 3, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#e5f2d0';
        ctx.globalAlpha = 0.35;
        ctx.fillRect(ux - 2 + stride * 2, bobY, 4, 2);
        ctx.fillStyle = '#b4aa86';
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.ellipse(ux - cos * 6, clampY(uy + 5 + stride * 1.5, 39, 759), 3, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Muzzle / recoil flash from real shot cooldowns or optional lastShotAt
    const flash = muzzleFlashStrength(u, t);
    if (flash > 0.05) {
      const dist = u.type === 'tank' ? 24 : 14;
      const r = 2.5 + flash * 3.2;
      const mx = ux + cos * dist;
      const my = clampY(uy + sin * dist, 37 + r, 760 - r);
      ctx.fillStyle = u.team === 'alien' ? '#b7eb6f' : u.weapon === 2 || u.type === 'snow-sniper' ? '#8ce8ff' : '#ffe88a';
      ctx.globalAlpha = 0.55 * flash;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Specialist glows / arcs / flames / rotors / enemy motion polish
    if (u.type === 'combat-drone' || u.type === 'air') {
      const spin = t * 22;
      const r = u.type === 'air' ? 16 : 9;
      const cy = clampY(uy, 37 + r, 760 - r);
      ctx.strokeStyle = '#9cf8ff';
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(ux, cy, r, spin, spin + Math.PI * 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ux, cy, r, spin + Math.PI, spin + Math.PI * 1.7);
      ctx.stroke();
    } else if (u.type === 'arc-technician') {
      const spark = (t * 16) % (Math.PI * 2);
      ctx.strokeStyle = '#8ffff1';
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(ux + cos * 11, clampY(uy + sin * 11, 37, 760));
      ctx.lineTo(ux + cos * 15 + Math.cos(spark) * 4, clampY(uy + sin * 15 + Math.sin(spark) * 4, 37, 760));
      ctx.stroke();
    } else if (u.type === 'laser-cannon') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      const r = 2.5 + pulse * 1.5;
      ctx.fillStyle = '#ef6dff';
      ctx.globalAlpha = 0.28 + 0.32 * pulse;
      ctx.beginPath();
      ctx.arc(ux + cos * 14, clampY(uy + sin * 14, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.fill();
    } else if (u.type === 'incendiary-trooper') {
      const flicker = 0.5 + 0.5 * Math.sin(t * 19 + ux);
      const r = 2.2 + flicker * 1.8;
      ctx.fillStyle = flicker > 0.5 ? '#ffaa44' : '#ff6622';
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(ux + cos * 14, clampY(uy + sin * 14, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.fill();
    } else if (u.type === 'cooling-trooper') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 8 + uy);
      const r = 2.4 + pulse * 1.6;
      ctx.fillStyle = '#96ecff';
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      ctx.arc(ux + cos * 14, clampY(uy + sin * 14, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.fill();
    } else if (u.type === 'chemical-trooper' || u.type === 'tracker') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      const r = 10 + pulse * 3;
      ctx.strokeStyle = u.type === 'tracker' ? '#a7ff75' : '#d5e76f';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.35 + 0.25 * pulse;
      ctx.beginPath();
      ctx.arc(ux, clampY(uy, 37 + r, 760 - r), r, angle - 0.5, angle + 0.5);
      ctx.stroke();
    } else if (u.type === 'shield-trooper' && (u.shield?.hp || 0) > 0) {
      const shimmer = 0.5 + 0.5 * Math.sin(t * 7);
      const r = 13;
      ctx.strokeStyle = '#9bf7ff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.25 + 0.3 * shimmer;
      ctx.beginPath();
      ctx.arc(ux, clampY(uy, 37 + r, 760 - r), r, angle - Math.PI / 4, angle + Math.PI / 4);
      ctx.stroke();
    } else if (u.type === 'platform-defender') {
      ctx.strokeStyle = u.platform?.phase === 'deployed' ? '#cab7ff' : '#8d88b5';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.4 + 0.25 * Math.sin(t * 6);
      ctx.strokeRect(ux - 9, clampY(uy - 9, 36, 744), 18, 18);
    } else if (u.type === 'bounty-hunter' && u.bounty?.since !== null && u.bounty?.since !== undefined) {
      const r = 3.5;
      ctx.strokeStyle = '#ffd66b';
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(ux + cos * 14, clampY(uy + sin * 14, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (u.type === 'redbug' || u.type === 'queen') {
      const bio = 0.5 + 0.5 * Math.sin(t * 5.5 + (ux + uy) * 0.05);
      const r = u.type === 'queen' ? 11 : 6;
      ctx.fillStyle = u.type === 'queen' ? '#e396c6' : '#ff5a4a';
      ctx.globalAlpha = 0.2 + 0.2 * bio;
      ctx.beginPath();
      ctx.arc(ux, clampY(uy, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.fill();
    } else if (u.type === 'desert-worm') {
      const ripple = 0.5 + 0.5 * Math.sin(t * 9);
      const r = 13 + ripple * 4;
      ctx.strokeStyle = u.phase === 'warning' ? '#ffdd83' : '#c59c62';
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(ux, clampY(uy, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Status overlays for cooled / suppressed enemies
    if (u.team === 'alien' && ((u.cooledUntil || 0) > t || (u.stoppedUntil || 0) > t)) {
      const r = u.type === 'queen' ? 16 : 10;
      ctx.strokeStyle = (u.stoppedUntil || 0) > t ? '#95e8ff' : '#b4f6ff';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(ux, clampY(uy, 37 + r, 760 - r), r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 5. Veteran chevron (forward-compatible Batch B hook)
    if (u.veteran) {
      const cy = clampY(uy - (u.type === 'commander' || u.type === 'tank' ? 23 : 16), 39, 750);
      const glint = 0.7 + 0.3 * Math.sin(t * 4.5);
      ctx.strokeStyle = '#ffd85a';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = glint;
      ctx.beginPath();
      ctx.moveTo(ux - 5, cy + 3);
      ctx.lineTo(ux, cy - 2);
      ctx.lineTo(ux + 5, cy + 3);
      ctx.stroke();
    }

    // 6. Special ability cooldown micro-bar
    const ratio = abilityCooldownRatio(u, t);
    if (ratio > 0) {
      const by = clampY(uy + 13, 38, 760);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = '#1b2429';
      ctx.fillRect(ux - 7, by, 14, 2);
      ctx.fillStyle = '#6fe7ff';
      ctx.fillRect(ux - 7, by, Math.max(1, Math.round(14 * (1 - ratio))), 2);
    }

    ctx.restore();
  }

  function drawCombatFx(ctx, s) {
    if (!ctx || !s?.worldAnimationsEnabled) return;
    const W = 1024;
    const H = 768;
    const t = Number(s.t) || 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 36, W, H - 36);
    ctx.clip();

    // Projectile trails
    for (const b of s.bullets || []) {
      if ((b.y || 0) < 40 || (b.y || 0) > H - 6) continue;
      const dx = b.dx || 0;
      const dy = b.dy || 0;
      const len = b.sniper ? 14 : b.plasma ? 11 : b.grenadier ? 9 : 7;
      const tx = b.x - dx * len;
      const ty = clampY(b.y - dy * len, 40, H - 6);
      ctx.strokeStyle = b.grenadier ? '#ff9d4f'
        : b.suppression ? '#95e8ff'
        : b.team === 'alien' ? '#7b8a4e'
        : b.sniper ? '#00e5ff'
        : b.plasma ? '#7cceff'
        : '#ffe888';
      ctx.lineWidth = b.plasma || b.sniper ? 2 : 1.3;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(b.x, clampY(b.y, 40, H - 6));
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // Expanding effect shockwave rings
    for (const e of s.effects || []) {
      if ((e.y || 0) < 44 || (e.y || 0) > H - 10) continue;
      const frac = Math.max(0, Math.min(1, 1 - (e.t || 0) / 0.5));
      const r = Math.max(4, (e.size || 16) * (0.45 + frac * 0.75));
      if (e.y - r < 38) continue;
      ctx.strokeStyle = e.color || '#ffd078';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.35 * (1 - frac);
      ctx.beginPath();
      ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Telegraph / hazard / mine / active nest pulse rings
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    for (const haz of s.thermalHazards || []) {
      if (haz.phase === 'warning' || haz.phase === 'active') {
        const y = clampY(haz.y, 82, H - 48);
        ctx.strokeStyle = haz.phase === 'active' ? '#ff5522' : '#ffbb44';
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.25 + 0.25 * pulse;
        ctx.beginPath();
        ctx.arc(haz.x, y, 40 + pulse * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (const m of [...(s.orbitalMines || []), ...(s.desertMines || []), ...(s.demolitionCharges || [])]) {
      if ((m.y || 0) < 48 || (m.y || 0) > H - 12) continue;
      ctx.strokeStyle = '#ff945c';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.2 + 0.25 * pulse;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 7 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const n of s.nests || []) {
      if (n.hp > 0 && n.breeding?.busy && (n.y || 0) >= 68 && (n.y || 0) <= H - 32) {
        ctx.strokeStyle = '#d4b379';
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.22 + 0.2 * pulse;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 26 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  return Object.freeze({ resolveBiome, drawBiome, drawUnitMotion, drawCombatFx });
})();
