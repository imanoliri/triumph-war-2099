'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
process.chdir(ROOT);

const WAVE3_TERRAINS = [
  { id: 'industrial-assembly', optionId: null, builder: 'tools/build-industrial-assembly.py' },
  { id: 'mercenary-outpost', optionId: null, builder: 'tools/build-mercenary-outpost.py' },
  { id: 'toxic-marsh', optionId: null, builder: 'tools/build-toxic-marsh.py' },
  { id: 'toxic-marsh-reed-fan', optionId: 'toxic-marsh-b', builder: 'tools/build-toxic-marsh-reed-fan.py' },
  { id: 'toxic-marsh-sluice-diamonds', optionId: 'toxic-marsh-c', builder: 'tools/build-toxic-marsh-sluice-diamonds.py' },
  { id: 'airless-moon', optionId: null, builder: 'tools/build-airless-moon.py' },
  { id: 'airless-moon-crater-spokes', optionId: 'airless-moon-a', builder: 'tools/build-airless-moon-crater-spokes.py' },
  { id: 'airless-moon-dome-necklace', optionId: 'airless-moon-b', builder: 'tools/build-airless-moon-dome-necklace.py' },
  { id: 'floating-habitats', optionId: null, builder: 'tools/build-floating-habitats.py' },
  { id: 'floating-habitats-dock-chain', optionId: 'floating-habitats-b', builder: 'tools/build-floating-habitats-dock-chain.py' },
  { id: 'floating-habitats-platform-rings', optionId: 'floating-habitats-c', builder: 'tools/build-floating-habitats-platform-rings.py' },
  { id: 'abandoned-collapsed-boulevard', optionId: 'abandoned-world-b', builder: 'tools/build-abandoned-collapsed-boulevard.py' },
  { id: 'abandoned-enclave-spokes', optionId: 'abandoned-world-c', builder: 'tools/build-abandoned-enclave-spokes.py' },
];

const REQUIRED_FILES = ['terrain.png', 'collision.png', 'geometry.json', 'terrain.js'];
const CLEARANCE_RADIUS = 18;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function decodeGrayscalePng(filePath) {
  const png = fs.readFileSync(filePath);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(png.subarray(0, 8).equals(sig), `Invalid PNG signature: ${filePath}`);
  const chunks = [];
  let width = 0;
  let height = 0;
  for (let offset = 8; offset < png.length;) {
    const len = png.readUInt32BE(offset);
    const kind = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + len);
    if (kind === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      assert.equal(data[8], 8, `${filePath}: expected 8-bit PNG`);
      assert.equal(data[9], 0, `${filePath}: expected grayscale PNG (colorType 0)`);
    } else if (kind === 'IDAT') {
      chunks.push(data);
    }
    offset += len + 12;
  }
  assert.equal(width, 1024, `${filePath}: expected width 1024`);
  assert.equal(height, 768, `${filePath}: expected height 768`);

  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const pixels = Buffer.alloc(width * height);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  let offset = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[offset++];
    for (let x = 0; x < width; x++) {
      const a = x ? pixels[y * width + x - 1] : 0;
      const b = y ? pixels[(y - 1) * width + x] : 0;
      const c = x && y ? pixels[(y - 1) * width + x - 1] : 0;
      const val = raw[offset++];
      const recon = [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter];
      pixels[y * width + x] = (val + recon) & 255;
    }
  }
  return pixels;
}

function readPngDimensions(filePath) {
  const png = fs.readFileSync(filePath);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(png.subarray(0, 8).equals(sig), `Invalid PNG signature: ${filePath}`);
  assert.equal(png.toString('ascii', 12, 16), 'IHDR', `Missing IHDR: ${filePath}`);
  return {
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
  };
}

function resolvePython() {
  for (const bin of ['python', 'python3']) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' });
      return bin;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Could not find python or python3 in PATH');
}

function maskBit(mask, x, y) {
  assert.ok(x >= 0 && x < 1024 && y >= 0 && y < 768, `Out-of-bounds coordinate (${x}, ${y})`);
  const n = y * 1024 + x;
  return (mask[n >> 3] >> (n & 7)) & 1;
}

function assertDiskClear(mask, collisionPixels, cx, cy, radius, label) {
  const r2 = radius * radius;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > r2) continue;
      const x = cx + dx;
      const y = cy + dy;
      assert.equal(maskBit(mask, x, y), 0, `${label}: mask blocked inside ${radius}px clearance at (${x}, ${y})`);
      assert.equal(collisionPixels[y * 1024 + x], 0, `${label}: collision.png blocked inside ${radius}px clearance at (${x}, ${y})`);
    }
  }
}

const atlas = JSON.parse(fs.readFileSync('docs/design/world-map-atlas/geometry.json', 'utf8'));
const atlasById = new Map();
for (const world of atlas.worlds) {
  for (const option of world.options) {
    if (option.id) atlasById.set(option.id, option);
  }
}

const pythonBin = resolvePython();
const results = [];
const reproReports = [];

for (const entry of WAVE3_TERRAINS) {
  const dir = path.join('assets', 'custom', entry.id);
  for (const file of REQUIRED_FILES) {
    const full = path.join(dir, file);
    assert.ok(fs.existsSync(full), `Missing required file: ${full}`);
  }

  const terrainDims = readPngDimensions(path.join(dir, 'terrain.png'));
  assert.equal(terrainDims.width, 1024, `${entry.id}: terrain.png width !== 1024`);
  assert.equal(terrainDims.height, 768, `${entry.id}: terrain.png height !== 768`);

  const sandbox = { window: { TriumphTerrains: {} } };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'terrain.js'), 'utf8'), sandbox);
  const terrain = sandbox.window.TriumphTerrains[entry.id];
  assert.ok(terrain, `${entry.id}: missing from window.TriumphTerrains`);
  assert.equal(terrain.id, entry.id, `${entry.id}: id mismatch`);
  assert.equal(terrain.width, 1024, `${entry.id}: terrain.js width !== 1024`);
  assert.equal(terrain.height, 768, `${entry.id}: terrain.js height !== 768`);
  assert.equal(terrain.image, `assets/custom/${entry.id}/terrain.png`, `${entry.id}: image path mismatch`);

  const mask = Buffer.from(terrain.mask, 'base64');
  assert.equal(mask.length, 98304, `${entry.id}: decoded mask length !== 98304`);

  const collisionPixels = decodeGrayscalePng(path.join(dir, 'collision.png'));
  for (let n = 0; n < collisionPixels.length; n++) {
    const px = collisionPixels[n];
    assert.ok(px === 0 || px === 255, `${entry.id}: non-binary collision.png pixel ${px} at ${n}`);
    const bit = (mask[n >> 3] >> (n & 7)) & 1;
    assert.equal(Boolean(px), Boolean(bit), `${entry.id}: collision.png disagrees with terrain.js mask at ${n}`);
  }

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 1024; x++) {
      assert.equal(maskBit(mask, x, y), 1, `${entry.id}: HUD pixel (${x}, ${y}) is not solid`);
    }
  }

  const geom = JSON.parse(fs.readFileSync(path.join(dir, 'geometry.json'), 'utf8'));
  assert.equal(geom.id, entry.id, `${entry.id}: geometry.json id mismatch`);
  assert.equal(geom.width, 1024, `${entry.id}: geometry.json width !== 1024`);
  assert.equal(geom.height, 768, `${entry.id}: geometry.json height !== 768`);

  if (geom.schemaVersion === 2) {
    assert.ok(geom.archetypeId && typeof geom.archetypeId === 'string', `${entry.id}: missing archetypeId`);
    assert.ok(Array.isArray(geom.zones) && geom.zones.length >= 3, `${entry.id}: expected >= 3 zones`);
    assert.ok(Array.isArray(geom.clearCheckpoints) && geom.clearCheckpoints.length > 0, `${entry.id}: missing clearCheckpoints`);
    for (const [idx, cp] of geom.clearCheckpoints.entries()) {
      const r = cp.radius ?? CLEARANCE_RADIUS;
      assert.ok(r >= CLEARANCE_RADIUS, `${entry.id}: checkpoint ${cp.label || idx} radius < ${CLEARANCE_RADIUS}`);
      assert.equal(maskBit(mask, cp.x, cp.y), 0, `${entry.id}: checkpoint ${cp.label || idx} (${cp.x}, ${cp.y}) is blocked`);
      assertDiskClear(mask, collisionPixels, cp.x, cp.y, r, `${entry.id} checkpoint ${cp.label || idx}`);
    }
  } else {
    const plan = atlasById.get(entry.optionId);
    assert.ok(plan, `Atlas option ${entry.optionId} missing from docs/design/world-map-atlas/geometry.json`);
    assert.equal(geom.corridorWidth, 144, `${entry.id}: corridorWidth !== 144`);
    assert.equal(geom.nodePadRadius, 88, `${entry.id}: nodePadRadius !== 88`);
    assert.deepEqual(geom.points, plan.points, `${entry.id}: points disagree with atlas`);
    assert.deepEqual(geom.edges, plan.edges, `${entry.id}: edges disagree with atlas`);

    // Every node must be passable with >= 18px body clearance.
    for (const [idx, [x, y]] of geom.points.entries()) {
      assert.equal(maskBit(mask, x, y), 0, `${entry.id}: node ${idx} (${x}, ${y}) is blocked`);
      assertDiskClear(mask, collisionPixels, x, y, CLEARANCE_RADIUS, `${entry.id} node ${idx}`);
    }

    // Every corridor centerline between [a, b] must be continuous and clear in collision.png & mask.
    for (const [edgeIdx, [a, b]] of geom.edges.entries()) {
      const [x1, y1] = geom.points[a];
      const [x2, y2] = geom.points[b];
      const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1) * 2;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = Math.round(x1 + (x2 - x1) * t);
        const y = Math.round(y1 + (y2 - y1) * t);
        assert.equal(maskBit(mask, x, y), 0, `${entry.id}: edge ${edgeIdx} [${a}->${b}] blocked in mask at (${x}, ${y})`);
        assert.equal(collisionPixels[y * 1024 + x], 0, `${entry.id}: edge ${edgeIdx} [${a}->${b}] blocked in collision.png at (${x}, ${y})`);
      }
      // Also verify 18px body clearance along corridor sample points every ~16px.
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const bodySamples = Math.max(2, Math.ceil(dist / 16));
      for (let s = 0; s <= bodySamples; s++) {
        const t = s / bodySamples;
        const x = Math.round(x1 + (x2 - x1) * t);
        const y = Math.round(y1 + (y2 - y1) * t);
        assertDiskClear(mask, collisionPixels, x, y, CLEARANCE_RADIUS, `${entry.id} edge ${edgeIdx}`);
      }
    }
  }

  // SHA256 reproducibility into an isolated temp directory for every terrain.
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `tri-102-repro-${entry.id}-`));
  try {
    execFileSync(pythonBin, [entry.builder, tmpDir], { stdio: 'pipe' });
    const reproFiles = {};
    for (const file of REQUIRED_FILES) {
      const actualSha = sha256(path.join(tmpDir, file));
      const committedSha = sha256(path.join(dir, file));
      assert.equal(actualSha, committedSha, `${entry.id}/${file}: temp rebuild SHA256 differs from committed file`);
      reproFiles[file] = actualSha;
    }
    reproReports.push({ id: entry.id, builder: entry.builder, sha256: reproFiles });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  results.push({
    id: entry.id,
    schemaVersion: geom.schemaVersion || 1,
    nodes: (geom.points || geom.clearCheckpoints || []).length,
    edges: (geom.edges || geom.zones || []).length,
    clearanceRadius: CLEARANCE_RADIUS,
    maskBytes: mask.length,
    terrainJsSha256: sha256(path.join(dir, 'terrain.js')),
    collisionPngSha256: sha256(path.join(dir, 'collision.png')),
  });
}

console.log(JSON.stringify({
  ok: true,
  checked: results.length,
  reproducibilityChecked: reproReports.length,
  terrains: results,
  reproducibility: reproReports,
}, null, 2));
