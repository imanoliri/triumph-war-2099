'use strict';
// Top-down retro pixel-art overlays and role-specific weapons for specialist troopers.
// Uses OffscreenCanvas caching in browser and RLE fillRect fallback in headless Node VMs (zero DOM calls).
window.TriumphTrooperPixelArt = (() => {
  const frameCache = new Map();
  const W = 28;
  const H = 18;
  const HX = 9;
  const HY = 9;

  const CHASSIS = Object.freeze({
    standard: [
      '............................',
      '............................',
      '.....KKKKKK.................',
      '....KPPPPPPK................',
      '...KPMMMMMMPK...............',
      '...KPMHHHHMPK...............',
      '..KKDMMVVMMDK...............',
      '..KBDMDDDDMDBK..............',
      '..KBDMDDDDMDBK..............',
      '..KBDMDDDDMDBK..............',
      '..KKDMMVVMMDK...............',
      '...KPMHHHHMPK...............',
      '...KPMMMMMMPK...............',
      '....KPPPPPPK................',
      '.....KKKKKK.................',
      '............................',
      '............................',
      '............................'
    ],
    heavy: [
      '............................',
      '....KKKKKKKK................',
      '...KPPPPPPPPK...............',
      '..KPPMMMMMMPPK..............',
      '..KPMMHHHHMMPK..............',
      '.KKDMMVVVVMMDK..............',
      '.KBDDMDDDDMDDK..............',
      '.KBDDMDDDDMDDK..............',
      '.KBDDMDDDDMDDK..............',
      '.KBDDMDDDDMDDK..............',
      '.KKDMMVVVVMMDK..............',
      '..KPMMHHHHMMPK..............',
      '..KPPMMMMMMPPK..............',
      '...KPPPPPPPPK...............',
      '....KKKKKKKK................',
      '............................',
      '............................',
      '............................'
    ],
    light: [
      '............................',
      '............................',
      '......KKKKK.................',
      '.....KPPPPPK................',
      '....KPMMMMPK................',
      '....KPHVVHPK................',
      '...KKDMDDMDK................',
      '...KBDMMMMDK................',
      '...KBDMMMMDK................',
      '...KKDMDDMDK................',
      '....KPHVVHPK................',
      '....KPMMMMPK................',
      '.....KPPPPPK................',
      '......KKKKK.................',
      '............................',
      '............................',
      '............................',
      '............................'
    ],
    drone: [
      '............................',
      '..KKKKKK..KKKKKK............',
      '..KDDDDK..KDDDDK............',
      '..KMMMMK..KMMMMK............',
      '...KKKKKKKKKKK..............',
      '...KDDDDMMMMDK..............',
      '..KKDMMVVVVMMDK.............',
      '..KDDMVVVVVVMDK.............',
      '..KDDMVVVVVVMDK.............',
      '..KKDMMVVVVMMDK.............',
      '...KDDDDMMMMDK..............',
      '...KKKKKKKKKKK..............',
      '..KMMMMK..KMMMMK............',
      '..KDDDDK..KDDDDK............',
      '..KKKKKK..KKKKKK............',
      '............................',
      '............................',
      '............................'
    ],
    commando: [
      '............................',
      '............................',
      '.........KKKK...............',
      '........KVVVK...............',
      '........KMMVK...............',
      '........KVVVK...............',
      '.......KKDDKK...............',
      '......KVVVK.................',
      '......KVVVK.................',
      '.......KKDDKK...............',
      '........KVVVK...............',
      '........KMMVK...............',
      '........KVVVK...............',
      '.........KKKK...............',
      '............................',
      '............................',
      '............................',
      '............................'
    ]
  });

  const WEAPONS = Object.freeze({
    carbine: [
      '...........KKKKKKK..........',
      '...........KWGWGWK..........',
      '...........KWWWWWKK.........',
      '...........KKKKKKWWKK.......',
      '...............KKKKKK.......'
    ],
    sniper: [
      '...........KKKKKK...........',
      '...........KVVVVK...........',
      '..........KWWWWWWWWWWWWKKKK.',
      '..........KGGGGGGGGGGGWVVWGK',
      '..........KKKKKKKKKKKKKKKKK.'
    ],
    lmg: [
      '...........KKKKKK...........',
      '..........KWWWWWWKKKKKK.....',
      '..........KGGGGGGGGGGWGWK...',
      '..........KWWWWWWKKKKKK.....',
      '...........KAAAK............'
    ],
    launcher: [
      '..........KKKKKKK...........',
      '.........KWWWWWWWKKK........',
      '.........KGGGAAAGWWWK.......',
      '.........KWWWWWWWKKK........',
      '..........KKKKKKK...........'
    ],
    cryo: [
      '..........KKKKKK............',
      '.........KWWWWWWKKKK........',
      '.........KGGVVVVWVVWK.......',
      '.........KWWWWWWKKKK........',
      '..........KKKKKK............'
    ],
    flamer: [
      '..........KKKKKK............',
      '.........KWWWWWWKKKKK.......',
      '.........KGGGGGGWWWWTTK.....',
      '.........KWWWWWWKKKKK.......',
      '..........KKKKKK............'
    ],
    laser: [
      '..........KKKKKKKKKKKK......',
      '.........KWWWWVVVVVWWK......',
      '.........KGGVVVVVVVVGK......',
      '.........KWWWWVVVVVWWK......',
      '..........KKKKKKKKKKKK......'
    ],
    arc: [
      '..........KKKKKK..KKK.......',
      '.........KWWWWWWKKVVK.......',
      '.........KGGVVVVWKKKK.......',
      '.........KWWWWWWKKVVK.......',
      '..........KKKKKK..KKK.......'
    ],
    shotgun: [
      '..........KKKKKKKK..........',
      '.........KWWWWWWWWKK........',
      '.........KGGGGWWWWWGK.......',
      '.........KWWWWWWWWKK........',
      '..........KKKKKKKK..........'
    ],
    dualSmg: [
      '..........KKKKKKKKKK........',
      '..........KWWWWWWWGK........',
      '..........KKKKKKKKKK........',
      '..........KWWWWWWWGK........',
      '..........KKKKKKKKKK........'
    ],
    shieldSmg: [
      '......KKK...KKKKKK..........',
      '.....KSVSK..KWWWWKK.........',
      '.....KSVSK..KGGWWWGK........',
      '.....KSVSK..KWWWWKK.........',
      '......KKK...KKKKKK..........'
    ],
    none: []
  });

  const PACKS = Object.freeze({
    satchel: [{ x: 1, y: 10, w: 4, h: 4, c: 'A' }, { x: 2, y: 11, w: 2, h: 2, c: 'V' }],
    tankDual: [{ x: 0, y: 4, w: 3, h: 4, c: 'A' }, { x: 0, y: 10, w: 3, h: 4, c: 'A' }],
    cryoTank: [{ x: 0, y: 5, w: 3, h: 8, c: 'V' }, { x: 1, y: 6, w: 1, h: 6, c: 'H' }],
    medCross: [{ x: 1, y: 6, w: 3, h: 5, c: 'A' }, { x: 2, y: 7, w: 1, h: 3, c: 'V' }, { x: 1, y: 8, w: 3, h: 1, c: 'V' }],
    jetpack: [{ x: 0, y: 4, w: 3, h: 4, c: 'W' }, { x: 0, y: 10, w: 3, h: 4, c: 'W' }, { x: 0, y: 5, w: 1, h: 2, c: 'V' }, { x: 0, y: 11, w: 1, h: 2, c: 'V' }],
    antenna: [{ x: 2, y: 0, w: 2, h: 4, c: 'V' }],
    bipod: [{ x: 1, y: 13, w: 15, h: 2, c: 'W' }],
    shieldArc: [{ x: 13, y: 1, w: 3, h: 16, c: 'V' }, { x: 14, y: 2, w: 1, h: 14, c: 'H' }],
    bandolier: [{ x: 2, y: 11, w: 5, h: 2, c: 'A' }]
  });

  const SPECS = Object.freeze({
    'rider-scout': {
      chassis: 'light', weapon: 'carbine', pack: 'satchel',
      pal: { D: '#8c7d4d', M: '#d8c896', H: '#ede0a8', P: '#9e9453', B: '#6e6438', V: '#ffe066', A: '#d9c468', W: '#2d3027', G: '#6b735d' }
    },
    'dune-guard': {
      chassis: 'standard', weapon: 'shotgun', pack: 'bandolier',
      pal: { D: '#78482c', M: '#bf8057', H: '#e6a87c', P: '#543321', B: '#3a2e26', V: '#ffa952', A: '#e69145', W: '#2b2824', G: '#7a7267' }
    },
    'field-mechanic': {
      chassis: 'light', weapon: 'carbine', pack: 'medCross',
      pal: { D: '#456e67', M: '#75aaa0', H: '#b4e0d5', P: '#365751', B: '#def2d5', V: '#50e3a6', A: '#2f5c52', W: '#27302e', G: '#70857e' }
    },
    'snow-sniper': {
      chassis: 'light', weapon: 'sniper', pack: 'satchel',
      pal: { D: '#89a3b8', M: '#f0f8ff', H: '#ffffff', P: '#a6c1d6', B: '#526b7d', V: '#00e5ff', A: '#7ac7e0', W: '#1c2d37', G: '#567487' }
    },
    'winter-gunner': {
      chassis: 'heavy', weapon: 'lmg', pack: 'bandolier',
      pal: { D: '#5b7282', M: '#c4d8e2', H: '#f2f9fc', P: '#455a69', B: '#3b4e5c', V: '#f4ba54', A: '#f4ba54', W: '#23333d', G: '#668091' }
    },
    'demolition-trooper': {
      chassis: 'standard', weapon: 'launcher', pack: 'satchel',
      pal: { D: '#73351c', M: '#b55c38', H: '#e68c5c', P: '#592916', B: '#472114', V: '#ffd080', A: '#ff9d42', W: '#2b2421', G: '#876f5a' }
    },
    'cooling-trooper': {
      chassis: 'standard', weapon: 'cryo', pack: 'cryoTank',
      pal: { D: '#255d6e', M: '#408fa1', H: '#82d4e8', P: '#1d4957', B: '#193b47', V: '#b4f6ff', A: '#7ce8ff', W: '#20363d', G: '#5c8b99' }
    },
    recon: {
      chassis: 'light', weapon: 'carbine', pack: 'satchel',
      pal: { D: '#335436', M: '#4c7750', H: '#81b379', P: '#28452a', B: '#213827', V: '#c9ff82', A: '#a8cf73', W: '#1f3324', G: '#55785c' }
    },
    'field-medic': {
      chassis: 'standard', weapon: 'carbine', pack: 'medCross',
      pal: { D: '#325e4a', M: '#4e8a6f', H: '#8fd4b2', P: '#264a3a', B: '#e8fff2', V: '#ffffff', A: '#277a52', W: '#24382f', G: '#5e8775' }
    },
    'shield-trooper': {
      chassis: 'heavy', weapon: 'shieldSmg', pack: 'shieldArc',
      pal: { D: '#455c6e', M: '#6d889c', H: '#b8d4e0', P: '#334654', B: '#283845', V: '#48dce8', A: '#7cc7d9', W: '#232f3d', G: '#5e768c', S: '#9ad3e3' }
    },
    'laser-cannon': {
      chassis: 'standard', weapon: 'laser', pack: 'cryoTank',
      pal: { D: '#5a4d6b', M: '#9f90af', H: '#d7c9e8', P: '#483b59', B: '#554669', V: '#ef6dff', A: '#c37ee0', W: '#2b3945', G: '#728696' }
    },
    suppressor: {
      chassis: 'standard', weapon: 'lmg', pack: 'bandolier',
      pal: { D: '#2c4c63', M: '#426d89', H: '#85b8d6', P: '#223b4d', B: '#1d3240', V: '#a7d9e8', A: '#e4bf5e', W: '#203340', G: '#5a7f96' }
    },
    grenadier: {
      chassis: 'standard', weapon: 'launcher', pack: 'satchel',
      pal: { D: '#265756', M: '#3f8180', H: '#74c2bf', P: '#164e61', B: '#144152', V: '#efb66b', A: '#f08b4b', W: '#21363d', G: '#5d838f' }
    },
    'corner-ambusher': {
      chassis: 'light', weapon: 'carbine', pack: 'bandolier',
      pal: { D: '#464354', M: '#686478', H: '#a39eb5', P: '#363342', B: '#2a2836', V: '#f09e67', A: '#f6d6a3', W: '#262433', G: '#6b677d' }
    },
    'flamethrower-trooper': {
      chassis: 'standard', weapon: 'flamer', pack: 'tankDual',
      pal: { D: '#5e2c1d', M: '#914630', H: '#cc6e4e', P: '#472115', B: '#3b1c12', V: '#ffcf70', A: '#ff9d52', W: '#2b2623', G: '#70635b', T: '#ff6b2b' }
    },
    'jetpack-infantry': {
      chassis: 'light', weapon: 'dualSmg', pack: 'jetpack',
      pal: { D: '#33576e', M: '#4c7a96', H: '#8ec5e6', P: '#284557', B: '#223a4a', V: '#99e8ff', A: '#66e3ff', W: '#24313d', G: '#5b778c' }
    },
    'heavy-riveter': {
      chassis: 'heavy', weapon: 'launcher', pack: 'satchel',
      pal: { D: '#785a30', M: '#b48b52', H: '#edd491', P: '#594222', B: '#423119', V: '#eb9e43', A: '#f5b85b', W: '#33302b', G: '#807462' }
    },
    'arc-technician': {
      chassis: 'standard', weapon: 'arc', pack: 'cryoTank',
      pal: { D: '#335259', M: '#507c84', H: '#94ced6', P: '#274147', B: '#21363b', V: '#8ffff1', A: '#a7eef4', W: '#223a42', G: '#5b818c' }
    },
    'weapon-specialist': {
      chassis: 'standard', weapon: 'carbine', pack: 'bandolier',
      pal: { D: '#734b38', M: '#ad765b', H: '#de9f7e', P: '#573829', B: '#422a1e', V: '#ffd88a', A: '#ffbe59', W: '#292735', G: '#736d85' }
    },
    'bounty-hunter': {
      chassis: 'light', weapon: 'sniper', pack: 'satchel',
      pal: { D: '#434861', M: '#676e8c', H: '#a2aad1', P: '#34384d', B: '#272a3b', V: '#c5bef7', A: '#998ee6', W: '#242333', G: '#6b688a' }
    },
    tracker: {
      chassis: 'light', weapon: 'sniper', pack: 'antenna',
      pal: { D: '#465932', M: '#67804d', H: '#9dc276', P: '#364526', B: '#2c381f', V: '#bcf080', A: '#a7ff75', W: '#2a3b2f', G: '#5c7863' }
    },
    'chemical-trooper': {
      chassis: 'standard', weapon: 'cryo', pack: 'tankDual',
      pal: { D: '#6e6e24', M: '#a2a23f', H: '#dada6b', P: '#54541b', B: '#3d3d14', V: '#eeed95', A: '#d7e47c', W: '#2c3d31', G: '#637a68' }
    },
    'heavy-trooper': {
      chassis: 'heavy', weapon: 'lmg', pack: 'bandolier',
      pal: { D: '#565a69', M: '#858a9c', H: '#c2c7d6', P: '#434754', B: '#353845', V: '#c6f0ff', A: '#99b8cc', W: '#232f38', G: '#5e7382' }
    },
    'drone-operator': {
      chassis: 'standard', weapon: 'carbine', pack: 'antenna',
      pal: { D: '#3f5d69', M: '#618b98', H: '#9ecbd6', P: '#314952', B: '#273a42', V: '#9af3f5', A: '#7ce8ff', W: '#23313b', G: '#5b7280' }
    },
    'combat-drone': {
      chassis: 'drone', weapon: 'dualSmg', pack: null,
      pal: { D: '#39454f', M: '#596975', H: '#96aab8', P: '#2b343b', B: '#22292e', V: '#61e4ef', A: '#9cf5ff', W: '#232b33', G: '#5c6b78' }
    },
    'mobile-skirmisher': {
      chassis: 'light', weapon: 'carbine', pack: 'satchel',
      pal: { D: '#40636b', M: '#6394a0', H: '#9ed3e0', P: '#314c54', B: '#283d45', V: '#adf9ee', A: '#66e6bb', W: '#223038', G: '#5c7582' }
    },
    'platform-defender': {
      chassis: 'heavy', weapon: 'sniper', pack: 'bipod',
      pal: { D: '#46476e', M: '#6c6d9e', H: '#a5a7db', P: '#363757', B: '#292a45', V: '#dfd8ff', A: '#cab7ff', W: '#232b38', G: '#636c82' }
    },
    'incendiary-trooper': {
      chassis: 'standard', weapon: 'flamer', pack: 'tankDual',
      pal: { D: '#693827', M: '#9b563e', H: '#d98462', P: '#4f2a1d', B: '#3d2016', V: '#ffbb6e', A: '#ff9642', W: '#29302c', G: '#69706b', T: '#ff6b2b' }
    },
    'recovery-trooper': {
      chassis: 'standard', weapon: 'carbine', pack: 'medCross',
      pal: { D: '#446150', M: '#658b74', H: '#9ec9ae', P: '#354d3f', B: '#2a3d32', V: '#f5ffff', A: '#2e6b4f', W: '#243830', G: '#5a786c' }
    },
    'mine-layer': {
      chassis: 'standard', weapon: 'carbine', pack: 'satchel',
      pal: { D: '#594e34', M: '#867651', H: '#c7b27d', P: '#453c27', B: '#332c1d', V: '#e6be70', A: '#cc653e', W: '#292735', G: '#6e6b7d' }
    },
    breacher: {
      chassis: 'heavy', weapon: 'shotgun', pack: 'bandolier',
      pal: { D: '#4b4559', M: '#736a87', H: '#ada2c7', P: '#3a3545', B: '#2c2836', V: '#e6be70', A: '#cc9b52', W: '#262433', G: '#666378' }
    },
    commando: {
      chassis: 'commando', weapon: 'none', pack: null,
      pal: { D: '#1b496e', M: '#2e7ab8', H: '#8cd6ff', P: '#1b496e', B: '#101710', V: '#4dbaff', A: '#4dbaff', W: '#202b24', G: '#5f7064' }
    }
  });

  function compileGrid(spec) {
    const base = CHASSIS[spec.chassis] || CHASSIS.standard;
    const grid = base.map(row => row.split(''));
    const wep = WEAPONS[spec.weapon] || [];
    for (let ry = 0; ry < wep.length; ry++) {
      const row = wep[ry];
      const gy = 7 + ry;
      if (gy < 0 || gy >= H) continue;
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        if (ch !== '.') grid[gy][rx] = ch;
      }
    }
    const pack = spec.pack ? PACKS[spec.pack] : null;
    if (pack) {
      for (const rect of pack) {
        for (let py = rect.y - 1; py <= rect.y + rect.h; py++) {
          for (let px = rect.x - 1; px <= rect.x + rect.w; px++) {
            if (px < 0 || px >= W || py < 0 || py >= H) continue;
            const inside = px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h;
            if (inside) grid[py][px] = rect.c;
            else if (grid[py][px] === '.') grid[py][px] = 'K';
          }
        }
      }
    }
    const pal = spec.pal;
    const rects = [];
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const ch = grid[y][x];
        if (ch === '.') {
          x++;
          continue;
        }
        let end = x + 1;
        while (end < W && grid[y][end] === ch) end++;
        rects.push([x, y, end - x, 1, pal[ch] || '#10150e']);
        x = end;
      }
    }
    return rects;
  }

  const COMPILED = {};
  for (const [type, spec] of Object.entries(SPECS)) {
    COMPILED[type] = compileGrid(spec);
  }

  function getCachedFrame(type, rects) {
    if (frameCache.has(type)) return frameCache.get(type);
    if (typeof OffscreenCanvas === 'function') {
      try {
        const oc = new OffscreenCanvas(W, H);
        const octx = oc.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = false;
          for (const [x, y, w, h, color] of rects) {
            octx.fillStyle = color;
            octx.fillRect(x, y, w, h);
          }
          frameCache.set(type, oc);
          return oc;
        }
      } catch {
        // Fallback to direct RLE fillRect below.
      }
    }
    frameCache.set(type, null);
    return null;
  }

  function drawTrooperOverlay(ctx, u) {
    if (!ctx || !u) return false;
    const rects = COMPILED[u.type];
    if (!rects) return false;

    ctx.save();
    ctx.translate(Math.round(u.x), Math.round(u.y));
    ctx.rotate(u.angle || 0);
    const cached = getCachedFrame(u.type, rects);
    if (cached && typeof ctx.drawImage === 'function') {
      ctx.drawImage(cached, -HX, -HY);
    } else {
      for (const [x, y, w, h, color] of rects) {
        ctx.fillStyle = color;
        ctx.fillRect(x - HX, y - HY, w, h);
      }
    }
    ctx.restore();
    return true;
  }

  return Object.freeze({
    TYPES: Object.freeze(Object.keys(SPECS)),
    SPECS,
    COMPILED,
    drawTrooperOverlay
  });
})();
