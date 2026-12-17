'use strict';
/**
 * Prepare the installed Windows MIDI samples for local playback, without downloads.
 *
 * The generated bank is machine-local and excluded from Git. Regenerate it on each
 * Windows installation; this script does not change the system DLS file.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function defaultRoot(root) {
  return root ? path.resolve(root) : path.resolve(__dirname, '..');
}

function defaultSourcePath(sourcePath) {
  if (sourcePath) return path.resolve(sourcePath);
  const windir = process.env.WINDIR || 'C:\\Windows';
  return path.join(windir, 'System32', 'drivers', 'gm.dls');
}

function defaultTargetPath(root, targetPath) {
  if (targetPath) return path.resolve(targetPath);
  return path.join(defaultRoot(root), 'assets', 'audio', 'gm-bank.js');
}

function* chunks(buf, start, end) {
  while (start + 8 <= end) {
    const name = buf.toString('ascii', start, start + 4);
    const length = buf.readUInt32LE(start + 4);
    if (start + 8 + length > end) throw new Error('Truncated DLS chunk');
    yield [name, start + 8, length];
    start += 8 + length + (length & 1);
  }
}

function children(buf, p, n) {
  return [...chunks(buf, p + 4, p + n)];
}

function lists(buf, p, n, kind) {
  return children(buf, p, n)
    .filter(([a, q]) => a === 'LIST' && buf.toString('ascii', q, q + 4) === kind)
    .map(([, q, l]) => [q, l]);
}

function parseSample(buf, p) {
  const size = buf.readUInt32LE(p);
  const root = buf.readUInt16LE(p + 4);
  const fine = buf.readInt16LE(p + 6);
  const atten = buf.readInt32LE(p + 8);
  const count = buf.readUInt32LE(p + 16);
  const loops = [];
  for (let i = 0; i < count; i++) {
    const base = p + size + i * 16;
    const start = buf.readUInt32LE(base + 8);
    const length = buf.readUInt32LE(base + 12);
    loops.push([start, length]);
  }
  return { root, fine, gain: 10 ** (atten / 65536 / 200), loops };
}

function parseDlsBuffer(buf) {
  if (buf.length < 12 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'DLS ') {
    throw new Error('Invalid RIFF/DLS file');
  }
  const top = [...chunks(buf, 12, buf.length)];
  const wvpl = top.find(([a, p]) => a === 'LIST' && buf.toString('ascii', p, p + 4) === 'wvpl');
  if (!wvpl) throw new Error('Missing wvpl LIST chunk');
  const [, wp, wn] = wvpl;

  const waves = [];
  const offsets = new Map();
  for (const [p, n] of lists(buf, wp, wn, 'wave')) {
    const c = Object.fromEntries(children(buf, p, n).map(([a, q, l]) => [a, [q, l]]));
    const [fq] = c['fmt '];
    const fmt = buf.readUInt16LE(fq);
    const channels = buf.readUInt16LE(fq + 2);
    const rate = buf.readUInt32LE(fq + 4);
    const bits = buf.readUInt16LE(fq + 14);
    if (fmt !== 1 || bits !== 16 || channels !== 1) {
      throw new Error(`Unsupported wave format: fmt=${fmt}, channels=${channels}, bits=${bits}`);
    }
    const [dq, dl] = c['data'];
    const pcm = buf.subarray(dq, dq + dl).toString('base64');
    offsets.set(p - 8 - (wp + 4), waves.length);
    waves.push({
      rate,
      frames: Math.floor(dl / 2),
      pcm,
      sample: c['wsmp'] ? parseSample(buf, c['wsmp'][0]) : null
    });
  }

  const ptbl = top.find(([a]) => a === 'ptbl');
  if (!ptbl) throw new Error('Missing ptbl chunk');
  const [, pp] = ptbl;
  const ptblSize = buf.readUInt32LE(pp);
  const ptblCount = buf.readUInt32LE(pp + 4);
  const cues = [];
  for (let i = 0; i < ptblCount; i++) {
    const offset = buf.readUInt32LE(pp + ptblSize + i * 4);
    if (!offsets.has(offset)) throw new Error(`Missing wave offset for cue ${i}: ${offset}`);
    cues.push(offsets.get(offset));
  }

  const lins = top.find(([a, p]) => a === 'LIST' && buf.toString('ascii', p, p + 4) === 'lins');
  if (!lins) throw new Error('Missing lins LIST chunk');
  const [, ip, insLen] = lins;

  const instruments = {};
  for (const [p, n] of lists(buf, ip, insLen, 'ins ')) {
    const insChildren = children(buf, p, n);
    const c = Object.fromEntries(insChildren.map(([a, q, l]) => [a, [q, l]]));
    const [inshQ] = c['insh'];
    const regions = buf.readUInt32LE(inshQ);
    const bank = buf.readUInt32LE(inshQ + 4);
    const program = buf.readUInt32LE(inshQ + 8);
    // The standard melodic bank and percussion bank reproduce the default MIDI device.
    if (bank & 0x7fffffff) continue;
    const key = ((bank & 0x80000000) !== 0 ? 'drum:' : 'melodic:') + String(program);
    const out = [];
    for (const [a, q, l] of insChildren) {
      if (a !== 'LIST' || buf.toString('ascii', q, q + 4) !== 'lrgn') continue;
      for (const [r, z] of lists(buf, q, l, 'rgn ')) {
        const rc = Object.fromEntries(children(buf, r, z).map(([ra, u, v]) => [ra, [u, v]]));
        const [rgnhQ] = rc['rgnh'];
        const low = buf.readUInt16LE(rgnhQ);
        const high = buf.readUInt16LE(rgnhQ + 2);
        const vlow = buf.readUInt16LE(rgnhQ + 4);
        const vhigh = buf.readUInt16LE(rgnhQ + 6);
        const [wlnkQ] = rc['wlnk'];
        const wave = cues[buf.readUInt32LE(wlnkQ + 8)];
        out.push({
          low,
          high,
          vlow,
          vhigh,
          wave,
          sample: rc['wsmp'] ? parseSample(buf, rc['wsmp'][0]) : waves[wave].sample
        });
      }
    }
    if (out.length !== regions) {
      throw new Error(`Region count mismatch for ${key}: expected ${regions}, got ${out.length}`);
    }
    instruments[key] = out;
  }

  return {
    source: 'Installed Windows gm.dls (Microsoft/Roland)',
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    waves,
    instruments
  };
}

function buildWindowsMidiBank({ root, sourcePath, targetPath } = {}) {
  const resolvedRoot = defaultRoot(root);
  const resolvedSource = defaultSourcePath(sourcePath);
  const resolvedTarget = defaultTargetPath(resolvedRoot, targetPath);
  const buf = fs.readFileSync(resolvedSource);
  const result = parseDlsBuffer(buf);
  const output = 'window.WINDOWS_MIDI_BANK=' + JSON.stringify(result) + ';\n';
  fs.mkdirSync(path.dirname(resolvedTarget), { recursive: true });
  fs.writeFileSync(resolvedTarget, output, 'utf8');
  return {
    sourcePath: resolvedSource,
    targetPath: resolvedTarget,
    sha256: result.sha256,
    wavesCount: result.waves.length,
    instrumentsCount: Object.keys(result.instruments).length
  };
}

function ensureWindowsMidiBank({ root, sourcePath, targetPath, silent = false } = {}) {
  const resolvedRoot = defaultRoot(root);
  const resolvedSource = defaultSourcePath(sourcePath);
  const resolvedTarget = defaultTargetPath(resolvedRoot, targetPath);
  if (fs.existsSync(resolvedTarget)) {
    return { created: false, exists: true, sourcePath: resolvedSource, targetPath: resolvedTarget };
  }
  if (!fs.existsSync(resolvedSource)) {
    return { created: false, exists: false, missingSource: true, sourcePath: resolvedSource, targetPath: resolvedTarget };
  }
  const built = buildWindowsMidiBank({
    root: resolvedRoot,
    sourcePath: resolvedSource,
    targetPath: resolvedTarget
  });
  if (!silent) {
    const rel = path.relative(resolvedRoot, resolvedTarget) || resolvedTarget;
    console.log(`Prepared ${built.wavesCount} PCM samples and ${built.instrumentsCount} MIDI instruments in ${rel}. Machine-local, excluded from Git.`);
  }
  return { created: true, exists: true, ...built };
}

module.exports = { buildWindowsMidiBank, ensureWindowsMidiBank, parseDlsBuffer };

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const sourceArg = process.argv[2];
  const built = buildWindowsMidiBank({ root, sourcePath: sourceArg });
  const rel = path.relative(root, built.targetPath) || built.targetPath;
  console.log(`Prepared ${built.wavesCount} PCM samples and ${built.instrumentsCount} MIDI instruments in ${rel}. Machine-local, excluded from Git.`);
}
