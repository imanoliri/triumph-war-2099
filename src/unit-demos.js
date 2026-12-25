'use strict';
// Deterministic 288x128 4.8s looping tactical combat demos for all 35 troopers and 10 enemy types.
// Zero random calls, zero network calls, zero DOM or canvas allocation inside renderFrame.
window.TriumphUnitDemos = (() => {
  const W = 288;
  const H = 128;
  const DURATION = 4.8;

  const BIOMES = Object.freeze({
    'khora-prime': { bg: '#261e13', grid: '#453520', wall: '#6e5838', wallEdge: '#a88c5c', accent: '#e3a54c' },
    snow: { bg: '#111e29', grid: '#223e54', wall: '#4e6f87', wallEdge: '#9cd8f5', accent: '#73dcff' },
    volcanic: { bg: '#211210', grid: '#45221a', wall: '#54352e', wallEdge: '#b85c3a', accent: '#ff7b3b' },
    jungle: { bg: '#0f1d13', grid: '#1f3d27', wall: '#355c3c', wallEdge: '#66b574', accent: '#63e37c' },
    capital: { bg: '#141a24', grid: '#28364a', wall: '#48596e', wallEdge: '#8cb3de', accent: '#70b8ff' },
    maritime: { bg: '#0e1b22', grid: '#1c3947', wall: '#345869', wallEdge: '#6ec2d4', accent: '#4cd9d9' },
    undercity: { bg: '#15121d', grid: '#2b243b', wall: '#463e5c', wallEdge: '#8d7db8', accent: '#c48aff' },
    industrial: { bg: '#1e1913', grid: '#3c3123', wall: '#5e4d37', wallEdge: '#b3905f', accent: '#f0a848' },
    mercenary: { bg: '#1e1611', grid: '#3d2c20', wall: '#634836', wallEdge: '#b88363', accent: '#e68a5c' },
    'toxic-marsh': { bg: '#121b0f', grid: '#273b1f', wall: '#435e33', wallEdge: '#89b559', accent: '#b4e64c' },
    'airless-moon': { bg: '#161820', grid: '#2d3242', wall: '#4f566b', wallEdge: '#9aa8cc', accent: '#b8d0ff' },
    'floating-habitats': { bg: '#101d28', grid: '#213c52', wall: '#3b617d', wallEdge: '#7ec8e8', accent: '#66e6ff' },
    abandoned: { bg: '#1a1614', grid: '#362d28', wall: '#574942', wallEdge: '#9e8476', accent: '#e08a66' },
    'orbital-scrapyard': { bg: '#15161c', grid: '#2c2f3b', wall: '#4e5261', wallEdge: '#9ea3b8', accent: '#c8b8a8' }
  });

  const META = Object.freeze({
    // Core & Desert (8)
    commander: { id: 'commander', title: 'COMMANDER', kind: 'trooper', planet: 'khora-prime', accent: '#e3a54c' },
    soldier: { id: 'soldier', title: 'SOLDIER', kind: 'trooper', planet: 'khora-prime', accent: '#8be068' },
    commando: { id: 'commando', title: 'COMMANDO', kind: 'trooper', planet: 'khora-prime', accent: '#4dbaff' },
    tank: { id: 'tank', title: 'TANK', kind: 'trooper', planet: 'khora-prime', accent: '#d9b25f' },
    robot: { id: 'robot', title: 'COMBAT ROBOT', kind: 'trooper', planet: 'khora-prime', accent: '#a8d48c' },
    'rider-scout': { id: 'rider-scout', title: 'RIDER SCOUT', kind: 'trooper', planet: 'khora-prime', accent: '#ffe066' },
    'dune-guard': { id: 'dune-guard', title: 'DUNE GUARD', kind: 'trooper', planet: 'khora-prime', accent: '#e69145' },
    'field-mechanic': { id: 'field-mechanic', title: 'FIELD MECHANIC', kind: 'trooper', planet: 'khora-prime', accent: '#50e3a6' },
    // Planet Specialists (27)
    'snow-sniper': { id: 'snow-sniper', title: 'SNOW SNIPER', kind: 'trooper', planet: 'snow', accent: '#00e5ff' },
    'winter-gunner': { id: 'winter-gunner', title: 'WINTER GUNNER', kind: 'trooper', planet: 'snow', accent: '#88dfff' },
    'demolition-trooper': { id: 'demolition-trooper', title: 'DEMOLITION', kind: 'trooper', planet: 'volcanic', accent: '#ff9d47' },
    'cooling-trooper': { id: 'cooling-trooper', title: 'COOLING TROOPER', kind: 'trooper', planet: 'volcanic', accent: '#7ae8ff' },
    recon: { id: 'recon', title: 'RECON', kind: 'trooper', planet: 'jungle', accent: '#99f080' },
    'field-medic': { id: 'field-medic', title: 'FIELD MEDIC', kind: 'trooper', planet: 'jungle', accent: '#6effb8' },
    'shield-trooper': { id: 'shield-trooper', title: 'SHIELD TROOPER', kind: 'trooper', planet: 'capital', accent: '#52dfed' },
    'laser-cannon': { id: 'laser-cannon', title: 'LASER CANNON', kind: 'trooper', planet: 'capital', accent: '#ef6dff' },
    suppressor: { id: 'suppressor', title: 'SUPPRESSOR', kind: 'trooper', planet: 'maritime', accent: '#7ce8ff' },
    grenadier: { id: 'grenadier', title: 'GRENADIER', kind: 'trooper', planet: 'maritime', accent: '#ff9d4f' },
    'corner-ambusher': { id: 'corner-ambusher', title: 'CORNER AMBUSHER', kind: 'trooper', planet: 'undercity', accent: '#f6b36a' },
    'flamethrower-trooper': { id: 'flamethrower-trooper', title: 'FLAMETHROWER', kind: 'trooper', planet: 'undercity', accent: '#ff7b3b' },
    'heavy-riveter': { id: 'heavy-riveter', title: 'HEAVY RIVETER', kind: 'trooper', planet: 'industrial', accent: '#eb9e43' },
    'arc-technician': { id: 'arc-technician', title: 'ARC TECHNICIAN', kind: 'trooper', planet: 'industrial', accent: '#8ffff1' },
    'weapon-specialist': { id: 'weapon-specialist', title: 'WEAPON SPECIALIST', kind: 'trooper', planet: 'mercenary', accent: '#ffd88a' },
    'bounty-hunter': { id: 'bounty-hunter', title: 'BOUNTY HUNTER', kind: 'trooper', planet: 'mercenary', accent: '#c5bef7' },
    tracker: { id: 'tracker', title: 'TRACKER', kind: 'trooper', planet: 'toxic-marsh', accent: '#a7ff75' },
    'chemical-trooper': { id: 'chemical-trooper', title: 'CHEMICAL TROOPER', kind: 'trooper', planet: 'toxic-marsh', accent: '#d5e76f' },
    'heavy-trooper': { id: 'heavy-trooper', title: 'HEAVY TROOPER', kind: 'trooper', planet: 'airless-moon', accent: '#c6d9ff' },
    'drone-operator': { id: 'drone-operator', title: 'DRONE OPERATOR', kind: 'trooper', planet: 'airless-moon', accent: '#61e4ef' },
    'jetpack-infantry': { id: 'jetpack-infantry', title: 'JETPACK INFANTRY', kind: 'trooper', planet: 'floating-habitats', accent: '#7ce8ff' },
    'mobile-skirmisher': { id: 'mobile-skirmisher', title: 'MOBILE SKIRMISHER', kind: 'trooper', planet: 'floating-habitats', accent: '#66e6bb' },
    'platform-defender': { id: 'platform-defender', title: 'PLATFORM DEFENDER', kind: 'trooper', planet: 'floating-habitats', accent: '#cab7ff' },
    'incendiary-trooper': { id: 'incendiary-trooper', title: 'INCENDIARY', kind: 'trooper', planet: 'abandoned', accent: '#ff9654' },
    'recovery-trooper': { id: 'recovery-trooper', title: 'RECOVERY TROOPER', kind: 'trooper', planet: 'abandoned', accent: '#8effb8' },
    'mine-layer': { id: 'mine-layer', title: 'MINE-LAYER', kind: 'trooper', planet: 'orbital-scrapyard', accent: '#e6be70' },
    breacher: { id: 'breacher', title: 'BREACHER', kind: 'trooper', planet: 'orbital-scrapyard', accent: '#ff8f70' },
    // Enemies (10)
    'brace-beetle': { id: 'brace-beetle', title: 'BRACE BEETLE', kind: 'enemy', planet: 'industrial', accent: '#ffbe3d' },
    'signal-moth': { id: 'signal-moth', title: 'SIGNAL MOTH', kind: 'enemy', planet: 'jungle', accent: '#7dff8e' },
    'siege-spitter': { id: 'siege-spitter', title: 'SIEGE SPITTER', kind: 'enemy', planet: 'maritime', accent: '#b4e64c' },
    'tether-hunter': { id: 'tether-hunter', title: 'TETHER HUNTER', kind: 'enemy', planet: 'undercity', accent: '#d46bff' },
    'brood-courier': { id: 'brood-courier', title: 'BROOD COURIER', kind: 'enemy', planet: 'snow', accent: '#ffe052' },
    'echo-decoy': { id: 'echo-decoy', title: 'ECHO DECOY', kind: 'enemy', planet: 'capital', accent: '#5bc7ff' },
    'desert-worm': { id: 'desert-worm', title: 'DESERT WORM', kind: 'enemy', planet: 'khora-prime', accent: '#ffcf68' },
    redbug: { id: 'redbug', title: 'RED KRATE BUG', kind: 'enemy', planet: 'khora-prime', accent: '#fa4b4b' },
    'krate-bug': { id: 'krate-bug', title: 'KRATE GROUND BUG', kind: 'enemy', planet: 'khora-prime', accent: '#d6a468' },
    queen: { id: 'queen', title: 'KRATE QUEEN', kind: 'enemy', planet: 'khora-prime', accent: '#cf7dff' }
  });

  const DEMO_IDS = Object.freeze(Object.keys(META));
  const DEMO_SET = new Set(DEMO_IDS);
  const imageCache = new Map();

  function loadImage(src) {
    if (!imageCache.has(src)) {
      if (typeof Image === 'function') {
        const img = new Image();
        img.src = src;
        imageCache.set(src, img);
      } else {
        imageCache.set(src, { src, complete: false, naturalWidth: 0 });
      }
    }
    return imageCache.get(src);
  }

  function hasDemo(id) {
    return DEMO_SET.has(id);
  }

  function getMeta(id) {
    const m = META[id];
    return m ? { ...m, duration: DURATION } : null;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function step01(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp((t - a) / (b - a), 0, 1);
  }

  function smooth01(t, a, b) {
    const x = step01(t, a, b);
    return x * x * (3 - 2 * x);
  }

  function canSprite(original, objId, time, angle) {
    if (!original?.objects?.[objId]) return false;
    const o = original.objects[objId];
    const anims = o.animations;
    const dirs = anims?.[0] || Object.values(anims || {})[0];
    let handle = o.image;
    if (dirs) {
      let dir = ((Math.round(-angle * 16 / Math.PI) % 32) + 32) % 32;
      const choices = Object.keys(dirs).map(Number);
      dir = choices.reduce((best, d) => Math.min(Math.abs(dir - d), 32 - Math.abs(dir - d)) < Math.min(Math.abs(dir - best), 32 - Math.abs(dir - best)) ? d : best, choices[0]);
      const a = dirs[dir];
      handle = a.frames[Math.floor(time * (a.speed || 20) / 10) % a.frames.length];
    }
    const img = loadImage(`assets/images/${handle}.png`);
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function drawArena(ctx, biome) {
    ctx.fillStyle = biome.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = biome.grid;
    ctx.lineWidth = 1;
    for (let x = 24; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H - 20);
      ctx.stroke();
    }
    for (let y = 24; y < H - 20; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }

  function drawWall(ctx, x, y, w, h, biome) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(x + 3, y + 4, w, h);
    ctx.fillStyle = biome.wall;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = biome.wallEdge;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  }

  function drawHpBar(ctx, x, y, hp, maxHp, color = '#7ef569') {
    if (maxHp <= 0) return;
    const w = Math.min(28, maxHp * 4 + 2);
    const left = Math.round(x - w / 2);
    const top = Math.round(y);
    ctx.fillStyle = '#090e0a';
    ctx.fillRect(left - 1, top - 1, w + 2, 5);
    const ratio = clamp(hp / maxHp, 0, 1);
    ctx.fillStyle = color;
    ctx.fillRect(left, top, Math.round(w * ratio), 3);
  }

  function drawBullet(ctx, x, y, color = '#fff2a0', r = 2) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2);
  }

  function drawTracer(ctx, x1, y1, x2, y2, color = '#fff2a0', width = 2, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCone(ctx, x, y, angle, radius, halfSpread, fill, stroke, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius, angle - halfSpread, angle + halfSpread);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawRing(ctx, x, y, radius, stroke, fill = null, dashed = false, width = 1.5, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    if (dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius), 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawExplosion(ctx, x, y, radius, prog, outer = '#ff7b3b', inner = '#fff0a0') {
    if (prog <= 0 || prog >= 1) return;
    const r = Math.max(2, radius * Math.sin(prog * Math.PI * 0.65));
    const alpha = 1 - prog;
    ctx.save();
    ctx.globalAlpha = alpha * 0.45;
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = inner;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + prog * 0.6;
      const distR = r * 0.78;
      ctx.fillRect(Math.round(x + Math.cos(a) * distR - 2), Math.round(y + Math.sin(a) * distR - 2), 4, 4);
    }
    ctx.restore();
  }

  function drawLightning(ctx, x1, y1, x2, y2, color = '#8ffff1', phase = 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segs = 5;
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const jitter = Math.sin(phase * 18 + i * 2.7) * 5;
      const nx = -(y2 - y1);
      const ny = x2 - x1;
      const len = Math.hypot(nx, ny) || 1;
      ctx.lineTo(lerp(x1, x2, f) + (nx / len) * jitter, lerp(y1, y2, f) + (ny / len) * jitter);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrooper(ctx, type, x, y, angle, t, opts = {}) {
    const render = typeof window !== 'undefined' ? window.TriumphRendering : null;
    const orig = typeof window !== 'undefined' ? window.ORIGINAL : null;
    const objId = type === 'commander' ? 51 : type === 'tank' ? 146 : type === 'robot' ? 460 : 52;
    const anim = opts.moving ? 1 : 0;

    if (opts.bioShield) drawRing(ctx, x, y, 13, '#6effb8', 'rgba(110,255,184,0.12)', false, 1.5);
    if (opts.tethered) drawRing(ctx, x, y, 12, '#d46bff', 'rgba(212,107,255,0.12)', false, 1.5);
    if (opts.jetpack) {
      ctx.save();
      ctx.fillStyle = '#7ce8ff';
      ctx.fillRect(Math.round(x - 5), Math.round(y + 5), 10, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(x - 3), Math.round(y + 6), 6, 3);
      ctx.restore();
    }

    const pixelTrooper = typeof window !== 'undefined' ? window.TriumphTrooperPixelArt : null;
    if (pixelTrooper?.hasStandaloneSprite?.(type)) {
      pixelTrooper.drawTrooper(ctx, { type, x, y, angle, id: 1, movingUntil: opts.moving ? t + 1 : 0, jetpack: opts.jetpack ? { leap: true } : null }, t);
      if (opts.shieldArc) {
        ctx.save();
        ctx.strokeStyle = opts.shieldArc.broken ? '#ff615a' : '#52dfed';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, y, 13, angle - Math.PI / 3, angle + Math.PI / 3);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i < opts.shieldArc.hp ? '#52dfed' : '#39434d';
          ctx.fillRect(Math.round(x - 8 + i * 4), Math.round(y - 22), 3, 3);
        }
        ctx.restore();
      }
      if (opts.hp) drawHpBar(ctx, x, y - 16, opts.hp[0], opts.hp[1], opts.hpColor || '#7ef569');
      return;
    }

    let drewSprite = false;
    if (render && orig && canSprite(orig, objId, t, angle)) {
      drewSprite = render.sprite(ctx, orig, t, loadImage, objId, x, y, angle, anim);
    }

    if (!drewSprite) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(-7, 6, 14, 4);
      if (type === 'tank') {
        ctx.fillStyle = '#32392a';
        ctx.fillRect(-15, -9, 30, 19);
        ctx.fillStyle = '#73815c';
        ctx.fillRect(-11, -8, 22, 15);
        ctx.fillStyle = '#a0aa80';
        ctx.fillRect(-7, -6, 12, 10);
        ctx.rotate(angle);
        ctx.fillStyle = '#293126';
        ctx.fillRect(0, -2, 22, 4);
      } else if (type === 'robot') {
        ctx.fillStyle = '#4f5e52';
        ctx.fillRect(-8, -7, 16, 15);
        ctx.fillStyle = '#89a38b';
        ctx.fillRect(-6, -5, 12, 10);
        ctx.fillStyle = '#b4e89c';
        ctx.fillRect(-3, -3, 6, 4);
        ctx.rotate(angle);
        ctx.fillStyle = '#242e28';
        ctx.fillRect(2, -2, 14, 4);
      } else {
        ctx.fillStyle = '#303329';
        ctx.fillRect(-5, 4, 4, 5);
        ctx.fillRect(2, 4, 4, 5);
        ctx.fillStyle = type === 'commander' ? '#e3a54c' : '#687a50';
        ctx.fillRect(-6, -5, 12, 10);
        ctx.fillStyle = '#bea784';
        ctx.fillRect(-4, -10, 8, 6);
        ctx.fillStyle = '#465939';
        ctx.fillRect(-5, -12, 10, 4);
        ctx.rotate(angle);
        ctx.fillStyle = '#242b26';
        ctx.fillRect(2, -2, 13, 3);
      }
      ctx.restore();
    }

    if (render?.variantMark && type !== 'soldier' && type !== 'tank' && type !== 'robot') {
      render.variantMark(ctx, { type, x, y, angle, id: 1 });
    }

    if (opts.shieldArc) {
      ctx.save();
      ctx.strokeStyle = opts.shieldArc.broken ? '#ff615a' : '#52dfed';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, 13, angle - Math.PI / 3, angle + Math.PI / 3);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i < opts.shieldArc.hp ? '#52dfed' : '#39434d';
        ctx.fillRect(Math.round(x - 8 + i * 4), Math.round(y - 22), 3, 3);
      }
      ctx.restore();
    }

    if (opts.hp) drawHpBar(ctx, x, y - 16, opts.hp[0], opts.hp[1], opts.hpColor || '#7ef569');
  }

  function drawBug(ctx, type, x, y, angle, t, opts = {}) {
    const pixelArt = typeof window !== 'undefined' ? window.TriumphEnemyPixelArt : null;
    const wormArt = typeof window !== 'undefined' ? window.TriumphDesertWorm : null;
    const render = typeof window !== 'undefined' ? window.TriumphRendering : null;
    const orig = typeof window !== 'undefined' ? window.ORIGINAL : null;

    if (type === 'desert-worm' && wormArt) {
      wormArt.draw(ctx, {
        x, y, angle, type: 'desert-worm',
        phase: opts.phase || 'charge',
        telegraph: opts.telegraph || null
      }, t);
    } else if (pixelArt?.COMPILED?.[type]) {
      const actor = {
        x, y, angle, type,
        movingUntil: opts.moving ? t + 1 : 0,
        isDecoy: Boolean(opts.isDecoy),
        customEnemy: opts.customEnemy || {}
      };
      pixelArt.drawEnemy(ctx, actor, { t, siegeGlobs: opts.siegeGlobs || [] });
    } else {
      const objId = type === 'queen' ? 152 : 151;
      let drewSprite = false;
      if (render && orig && canSprite(orig, objId, t, angle)) {
        drewSprite = render.sprite(ctx, orig, t, loadImage, objId, x, y, angle, opts.moving ? 1 : 0);
      }
      if (!drewSprite) {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.rotate(angle);
        const q = type === 'queen';
        const r = q ? 14 : 7;
        ctx.strokeStyle = '#574f3d';
        ctx.lineWidth = 1.8;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 4, -3);
          ctx.lineTo(i * 5 - 3, -r - 4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(i * 4, 3);
          ctx.lineTo(i * 5 - 3, r + 4);
          ctx.stroke();
        }
        ctx.fillStyle = q ? '#c6a782' : type === 'redbug' ? '#c96859' : '#bda379';
        ctx.strokeStyle = '#5c4b35';
        ctx.beginPath();
        ctx.ellipse(-2, 0, r, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#735f46';
        ctx.fillRect(3, -4, 7, 8);
        ctx.fillStyle = '#f2d98d';
        ctx.fillRect(7, -3, 2, 2);
        ctx.fillRect(7, 1, 2, 2);
        ctx.restore();
      }
      if (type === 'redbug' && render?.variantMark) {
        render.variantMark(ctx, { type: 'redbug', x, y, angle });
      }
    }

    if (opts.frozen) drawRing(ctx, x, y, 12, '#7ae8ff', 'rgba(122,232,255,0.16)', false, 1.5);
    if (opts.pinned) {
      ctx.save();
      ctx.strokeStyle = '#95e8ff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(Math.round(x - 10), Math.round(y - 10), 20, 20);
      ctx.restore();
    }
    if (opts.marked) {
      ctx.save();
      ctx.strokeStyle = '#a7ff75';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(Math.round(x - 12), Math.round(y - 12), 24, 24);
      ctx.restore();
    }
    if (opts.toxin > 0) {
      ctx.save();
      ctx.strokeStyle = '#d5e76f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(opts.toxin, 0, 1));
      ctx.stroke();
      ctx.restore();
    }
    if (opts.hp) drawHpBar(ctx, x, y - 15, opts.hp[0], opts.hp[1], '#fa6e5a');
  }

  function drawCrawler(ctx, x, y, hp, maxHp) {
    const riders = typeof window !== 'undefined' ? window.TriumphDesertRiders : null;
    if (riders?.draw) {
      riders.draw(ctx, { type: 'convoy-crawler', x, y });
    } else {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.fillStyle = '#463d31';
      ctx.fillRect(-16, -15, 32, 30);
      ctx.fillStyle = '#ba9357';
      ctx.fillRect(-12, -11, 24, 22);
      ctx.fillStyle = '#5f7470';
      ctx.fillRect(-7, -4, 14, 5);
      ctx.restore();
    }
    drawHpBar(ctx, x, y - 21, hp, maxHp, '#50e3a6');
  }

  function drawHudOverlay(ctx, meta, caption, p, opts) {
    ctx.save();
    // Bottom caption strip
    ctx.fillStyle = 'rgba(6, 11, 8, 0.88)';
    ctx.fillRect(0, H - 20, W, 18);
    ctx.fillStyle = meta.accent;
    ctx.fillRect(4, H - 15, 3, 8);
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#e8f5dd';
    ctx.textAlign = 'left';
    ctx.fillText(caption, 11, H - 8);

    // Top-left unit tag
    ctx.fillStyle = 'rgba(6, 11, 8, 0.78)';
    ctx.fillRect(4, 4, meta.title.length * 6 + 10, 13);
    ctx.fillStyle = meta.accent;
    ctx.fillText(meta.title, 9, 13);

    if (opts?.paused) {
      ctx.fillStyle = 'rgba(10, 16, 12, 0.88)';
      ctx.fillRect(W - 48, 4, 44, 13);
      ctx.strokeStyle = '#e5bd60';
      ctx.lineWidth = 1;
      ctx.strokeRect(W - 47.5, 4.5, 43, 12);
      ctx.fillStyle = '#ffe69a';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W - 26, 13);
    }

    // 2px timeline bar along bottom edge
    ctx.fillStyle = '#1d291e';
    ctx.fillRect(0, H - 2, W, 2);
    ctx.fillStyle = meta.accent;
    ctx.fillRect(0, H - 2, Math.round((W * p) / DURATION), 2);
    ctx.restore();
  }

  function fireShotPair(ctx, sx, sy, tx, ty, t, start, dur, color = '#fff2a0') {
    const f = step01(t, start, start + dur);
    if (f <= 0 || f >= 1) return;
    const bx = lerp(sx, tx, f);
    const by = lerp(sy, ty, f);
    drawBullet(ctx, bx, by, color, 2);
  }

  function renderScene(ctx, id, p, biome) {
    let caption = 'TACTICAL COMBAT DEMO';
    switch (id) {
      case 'commander': {
        const angle = p < 1.8 ? -0.25 : p < 3.0 ? 0.12 : 0.45;
        drawTrooper(ctx, 'commander', 54, 62, angle, p, { hp: [1, 1] });
        const b1 = 4 - Math.floor(step01(p, 0.4, 1.5) * 4);
        if (b1 > 0) drawBug(ctx, 'krate-bug', 150, 38, Math.PI, p, { hp: [b1, 4], moving: true });
        else drawExplosion(ctx, 150, 38, 14, step01(p, 1.5, 1.9), '#b57068', '#ffdf9a');
        fireShotPair(ctx, 64, 59, 150, 38, p, 0.35, 0.35);
        fireShotPair(ctx, 64, 59, 150, 38, p, 0.7, 0.35);
        fireShotPair(ctx, 64, 59, 150, 38, p, 1.1, 0.35);
        const clusterAlive = p < 2.95;
        if (clusterAlive) {
          drawBug(ctx, 'krate-bug', 208, 48, Math.PI, p, { hp: [4, 4] });
          drawBug(ctx, 'krate-bug', 226, 66, Math.PI, p, { hp: [4, 4] });
          drawBug(ctx, 'krate-bug', 204, 80, Math.PI, p, { hp: [4, 4] });
        } else {
          drawExplosion(ctx, 214, 65, 34, step01(p, 2.95, 3.65), '#ff7b3b', '#fff0a0');
        }
        if (p >= 2.0 && p < 2.95) {
          const gf = step01(p, 2.0, 2.95);
          const gx = lerp(64, 214, gf);
          const gy = lerp(60, 65, gf) - Math.sin(gf * Math.PI) * 26;
          drawRing(ctx, 214, 65, 18, '#ffbe55', 'rgba(255,190,85,0.12)', true, 1);
          drawBullet(ctx, gx, gy, '#9aaa66', 3);
        }
        caption = p < 1.9 ? '360° FREE-AIM RIFLE BURST' : p < 3.0 ? 'ARCING FRAG GRENADE' : 'PACK WIPED (12 BLAST DMG)';
        break;
      }

      case 'soldier': {
        const stepY = p < 0.7 ? lerp(76, 56, smooth01(p, 0, 0.7)) : p > 2.3 ? lerp(56, 44, smooth01(p, 2.3, 3.2)) : 56;
        const sx = p > 2.3 ? lerp(58, 128, smooth01(p, 2.3, 3.6)) : 58;
        // Rally flag
        ctx.save();
        ctx.fillStyle = '#e6c84f';
        ctx.fillRect(142, 26, 2, 18);
        ctx.fillRect(144, 26, 10, 6);
        ctx.restore();
        drawTrooper(ctx, 'soldier', sx, stepY, 0, p, { moving: p < 0.7 || (p > 2.3 && p < 3.6) });
        const hp1 = 4 - Math.floor(step01(p, 0.8, 2.1) * 4);
        if (hp1 > 0) drawBug(ctx, 'krate-bug', 184, 56, Math.PI, p, { hp: [hp1, 4] });
        else drawExplosion(ctx, 184, 56, 13, step01(p, 2.1, 2.5));
        for (const t0 of [0.75, 1.15, 1.55, 1.85]) fireShotPair(ctx, sx + 12, stepY, 184, 56, p, t0, 0.3);
        const hp2 = 4 - Math.floor(step01(p, 3.5, 4.6) * 2);
        drawBug(ctx, 'krate-bug', 238, 44, Math.PI, p, { hp: [hp2, 4] });
        for (const t0 of [3.55, 3.95, 4.3]) fireShotPair(ctx, sx + 12, stepY, 238, 44, p, t0, 0.28);
        caption = p < 0.8 ? 'ALIGNING 8-DIR LANE' : p < 2.3 ? '0.38S RIFLE BURST' : 'RALLY ADVANCE & RE-ENGAGE';
        break;
      }

      case 'commando': {
        const cx = p < 0.8 ? lerp(40, 74, smooth01(p, 0, 0.8)) : p > 2.8 ? lerp(74, 132, smooth01(p, 2.8, 4.0)) : 74;
        const cy = p < 0.8 ? lerp(28, 66, smooth01(p, 0, 0.8)) : p > 2.8 ? lerp(66, 48, smooth01(p, 2.8, 4.0)) : 66;
        const ang = p < 2.6 ? -0.1 : -0.25;
        drawTrooper(ctx, 'commando', cx, cy, ang, p, { moving: p < 0.8 || (p > 2.8 && p < 4.0) });
        const hp1 = 4 - Math.floor(step01(p, 0.9, 2.5) * 4);
        if (hp1 > 0) drawBug(ctx, 'krate-bug', 194, 56, Math.PI, p, { hp: [hp1, 4] });
        else drawExplosion(ctx, 194, 56, 14, step01(p, 2.5, 2.9));
        for (const t0 of [0.9, 1.2, 1.5, 1.8, 2.1]) fireShotPair(ctx, cx + 10, cy - 2, 194, 56, p, t0, 0.25);
        const hp2 = 4 - Math.floor(step01(p, 3.4, 4.5) * 3);
        drawBug(ctx, 'krate-bug', 240, 38, Math.PI, p, { hp: [hp2, 4] });
        for (const t0 of [3.4, 3.7, 4.0, 4.3]) fireShotPair(ctx, cx + 10, cy - 2, 240, 38, p, t0, 0.25);
        caption = p < 0.9 ? 'BLUE-BANDANA INFILTRATION' : p < 2.8 ? 'RAPID 8-DIR FLANK BURST' : 'TIGHT BURST RECOVERY';
        break;
      }

      case 'tank': {
        const tx = lerp(42, 72, smooth01(p, 0, 0.9));
        const sweep = p < 0.9 ? 0 : Math.sin((p - 0.9) * 1.9) * 0.42;
        drawTrooper(ctx, 'tank', tx, 58, sweep, p, { moving: p < 0.9, hp: [8, 8] });
        const targets = [
          { x: 186, y: 34, die: 2.0 },
          { x: 208, y: 58, die: 2.8 },
          { x: 188, y: 82, die: 3.7 },
          { x: 240, y: 64, die: 4.5 }
        ];
        for (const tg of targets) {
          if (p < tg.die) drawBug(ctx, 'krate-bug', tg.x, tg.y, Math.PI, p, { hp: [4, 4] });
          else drawExplosion(ctx, tg.x, tg.y, 16, step01(p, tg.die, tg.die + 0.45), '#ff9c42', '#fff0a0');
        }
        for (const [t0, tg] of [[0.95, targets[0]], [1.5, targets[0]], [2.1, targets[1]], [2.5, targets[1]], [3.0, targets[2]], [3.4, targets[2]], [3.9, targets[3]]]) {
          fireShotPair(ctx, tx + 18, 58, tg.x, tg.y, p, t0, 0.35, '#ffdf78');
        }
        caption = p < 0.9 ? 'ARMOR ADVANCING (8 HP)' : 'SWEEPING 5-DMG CANNON ARC';
        break;
      }

      case 'robot': {
        const rx = lerp(38, 126, smooth01(p, 0, 2.0));
        const rHp = p < 1.2 ? 7 : p < 2.6 ? 6 : 5;
        drawTrooper(ctx, 'robot', rx, 58, 0, p, { moving: p < 2.0, hp: [rHp, 7] });
        fireShotPair(ctx, 212, 58, rx, 58, p, 0.6, 0.55, '#63523d');
        fireShotPair(ctx, 212, 58, rx, 58, p, 2.0, 0.55, '#63523d');
        const b1 = 4 - Math.floor(step01(p, 1.5, 3.1) * 4);
        if (b1 > 0) drawBug(ctx, 'krate-bug', 214, 58, Math.PI, p, { hp: [b1, 4], moving: true });
        else drawExplosion(ctx, 214, 58, 14, step01(p, 3.1, 3.5));
        drawBug(ctx, 'krate-bug', 246, 58, Math.PI, p, { hp: [4 - Math.floor(step01(p, 3.4, 4.6) * 2), 4] });
        for (const t0 of [1.5, 1.9, 2.3, 2.7, 3.5, 3.9, 4.3]) fireShotPair(ctx, rx + 12, 58, 214, 58, p, t0, 0.28);
        caption = p < 2.0 ? '54 PX/S FAST ESCORT STRIDE' : '7 HP CHASSIS HOLDS LINE';
        break;
      }

      case 'rider-scout': {
        const bx = lerp(228, 134, smooth01(p, 0, 1.1));
        let sx = p < 1.0 ? lerp(88, 102, smooth01(p, 0, 1.0)) : p < 1.65 ? lerp(102, 54, smooth01(p, 1.0, 1.65)) : 54;
        if (p >= 1.0 && p < 1.65) {
          drawTracer(ctx, 102, 60, sx, 60, 'rgba(255,224,102,0.45)', 6, 0.6);
        }
        drawTrooper(ctx, 'rider-scout', sx, 60, 0, p, { moving: p < 1.65 });
        const bHp = 4 - Math.floor(step01(p, 1.8, 2.8) * 3);
        drawBug(ctx, 'krate-bug', bx, 60, Math.PI, p, { hp: [bHp, 4], moving: p < 1.2 });
        for (const t0 of [1.75, 2.0, 2.25, 3.4, 4.0]) fireShotPair(ctx, sx + 10, 60, bx, 60, p, t0, 0.25, '#ffe066');
        caption = p < 1.0 ? 'BUG ENTERS 62 PX RANGE' : p < 1.7 ? '38 PX EVASIVE DASH!' : '3-ROUND 0.06S COUNTER-BURST';
        break;
      }

      case 'dune-guard': {
        const gx = lerp(42, 92, smooth01(p, 0, 0.9));
        drawTrooper(ctx, 'dune-guard', gx, 60, 0, p, { moving: p < 0.9 });
        const b1 = 4 - Math.floor(step01(p, 1.1, 2.9) * 4);
        if (b1 > 0) {
          drawBug(ctx, 'krate-bug', 180, 44, Math.PI, p, { hp: [b1, 4], moving: true });
          drawBug(ctx, 'krate-bug', 188, 60, Math.PI, p, { hp: [b1, 4], moving: true });
          drawBug(ctx, 'krate-bug', 180, 76, Math.PI, p, { hp: [b1, 4], moving: true });
        } else {
          drawExplosion(ctx, 184, 60, 26, step01(p, 2.9, 3.5));
        }
        for (const burstT of [1.0, 2.3, 3.6]) {
          const bf = step01(p, burstT, burstT + 0.45);
          if (bf > 0 && bf < 1) {
            for (const o of [-0.26, -0.13, 0, 0.13, 0.26]) {
              drawBullet(ctx, gx + 10 + Math.cos(o) * bf * 110, 60 + Math.sin(o) * bf * 110, '#ffb868', 2);
            }
          }
        }
        caption = p < 1.0 ? 'CLOSING TO 120 PX RANGE' : '5-PELLET 30° SHOTGUN SPREAD';
        break;
      }

      case 'field-mechanic': {
        const crawlerHp = Math.min(6, 2 + step01(p, 0.4, 3.6) * 4);
        drawCrawler(ctx, 64, 60, Math.round(crawlerHp * 10) / 10, 6);
        drawTrooper(ctx, 'field-mechanic', 112, 62, 0, p);
        if (p < 3.8) {
          const pulse = 0.5 + 0.5 * Math.sin(p * 10);
          drawTracer(ctx, 104, 60, 76, 60, '#50e3a6', 2, 0.4 + 0.5 * pulse);
          drawRing(ctx, 64, 60, 20 + pulse * 3, '#50e3a6', null, true, 1, 0.55);
        }
        const bHp = 4 - Math.floor(step01(p, 1.0, 3.5) * 3);
        drawBug(ctx, 'krate-bug', 216, 60, Math.PI, p, { hp: [bHp, 4], moving: true });
        for (const t0 of [0.9, 1.5, 2.1, 2.7, 3.3, 4.0]) fireShotPair(ctx, 122, 62, 216, 60, p, t0, 0.35);
        caption = p < 3.6 ? 'REPAIRING CRAWLER + RIFLE FIRE' : 'CRAWLER RESTORED TO 6/6 HP';
        break;
      }

      case 'snow-sniper': {
        drawTrooper(ctx, 'snow-sniper', 42, 60, 0, p, { hp: [2, 2] });
        const b1 = p < 0.9 ? 4 : 0;
        if (b1 > 0) drawBug(ctx, 'krate-bug', 194, 42, Math.PI, p, { hp: [4, 4] });
        else drawExplosion(ctx, 194, 42, 13, step01(p, 0.9, 1.4), '#00e5ff', '#ffffff');
        if (p >= 0.55 && p < 0.95) drawTracer(ctx, 56, 59, 194, 42, '#00e5ff', 2.5, 1);

        const alive23 = p < 2.7;
        if (alive23) {
          drawBug(ctx, 'krate-bug', 176, 68, Math.PI, p, { hp: [4, 4] });
          drawBug(ctx, 'krate-bug', 236, 68, Math.PI, p, { hp: [4, 4] });
        } else {
          drawExplosion(ctx, 176, 68, 14, step01(p, 2.7, 3.2), '#00e5ff', '#ffffff');
          drawExplosion(ctx, 236, 68, 14, step01(p, 2.7, 3.2), '#00e5ff', '#ffffff');
        }
        if (p >= 2.2 && p < 2.9) {
          const alpha = 1 - step01(p, 2.4, 2.9);
          drawTracer(ctx, 56, 62, 276, 68, '#7cf2ff', 5, alpha);
          drawTracer(ctx, 56, 62, 276, 68, '#ffffff', 1.8, alpha);
        }
        caption = p < 1.5 ? '480 PX CYAN SNIPER BOLT' : 'MK-II CRYO-RAIL PIERCES 2 BUGS';
        break;
      }

      case 'winter-gunner': {
        const gx = lerp(42, 74, smooth01(p, 0, 0.65));
        drawTrooper(ctx, 'winter-gunner', gx, 60, 0, p, { moving: p < 0.65, hp: [2, 2] });
        if (p >= 0.65 && p < 1.35) {
          drawRing(ctx, gx, 60, 14 * (1 - step01(p, 0.65, 1.35)) + 6, '#88dfff', null, true, 1.5);
        }
        const b1 = 4 - Math.floor(step01(p, 1.5, 2.7) * 4);
        const b2 = 4 - Math.floor(step01(p, 2.5, 3.4) * 3);
        if (b1 > 0) drawBug(ctx, 'krate-bug', 188, 56, Math.PI, p, { hp: [b1, 4], frozen: p > 1.6 });
        else drawExplosion(ctx, 188, 56, 13, step01(p, 2.7, 3.1), '#88dfff', '#ffffff');
        drawBug(ctx, 'krate-bug', 228, 66, Math.PI, p, { hp: [b2, 4], frozen: p > 2.4 });
        for (let i = 0; i < 6; i++) fireShotPair(ctx, gx + 14, 60, 210, 60 + (i - 2.5) * 3, p, 1.4 + i * 0.2, 0.25, '#a8f0ff');
        caption = p < 0.7 ? 'REPOSITIONING' : p < 1.4 ? '0.35S STATIONARY SETUP' : p < 3.3 ? '6-ROUND FROST BURST' : '1.4S RELOAD';
        break;
      }

      case 'demolition-trooper': {
        const dx = p < 0.8 ? lerp(44, 96, smooth01(p, 0, 0.8)) : p > 1.2 && p < 1.9 ? lerp(96, 56, smooth01(p, 1.2, 1.9)) : p < 0.8 ? 44 : 56;
        drawTrooper(ctx, 'demolition-trooper', dx, 60, 0, p, { moving: p < 0.8 || (p > 1.2 && p < 1.9), hp: [2, 2] });
        if (p >= 0.8 && p < 2.25) {
          ctx.fillStyle = p > 1.4 ? '#ffb15a' : '#856a53';
          ctx.fillRect(108, 56, 8, 8);
          drawRing(ctx, 112, 60, 22, '#ff9d47', null, true, 1, 0.5);
        }
        const bx = lerp(224, 120, smooth01(p, 0.4, 2.2));
        if (p < 2.25) {
          drawBug(ctx, 'krate-bug', bx, 60, Math.PI, p, { hp: [4, 4], moving: true });
          drawBug(ctx, 'krate-bug', bx + 20, 46, Math.PI, p, { hp: [4, 4], moving: true });
        } else {
          drawExplosion(ctx, 118, 60, 42, step01(p, 2.25, 3.0), '#ff7b3b', '#ffe88a');
          drawExplosion(ctx, 168, 48, 22, step01(p, 3.0, 3.7), '#ff542b', '#ffd06b');
          drawExplosion(ctx, 178, 74, 22, step01(p, 3.2, 3.9), '#ff542b', '#ffd06b');
        }
        caption = p < 1.3 ? 'PLANTING AMBER SATCHEL' : p < 2.3 ? 'ARMED PROXIMITY TRAP' : '48 PX BLAST + CLUSTER MAGMA';
        break;
      }

      case 'cooling-trooper': {
        drawTrooper(ctx, 'cooling-trooper', 54, 60, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 2.1) {
          drawCone(ctx, 64, 60, 0, 142, Math.PI / 8, 'rgba(122,232,255,0.22)', '#96ecff', 0.85);
        }
        if (p >= 2.3 && p < 4.5) {
          drawRing(ctx, 130, 60, 52, '#7ae8ff', 'rgba(122,232,255,0.14)', false, 2, 0.8);
        }
        const b1x = lerp(218, p < 0.7 ? 172 : 148, smooth01(p, 0, 3.2));
        const slowed = p > 0.7;
        drawBug(ctx, 'krate-bug', b1x, 48, Math.PI, p, { hp: [4 - Math.floor(step01(p, 0.8, 3.8) * 3), 4], frozen: slowed, moving: true });
        drawBug(ctx, 'krate-bug', b1x + 16, 74, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.0, 4.0) * 3), 4], frozen: slowed, moving: true });
        caption = p < 2.2 ? '160 PX CRYO CONE (35% SLOW)' : 'MK-II CRYO-DOME (70 PX)';
        break;
      }

      case 'recon': {
        let rx = 74;
        let ry = 60;
        if (p >= 1.1 && p < 1.65) {
          ry = lerp(60, 26, smooth01(p, 1.1, 1.65));
          drawTracer(ctx, 74, 60, rx, ry, 'rgba(153,240,128,0.55)', 6, 0.7);
        } else if (p >= 1.65) {
          ry = 26;
        }
        drawTrooper(ctx, 'recon', rx, ry, 0.18, p, { hp: [2, 2], moving: p >= 1.1 && p < 1.65 });
        fireShotPair(ctx, 210, 60, 74, 60, p, 0.35, 0.8, '#63523d');
        const bHp = 4 - Math.floor(step01(p, 1.8, 3.1) * 3);
        drawBug(ctx, 'krate-bug', 214, 60, Math.PI, p, { hp: [bHp, 4] });
        fireShotPair(ctx, rx + 10, ry, 214, 60, p, 1.8, 0.35);
        fireShotPair(ctx, rx + 10, ry, 214, 60, p, 2.3, 0.35);
        if (p >= 2.8) {
          const r = 18 + step01(p, 2.8, 3.5) * 36;
          drawRing(ctx, 206, 56, r, '#ffe878', 'rgba(255,232,120,0.12)', true, 1.5, 1 - step01(p, 4.1, 4.8));
        }
        caption = p < 1.1 ? 'INCOMING SPIT DETECTED' : p < 2.7 ? '48 PX EVADE DASH + COUNTER' : 'MK-II REVEAL FLARE';
        break;
      }

      case 'field-medic': {
        drawTrooper(ctx, 'field-medic', 78, 60, 0, p, { hp: [2, 2], bioShield: p > 1.8 });
        const allyHp = p < 2.1 ? 2 : 3;
        drawTrooper(ctx, 'heavy-trooper', 118, 42, 0, p, { hp: [allyHp, 4], bioShield: p > 1.8 });
        drawTrooper(ctx, 'soldier', 112, 80, 0, p, { hp: [1, 1], bioShield: p > 1.8 });
        if (p >= 1.3 && p < 3.1) {
          const r = lerp(12, 74, step01(p, 1.3, 2.7));
          drawRing(ctx, 78, 60, r, '#6effb8', 'rgba(110,255,184,0.14)', false, 2, 1 - step01(p, 2.4, 3.1));
        }
        drawBug(ctx, 'krate-bug', 228, 60, Math.PI, p, { hp: [4 - Math.floor(step01(p, 0.5, 4.0) * 3), 4] });
        for (const t0 of [0.4, 1.0, 3.3, 3.9]) fireShotPair(ctx, 90, 60, 228, 60, p, t0, 0.35);
        caption = p < 1.3 ? '175 PX RIFLE SUPPORT' : p < 3.1 ? '85 PX TRIAGE BIO-SHIELD PULSE' : 'ALLIES HEALED & SHIELDED';
        break;
      }

      case 'shield-trooper': {
        const sHp = p < 0.9 ? 4 : p < 1.6 ? 3 : p < 2.3 ? 2 : 4;
        drawTrooper(ctx, 'shield-trooper', 84, 60, 0, p, {
          hp: [2, 2],
          shieldArc: { hp: sHp, maxHp: 4, broken: false },
          bioShield: p >= 2.7
        });
        drawTrooper(ctx, 'soldier', 52, 78, 0, p, { bioShield: p >= 2.7 });
        if (p >= 2.6 && p < 3.8) {
          drawRing(ctx, 84, 60, lerp(14, 62, step01(p, 2.6, 3.6)), '#52dfed', 'rgba(82,223,237,0.12)', false, 2, 1 - step01(p, 3.2, 3.8));
        }
        drawBug(ctx, 'krate-bug', 220, 60, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.2, 4.4) * 3), 4] });
        for (const t0 of [0.4, 1.1, 1.8]) {
          fireShotPair(ctx, 210, 60, 96, 60, p, t0, 0.45, '#7fff70');
          drawExplosion(ctx, 98, 60, 10, step01(p, t0 + 0.42, t0 + 0.72), '#52dfed', '#ffffff');
        }
        for (const t0 of [2.9, 3.5, 4.1]) fireShotPair(ctx, 96, 60, 220, 60, p, t0, 0.35);
        caption = p < 2.5 ? '120° SHIELD BLOCKS SPIT' : 'MK-II AEGIS WALL PROTECTS SQUAD';
        break;
      }

      case 'laser-cannon': {
        drawTrooper(ctx, 'laser-cannon', 44, 60, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 1.0) drawRing(ctx, 60, 60, 8 - step01(p, 0.4, 1.0) * 5, '#ef6dff', null, false, 1.8);
        const dead1 = p >= 1.35;
        if (!dead1) {
          drawBug(ctx, 'krate-bug', 154, 60, Math.PI, p, { hp: [4, 4] });
          drawBug(ctx, 'krate-bug', 214, 60, Math.PI, p, { hp: [4, 4] });
        } else {
          drawExplosion(ctx, 154, 60, 16, step01(p, 1.35, 1.9), '#ef6dff', '#ffffff');
          drawExplosion(ctx, 214, 60, 16, step01(p, 1.35, 1.9), '#ef6dff', '#ffffff');
        }
        if (p >= 1.05 && p < 1.75) {
          const alpha = 1 - step01(p, 1.35, 1.75);
          drawTracer(ctx, 58, 60, 260, 60, '#ef6dff', 8, alpha * 0.75);
          drawTracer(ctx, 58, 60, 260, 60, '#ffffff', 2.5, alpha);
        }
        if (p >= 2.8) {
          drawBug(ctx, 'redbug', 230, 60, Math.PI, p, { hp: [p < 3.6 ? 5 : 1, 5] });
          if (p >= 3.4 && p < 4.1) {
            const alpha = 1 - step01(p, 3.7, 4.1);
            drawTracer(ctx, 58, 60, 272, 60, '#ff8cff', 9, alpha * 0.8);
            drawTracer(ctx, 58, 60, 272, 60, '#ffffff', 3, alpha);
          }
        }
        caption = p < 1.0 ? 'CHARGING BEAM' : p < 2.2 ? '8 PX PIERCING LASER SLICES 2 BUGS' : 'MK-II OVERCHARGE BEAM';
        break;
      }

      case 'suppressor': {
        drawTrooper(ctx, 'suppressor', 48, 60, 0, p, { hp: [2, 2] });
        const rush = p < 1.25 ? lerp(244, 184, smooth01(p, 0, 1.25)) : 184;
        const pinned = p >= 1.25 && p < 3.6;
        drawBug(ctx, 'krate-bug', rush, 46, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.2, 3.0) * 2), 4], pinned, moving: !pinned });
        drawBug(ctx, 'krate-bug', rush + 18, 74, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.6, 3.2) * 2), 4], pinned, moving: !pinned });
        for (let i = 0; i < 4; i++) fireShotPair(ctx, 60, 60, rush + (i % 2) * 18, i % 2 ? 74 : 46, p, 0.85 + i * 0.38, 0.3, '#95e8ff');
        caption = p < 1.25 ? 'BUGS CHARGING LANE' : p < 3.6 ? '4-ROUND BURST HALTS TARGETS' : '1.1S RELOAD';
        break;
      }

      case 'grenadier': {
        drawTrooper(ctx, 'grenadier', 48, 62, 0, p, { hp: [2, 2] });
        const hit = p >= 1.9;
        if (!hit) {
          drawBug(ctx, 'krate-bug', 194, 48, Math.PI, p, { hp: [3, 4], moving: true });
          drawBug(ctx, 'krate-bug', 214, 62, Math.PI, p, { hp: [3, 4], moving: true });
          drawBug(ctx, 'krate-bug', 196, 76, Math.PI, p, { hp: [3, 4], moving: true });
        } else {
          drawExplosion(ctx, 202, 62, 38, step01(p, 1.9, 2.8), '#ff9d4f', '#fff0a0');
        }
        if (p >= 0.65 && p < 1.9) {
          const gf = step01(p, 0.65, 1.9);
          const gx = lerp(58, 202, gf);
          const gy = lerp(60, 62, gf) - Math.sin(gf * Math.PI) * 34;
          drawRing(ctx, 202, 62, 22, '#ff9d4f', 'rgba(255,157,79,0.12)', true, 1.2);
          drawBullet(ctx, gx, gy, '#ff9d4f', 3);
        }
        caption = p < 0.7 ? 'PREDICTING PACK CENTER' : p < 1.9 ? 'ARCING 240 PX MORTAR' : '40 PX BLAST WIPES 3-BUG PACK';
        break;
      }

      case 'corner-ambusher': {
        drawWall(ctx, 96, 18, 22, 42, biome);
        drawTrooper(ctx, 'corner-ambusher', 78, 72, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 1.45) {
          drawRing(ctx, 78, 72, 14, '#f6b36a', null, true, 1.4);
        }
        const bx = p < 1.5 ? lerp(230, 146, smooth01(p, 0, 1.5)) : 146;
        const by = p < 1.0 ? lerp(28, 72, smooth01(p, 0, 1.0)) : 72;
        const alive = p < 2.45;
        if (alive) drawBug(ctx, 'krate-bug', bx, by, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.55, 2.45) * 4), 4], moving: p < 1.5 });
        else drawExplosion(ctx, 146, 72, 16, step01(p, 2.45, 3.0));
        for (const t0 of [1.5, 1.72, 1.94]) fireShotPair(ctx, 90, 72, 146, 72, p, t0, 0.22, '#ffe099');
        caption = p < 1.45 ? '0.55S CORNER SETUP' : p < 2.6 ? 'RAPID 3-ROUND AMBUSH' : '1.2S REPREPARE';
        break;
      }

      case 'flamethrower-trooper': {
        drawTrooper(ctx, 'flamethrower-trooper', 52, 60, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 2.0) {
          drawCone(ctx, 64, 60, 0, 145, Math.PI / 8, 'rgba(255,107,43,0.28)', '#ff9d52', 0.9);
        }
        if (p >= 2.8 && p < 4.4) {
          drawCone(ctx, 64, 60, 0, 165, Math.PI / 6.5, 'rgba(255,210,90,0.34)', '#ff6b2b', 0.95);
        }
        const hp1 = 4 - Math.floor(step01(p, 0.6, 2.1) * 4);
        if (hp1 > 0) drawBug(ctx, 'krate-bug', 158, 52, Math.PI, p, { hp: [hp1, 4] });
        else drawExplosion(ctx, 158, 52, 14, step01(p, 2.1, 2.6));
        const hp2 = 5 - Math.floor(step01(p, 2.8, 4.3) * 5);
        if (hp2 > 0) drawBug(ctx, 'redbug', 194, 68, Math.PI, p, { hp: [hp2, 5] });
        else drawExplosion(ctx, 194, 68, 16, step01(p, 4.3, 4.7));
        caption = p < 2.1 ? '165 PX PIERCING FLAME CONE' : p < 2.8 ? 'COOLING CYCLE' : 'MK-II THERMITE SURGE';
        break;
      }

      case 'heavy-riveter': {
        const rx = lerp(40, 74, smooth01(p, 0, 0.85));
        drawTrooper(ctx, 'heavy-riveter', rx, 60, 0, p, { moving: p < 0.85, hp: [3, 3] });
        const bHp = 8 - Math.floor(step01(p, 1.5, 4.1) * 4);
        drawBug(ctx, 'brace-beetle', 198, 60, Math.PI, p, {
          hp: [bHp, 8],
          customEnemy: { brace: { active: true, activeUntil: p + 1 } }
        });
        fireShotPair(ctx, rx + 14, 60, 198, 60, p, 0.95, 0.6, '#ffbe55');
        fireShotPair(ctx, rx + 14, 60, 198, 60, p, 2.2, 0.6, '#ffbe55');
        fireShotPair(ctx, rx + 14, 60, 198, 60, p, 3.4, 0.6, '#ffbe55');
        drawExplosion(ctx, 190, 60, 14, step01(p, 1.52, 1.9), '#eb9e43', '#fff0a0');
        drawExplosion(ctx, 190, 60, 14, step01(p, 2.78, 3.15), '#eb9e43', '#fff0a0');
        caption = p < 0.9 ? '85% SPEED ADVANCE (3 HP)' : 'AMBER RIVETS PIERCE BRACED TARGET';
        break;
      }

      case 'arc-technician': {
        drawTrooper(ctx, 'arc-technician', 48, 60, 0, p, { hp: [2, 2] });
        const b1 = 4 - Math.floor(step01(p, 0.8, 3.8) * 4);
        const b2 = 4 - Math.floor(step01(p, 1.1, 4.1) * 4);
        if (b1 > 0) drawBug(ctx, 'krate-bug', 156, 52, Math.PI, p, { hp: [b1, 4] });
        else drawExplosion(ctx, 156, 52, 14, step01(p, 3.8, 4.3), '#8ffff1', '#ffffff');
        if (b2 > 0) drawBug(ctx, 'krate-bug', 206, 76, Math.PI, p, { hp: [b2, 4] });
        else drawExplosion(ctx, 206, 76, 14, step01(p, 4.1, 4.6), '#8ffff1', '#ffffff');
        if ((p >= 0.7 && p < 1.55) || (p >= 2.8 && p < 3.9)) {
          drawLightning(ctx, 62, 60, 156, 52, '#8ffff1', p);
          drawLightning(ctx, 156, 52, 206, 76, '#52dfed', p + 1.2);
        }
        caption = p < 1.6 ? '150 PX PRIMARY LIGHTNING' : p < 2.8 ? '65 PX ARC JUMP · RECHARGE' : 'MK-II CHAIN OVERLOAD';
        break;
      }

      case 'weapon-specialist': {
        drawTrooper(ctx, 'weapon-specialist', 54, 60, 0, p, { hp: [2, 2] });
        const farAlive = p < 1.35;
        if (farAlive) drawBug(ctx, 'krate-bug', 238, 48, Math.PI, p, { hp: [1, 4] });
        else drawExplosion(ctx, 238, 48, 12, step01(p, 1.35, 1.8));
        fireShotPair(ctx, 66, 58, 238, 48, p, 0.5, 0.65);

        if (p >= 1.5 && p < 2.15) {
          drawRing(ctx, 54, 60, 14, '#ffd88a', null, true, 1.5);
        }

        const bx = lerp(220, 140, smooth01(p, 1.5, 3.1));
        const aliveClose = p < 3.35;
        if (aliveClose) {
          drawBug(ctx, 'krate-bug', bx, 50, Math.PI, p, { hp: [2, 4], moving: true });
          drawBug(ctx, 'krate-bug', bx + 8, 72, Math.PI, p, { hp: [2, 4], moving: true });
        } else {
          drawExplosion(ctx, bx, 60, 22, step01(p, 3.35, 3.9));
        }
        for (const t0 of [2.35, 2.95]) {
          const bf = step01(p, t0, t0 + 0.45);
          if (bf > 0 && bf < 1) {
            for (const o of [-0.22, 0, 0.22]) {
              drawBullet(ctx, 66 + Math.cos(o) * bf * 105, 60 + Math.sin(o) * bf * 105, '#ffd88a', 2);
            }
          }
        }
        caption = p < 1.5 ? '240 PX SINGLE MODE' : p < 2.2 ? '0.35S MODE SWAP' : '120 PX 3-PELLET SPREAD';
        break;
      }

      case 'bounty-hunter': {
        drawTrooper(ctx, 'bounty-hunter', 46, 60, 0, p, { hp: [2, 2] });
        const alive = p < 2.3;
        if (alive) {
          drawBug(ctx, 'redbug', 222, 60, Math.PI, p, { hp: [3, 5] });
          if (p >= 0.4 && p < 1.8) {
            const r = lerp(22, 11, step01(p, 0.4, 1.8));
            drawRing(ctx, 222, 60, r, '#ffd052', null, false, 1.6);
            drawTracer(ctx, 60, 60, 222, 60, 'rgba(197,190,247,0.35)', 1, 0.8);
          }
        } else {
          drawExplosion(ctx, 222, 60, 20, step01(p, 2.3, 2.9), '#c5bef7', '#ffffff');
        }
        fireShotPair(ctx, 62, 60, 222, 60, p, 1.85, 0.4, '#e5d4ff');
        if (p >= 2.8) {
          drawBug(ctx, 'krate-bug', 240, 48, Math.PI, p, { hp: [4, 4] });
          drawRing(ctx, 240, 48, lerp(20, 12, step01(p, 2.9, 4.5)), '#ffd052', null, false, 1.5);
        }
        caption = p < 1.85 ? '0.6S TARGET LOCK RETICLE' : p < 2.9 ? 'CHARGED 3-DMG EXECUTION' : 'RE-ACQUIRING NEXT BOUNTY';
        break;
      }

      case 'tracker': {
        drawTrooper(ctx, 'tracker', 52, 46, 0.12, p, { hp: [2, 2] });
        drawTrooper(ctx, 'soldier', 68, 80, -0.25, p);
        const marked = p >= 0.45 && p < 3.8;
        const bHp = 5 - Math.floor(step01(p, 1.4, 3.7) * 5);
        if (bHp > 0) drawBug(ctx, 'redbug', 214, 60, Math.PI, p, { hp: [bHp, 5], marked });
        else drawExplosion(ctx, 214, 60, 18, step01(p, 3.7, 4.3));
        if (p >= 0.45 && p < 1.35) {
          drawTracer(ctx, 64, 46, 214, 60, 'rgba(167,255,117,0.55)', 1.2, 0.8);
        }
        for (const t0 of [1.2, 1.7, 2.2, 2.7, 3.2]) {
          fireShotPair(ctx, 80, 78, 214, 60, p, t0, 0.35);
          fireShotPair(ctx, 64, 48, 214, 60, p, t0 + 0.15, 0.35);
        }
        caption = p < 1.2 ? 'PAINTS LIME TARGET BOX' : 'SQUAD FOCUSES MARKED PRIORITY';
        break;
      }

      case 'chemical-trooper': {
        drawTrooper(ctx, 'chemical-trooper', 52, 60, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 1.35) {
          drawCone(ctx, 64, 60, 0, 128, Math.PI / 8, 'rgba(213,231,111,0.24)', '#d5e76f', 0.9);
        }
        const tox = p >= 1.1 && p < 2.75 ? 1 - step01(p, 1.1, 2.75) : 0;
        if (p < 2.75) {
          drawBug(ctx, 'krate-bug', 164, 48, Math.PI, p, { hp: [4, 4], toxin: tox });
          drawBug(ctx, 'krate-bug', 176, 72, Math.PI, p, { hp: [4, 4], toxin: tox });
        } else {
          drawExplosion(ctx, 164, 48, 20, step01(p, 2.75, 3.5), '#b4e64c', '#eeff9c');
          drawExplosion(ctx, 176, 72, 20, step01(p, 2.75, 3.5), '#b4e64c', '#eeff9c');
        }
        caption = p < 1.3 ? '140 PX BIO-TOXIN SPRAY' : p < 2.75 ? '0.75S COUNTDOWN DOSE' : 'TOXIC POP (2 DELAYED DMG)';
        break;
      }

      case 'heavy-trooper': {
        const hx = lerp(38, 108, smooth01(p, 0, 3.6));
        const hHp = p < 1.3 ? 4 : p < 2.5 ? 3 : p < 3.5 ? 2 : 3;
        drawTrooper(ctx, 'heavy-trooper', hx, 60, 0, p, { moving: p < 3.6, hp: [hHp, 4], bioShield: p >= 3.5 });
        fireShotPair(ctx, 212, 60, hx, 60, p, 0.6, 0.55, '#63523d');
        fireShotPair(ctx, 212, 60, hx, 60, p, 1.8, 0.55, '#63523d');
        const bHp = 4 - Math.floor(step01(p, 0.9, 4.1) * 4);
        if (bHp > 0) drawBug(ctx, 'krate-bug', 216, 60, Math.PI, p, { hp: [bHp, 4] });
        else drawExplosion(ctx, 216, 60, 15, step01(p, 4.1, 4.6));
        for (const t0 of [0.7, 1.4, 2.1, 2.8, 3.5]) fireShotPair(ctx, hx + 12, 60, 216, 60, p, t0, 0.35);
        caption = p < 3.4 ? '4 HP JUGGERNAUT TANKS SPIT' : 'MK-II BULWARK STANCE (+1 HP)';
        break;
      }

      case 'drone-operator': {
        const ox = lerp(42, 92, smooth01(p, 0, 2.2));
        const dx = ox + 16;
        const dy = 34 + Math.sin(p * 3) * 4;
        ctx.save();
        ctx.strokeStyle = 'rgba(97,228,239,0.45)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(ox, 68);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        drawTrooper(ctx, 'drone-operator', ox, 68, -0.08, p, { moving: p < 2.2, hp: [2, 2] });
        drawTrooper(ctx, 'combat-drone', dx, dy, 0.16, p, { moving: true, hp: [2, 2], bioShield: p > 2.8 });
        const bHp = 5 - Math.floor(step01(p, 0.9, 4.1) * 5);
        if (bHp > 0) drawBug(ctx, 'redbug', 222, 58, Math.PI, p, { hp: [bHp, 5] });
        else drawExplosion(ctx, 222, 58, 16, step01(p, 4.1, 4.6));
        for (const t0 of [0.8, 1.4, 2.0, 2.6, 3.2, 3.8]) {
          fireShotPair(ctx, ox + 12, 68, 222, 58, p, t0, 0.3);
          fireShotPair(ctx, dx + 10, dy, 222, 58, p, t0 + 0.12, 0.3, '#61e4ef');
        }
        caption = p < 2.8 ? 'TETHERED DRONE CROSSFIRE' : 'MK-II OVERCLOCK SWARM';
        break;
      }

      case 'jetpack-infantry': {
        drawWall(ctx, 118, 24, 18, 72, biome);
        let jx = 58;
        let jy = 60;
        let leaping = false;
        if (p < 0.7) {
          jx = lerp(42, 82, smooth01(p, 0, 0.7));
        } else if (p < 2.1) {
          leaping = true;
          const jf = step01(p, 0.7, 2.1);
          jx = lerp(82, 168, jf);
          jy = 60 - Math.sin(jf * Math.PI) * 34;
          drawTracer(ctx, 82, 60, jx, jy, 'rgba(124,232,255,0.3)', 4, 0.7);
        } else {
          jx = 168;
        }
        drawTrooper(ctx, 'jetpack-infantry', jx, jy, 0, p, { jetpack: leaping, moving: p < 2.1, hp: [2, 2] });
        if (p >= 2.05 && p < 2.55) drawRing(ctx, 168, 60, lerp(8, 26, step01(p, 2.05, 2.55)), '#7ce8ff', null, false, 1.5);
        const bHp = 4 - Math.floor(step01(p, 2.4, 4.2) * 4);
        if (bHp > 0) drawBug(ctx, 'krate-bug', 234, 60, Math.PI, p, { hp: [bHp, 4] });
        else drawExplosion(ctx, 234, 60, 15, step01(p, 4.2, 4.7));
        for (const t0 of [2.35, 2.68, 3.0, 3.35, 3.7, 4.0]) fireShotPair(ctx, 178, 57, 234, 60, p, t0, 0.24, '#a8f2ff');
        caption = p < 0.7 ? 'APPROACHING WALL' : p < 2.1 ? 'JETPACK VAULTS OBSTACLE' : 'DUAL SMG FLANK BURST';
        break;
      }

      case 'mobile-skirmisher': {
        const phase = (p / DURATION) * Math.PI * 2;
        const sx = 86 + Math.sin(phase) * 32;
        const sy = 58 + Math.cos(phase * 2) * 18;
        const ang = Math.atan2(60 - sy, 214 - sx);
        drawTrooper(ctx, 'mobile-skirmisher', sx, sy, ang, p, { moving: true, hp: [2, 2] });
        const bHp = 4 - Math.floor(step01(p, 0.6, 4.2) * 4);
        if (bHp > 0) drawBug(ctx, 'krate-bug', 214, 60, Math.PI, p, { hp: [bHp, 4], moving: true });
        else drawExplosion(ctx, 214, 60, 14, step01(p, 4.2, 4.7));
        for (const t0 of [0.4, 1.05, 1.7, 2.35, 3.0, 3.65]) fireShotPair(ctx, sx + 10, sy, 214, 60, p, t0, 0.3, '#66e6bb');
        caption = 'SPRINTING CONTINUOUSLY WHILE FIRING';
        break;
      }

      case 'platform-defender': {
        const px = p < 0.55 ? lerp(38, 62, smooth01(p, 0, 0.55)) : 62;
        drawTrooper(ctx, 'platform-defender', px, 60, 0, p, { moving: p < 0.55, hp: [2, 2] });
        if (p >= 0.55 && p < 1.3) drawRing(ctx, 62, 60, 14, '#cab7ff', null, true, 1.5);
        if (p >= 1.3 && p < 4.1) drawRing(ctx, 62, 60, 12, '#cab7ff', 'rgba(202,183,255,0.14)', false, 1.4);
        const bHp = 6 - Math.floor(step01(p, 1.5, 3.9) * 6);
        if (bHp > 0) drawBug(ctx, 'redbug', 246, 60, Math.PI, p, { hp: [bHp, 6] });
        else drawExplosion(ctx, 246, 60, 16, step01(p, 3.9, 4.5));
        for (const t0 of [1.4, 2.45, 3.45]) fireShotPair(ctx, 78, 60, 246, 60, p, t0, 0.32, '#cab7ff');
        caption = p < 1.3 ? '0.6S BIPOD SETUP' : p < 4.1 ? '300 PX 2-DMG RAIL BOLTS' : '0.3S PACK UP';
        break;
      }

      case 'incendiary-trooper': {
        drawTrooper(ctx, 'incendiary-trooper', 52, 60, 0, p, { hp: [2, 2] });
        if (p >= 0.4 && p < 2.2) {
          const sweep = Math.sin(p * 4) * 0.14;
          drawCone(ctx, 64, 60, sweep, 138, Math.PI / 8, 'rgba(255,112,56,0.28)', '#ffb66c', 0.9);
        }
        if (p >= 3.3 && p < 4.6) {
          drawCone(ctx, 64, 60, 0, 150, Math.PI / 7, 'rgba(255,190,85,0.34)', '#ff6438', 0.95);
        }
        const bx = lerp(218, 152, smooth01(p, 0, 2.4));
        const hp1 = 4 - Math.floor(step01(p, 0.7, 2.3) * 4);
        if (hp1 > 0) drawBug(ctx, 'krate-bug', bx, 46, Math.PI, p, { hp: [hp1, 4], moving: true });
        else drawExplosion(ctx, bx, 46, 13, step01(p, 2.3, 2.8));
        drawBug(ctx, 'krate-bug', bx + 14, 72, Math.PI, p, { hp: [4 - Math.floor(step01(p, 1.0, 4.2) * 3), 4], moving: true });
        caption = p < 2.2 ? '155 PX FLAME CONE SWEEP' : p < 3.3 ? '1.3S COOLING' : 'MK-II NAPALM SWEEP';
        break;
      }

      case 'recovery-trooper': {
        const rHp = Math.min(7, 4 + Math.floor(step01(p, 0.7, 3.0) * 3.2));
        drawTrooper(ctx, 'robot', 68, 60, 0, p, { hp: [rHp, 7] });
        drawTrooper(ctx, 'recovery-trooper', 112, 62, 0, p, { hp: [2, 2] });
        if (p >= 0.7 && p < 3.1) {
          const pulse = 0.5 + 0.5 * Math.sin(p * 11);
          drawTracer(ctx, 102, 60, 80, 60, '#8effb8', 2.2, 0.4 + 0.5 * pulse);
          drawRing(ctx, 68, 60, 16 + pulse * 4, '#8effb8', null, true, 1.2, 0.7);
        }
        const kits = Math.max(1, 4 - Math.floor(step01(p, 0.7, 3.0) * 3));
        for (let i = 0; i < kits; i++) {
          ctx.fillStyle = '#d5f0d5';
          ctx.fillRect(104 + i * 5, 38, 3, 3);
        }
        drawBug(ctx, 'krate-bug', 220, 60, Math.PI, p, { hp: [4 - Math.floor(step01(p, 2.9, 4.5) * 3), 4] });
        for (const t0 of [2.9, 3.5, 4.1]) fireShotPair(ctx, 124, 62, 220, 60, p, t0, 0.35);
        caption = p < 3.1 ? 'GREEN KIT REPAIRS ROBOT (+1 HP)' : 'ROBOT REPAIRED (HP 7)';
        break;
      }

      case 'mine-layer': {
        const mx = p < 0.8 ? lerp(42, 92, smooth01(p, 0, 0.8)) : p > 1.1 && p < 1.8 ? lerp(92, 54, smooth01(p, 1.1, 1.8)) : p < 0.8 ? 42 : 54;
        drawTrooper(ctx, 'mine-layer', mx, 60, 0, p, { moving: p < 0.8 || (p > 1.1 && p < 1.8), hp: [2, 2] });
        if (p >= 0.85 && p < 2.6) {
          const armed = p >= 1.85;
          ctx.fillStyle = armed ? '#cc653e' : '#dbc88d';
          ctx.fillRect(114, 56, 8, 8);
          if (armed) drawRing(ctx, 118, 60, 18, '#cc653e', null, true, 1, 0.65);
        }
        const bx = lerp(228, 120, smooth01(p, 0.3, 2.55));
        if (p < 2.6) {
          drawBug(ctx, 'krate-bug', bx, 60, Math.PI, p, { hp: [3, 4], moving: true });
        } else {
          drawExplosion(ctx, 118, 60, 32, step01(p, 2.6, 3.4), '#cc653e', '#ffe082');
        }
        caption = p < 1.1 ? 'PLACING PROXIMITY MINE' : p < 2.6 ? 'ARMED (1.0S) · BUG CLOSING' : '32 PX ENEMY-ONLY BLAST (3 DMG)';
        break;
      }

      case 'breacher': {
        const bx = lerp(42, 108, smooth01(p, 0, 1.05));
        drawTrooper(ctx, 'breacher', bx, 60, 0, p, { moving: p < 1.05, hp: [3, 3] });
        const alive = p < 1.75;
        if (alive) drawBug(ctx, 'krate-bug', 202, 60, Math.PI, p, { hp: [4, 4] });
        else drawExplosion(ctx, 202, 60, 22, step01(p, 1.75, 2.4), '#ff8f70', '#fff0a0');
        fireShotPair(ctx, bx + 14, 60, 202, 60, p, 1.15, 0.55, '#ff9d70');
        if (p >= 2.8) {
          const hp2 = p < 3.9 ? 5 : 1;
          drawBug(ctx, 'redbug', 216, 60, Math.PI, p, { hp: [hp2, 5] });
          fireShotPair(ctx, bx + 14, 60, 216, 60, p, 3.4, 0.45, '#ffbe68');
          drawExplosion(ctx, 216, 60, 18, step01(p, 3.85, 4.35), '#ff6b3b', '#fff0a0');
        }
        caption = p < 1.1 ? 'CLOSING TO 130 PX' : p < 2.6 ? '4-DMG HULL-CRACK IMPACT' : '1.4S RELOAD + MK-II BLAST';
        break;
      }

      // 10 Enemies
      case 'brace-beetle': {
        const braced = p >= 0.4 && p < 2.2;
        const bHp = 8 - Math.floor(step01(p, 2.4, 4.4) * 5);
        drawBug(ctx, 'brace-beetle', 152, 60, Math.PI, p, {
          hp: [bHp, 8],
          customEnemy: { brace: { active: braced, activeUntil: p + 1 } }
        });
        drawTrooper(ctx, 'soldier', 52, 60, 0, p);
        for (const t0 of [0.5, 1.0, 1.5]) {
          fireShotPair(ctx, 64, 60, 138, 60, p, t0, 0.42);
          drawExplosion(ctx, 138, 60, 8, step01(p, t0 + 0.4, t0 + 0.65), '#ffbe3d', '#ffffff');
        }
        const fx = p < 2.2 ? lerp(64, 218, smooth01(p, 1.1, 2.2)) : 218;
        const fy = p < 2.2 ? lerp(88, 60, smooth01(p, 1.1, 2.2)) : 60;
        drawTrooper(ctx, 'soldier', fx, fy, Math.PI, p, { moving: p >= 1.1 && p < 2.2 });
        for (const t0 of [2.3, 2.8, 3.3, 3.8]) fireShotPair(ctx, 206, 60, 162, 60, p, t0, 0.32, '#9cf580');
        caption = p < 2.2 ? '±60° BRACE BLOCKS FRONT FIRE' : 'COUNTERPLAY: FLANK REAR CARAPACE';
        break;
      }

      case 'signal-moth': {
        const mx = 166 + Math.sin(p * 3) * 8;
        const pulsing = p >= 0.6 && p < 2.2;
        drawBug(ctx, 'signal-moth', mx, 44, Math.PI, p, {
          hp: [p < 4.2 ? 5 : 2, 5],
          customEnemy: { pulseAt: pulsing ? p + 0.5 : null }
        });
        if (p >= 1.2 && p < 2.4) {
          drawRing(ctx, mx, 44, lerp(14, 96, step01(p, 1.2, 2.4)), '#7dff8e', 'rgba(125,255,142,0.12)', false, 2, 1 - step01(p, 1.9, 2.4));
        }
        const b1x = p < 1.8 ? 228 : lerp(228, 128, smooth01(p, 1.8, 3.8));
        drawBug(ctx, 'krate-bug', b1x, 76, Math.PI, p, { hp: [4, 4], moving: p >= 1.8 });
        drawBug(ctx, 'krate-bug', b1x + 18, 92, Math.PI, p, { hp: [4, 4], moving: p >= 1.8 });
        drawTrooper(ctx, 'soldier', 56, 62, -0.15, p);
        for (const t0 of [3.4, 3.9, 4.3]) fireShotPair(ctx, 68, 60, mx, 44, p, t0, 0.35);
        caption = p < 1.3 ? '0.5S TELEGRAPH RING' : p < 2.6 ? '130 PX RALLY SENDS PACK' : 'SNIPE MOTH TO BREAK RALLY';
        break;
      }

      case 'siege-spitter': {
        const globImpactAt = 3.0;
        const firing = p >= 0.7 && p < globImpactAt;
        const globs = firing ? [{ source: { x: 224, y: 58 }, resolved: false, impactAt: globImpactAt }] : [];
        drawBug(ctx, 'siege-spitter', 224, 58, Math.PI, p, {
          hp: [6, 6],
          siegeGlobs: globs,
          customEnemy: { nextShotAt: p < 1.4 ? p + 0.3 : p + 5 }
        });
        const sx = 72;
        const sy = p < 1.6 ? 60 : p < 2.7 ? lerp(60, 28, smooth01(p, 1.6, 2.7)) : 28;
        drawTrooper(ctx, 'soldier', sx, sy, 0, p, { moving: p >= 1.6 && p < 2.7 });
        drawTrooper(ctx, 'soldier', 72, p < 1.6 ? 78 : lerp(78, 96, smooth01(p, 1.6, 2.7)), 0, p, { moving: p >= 1.6 && p < 2.7 });
        if (p >= 1.2 && p < globImpactAt) {
          drawRing(ctx, 72, 62, 22, '#ffae52', 'rgba(255,174,82,0.14)', true, 1.5);
        }
        if (p >= 1.4 && p < globImpactAt) {
          const gf = step01(p, 1.4, globImpactAt);
          const gx = lerp(212, 72, gf);
          const gy = lerp(56, 62, gf) - Math.sin(gf * Math.PI) * 34;
          drawBullet(ctx, gx, gy, '#b4e64c', 3.5);
        }
        if (p >= globImpactAt) {
          drawExplosion(ctx, 72, 62, 26, step01(p, globImpactAt, globImpactAt + 0.8), '#b4e64c', '#e3ff80');
        }
        caption = p < 1.4 ? 'SWELLING ACID MORTAR SAC' : p < 3.0 ? 'AMBER RING: SIDESTEP BLAST' : 'SOLDIERS EVADE 26 PX SPLASH';
        break;
      }

      case 'tether-hunter': {
        const hx = lerp(218, 178, smooth01(p, 0, 1.2));
        const locked = p >= 1.3 && p < 3.6;
        const hHp = 5 - Math.floor(step01(p, 2.6, 4.1) * 5);
        if (hHp > 0) {
          drawBug(ctx, 'tether-hunter', hx, 62, Math.PI, p, {
            hp: [hHp, 5],
            moving: p < 1.2,
            customEnemy: { tether: p >= 0.7 && p < 3.6 ? { locked } : null }
          });
        } else {
          drawExplosion(ctx, hx, 62, 16, step01(p, 4.1, 4.6), '#d46bff', '#ff9ef5');
        }
        const s1x = locked ? lerp(58, 128, smooth01(p, 1.3, 3.6)) : lerp(42, 58, smooth01(p, 0, 1.3));
        drawTrooper(ctx, 'soldier', s1x, 48, 0, p, { tethered: locked, moving: true });
        drawTrooper(ctx, 'soldier', 58, 84, -0.2, p);
        if (p >= 0.7 && p < 3.6) {
          ctx.save();
          ctx.strokeStyle = locked ? '#d46bff' : '#ff9ef5';
          ctx.lineWidth = locked ? 2.2 : 1.4;
          if (!locked) ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(hx - 10, 62);
          ctx.lineTo(s1x, 48);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        for (const t0 of [2.5, 3.0, 3.5, 4.0]) fireShotPair(ctx, 70, 82, hx, 62, p, t0, 0.35);
        caption = p < 1.3 ? '1.1S MAGENTA SNARE WINDUP' : p < 3.6 ? 'REELING IN TARGET · FOCUS HUNTER' : 'HUNTER DOWN · TETHER SNAPPED';
        break;
      }

      case 'brood-courier': {
        const cx = lerp(230, 174, smooth01(p, 0, 1.0));
        const tele = p >= 1.0 && p < 2.55;
        const eggs = p < 2.55 ? 3 : 1;
        drawBug(ctx, 'brood-courier', cx, 60, Math.PI, p, {
          hp: [9 - Math.floor(step01(p, 2.8, 4.4) * 3), 9],
          moving: p < 1.0,
          customEnemy: { state: tele ? 'telegraph' : 'patrol', eggsRemaining: eggs }
        });
        if (p >= 2.55) {
          const sx = lerp(cx - 16, 126, smooth01(p, 2.55, 4.2));
          drawBug(ctx, 'krate-bug', sx, 42, Math.PI, p, { hp: [4, 4], moving: true });
          drawBug(ctx, 'krate-bug', sx, 78, Math.PI, p, { hp: [4, 4], moving: true });
        }
        drawTrooper(ctx, 'soldier', 52, 60, 0, p);
        for (const t0 of [2.8, 3.4, 4.0]) fireShotPair(ctx, 64, 60, 134, 46, p, t0, 0.35);
        caption = p < 1.0 ? 'PATROLLING DROP PAD (3 EGGS)' : p < 2.55 ? '1.6S GOLDEN EGG TELEGRAPH' : 'UNLOADS 2 FRESH GROUND BUGS';
        break;
      }

      case 'echo-decoy': {
        const coreY = p < 1.8 ? 60 : lerp(60, 36, smooth01(p, 1.8, 2.7));
        const split = p >= 0.7 && p < 3.9;
        const coreAlive = p < 3.95;
        if (coreAlive) {
          drawBug(ctx, 'echo-decoy', 194, coreY, Math.PI, p, { hp: [5 - Math.floor(step01(p, 2.7, 3.95) * 5), 5] });
        } else {
          drawExplosion(ctx, 194, coreY, 18, step01(p, 3.95, 4.5), '#5bc7ff', '#ffffff');
        }
        if (split) {
          drawBug(ctx, 'echo-decoy', 166, 40, Math.PI, p, { isDecoy: true, hp: [1, 1] });
          drawBug(ctx, 'echo-decoy', 170, 82, Math.PI, p, { isDecoy: true, hp: [1, 1] });
        } else if (p >= 3.9) {
          drawExplosion(ctx, 166, 40, 12, step01(p, 3.9, 4.3), '#5bc7ff', '#ffffff');
          drawExplosion(ctx, 170, 82, 12, step01(p, 3.9, 4.3), '#5bc7ff', '#ffffff');
        }
        drawTrooper(ctx, 'soldier', 54, 44, 0, p);
        drawTrooper(ctx, 'soldier', 54, 78, -0.35, p);
        for (const t0 of [1.0, 1.6, 2.2]) fireShotPair(ctx, 66, 78, 170, 82, p, t0, 0.35);
        for (const t0 of [2.6, 3.1, 3.55]) fireShotPair(ctx, 66, 44, 194, coreY, p, t0, 0.35, '#9cf0ff');
        caption = p < 1.8 ? 'PROJECTS 2 HOLO DECOYS' : p < 3.95 ? 'FOCUS SOLID INDIGO CORE' : 'CORE KILLED · DECOYS DISSOLVED';
        break;
      }

      case 'desert-worm': {
        const phase = p < 1.1 ? 'burrow' : p < 2.3 ? 'warning' : p < 3.1 ? 'charge' : 'recovery';
        const wx = phase === 'burrow' ? lerp(238, 206, smooth01(p, 0, 1.1)) : phase === 'warning' ? 206 : phase === 'charge' ? lerp(206, 44, step01(p, 2.3, 3.1)) : 44;
        const telegraph = phase === 'warning' || phase === 'charge' ? { x: 206, y: 60, dx: -1, dy: 0, range: 170, width: 24 } : null;
        const wHp = 16 - Math.floor(step01(p, 3.1, 4.7) * 5);
        drawBug(ctx, 'desert-worm', wx, 60, Math.PI, p, { phase, telegraph, hp: phase === 'burrow' ? null : [wHp, 16] });
        const sy = p < 1.4 ? 60 : p < 2.2 ? lerp(60, 26, smooth01(p, 1.4, 2.2)) : 26;
        drawTrooper(ctx, 'soldier', 96, sy, 0.4, p, { moving: p >= 1.4 && p < 2.2 });
        if (phase === 'recovery') {
          for (const t0 of [3.2, 3.7, 4.2]) fireShotPair(ctx, 102, 26, 44, 60, p, t0, 0.3);
        }
        caption = phase === 'burrow' ? 'BURROWING (IMMUNE)' : phase === 'warning' ? '1.2S GOLD LANE · SIDESTEP!' : phase === 'charge' ? '300 PX/S VIOLENT CHARGE' : '1.5S VULNERABLE RECOVERY';
        break;
      }

      case 'redbug': {
        const rx = lerp(244, 152, smooth01(p, 0, 1.25));
        const rHp = 5 - Math.floor(step01(p, 2.5, 4.4) * 4);
        drawBug(ctx, 'redbug', rx, 60, Math.PI, p, { hp: [rHp, 5], moving: p < 1.25 });
        drawRing(ctx, rx, 60, 24, 'rgba(250,75,75,0.45)', null, true, 1);
        drawTrooper(ctx, 'soldier', 58, 60, 0, p);
        for (const t0 of [1.25, 1.9, 2.5]) fireShotPair(ctx, rx - 10, 60, 58, 60, p, t0, 0.45, '#fa6b6b');
        for (const t0 of [2.4, 2.95, 3.5, 4.05]) fireShotPair(ctx, 70, 60, rx, 60, p, t0, 0.35);
        caption = p < 1.3 ? '200 PX ELITE SIGHT SPRINT' : '5 HP CRIMSON RAPID SPIT';
        break;
      }

      case 'krate-bug': {
        const bx = lerp(228, 162, smooth01(p, 0, 1.3));
        const bHp = 4 - Math.floor(step01(p, 2.8, 4.5) * 3);
        drawBug(ctx, 'krate-bug', bx, 60, Math.PI, p, { hp: [bHp, 4], moving: p < 1.3 });
        if (p >= 1.3 && p < 2.2) {
          drawCone(ctx, bx - 8, 60, Math.PI, 44, Math.PI / 16, 'rgba(214,164,104,0.18)', '#d6a468', 0.8);
        }
        drawTrooper(ctx, 'soldier', 58, 60, 0, p);
        fireShotPair(ctx, bx - 10, 60, 58, 60, p, 1.45, 0.65, '#63523d');
        for (const t0 of [2.7, 3.3, 3.9]) fireShotPair(ctx, 70, 60, bx, 60, p, t0, 0.35);
        caption = p < 1.3 ? '175 PX GROUND APPROACH' : p < 2.5 ? 'FACING ±11.25° ACID SPIT' : 'SQUAD RETURNS FIRE';
        break;
      }

      case 'queen': {
        const qx = lerp(224, 188, smooth01(p, 0, 1.6));
        const qHp = 18 - Math.floor(step01(p, 2.6, 4.6) * 6);
        drawBug(ctx, 'queen', qx, 60, Math.PI, p, { hp: [qHp, 18], moving: p < 1.6 });
        if (p >= 2.2) {
          const sx = lerp(qx - 18, 146, smooth01(p, 2.2, 3.6));
          drawBug(ctx, 'krate-bug', sx, 84, Math.PI, p, { hp: [4, 4], moving: true });
        }
        drawTrooper(ctx, 'soldier', 52, 50, 0.08, p);
        drawTrooper(ctx, 'soldier', 52, 74, -0.08, p);
        for (const t0 of [0.7, 1.5]) fireShotPair(ctx, qx - 14, 60, 52, 54, p, t0, 0.6, '#90d85a');
        for (const t0 of [2.6, 3.2, 3.8, 4.3]) {
          fireShotPair(ctx, 64, 50, qx, 60, p, t0, 0.4);
          fireShotPair(ctx, 64, 74, qx, 60, p, t0 + 0.15, 0.4);
        }
        caption = p < 2.2 ? 'ADVANCED QUEEN HEAVY SPIT' : 'SPAWNS FRESH BROOD UNDER FIRE';
        break;
      }

      default:
        break;
    }
    return caption;
  }

  function renderFrame(ctx, unitId, t = 0, opts = {}) {
    const meta = META[unitId];
    if (!ctx || !meta) return false;
    const biome = BIOMES[meta.planet] || BIOMES['khora-prime'];
    const rawT = Number.isFinite(t) ? t : 0;
    const p = ((rawT % DURATION) + DURATION) % DURATION;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    drawArena(ctx, biome);
    const caption = renderScene(ctx, unitId, p, biome);
    drawHudOverlay(ctx, meta, caption, p, opts);
    ctx.restore();
    return true;
  }

  // Shared requestAnimationFrame scheduler
  const mounted = new Map();
  let rafId = null;
  let lastStamp = null;

  function drawEntry(canvas, entry) {
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return;
    renderFrame(ctx, entry.unitId, entry.time, { paused: entry.paused });
  }

  function tick(stamp) {
    if (mounted.size === 0) {
      rafId = null;
      lastStamp = null;
      return;
    }
    const now = typeof stamp === 'number' ? stamp : 0;
    const dt = lastStamp === null ? 0.016 : clamp((now - lastStamp) / 1000, 0, 0.1);
    lastStamp = now;

    for (const [canvas, entry] of mounted.entries()) {
      if (!entry.paused) {
        entry.time = (entry.time + dt) % DURATION;
      }
      drawEntry(canvas, entry);
    }

    if (typeof requestAnimationFrame === 'function' && mounted.size > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function ensureScheduler() {
    if (rafId === null && mounted.size > 0 && typeof requestAnimationFrame === 'function') {
      lastStamp = null;
      rafId = requestAnimationFrame(tick);
    }
  }

  function togglePause(canvas) {
    const entry = mounted.get(canvas);
    if (!entry) return false;
    entry.paused = !entry.paused;
    drawEntry(canvas, entry);
    return entry.paused;
  }

  function mount(canvas, unitId, opts = {}) {
    if (!canvas || !hasDemo(unitId) || typeof canvas.getContext !== 'function') return false;
    const existing = mounted.get(canvas);
    if (existing) {
      existing.unitId = unitId;
      existing.paused = Boolean(opts.paused);
      existing.time = Number.isFinite(opts.startTime) ? opts.startTime : 0;
      drawEntry(canvas, existing);
      ensureScheduler();
      return true;
    }
    const onClick = e => {
      e?.stopPropagation?.();
      togglePause(canvas);
    };
    const entry = {
      unitId,
      time: Number.isFinite(opts.startTime) ? opts.startTime : 0,
      paused: Boolean(opts.paused),
      onClick
    };
    mounted.set(canvas, entry);
    canvas.addEventListener?.('click', onClick);
    drawEntry(canvas, entry);
    ensureScheduler();
    return true;
  }

  function unmount(canvas) {
    const entry = mounted.get(canvas);
    if (!entry) return false;
    canvas.removeEventListener?.('click', entry.onClick);
    mounted.delete(canvas);
    if (mounted.size === 0) {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
      lastStamp = null;
    }
    return true;
  }

  function collectNodes(node, set) {
    if (!node || typeof node !== 'object') return;
    set.add(node);
    if (Array.isArray(node.children)) {
      for (const ch of node.children) collectNodes(ch, set);
    }
  }

  function unmountAll(container) {
    if (!container) {
      const count = mounted.size;
      for (const canvas of [...mounted.keys()]) unmount(canvas);
      return count;
    }
    const treeSet = new Set();
    collectNodes(container, treeSet);
    let count = 0;
    for (const canvas of [...mounted.keys()]) {
      const inside = treeSet.has(canvas) || (typeof container.contains === 'function' && container.contains(canvas));
      if (inside && unmount(canvas)) count++;
    }
    return count;
  }

  function activeCount() {
    return mounted.size;
  }

  return Object.freeze({
    W,
    H,
    DURATION,
    DEMO_IDS,
    hasDemo,
    getMeta,
    renderFrame,
    mount,
    unmount,
    unmountAll,
    togglePause,
    activeCount
  });
})();
