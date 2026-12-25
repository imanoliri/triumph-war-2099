'use strict';
// Standalone 3/4 top-down pixel-art silhouettes for all 31 custom specialist troopers (#67).
// Original soldier (52), commander (51), and commando keep their recovered sprites untouched.
// Uses OffscreenCanvas caching in browser and RLE fillRect fallback in headless Node VMs (zero DOM / Math.random).
window.TriumphTrooperPixelArt = (() => {
  const W = 40;
  const H = 40;
  const HX = 20;
  const HY = 22;
  const frameCache = new Map();
  const K = '#101412';

  // D=dark armor, M=mid armor, H=highlight armor, P=secondary/trim,
  // B=boots/pants, S=skin/gaiter, V=visor/glow, A=accent, W=weapon dark, G=weapon metal highlight, T=tip glow.
  const SPECS = Object.freeze({
    'rider-scout': {
      build: 'scout', head: 'scarf', rig: 'scarfTail', weapon: 'scoutSmg',
      pal: { D: '#786839', M: '#c9b578', H: '#f2e4a8', P: '#9e7c3d', B: '#4e4429', S: '#e6b891', V: '#ffe066', A: '#ffcf48', W: '#2f2c22', G: '#9e9778', T: '#fff08c' }
    },
    'dune-guard': {
      build: 'poncho', head: 'shemagh', rig: 'capePad', weapon: 'shotgun',
      pal: { D: '#6e3d22', M: '#bf7648', H: '#f0b17f', P: '#4d2a18', B: '#3b281c', S: '#d9a47b', V: '#ffb85c', A: '#f5923d', W: '#2e2620', G: '#a69686', T: '#ffc270' }
    },
    'field-mechanic': {
      build: 'agile', head: 'hardhat', rig: 'wrenchRig', weapon: 'wrenchGun',
      pal: { D: '#2d5c54', M: '#5fa396', H: '#afe8db', P: '#d9aa2e', B: '#293e3c', S: '#e3b58f', V: '#70ffc8', A: '#ffda4d', W: '#2a3332', G: '#9db5ae', T: '#94ffda' }
    },
    'snow-sniper': {
      build: 'crouched', head: 'ghillie', rig: 'ghillieCape', weapon: 'railSniper',
      pal: { D: '#638099', M: '#d6e9f5', H: '#f7fcff', P: '#8eaac2', B: '#3e5569', S: '#b8d4e6', V: '#00e5ff', A: '#5ec7e6', W: '#223240', G: '#8eb1c9', T: '#66f4ff' }
    },
    'winter-gunner': {
      build: 'bulky', head: 'ushanka', rig: 'ammoBox', weapon: 'heavyLmg',
      pal: { D: '#496173', M: '#b4cad9', H: '#f2f9fc', P: '#e3cba1', B: '#314454', S: '#e6bea1', V: '#ffc454', A: '#f5a62f', W: '#243440', G: '#8eaab8', T: '#ffdc7a' }
    },
    'demolition-trooper': {
      build: 'bulky', head: 'eodDome', rig: 'c4Pack', weapon: 'rpg',
      pal: { D: '#662d16', M: '#b85732', H: '#f09262', P: '#472112', B: '#382018', S: '#523428', V: '#ffe078', A: '#ff8e2b', W: '#2d2520', G: '#ad947f', T: '#ff662e' }
    },
    'cooling-trooper': {
      build: 'standard', head: 'cryoHood', rig: 'cryoTwin', weapon: 'cryoCannon',
      pal: { D: '#1d4f63', M: '#3f94b0', H: '#8ce0fa', P: '#183b4a', B: '#1a303b', S: '#b5f4ff', V: '#b8faff', A: '#4ce0ff', W: '#213842', G: '#85b8cc', T: '#d6fdff' }
    },
    recon: {
      build: 'scout', head: 'nvgHelmet', rig: 'whipAntenna', weapon: 'carbine',
      pal: { D: '#284a2c', M: '#497a4f', H: '#84bf7c', P: '#1e3822', B: '#1d2e21', S: '#dba984', V: '#beff52', A: '#94f043', W: '#223326', G: '#7da382', T: '#dbff8c' }
    },
    'field-medic': {
      build: 'standard', head: 'medicHelm', rig: 'medCross', weapon: 'medPdw',
      pal: { D: '#285441', M: '#4a8c6f', H: '#9ce0be', P: '#f2fff7', B: '#203d31', S: '#e3b58f', V: '#ffffff', A: '#eb4b4b', W: '#24362e', G: '#8bb5a3', T: '#82ffc0' }
    },
    'shield-trooper': {
      build: 'bulky', head: 'riotHelm', rig: 'towerBack', weapon: 'towerShield',
      pal: { D: '#384e5e', M: '#68869e', H: '#bddaf0', P: '#283845', B: '#23303b', S: '#2b3d4a', V: '#40f0ff', A: '#7cd8f0', W: '#24303d', G: '#8aa6bd', T: '#a3f6ff' }
    },
    'laser-cannon': {
      build: 'standard', head: 'techVisor', rig: 'batteryCell', weapon: 'shoulderLaser',
      pal: { D: '#4d3e5e', M: '#9480ab', H: '#dacaf0', P: '#392e47', B: '#2c2536', S: '#3b304a', V: '#ff70ff', A: '#d46bff', W: '#2a3345', G: '#9aaac2', T: '#ffb8ff' }
    },
    suppressor: {
      build: 'standard', head: 'visorHelm', rig: 'dualDrum', weapon: 'drumLmg',
      pal: { D: '#224057', M: '#3d6b8c', H: '#85bbe0', P: '#193042', B: '#1a2a38', S: '#cfa27e', V: '#a3ebff', A: '#f5cb51', W: '#20313d', G: '#82a9c4', T: '#ffe88a' }
    },
    grenadier: {
      build: 'bulky', head: 'tacCap', rig: 'mortarTube', weapon: 'grenadeRotary',
      pal: { D: '#1d4a4d', M: '#388285', H: '#78ccc7', P: '#14383b', B: '#1a2e30', S: '#d4a27d', V: '#ffc25c', A: '#ff8038', W: '#23343b', G: '#82adb3', T: '#ffaa52' }
    },
    'corner-ambusher': {
      build: 'crouched', head: 'urbanHood', rig: 'smokeBag', weapon: 'silencedSmg',
      pal: { D: '#383447', M: '#625d7a', H: '#a8a2c2', P: '#282536', B: '#22202e', S: '#332f42', V: '#ffa35c', A: '#fae0a5', W: '#242230', G: '#928ca8', T: '#ffc991' }
    },
    'flamethrower-trooper': {
      build: 'bulky', head: 'flamerMask', rig: 'twinFuel', weapon: 'flamethrower',
      pal: { D: '#542314', M: '#9c4328', H: '#e37249', P: '#3d190e', B: '#2e1610', S: '#241815', V: '#ffd666', A: '#ff522b', W: '#2b2420', G: '#9c8678', T: '#ffba2b' }
    },
    'jetpack-infantry': {
      build: 'agile', head: 'pilotHelm', rig: 'jetWings', weapon: 'dualPistols',
      pal: { D: '#274a61', M: '#497c9e', H: '#94cef2', P: '#1d3647', B: '#1c2c38', S: '#1a2d3b', V: '#7cf2ff', A: '#38d9ff', W: '#243240', G: '#85a5bd', T: '#b8f8ff' }
    },
    'heavy-riveter': {
      build: 'exo', head: 'welderMask', rig: 'rivetPack', weapon: 'rivetGun',
      pal: { D: '#614620', M: '#b08342', H: '#f2ce85', P: '#473317', B: '#332818', S: '#2b241c', V: '#ff9e2b', A: '#ffc252', W: '#302b25', G: '#b09b7d', T: '#ffd978' }
    },
    'arc-technician': {
      build: 'standard', head: 'commsHelm', rig: 'teslaSpire', weapon: 'arcFork',
      pal: { D: '#27464d', M: '#4b7f8a', H: '#99dae3', P: '#1c3338', B: '#1a2b2e', S: '#253c42', V: '#70fff2', A: '#a3f9ff', W: '#20363d', G: '#85b2bf', T: '#ccfffb' }
    },
    'weapon-specialist': {
      build: 'standard', head: 'beret', rig: 'multiSling', weapon: 'triBarrel',
      pal: { D: '#633c29', M: '#ab6a4c', H: '#e8a27d', P: '#d43d35', B: '#38241c', S: '#e3b58f', V: '#ffe078', A: '#ffb445', W: '#2b252e', G: '#a696a8', T: '#fff08c' }
    },
    'bounty-hunter': {
      build: 'cloaked', head: 'wideBrim', rig: 'dusterCape', weapon: 'longPistol',
      pal: { D: '#33364d', M: '#62688f', H: '#a8b0db', P: '#242638', B: '#1f2030', S: '#4a3833', V: '#dcbeff', A: '#ad80ff', W: '#242233', G: '#9892b8', T: '#e6d6ff' }
    },
    tracker: {
      build: 'scout', head: 'stalkerHood', rig: 'radarDish', weapon: 'dartRifle',
      pal: { D: '#354d22', M: '#60853e', H: '#a4cc76', P: '#273819', B: '#212e17', S: '#2e3d21', V: '#c6ff5c', A: '#90ff38', W: '#253622', G: '#88a87e', T: '#d9ff78' }
    },
    'chemical-trooper': {
      build: 'standard', head: 'gasMask', rig: 'chemCanister', weapon: 'sprayNozzle',
      pal: { D: '#575916', M: '#9ca12e', H: '#e0e368', P: '#3e4010', B: '#2e3010', S: '#262b1c', V: '#eeff59', A: '#cef540', W: '#2b3626', G: '#94a880', T: '#e6ff66' }
    },
    'heavy-trooper': {
      build: 'exo', head: 'exoSkull', rig: 'bulkReactor', weapon: 'twinMinigun',
      pal: { D: '#454b5c', M: '#7e869c', H: '#c4cee3', P: '#313642', B: '#272b36', S: '#1e222b', V: '#82ebff', A: '#add2eb', W: '#232b36', G: '#8c9eb3', T: '#c2f6ff' }
    },
    'drone-operator': {
      build: 'standard', head: 'commsHelm', rig: 'droneConsole', weapon: 'pdwTablet',
      pal: { D: '#2f4f5c', M: '#58899c', H: '#9ed6e6', P: '#223a45', B: '#1d2f38', S: '#deae8a', V: '#82f7ff', A: '#4ce8ff', W: '#21313b', G: '#87a6ba', T: '#b8faff' }
    },
    'combat-drone': {
      build: 'drone', head: 'none', rig: 'none', weapon: 'none',
      pal: { D: '#323e4a', M: '#62768a', H: '#b4cbe0', P: '#222b33', B: '#1b2229', S: '#1b2229', V: '#4cf2ff', A: '#a3fbff', W: '#242c36', G: '#92aac2', T: '#d6fdff' }
    },
    'mobile-skirmisher': {
      build: 'scout', head: 'visorHelm', rig: 'gravPack', weapon: 'compactCarbine',
      pal: { D: '#2e575f', M: '#55929e', H: '#9ee0ed', P: '#224047', B: '#1d3238', S: '#dbae8a', V: '#82ffed', A: '#45ebbb', W: '#213038', G: '#87aab8', T: '#b8fff3' }
    },
    'platform-defender': {
      build: 'exo', head: 'heavyDome', rig: 'tripodBack', weapon: 'heavyTripod',
      pal: { D: '#36385e', M: '#686ba8', H: '#b2b5f2', P: '#272947', B: '#20223b', S: '#272a47', V: '#e0d6ff', A: '#ba9eff', W: '#232b3d', G: '#919ac2', T: '#efe8ff' }
    },
    'incendiary-trooper': {
      build: 'bulky', head: 'cowl', rig: 'napalmDrum', weapon: 'napalmLance',
      pal: { D: '#5e2c1b', M: '#a65137', H: '#e88a66', P: '#472013', B: '#331912', S: '#261814', V: '#ffb24d', A: '#ff7024', W: '#2e2421', G: '#9e8c84', T: '#ffaa2e' }
    },
    'recovery-trooper': {
      build: 'standard', head: 'craneHelm', rig: 'repairArm', weapon: 'repairCarbine',
      pal: { D: '#345743', M: '#5c9171', H: '#a3dbb7', P: '#f2fff7', B: '#23382c', S: '#deae8a', V: '#ffffff', A: '#38eb90', W: '#24362d', G: '#87b39e', T: '#b3ffd8' }
    },
    'mine-layer': {
      build: 'standard', head: 'mineVisor', rig: 'mineRack', weapon: 'mineLauncher',
      pal: { D: '#4a4027', M: '#877549', H: '#d4bd83', P: '#362e1c', B: '#2b2517', S: '#dbae8a', V: '#ffd04d', A: '#e65a34', W: '#2a2630', G: '#9e95a6', T: '#ff804d' }
    },
    breacher: {
      build: 'exo', head: 'ramHelm', rig: 'breachPack', weapon: 'ramShotgun',
      pal: { D: '#3d364d', M: '#71658c', H: '#bab0d6', P: '#2c2738', B: '#221e2b', S: '#2b2438', V: '#ffd666', A: '#e6a645', W: '#282433', G: '#958cad', T: '#ffe07d' }
    }
  });

  // Taller 3/4 RPG proportions matching Soldier 52 (~25-29px tall).
  const BUILDS = Object.freeze({
    scout:    { hw: 4.8, hh: 4.5, tw: 4.5, th: 5.8, legY: 5, legX: 2.5, yOff: 1 },
    agile:    { hw: 5.0, hh: 4.6, tw: 4.8, th: 6.0, legY: 6, legX: 3.0, yOff: 0 },
    standard: { hw: 5.2, hh: 4.8, tw: 5.4, th: 6.4, legY: 6, legX: 3.0, yOff: 0 },
    crouched: { hw: 5.0, hh: 4.6, tw: 5.5, th: 5.0, legY: 4, legX: 3.5, yOff: 2 },
    poncho:   { hw: 5.2, hh: 4.8, tw: 6.8, th: 6.4, legY: 6, legX: 3.0, yOff: 0 },
    bulky:    { hw: 5.2, hh: 4.8, tw: 6.6, th: 6.8, legY: 6, legX: 3.5, yOff: -1 },
    exo:      { hw: 5.6, hh: 5.0, tw: 7.4, th: 7.0, legY: 6, legX: 4.0, yOff: -1 },
    cloaked:  { hw: 5.0, hh: 4.6, tw: 5.6, th: 7.6, legY: 7, legX: 2.5, yOff: -1 },
    drone:    { hw: 0, hh: 0, tw: 0, th: 0, legY: 0, legX: 0, yOff: 0 }
  });

  function createGrid() {
    return Array.from({ length: H }, () => Array(W).fill(null));
  }
  function px(g, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 1 && ix < W - 1 && iy >= 1 && iy < H - 1 && c) g[iy][ix] = c;
  }
  function rect(g, x, y, w, h, c) {
    for (let dy = 0; dy < h; dy++)
      for (let dx = 0; dx < w; dx++)
        px(g, x + dx, y + dy, c);
  }
  function disc(g, cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        const ny = (y - cy) / Math.max(0.5, ry);
        if (nx * nx + ny * ny <= 1.05) px(g, x, y, c);
      }
  }
  function line(g, x0, y0, x1, y1, c, thick = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      rect(g, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), thick, thick, c);
    }
  }
  function addOutline(g) {
    const out = createGrid();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (g[y][x]) { out[y][x] = g[y][x]; continue; }
        if ((y > 0 && g[y - 1][x]) || (y < H - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < W - 1 && g[y][x + 1])) {
          out[y][x] = K;
        }
      }
    }
    return out;
  }
  function compileGrid(g) {
    const rects = [];
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const c = g[y][x];
        if (!c) { x++; continue; }
        let e = x + 1;
        while (e < W && g[y][e] === c) e++;
        rects.push([x, y, e - x, 1, c]);
        x = e;
      }
    }
    return rects;
  }

  function buildDroneGrid(pal, frame, dir) {
    const g = createGrid();
    const bob = frame === 'walk0' ? -1 : frame === 'walk1' ? 1 : 0;
    const cx = HX, cy = HY - 1 + bob;
    const rotorOn = frame !== 'walk1';
    line(g, cx - 9, cy - 7, cx + 9, cy + 7, pal.D, 2);
    line(g, cx - 9, cy + 7, cx + 9, cy - 7, pal.D, 2);
    const pods = [[cx - 10, cy - 8], [cx + 8, cy - 8], [cx - 10, cy + 6], [cx + 8, cy + 6]];
    for (const [rx, ry] of pods) {
      disc(g, rx + 1, ry + 1, 3.6, 2.8, pal.P);
      disc(g, rx + 1, ry + 1, 2.4, 1.8, pal.M);
      if (rotorOn) rect(g, rx - 3, ry + 1, 9, 1, pal.A);
      else rect(g, rx + 1, ry - 3, 1, 8, pal.A);
      px(g, rx + 1, ry + 1, pal.H);
    }
    disc(g, cx, cy, 5.8, 4.8, pal.M);
    disc(g, cx, cy - 1, 4.4, 3.2, pal.H);
    const dirs = [[4, 0], [3, -2], [0, -3], [-3, -2], [-4, 0], [-3, 2], [0, 3], [3, 2]];
    const [dx, dy] = dirs[dir] || [4, 0];
    rect(g, cx + dx - 1, cy + dy - 1, 3, 2, pal.V);
    px(g, cx + dx, cy + dy, pal.T);
    const ang = -dir * Math.PI / 4;
    const wx = Math.cos(ang), wy = Math.sin(ang);
    line(g, cx + Math.round(-wy * 3 + wx * 3), cy + Math.round(wx * 3 + wy * 3), cx + Math.round(-wy * 3 + wx * 9), cy + Math.round(wx * 3 + wy * 9), pal.G, 1);
    line(g, cx + Math.round(wy * 3 + wx * 3), cy + Math.round(-wx * 3 + wy * 3), cx + Math.round(wy * 3 + wx * 9), cy + Math.round(-wx * 3 + wy * 9), pal.G, 1);
    return addOutline(g);
  }

  function drawRig(g, rig, cx, cy, pal, view, active) {
    const bx = view === 'E' ? -6 : view === 'NE' ? -5 : view === 'SE' ? -5 : 0;
    const isBack = view === 'N' || view === 'NE';
    switch (rig) {
      case 'scarfTail':
        line(g, cx + bx - 1, cy - 7, cx + bx - (view === 'N' ? 1 : 8), cy - 4, pal.A, 2);
        line(g, cx + bx - (view === 'N' ? 1 : 6), cy - 4, cx + bx - (view === 'N' ? 0 : 11), cy + 1, pal.P, 2);
        break;
      case 'capePad':
        rect(g, cx - 7, cy - 3, 14, 9, pal.P);
        rect(g, cx - 6, cy - 2, 12, 6, pal.D);
        rect(g, cx + bx - 1, cy - 4, 6, 4, pal.A);
        break;
      case 'wrenchRig':
        rect(g, cx + bx - 2, cy - 4, 6, 8, pal.P);
        line(g, cx + bx, cy - 4, cx + bx - 3, cy - 13, pal.G, 2);
        rect(g, cx + bx - 6, cy - 16, 6, 4, pal.H);
        rect(g, cx + bx - 4, cy - 15, 2, 2, pal.D);
        break;
      case 'ghillieCape':
        disc(g, cx + (view === 'E' ? -4 : 0), cy + 1, 7.6, 6.2, pal.D);
        rect(g, cx + bx - 4, cy - 4, 8, 9, pal.P);
        for (let i = -3; i <= 3; i += 2) px(g, cx + bx + i, cy + 4, pal.H);
        rect(g, cx + bx - 3, cy - 2, 2, 2, pal.H);
        rect(g, cx + bx + 1, cy + 1, 2, 2, pal.H);
        break;
      case 'ammoBox':
        rect(g, cx + bx - 3, cy - 4, 7, 8, pal.D);
        rect(g, cx + bx - 2, cy - 3, 5, 6, pal.A);
        rect(g, cx + bx - 1, cy + 1, 6, 2, pal.G);
        break;
      case 'c4Pack':
        rect(g, cx + bx - 3, cy - 5, 7, 10, pal.D);
        rect(g, cx + bx - 2, cy - 4, 5, 3, pal.A);
        rect(g, cx + bx - 2, cy, 5, 3, pal.A);
        px(g, cx + bx + 1, cy - 3, pal.V);
        px(g, cx + bx + 1, cy + 1, pal.T);
        break;
      case 'cryoTwin':
        rect(g, cx + bx - 4, cy - 7, 4, 12, pal.A);
        rect(g, cx + bx + 1, cy - 7, 4, 12, pal.A);
        rect(g, cx + bx - 3, cy - 6, 2, 10, pal.T);
        rect(g, cx + bx + 2, cy - 6, 2, 10, pal.T);
        rect(g, cx + bx - 4, cy - 1, 9, 2, pal.P);
        break;
      case 'whipAntenna':
        rect(g, cx + bx - 2, cy - 4, 5, 8, pal.D);
        line(g, cx + bx - 1, cy - 4, cx + bx - 4, cy - 17, pal.G, 1);
        rect(g, cx + bx - 5, cy - 18, 2, 2, pal.V);
        px(g, cx + bx - 3, cy - 14, pal.A);
        break;
      case 'medCross':
        rect(g, cx + bx - 3, cy - 4, 8, 8, pal.P);
        rect(g, cx + bx, cy - 3, 2, 6, pal.A);
        rect(g, cx + bx - 2, cy - 1, 6, 2, pal.A);
        if (isBack) {
          rect(g, cx - 3, cy - 3, 7, 7, pal.P);
          rect(g, cx, cy - 2, 1, 5, pal.A);
          rect(g, cx - 2, cy, 5, 1, pal.A);
        }
        break;
      case 'towerBack':
        rect(g, cx + bx - 3, cy - 4, 6, 9, pal.P);
        rect(g, cx + bx - 2, cy - 2, 4, 2, pal.V);
        break;
      case 'batteryCell':
        rect(g, cx + bx - 4, cy - 6, 7, 11, pal.P);
        rect(g, cx + bx - 3, cy - 5, 5, 9, pal.A);
        rect(g, cx + bx - 2, cy - 4, 3, 7, pal.T);
        break;
      case 'dualDrum':
        rect(g, cx + bx - 3, cy - 3, 7, 7, pal.D);
        rect(g, cx + bx - 2, cy - 2, 5, 5, pal.A);
        rect(g, cx - 5, cy + 2, 10, 2, pal.A);
        break;
      case 'mortarTube':
        rect(g, cx + bx - 2, cy - 4, 6, 7, pal.D);
        line(g, cx + bx, cy - 3, cx + bx - 4, cy - 13, pal.G, 3);
        rect(g, cx + bx - 4, cy - 14, 4, 2, pal.A);
        break;
      case 'smokeBag':
        rect(g, cx + bx - 2, cy - 2, 6, 6, pal.P);
        rect(g, cx + bx - 1, cy - 1, 3, 2, pal.A);
        break;
      case 'twinFuel':
        rect(g, cx + bx - 4, cy - 8, 4, 13, pal.A);
        rect(g, cx + bx + 1, cy - 8, 4, 13, pal.A);
        rect(g, cx + bx - 3, cy - 7, 1, 11, pal.V);
        rect(g, cx + bx + 2, cy - 7, 1, 11, pal.V);
        rect(g, cx + bx - 4, cy - 6, 9, 2, pal.G);
        rect(g, cx + bx - 4, cy + 1, 9, 2, pal.G);
        break;
      case 'jetWings':
        line(g, cx + bx, cy - 2, cx + bx - 7, cy - 11, pal.H, 2);
        line(g, cx + bx + 1, cy + 1, cx + bx - 8, cy - 3, pal.M, 2);
        if (view === 'N' || view === 'S') {
          line(g, cx - 5, cy - 2, cx - 12, cy - 10, pal.H, 2);
          line(g, cx + 5, cy - 2, cx + 12, cy - 10, pal.H, 2);
          rect(g, cx - 7, cy - 4, 3, 7, pal.W);
          rect(g, cx + 5, cy - 4, 3, 7, pal.W);
        } else {
          rect(g, cx + bx - 2, cy - 5, 4, 9, pal.W);
        }
        rect(g, cx + bx - 1, cy + 3, 3, active ? 6 : 2, pal.T);
        if (active) {
          rect(g, cx + bx - 2, cy + 7, 4, 3, pal.A);
          rect(g, cx + bx - 1, cy + 10, 2, 3, pal.V);
        }
        break;
      case 'rivetPack':
        rect(g, cx + bx - 3, cy - 5, 7, 10, pal.D);
        rect(g, cx + bx - 2, cy - 4, 5, 8, pal.A);
        line(g, cx + bx - 2, cy - 5, cx + bx - 3, cy - 13, pal.G, 2);
        line(g, cx + bx + 2, cy - 5, cx + bx + 2, cy - 12, pal.G, 2);
        rect(g, cx + bx - 3, cy - 14, 2, 2, pal.T);
        rect(g, cx + bx + 2, cy - 13, 2, 2, pal.T);
        break;
      case 'teslaSpire':
        rect(g, cx + bx - 3, cy - 4, 6, 8, pal.P);
        line(g, cx + bx, cy - 4, cx + bx - 1, cy - 15, pal.G, 2);
        rect(g, cx + bx - 4, cy - 15, 8, 2, pal.V);
        rect(g, cx + bx - 3, cy - 11, 6, 2, pal.A);
        rect(g, cx + bx - 1, cy - 17, 3, 2, pal.T);
        break;
      case 'multiSling':
        line(g, cx + bx - 2, cy + 4, cx + bx + 4, cy - 12, pal.G, 2);
        rect(g, cx + bx + 2, cy - 13, 4, 3, pal.A);
        rect(g, cx + bx - 3, cy - 3, 6, 7, pal.P);
        break;
      case 'dusterCape':
        rect(g, cx - 6, cy - 2, 12, 12, pal.D);
        rect(g, cx - 5, cy - 1, 10, 10, pal.M);
        line(g, cx + bx - 1, cy + 2, cx + bx - 7, cy + 10, pal.D, 3);
        rect(g, cx + bx - 3, cy + 8, 5, 2, pal.P);
        break;
      case 'radarDish':
        rect(g, cx + bx - 2, cy - 4, 5, 8, pal.D);
        line(g, cx + bx, cy - 4, cx + bx - 1, cy - 11, pal.G, 2);
        disc(g, cx + bx - 2, cy - 13, 5.0, 3.8, pal.H);
        disc(g, cx + bx, cy - 13, 2.8, 2.0, pal.D);
        rect(g, cx + bx, cy - 14, 2, 2, pal.V);
        break;
      case 'chemCanister':
        rect(g, cx + bx - 4, cy - 6, 8, 12, pal.P);
        rect(g, cx + bx - 3, cy - 5, 6, 10, pal.A);
        rect(g, cx + bx - 2, cy - 4, 4, 8, pal.T);
        break;
      case 'bulkReactor':
        rect(g, cx + bx - 4, cy - 6, 8, 12, pal.P);
        rect(g, cx + bx - 3, cy - 5, 6, 10, pal.M);
        rect(g, cx + bx - 2, cy - 3, 4, 6, pal.V);
        rect(g, cx + bx - 4, cy - 8, 3, 2, pal.H);
        rect(g, cx + bx + 1, cy - 8, 3, 2, pal.H);
        break;
      case 'droneConsole':
        rect(g, cx + bx - 2, cy - 4, 6, 8, pal.D);
        line(g, cx + bx - 1, cy - 4, cx + bx - 5, cy - 15, pal.G, 1);
        line(g, cx + bx + 2, cy - 4, cx + bx + 4, cy - 14, pal.G, 1);
        rect(g, cx + bx - 6, cy - 16, 2, 2, pal.V);
        rect(g, cx + bx + 4, cy - 15, 2, 2, pal.A);
        break;
      case 'gravPack':
        rect(g, cx + bx - 2, cy - 4, 5, 8, pal.P);
        line(g, cx + bx - 2, cy - 3, cx + bx - 7, cy - 7, pal.A, 2);
        line(g, cx + bx - 2, cy + 3, cx + bx - 7, cy + 7, pal.A, 2);
        rect(g, cx + bx - 8, cy - 8, 2, 2, pal.T);
        rect(g, cx + bx - 8, cy + 6, 2, 2, pal.T);
        break;
      case 'tripodBack':
        rect(g, cx + bx - 3, cy - 4, 6, 8, pal.D);
        line(g, cx + bx, cy - 4, cx + bx - 5, cy - 12, pal.G, 2);
        line(g, cx + bx + 2, cy - 4, cx + bx + 5, cy - 12, pal.G, 2);
        break;
      case 'napalmDrum':
        disc(g, cx + bx - 1, cy - 1, 6.2, 4.2, pal.D);
        disc(g, cx + bx - 1, cy - 1, 4.8, 3.0, pal.A);
        rect(g, cx + bx - 5, cy - 2, 8, 2, pal.V);
        rect(g, cx + bx - 2, cy - 5, 3, 2, pal.G);
        break;
      case 'repairArm':
        rect(g, cx + bx - 3, cy - 4, 6, 8, pal.P);
        line(g, cx + bx, cy - 4, cx + bx - 2, cy - 15, pal.G, 2);
        line(g, cx + bx - 2, cy - 15, cx + bx + 11, cy - 14, pal.H, 2);
        rect(g, cx + bx + 10, cy - 16, 4, 4, pal.A);
        rect(g, cx + bx + 12, cy - 15, 2, 2, pal.T);
        break;
      case 'mineRack':
        rect(g, cx + bx - 2, cy - 4, 5, 9, pal.D);
        for (const oy of [-5, 0, 5]) {
          disc(g, cx + bx - 4, cy + oy, 3.8, 2.2, pal.G);
          rect(g, cx + bx - 5, cy + oy - 1, 2, 2, pal.A);
        }
        break;
      case 'breachPack':
        rect(g, cx + bx - 4, cy - 5, 7, 10, pal.P);
        rect(g, cx + bx - 3, cy - 4, 5, 8, pal.M);
        rect(g, cx + bx - 2, cy - 8, 5, 3, pal.A);
        break;
    }
  }

  function drawHead(g, head, cx, hy, pal, view, b) {
    const isBack = view === 'N' || view === 'NE';
    const fx = view === 'E' ? 2 : view === 'NE' ? 1 : view === 'SE' ? 1 : 0;
    const hw = b.hw, hh = b.hh;
    if (head === 'wideBrim') {
      disc(g, cx, hy + 1, 4.4, 3.6, pal.D);
      rect(g, cx - 9, hy - 1, 18, 2, pal.P);
      rect(g, cx - 5, hy - 6, 10, 5, pal.M);
      rect(g, cx - 4, hy - 6, 8, 1, pal.H);
      rect(g, cx - 5, hy - 2, 10, 1, pal.A);
      if (!isBack) rect(g, cx + fx - 1, hy + 1, 4, 2, pal.V);
      return;
    }
    if (head === 'ghillie') {
      disc(g, cx, hy - 1, 6.2, 4.8, pal.M);
      disc(g, cx - 1, hy - 2, 4.8, 3.0, pal.H);
      rect(g, cx - 6, hy - 2, 3, 2, pal.P);
      rect(g, cx + 4, hy - 1, 3, 2, pal.P);
      if (!isBack) rect(g, cx + fx - 1, hy, 5, 2, pal.V);
      return;
    }
    if (head === 'hardhat') {
      disc(g, cx, hy - 1, 5.4, 4.0, pal.P);
      rect(g, cx - 6, hy - 1, 12, 2, pal.A);
      rect(g, cx - 4, hy - 5, 8, 3, pal.H);
      if (!isBack) {
        rect(g, cx + fx - 2, hy + 1, 6, 3, pal.S);
        rect(g, cx + fx + 1, hy - 2, 2, 2, pal.V);
      }
      return;
    }
    if (head === 'beret') {
      disc(g, cx, hy, 4.4, 4.0, pal.S);
      disc(g, cx - 2, hy - 4, 6.0, 2.8, pal.P);
      rect(g, cx - 4, hy - 5, 5, 1, pal.A);
      if (!isBack) rect(g, cx + fx, hy, 3, 1, pal.W);
      return;
    }
    if (head === 'ushanka') {
      disc(g, cx, hy - 1, 6.0, 4.8, pal.M);
      rect(g, cx - 6, hy - 3, 12, 3, pal.P);
      rect(g, cx - 6, hy, 3, 5, pal.P);
      rect(g, cx + 4, hy, 3, 5, pal.P);
      if (!isBack) rect(g, cx + fx - 1, hy + 1, 5, 2, pal.V);
      return;
    }
    if (head === 'cowl' || head === 'urbanHood' || head === 'stalkerHood') {
      disc(g, cx, hy - 1, 5.6, 5.0, pal.D);
      disc(g, cx, hy - 2, 4.2, 3.4, pal.M);
      rect(g, cx - 2, hy - 6, 4, 2, pal.H);
      if (!isBack) {
        rect(g, cx + fx - 2, hy, 6, 3, pal.S);
        rect(g, cx + fx - 1, hy, 5, 2, pal.V);
      }
      return;
    }
    if (head === 'exoSkull' || head === 'heavyDome' || head === 'eodDome' || head === 'ramHelm') {
      disc(g, cx, hy - 1, hw + 0.5, hh + 0.4, pal.D);
      disc(g, cx, hy - 2, hw - 0.6, hh - 1.0, pal.M);
      rect(g, cx - 4, hy - 6, 8, 2, pal.H);
      if (head === 'ramHelm') rect(g, cx + fx - 2, hy - 3, 7, 2, pal.A);
      if (head === 'eodDome') rect(g, cx - 6, hy + 1, 12, 2, pal.P);
      if (!isBack) rect(g, cx + fx - 2, hy - 1, 6, 2, pal.V);
      return;
    }
    if (head === 'scarf' || head === 'shemagh') {
      disc(g, cx, hy - 1, 5.2, 4.4, pal.M);
      rect(g, cx - 5, hy - 5, 10, 2, pal.H);
      rect(g, cx - 5, hy + 1, 10, 3, pal.P);
      if (!isBack) rect(g, cx + fx - 1, hy - 1, 5, 2, pal.V);
      return;
    }
    disc(g, cx, hy - 1, hw + 0.2, hh, pal.M);
    disc(g, cx, hy - 2, hw - 0.8, hh - 1.4, pal.H);
    if (head === 'medicHelm') {
      rect(g, cx - 5, hy - 4, 10, 4, pal.P);
      rect(g, cx, hy - 4, 1, 4, pal.A);
      rect(g, cx - 2, hy - 3, 5, 2, pal.A);
    } else if (head === 'nvgHelmet') {
      rect(g, cx - 5, hy - 2, 10, 2, pal.P);
      if (!isBack) {
        rect(g, cx + fx - 1, hy - 1, 2, 2, pal.V);
        rect(g, cx + fx + 2, hy - 1, 2, 2, pal.V);
      }
    } else if (head === 'gasMask' || head === 'flamerMask' || head === 'welderMask') {
      rect(g, cx - 5, hy + 1, 10, 3, pal.D);
      if (!isBack) {
        rect(g, cx + fx - 2, hy - 1, 6, 2, pal.V);
        rect(g, cx + fx - 1, hy + 2, 2, 2, pal.A);
        rect(g, cx + fx + 2, hy + 2, 2, 2, pal.A);
      }
    } else if (head === 'riotHelm' || head === 'mineVisor') {
      rect(g, cx - 5, hy - 4, 10, 2, pal.P);
      if (!isBack) rect(g, cx + fx - 2, hy - 2, 7, 3, pal.V);
    } else if (head === 'commsHelm' || head === 'pilotHelm' || head === 'techVisor' || head === 'cryoHood') {
      rect(g, cx - 5, hy - 2, 2, 4, pal.P);
      rect(g, cx + 4, hy - 2, 2, 4, pal.P);
      if (!isBack) rect(g, cx + fx - 2, hy - 1, 6, 2, pal.V);
    } else if (!isBack) {
      rect(g, cx + fx - 2, hy - 1, 6, 2, pal.V);
    }
  }

  function drawWeapon(g, weapon, cx, cy, pal, view, active) {
    const fwdX = view === 'E' ? 1 : view === 'NE' ? 1 : view === 'SE' ? 1 : 0;
    const fwdY = view === 'N' ? -1 : view === 'NE' ? -0.6 : view === 'S' ? 1 : view === 'SE' ? 0.6 : 0;
    const sx = cx + (view === 'N' ? 6 : view === 'S' ? 5 : 4);
    const sy = cy + (view === 'N' ? -3 : 2);
    const pt = (d, ox = 0, oy = 0) => [Math.round(sx + fwdX * d + ox), Math.round(sy + fwdY * d + oy)];

    if (view === 'E' || view === 'SE') rect(g, sx - 1, sy, 3, 3, pal.S);

    switch (weapon) {
      case 'towerShield': {
        const [tx, ty] = view === 'N' ? [cx - 6, cy - 10] : view === 'S' ? [cx - 7, cy + 4] : [cx + 6, cy - 9];
        if (view === 'N' || view === 'S') {
          rect(g, tx, ty, 15, 5, pal.H);
          rect(g, tx + 1, ty + 1, 13, 3, pal.M);
          rect(g, tx + 3, ty + 1, 9, 2, pal.V);
          rect(g, tx + 4, ty + 1, 7, 1, pal.T);
        } else {
          rect(g, tx, ty, 6, 19, pal.H);
          rect(g, tx + 1, ty + 1, 4, 17, pal.M);
          rect(g, tx + 2, ty + 3, 2, 12, pal.V);
          rect(g, tx + 3, ty + 4, 1, 10, pal.T);
        }
        line(g, sx, sy, ...pt(4), pal.G, 2);
        break;
      }
      case 'railSniper':
        line(g, ...pt(-3), ...pt(15), pal.W, 2);
        line(g, ...pt(-1, 0, -1), ...pt(14, 0, -1), pal.G, 1);
        rect(...pt(1, 0, -3), 5, 2, pal.V);
        px(...pt(15, 0, 0), pal.T);
        px(...pt(15, 0, -1), pal.T);
        break;
      case 'shoulderLaser':
        line(g, ...pt(-5, 0, -6), ...pt(12, 0, -6), pal.W, 3);
        line(g, ...pt(-3, 0, -6), ...pt(10, 0, -6), pal.G, 1);
        line(g, ...pt(2, 0, -5), ...pt(10, 0, -5), pal.V, 1);
        rect(...pt(10, 0, -7), 4, 4, pal.T);
        break;
      case 'heavyTripod':
        if (active || view === 'E' || view === 'SE' || view === 'S') {
          line(g, ...pt(6, 0, 1), ...pt(10, 0, 7), pal.G, 2);
          line(g, ...pt(6, 0, 1), ...pt(2, 0, 7), pal.G, 2);
        }
        line(g, ...pt(-1), ...pt(13), pal.W, 3);
        line(g, ...pt(0, 0, -1), ...pt(12, 0, -1), pal.G, 1);
        rect(...pt(11, 0, -1), 3, 3, pal.A);
        px(...pt(14), pal.T);
        break;
      case 'twinMinigun':
        line(g, ...pt(-1, 0, -2), ...pt(12, 0, -2), pal.W, 2);
        line(g, ...pt(-1, 0, -2), ...pt(11, 0, -2), pal.G, 1);
        line(g, ...pt(-1, 0, 1), ...pt(12, 0, 1), pal.W, 2);
        line(g, ...pt(-1, 0, 1), ...pt(11, 0, 1), pal.G, 1);
        rect(...pt(10, 0, -2), 2, 5, pal.H);
        break;
      case 'flamethrower':
      case 'napalmLance':
        line(g, ...pt(-2), ...pt(11), pal.W, 3);
        line(g, ...pt(0, 0, -1), ...pt(10, 0, -1), pal.G, 1);
        rect(...pt(10, 0, -2), 4, 4, pal.T);
        rect(...pt(12, 0, -1), 2, 2, pal.V);
        break;
      case 'cryoCannon':
      case 'sprayNozzle':
        line(g, ...pt(-1), ...pt(11), pal.W, 3);
        rect(...pt(2, 0, -1), 6, 2, pal.A);
        rect(...pt(9, 0, -2), 4, 4, pal.T);
        break;
      case 'arcFork':
        line(g, ...pt(-1), ...pt(8), pal.W, 3);
        line(g, ...pt(0, 0, -1), ...pt(7, 0, -1), pal.G, 1);
        line(g, ...pt(7, 0, -2), ...pt(13, 0, -4), pal.V, 1);
        line(g, ...pt(7, 0, 2), ...pt(13, 0, 4), pal.V, 1);
        rect(...pt(12, 0, -5), 2, 2, pal.T);
        rect(...pt(12, 0, 3), 2, 2, pal.T);
        break;
      case 'rpg':
        line(g, ...pt(-8, 0, -6), ...pt(10, 0, -6), pal.W, 3);
        line(g, ...pt(-6, 0, -6), ...pt(8, 0, -6), pal.G, 1);
        rect(...pt(-9, 0, -7), 2, 4, pal.H);
        rect(...pt(9, 0, -7), 4, 4, pal.A);
        rect(...pt(12, 0, -6), 2, 2, pal.T);
        break;
      case 'grenadeRotary':
        line(g, ...pt(-1), ...pt(10), pal.W, 3);
        disc(...pt(3), 3.0, 3.0, pal.A);
        rect(...pt(8, 0, -1), 3, 2, pal.G);
        break;
      case 'drumLmg':
      case 'heavyLmg':
        line(g, ...pt(-2), ...pt(12), pal.W, 2);
        line(g, ...pt(0, 0, -1), ...pt(11, 0, -1), pal.G, 1);
        rect(...pt(2, 0, 2), 4, 4, pal.A);
        break;
      case 'dualPistols':
        line(g, cx + (view === 'E' ? 4 : -6), cy - 2, cx + (view === 'E' ? 11 : -6), cy + (view === 'S' ? 7 : view === 'N' ? -7 : -2), pal.G, 2);
        line(g, cx + (view === 'E' ? 3 : 6), cy + 3, cx + (view === 'E' ? 10 : 6), cy + (view === 'S' ? 9 : view === 'N' ? -5 : 3), pal.G, 2);
        break;
      case 'rivetGun':
      case 'ramShotgun':
        line(g, ...pt(-1), ...pt(11), pal.W, 3);
        line(g, ...pt(0, 0, -1), ...pt(9, 0, -1), pal.G, 1);
        rect(...pt(8, 0, -3), 4, 6, pal.A);
        rect(...pt(11, 0, -2), 2, 4, pal.H);
        break;
      case 'triBarrel':
        line(g, ...pt(-1, 0, -2), ...pt(11, 0, -2), pal.G, 1);
        line(g, ...pt(-1, 0, 0), ...pt(11, 0, 0), pal.W, 2);
        line(g, ...pt(1, 0, 2), ...pt(10, 0, 2), pal.G, 1);
        px(...pt(11, 0, 0), pal.T);
        break;
      case 'longPistol':
        line(g, ...pt(0), ...pt(11), pal.W, 2);
        line(g, ...pt(1, 0, -1), ...pt(10, 0, -1), pal.G, 1);
        px(...pt(11, 0, -1), pal.T);
        break;
      case 'dartRifle':
        line(g, ...pt(-1), ...pt(12), pal.W, 2);
        line(g, ...pt(1, 0, -1), ...pt(11, 0, -1), pal.G, 1);
        rect(...pt(3, 0, -3), 4, 2, pal.A);
        px(...pt(12), pal.T);
        break;
      case 'pdwTablet':
        rect(g, cx + (view === 'N' ? -6 : 2), cy + 1, 6, 5, pal.W);
        rect(g, cx + (view === 'N' ? -5 : 3), cy + 2, 4, 3, pal.V);
        line(g, ...pt(0), ...pt(8), pal.G, 2);
        break;
      case 'mineLauncher':
        line(g, ...pt(-1), ...pt(9), pal.W, 3);
        rect(...pt(6, 0, -2), 5, 4, pal.A);
        break;
      case 'shotgun':
        line(g, ...pt(-1), ...pt(10), pal.W, 3);
        line(g, ...pt(2, 0, -1), ...pt(9, 0, -1), pal.G, 1);
        break;
      case 'silencedSmg':
        line(g, ...pt(-1), ...pt(11), pal.W, 2);
        line(g, ...pt(5, 0, -1), ...pt(11, 0, -1), pal.G, 1);
        break;
      default:
        line(g, ...pt(-1), ...pt(9), pal.W, 2);
        line(g, ...pt(1, 0, -1), ...pt(8, 0, -1), pal.G, 1);
        break;
    }
  }

  function buildHumanoidGrid(spec, view, frame, active) {
    const g = createGrid();
    const pal = spec.pal;
    const b = BUILDS[spec.build] || BUILDS.standard;
    const bob = frame === 'walk0' ? -1 : 0;
    const stride = frame === 'walk0' ? 2 : frame === 'walk1' ? -2 : 0;
    const cx = HX, cy = HY + b.yOff + bob;

    const rigBehind = view === 'S' || view === 'SE' || view === 'E';
    if (rigBehind) drawRig(g, spec.rig, cx, cy, pal, view, active);

    const ly = cy + b.legY;
    if (spec.build === 'cloaked') {
      rect(g, cx - b.legX - 1, ly + 2 + (stride > 0 ? 1 : 0), 3, 4, pal.B);
      rect(g, cx + b.legX - 1, ly + 2 + (stride < 0 ? 1 : 0), 3, 4, pal.B);
    } else if (spec.build === 'crouched') {
      rect(g, cx - b.legX - 2, ly + 1 + (stride > 0 ? 1 : 0), 4, 4, pal.B);
      rect(g, cx + b.legX - 1, ly + 1 + (stride < 0 ? 1 : 0), 4, 4, pal.B);
    } else {
      rect(g, cx - b.legX - 1, ly + (stride > 0 ? 1 : -1), 3, 6, pal.B);
      rect(g, cx + b.legX - 1, ly + (stride < 0 ? 1 : -1), 3, 6, pal.B);
      rect(g, cx - b.legX - 1, ly + 5 + (stride > 0 ? 1 : -1), 4, 1, pal.P);
      rect(g, cx + b.legX - 1, ly + 5 + (stride < 0 ? 1 : -1), 4, 1, pal.P);
    }

    disc(g, cx, cy + 1, b.tw, b.th, pal.D);
    disc(g, cx, cy, b.tw - 0.7, b.th - 1.0, pal.M);
    if (spec.build === 'exo' || spec.build === 'bulky') {
      disc(g, cx - b.tw + 1, cy - 2, 3.3, 3.0, pal.H);
      disc(g, cx + b.tw - 1, cy - 2, 3.3, 3.0, pal.H);
      rect(g, cx - 3, cy - 1, 6, 4, pal.P);
    } else if (spec.build === 'poncho') {
      rect(g, cx - 7, cy - 3, 14, 5, pal.M);
      rect(g, cx - 6, cy - 3, 12, 2, pal.H);
      rect(g, cx - 6, cy + 2, 12, 3, pal.P);
    } else {
      rect(g, cx - b.tw + 1, cy - 3, Math.round(b.tw * 2 - 2), 2, pal.H);
    }

    rect(g, cx - Math.floor(b.tw) + 1, cy + b.th - 2, Math.max(4, Math.floor(b.tw * 2 - 2)), 1, pal.A);

    if (!rigBehind) drawRig(g, spec.rig, cx, cy, pal, view, active);

    drawHead(g, spec.head, cx, cy - b.th - 2, pal, view, b);
    drawWeapon(g, spec.weapon, cx, cy, pal, view, active);

    return addOutline(g);
  }

  function mirrorGrid(g) { return g.map(row => row.slice().reverse()); }
  function angleToDir(angle) { return ((Math.round(-(angle || 0) * 4 / Math.PI) % 8) + 8) % 8; }
  function isActiveState(u, time) {
    if (!u) return false;
    if (u.type === 'jetpack-infantry') return Boolean(u.jetpack?.leap);
    if (u.type === 'platform-defender') return Boolean(u.defender?.deployed || (u.movingUntil || 0) <= (time || 0));
    if (u.type === 'shield-trooper') return Boolean(!u.shield || (u.shield.hp > 0 && (u.shield.brokenUntil || 0) <= (time || 0)));
    return false;
  }

  function compileVariant(type, dir, frame, active) {
    const spec = SPECS[type];
    if (!spec) return null;
    if (spec.build === 'drone') return compileGrid(buildDroneGrid(spec.pal, frame, dir));
    const dirMap = [['E', false], ['NE', false], ['N', false], ['NE', true], ['E', true], ['SE', true], ['S', false], ['SE', false]];
    const [view, flip] = dirMap[dir] || ['E', false];
    let grid = buildHumanoidGrid(spec, view, frame, active);
    if (flip) grid = mirrorGrid(grid);
    return compileGrid(grid);
  }

  function getCompiled(type, dir, frame, active) {
    const key = `${type}:${dir}:${frame}:${active ? 1 : 0}`;
    if (frameCache.has(key)) return frameCache.get(key);
    const rects = compileVariant(type, dir, frame, active);
    if (!rects) return null;
    let offscreen = null;
    if (typeof OffscreenCanvas === 'function') {
      try {
        const oc = new OffscreenCanvas(W, H);
        const octx = oc.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = false;
          for (const [x, y, w, h, color] of rects) { octx.fillStyle = color; octx.fillRect(x, y, w, h); }
          offscreen = oc;
        }
      } catch { offscreen = null; }
    }
    const entry = { rects, offscreen };
    frameCache.set(key, entry);
    return entry;
  }

  function hasStandaloneSprite(type) { return Object.prototype.hasOwnProperty.call(SPECS, type); }

  function drawTrooper(ctx, u, time = 0) {
    if (!ctx || !u || !hasStandaloneSprite(u.type)) return false;
    const dir = angleToDir(u.angle || 0);
    const moving = (u.movingUntil || 0) > time;
    const frame = moving ? (Math.floor(time * 6) % 2 === 0 ? 'walk0' : 'walk1') : 'idle';
    const active = isActiveState(u, time);
    const entry = getCompiled(u.type, dir, frame, active);
    if (!entry) return false;
    const rx = Math.round(u.x), ry = Math.round(u.y);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    const isDrone = u.type === 'combat-drone';
    const isLeaping = u.type === 'jetpack-infantry' && active;
    if (typeof ctx.beginPath === 'function' && typeof ctx.ellipse === 'function' && typeof ctx.fill === 'function') {
      ctx.fillStyle = isDrone || isLeaping ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + (isDrone ? 10 : isLeaping ? 12 : 10), isDrone ? 9 : 8, isDrone ? 3.5 : 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const dy = isLeaping ? -3 : 0;
    if (entry.offscreen && typeof ctx.drawImage === 'function') {
      ctx.drawImage(entry.offscreen, rx - HX, ry - HY + dy);
    } else {
      for (const [x, y, w, h, color] of entry.rects) { ctx.fillStyle = color; ctx.fillRect(rx - HX + x, ry - HY + dy + y, w, h); }
    }
    ctx.restore();
    return true;
  }

  function drawTrooperOverlay(ctx, u, time) { return drawTrooper(ctx, u, time ?? 0); }

  const COMPILED = {};
  for (const type of Object.keys(SPECS)) COMPILED[type] = compileVariant(type, 0, 'idle', false);

  return Object.freeze({
    TYPES: Object.freeze(Object.keys(SPECS)),
    SPECS, COMPILED, W, H, HX, HY,
    angleToDir, hasStandaloneSprite, drawTrooper, drawTrooperOverlay
  });
})();
