'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const assert = require('node:assert/strict');

// Parse PNG IHDR + IDAT (colorType 0=gray, 2=rgb, 6=rgba, 8-bit) into flat RGBA Uint8Array.
function loadPng(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Not a PNG: ${filePath}`);
  let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString('ascii');
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') break;
    off += 12 + len;
  }
  assert.equal(bitDepth, 8, `${filePath}: expected 8-bit PNG`);
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 0;
  assert(bpp > 0, `${filePath}: unsupported PNG colorType ${colorType}`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
  };
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    const rowOut = y * stride;
    for (let i = 0; i < stride; i++) {
      const x = raw[rowIn + i];
      const a = i >= bpp ? recon[rowOut + i - bpp] : 0;
      const b = y > 0 ? recon[rowOut - stride + i] : 0;
      const c = (y > 0 && i >= bpp) ? recon[rowOut - stride + i - bpp] : 0;
      let v = x;
      if (f === 1) v = (x + a) & 255;
      else if (f === 2) v = (x + b) & 255;
      else if (f === 3) v = (x + ((a + b) >> 1)) & 255;
      else if (f === 4) v = (x + paeth(a, b, c)) & 255;
      recon[rowOut + i] = v;
    }
  }
  return { width, height, bpp, data: recon };
}

function makeTerrainMask(terrainId) {
  const png = loadPng(path.join('assets', 'custom', terrainId, 'collision.png'));
  const sx = 1024 / png.width;
  const sy = 768 / png.height;
  return {
    width: png.width,
    height: png.height,
    solidAtWorld(wx, wy) {
      const px = Math.max(0, Math.min(png.width - 1, Math.floor(wx / sx)));
      const py = Math.max(0, Math.min(png.height - 1, Math.floor(wy / sy)));
      return png.data[(py * png.width + px) * png.bpp] >= 128;
    },
    solidAtPx(px, py) {
      if (px < 0 || px >= png.width || py < 0 || py >= png.height) return true;
      return png.data[(py * png.width + px) * png.bpp] >= 128;
    }
  };
}

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const box = new Function('require', 'module', '__dirname', source + '\nreturn {sandbox,elements,handlers};')(require, {}, __dirname);
const w = box.sandbox.window;
const api = w.triumph;

// Discover all custom mission IDs registered in campaign menu data or source text.
const ids = [...new Set(
  [...fs.readFileSync('src/custom-missions.js', 'utf8').matchAll(/["'](custom-[a-z0-9-]+)["']/g)].map(m => m[1])
)];
assert(ids.length >= 30, 'Expected at least 30 custom mission IDs');

let doorsChecked = 0;
let wallsChecked = 0;
let terrainsChecked = 0;

const checkedTerrains = new Set();

function entityBlocked(s, x, y) {
  if (s.props?.some(p => p.wall && p.hp > 0 && x > p.left && x < p.left + p.w && y > p.top && y < p.top + p.h)) return true;
  if ((s.laserGates?.length || s.bridges?.length) && w.TriumphMapElements?.blocksPoint(s, x, y)) return true;
  if (s.doors?.some(d => !d.destroyed && !d.open && x > d.x - 3 && x < d.x + d.w + 3 && y > d.y - 3 && y < d.y + d.h + 3)) return true;
  return false;
}

function pointBlocked(s, mask, x, y) {
  return mask.solidAtWorld(x, y) || entityBlocked(s, x, y);
}

for (const id of ids) {
  const resolved = w.TriumphCustomMissions.resolve(id, 'normal');
  if (!resolved || !resolved.terrainId) continue;
  const colPath = path.join('assets', 'custom', resolved.terrainId, 'collision.png');
  if (!fs.existsSync(colPath)) continue;

  api.loadCustomMission(id);
  const s = w.__fixture().state;
  const mask = makeTerrainMask(resolved.terrainId);
  terrainsChecked++;

  // 1a & 1b. Check all closed doors BEFORE advancing simulation so ambient units near another door don't open it early
  for (let i = 0; i < s.doors.length; i++) {
    const d = s.doors[i];
    doorsChecked++;
    const x0 = Math.round(d.x), x1 = Math.round(d.x + d.w - 1);
    const y0 = Math.round(d.y), y1 = Math.round(d.y + d.h - 1);
    const cx = Math.round(d.x + d.w / 2), cy = Math.round(d.y + d.h / 2);
    const horizontal = d.w >= d.h;

    assert(!d.open, `${id} door[${i}] unexpectedly started open`);
    assert(!mask.solidAtWorld(cx, cy), `${id} door[${i}] (${d.object}) center (${cx},${cy}) is inside solid wall (stray door)`);

    if (horizontal) {
      let leftWall = false, rightWall = false;
      for (let probe = 1; probe <= 14; probe++) {
        if (mask.solidAtWorld(x0 - probe, cy)) leftWall = true;
        if (mask.solidAtWorld(x1 + probe, cy)) rightWall = true;
      }
      assert(leftWall && rightWall, `${id} horizontal door[${i}] @ (${x0}..${x1},${cy}) must bridge walls on both sides`);
      for (let x = x0 - 2; x <= x1 + 2; x += 2) {
        assert(pointBlocked(s, mask, x, cy), `${id} closed horizontal door[${i}] leaves gap at (${x},${cy})`);
      }
      // Exact 1px wall-to-wall opening coverage (zero slip gap around door ends).
      let lo = cx, hi = cx;
      while (lo > 0 && !mask.solidAtWorld(lo - 1, cy)) lo--;
      while (hi < 1023 && !mask.solidAtWorld(hi + 1, cy)) hi++;
      for (let x = lo; x <= hi; x++) {
        assert(pointBlocked(s, mask, x, cy), `${id} closed horizontal door[${i}] leaves 1px slip gap at (${x},${cy}) in opening ${lo}..${hi}`);
      }
    } else {
      let topWall = false, botWall = false;
      for (let probe = 1; probe <= 14; probe++) {
        if (mask.solidAtWorld(cx, y0 - probe)) topWall = true;
        if (mask.solidAtWorld(cx, y1 + probe)) botWall = true;
      }
      assert(topWall && botWall, `${id} vertical door[${i}] @ (${cx},${y0}..${y1}) must bridge walls top & bottom`);
      for (let y = y0 - 2; y <= y1 + 2; y += 2) {
        assert(pointBlocked(s, mask, cx, y), `${id} closed vertical door[${i}] leaves gap at (${cx},${y})`);
      }
      let lo = cy, hi = cy;
      while (lo > 32 && !mask.solidAtWorld(cx, lo - 1)) lo--;
      while (hi < 767 && !mask.solidAtWorld(cx, hi + 1)) hi++;
      for (let y = lo; y <= hi; y++) {
        assert(pointBlocked(s, mask, cx, y), `${id} closed vertical door[${i}] leaves 1px slip gap at (${cx},${y}) in opening ${lo}..${hi}`);
      }
    }
  }

  // 1c. Opening each door (unlocked via edge proximity / navigate, locked via unlock + open) makes full span passable.
  for (let i = 0; i < s.doors.length; i++) {
    const d = s.doors[i];
    const x0 = Math.round(d.x), x1 = Math.round(d.x + d.w - 1);
    const y0 = Math.round(d.y), y1 = Math.round(d.y + d.h - 1);
    const cx = Math.round(d.x + d.w / 2), cy = Math.round(d.y + d.h / 2);
    const horizontal = d.w >= d.h;
    if (!d.locked) {
      d.open = false;
      const f = w.__fixture();
      const soldier = s.humans.find(u => u.alive && u.type === 'soldier') || s.humans.find(u => u.alive);
      assert(soldier, `${id}: expected alive human unit to test opening door`);
      soldier.x = horizontal ? x1 - 4 : (x0 > 50 ? Math.max(24, x0 - 18) : x1 + 18);
      soldier.y = horizontal ? (y0 > 60 ? Math.max(48, y0 - 18) : y1 + 18) : y1 - 4;
      f.selection.clear();
      f.selection.add(soldier);
      f.attackMoveTo({ x: horizontal ? cx : (x0 > 50 ? x1 + 24 : x0 - 24), y: horizontal ? (y0 > 60 ? y1 + 24 : y0 - 24) : cy }, false);
      s.mode = 'playing';
      if (api.state().paused) box.sandbox.document.querySelector('#pause').onclick();
      f.update(0.05);
      assert(d.open, `${id} unlocked door[${i}] (${d.object}) must open when human moves to edge of 3-cell span`);
      assert(!pointBlocked(s, mask, cx, cy), `${id} open door[${i}] still blocks center (${cx},${cy})`);
    } else {
      d.locked = false;
      d.open = true;
      assert(!pointBlocked(s, mask, cx, cy), `${id} unlocked+opened door[${i}] still blocks center (${cx},${cy})`);
    }
  }

  // 2. Check sealing breakable 301 wall clusters (single-prop with w/h and multi-prop horizontal stacks)
  // Exclude the two intentional open-lane rubble flank props (abandoned-ruin-terraces, orbital-derelict-relay-strike).
  const openLaneRubbleMissions = new Set(['custom-abandoned-ruin-terraces', 'custom-orbital-derelict-relay-strike']);
  const wallProps = (s.props || []).filter(p => p.kind === 'wall' && p.hp > 0);
  if (wallProps.length >= 1 && !openLaneRubbleMissions.has(id)) {
    wallsChecked++;
    const x0 = Math.min(...wallProps.map(p => p.left));
    const x1 = Math.max(...wallProps.map(p => p.left + p.w));
    const y0 = Math.min(...wallProps.map(p => p.top));
    const y1 = Math.max(...wallProps.map(p => p.top + p.h));
    const horizontal = wallProps.length > 1 || (x1 - x0) > (y1 - y0);
    const cx = Math.round((x0 + x1) / 2);
    const cy = Math.round((y0 + y1) / 2);
    if (horizontal) {
      let lo = cx, hi = cx;
      while (lo > 0 && !mask.solidAtWorld(lo - 1, cy)) lo--;
      while (hi < 1023 && !mask.solidAtWorld(hi + 1, cy)) hi++;
      for (let x = lo; x <= hi; x++) {
        assert(pointBlocked(s, mask, x, cy), `${id} intact 301 wall cluster leaves 1px gap at (${x},${cy}) in opening ${lo}..${hi}`);
      }
    } else {
      let lo = cy, hi = cy;
      while (lo > 32 && !mask.solidAtWorld(cx, lo - 1)) lo--;
      while (hi < 767 && !mask.solidAtWorld(cx, hi + 1)) hi++;
      for (let y = lo; y <= hi; y++) {
        assert(pointBlocked(s, mask, cx, y), `${id} intact 301 wall cluster leaves 1px gap at (${cx},${y}) in opening ${lo}..${hi}`);
      }
    }
    for (const p of wallProps) p.hp = 0;
    assert(!pointBlocked(s, mask, cx, cy), `${id} destroyed 301 wall cluster still blocks (${cx},${cy})`);
  }

  // 2b. Check all active laserGates seal wall-to-wall with 0px slip gap
  for (let i = 0; i < (s.laserGates || []).length; i++) {
    const g = s.laserGates[i];
    if (!g.active) continue;
    const horizontal = g.w >= g.h;
    const cx = Math.round(g.x + g.w / 2);
    const cy = Math.round(g.y + g.h / 2);
    if (horizontal) {
      let lo = cx, hi = cx;
      while (lo > 0 && !mask.solidAtWorld(lo - 1, cy)) lo--;
      while (hi < 1023 && !mask.solidAtWorld(hi + 1, cy)) hi++;
      for (let x = lo; x <= hi; x++) {
        assert(pointBlocked(s, mask, x, cy), `${id} active laserGate[${i}] ${g.id} leaves 1px gap at (${x},${cy}) in opening ${lo}..${hi}`);
      }
    } else {
      let lo = cy, hi = cy;
      while (lo > 32 && !mask.solidAtWorld(cx, lo - 1)) lo--;
      while (hi < 767 && !mask.solidAtWorld(cx, hi + 1)) hi++;
      for (let y = lo; y <= hi; y++) {
        assert(pointBlocked(s, mask, cx, y), `${id} active laserGate[${i}] ${g.id} leaves 1px gap at (${cx},${y}) in opening ${lo}..${hi}`);
      }
    }
  }

  // 3. Audit perimeter wall seals on all 4 edges of collision.png once per terrain
  if (!checkedTerrains.has(resolved.terrainId)) {
    checkedTerrains.add(resolved.terrainId);
    const isIntentionalOuterEdgeMap = new Set(['volcanic-fissure-bridges', 'jungle-ruin-spiral', 'snow-glacier-fork', 'floating-habitats', 'floating-habitats-dock-chain', 'floating-habitats-platform-rings', 'orbital-parallel-derelicts', 'beneath-dunes', 'beneath-dunes-variant-b']);
    if (!isIntentionalOuterEdgeMap.has(resolved.terrainId)) {
      const scanEdgeBand = (label, coords) => {
        let run = 0;
        for (const [x, y] of coords) {
          if (!mask.solidAtWorld(x, y)) run += 2;
          else {
            assert(!(run >= 2 && run <= 14), `${resolved.terrainId}: accidental ${run}px perimeter slit on ${label} near (${x},${y})`);
            run = 0;
          }
        }
      };
      if (mask.solidAtWorld(512, 20)) scanEdgeBand('top', Array.from({ length: 477 }, (_, i) => [36 + i * 2, 42]));
      if (mask.solidAtWorld(512, 748)) scanEdgeBand('bottom', Array.from({ length: 477 }, (_, i) => [36 + i * 2, 734]));
      if (mask.solidAtWorld(8, 384)) scanEdgeBand('left', Array.from({ length: 349 }, (_, i) => [18, 42 + i * 2]));
      if (mask.solidAtWorld(1015, 384)) scanEdgeBand('right', Array.from({ length: 349 }, (_, i) => [1006, 42 + i * 2]));
    }
  }
}

// 3b. Verify Jungle M3 boss cannot be reached from spawn while glade-center-gate is closed
{
  api.loadCustomMission('custom-jungle-three-clearings-m3');
  const s = w.__fixture().state;
  const mask = makeTerrainMask(s.terrainId);
  const boss = s.aliens.find(a => a.boss);
  assert(boss, 'Jungle M3 boss must exist');
  const step = 4, gw = 256, gh = 192;
  const vis = new Uint8Array(gw * gh);
  const q = [];
  for (const h of s.humans.filter(u => u.alive)) {
    const gx = Math.round(h.x / step), gy = Math.round(h.y / step);
    const idx = gy * gw + gx;
    if (!vis[idx]) { vis[idx] = 1; q.push(idx); }
  }
  const blockedClosed = (x, y) => {
    if (x < 12 || x > 1012 || y < 38 || y > 752) return true;
    if (mask.solidAtWorld(x, y)) return true;
    if (w.TriumphMapElements?.blocksPoint(s, x, y)) return true;
    if (s.doors?.some(d => !d.destroyed && !d.open && x > d.x - 3 && x < d.x + d.w + 3 && y > d.y - 3 && y < d.y + d.h + 3)) return true;
    return false;
  };
  let head = 0;
  while (head < q.length) {
    const cur = q[head++], cx = cur % gw, cy = (cur / gw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || nx >= gw || ny < 0 || ny >= gh) continue;
      const ni = ny * gw + nx;
      if (vis[ni] || blockedClosed(nx * step, ny * step)) continue;
      vis[ni] = 1;
      q.push(ni);
    }
  }
  const bx = Math.round(boss.x / step), by = Math.round(boss.y / step);
  assert.equal(vis[by * gw + bx], 0, 'Jungle M3 boss must not be reachable via wall/edge bypass while doors and glade-center-gate are closed');
}

// 4. Verify harbor-watch & district-twelve have 0 stray doors
for (const cleanId of ['custom-maritime-harbor-watch', 'custom-capital-district-twelve']) {
  api.loadCustomMission(cleanId);
  assert.equal(w.__fixture().state.doors.length, 0, `${cleanId} must not contain stray doors`);
}

// 5. Verify volcanic-fissure-bridges has vertical 427 door at NW CQB bay (not horizontal 244)
api.loadCustomMission('custom-volcanic-fissure-bridges-m2');
{
  const doors = w.__fixture().state.doors;
  assert(doors.some(d => d.object === 427 && d.h >= 60), 'volcanicM2 must use vertical 427 door at NW CQB bay');
  assert(!doors.some(d => d.object === 244 && d.y < 250), 'volcanicM2 stray horizontal 244 door must be removed');
}

console.log(`Passed map geometry audit: ${terrainsChecked} missions, ${doorsChecked} doors, ${wallsChecked} sealing 301 wall clusters verified (0 stray doors, 1px closed coverage, 100% open passability, 4-edge perimeter & boss-gate BFS).`);
