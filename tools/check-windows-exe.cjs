'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const { python } = require('./python.cjs');

const root = path.resolve(__dirname, '..');
process.chdir(root);

function findCsc() {
  const windir = process.env.WINDIR || 'C:\\Windows';
  for (const rel of [
    path.join('Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe'),
    path.join('Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe')
  ]) {
    const cand = path.join(windir, rel);
    if (fs.existsSync(cand)) return cand;
  }
  return null;
}

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    }).on('error', reject);
  });
}

async function main() {
  if (process.platform !== 'win32') {
    console.log('Skipped Windows executable test on non-Windows host.');
    return;
  }
  const csc = findCsc();
  if (!csc) {
    console.log('Skipped Windows executable test: csc.exe absent.');
    return;
  }

  const outDir = path.join(root, 'work', 'check-exe');
  fs.mkdirSync(outDir, { recursive: true });
  const exePath = path.join(outDir, 'TriumphWar2099.exe');
  const selfCheckFile = path.join(outDir, 'self-check.txt');
  const readyFile = path.join(outDir, 'ready-url.txt');
  for (const f of [exePath, selfCheckFile, readyFile]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }

  const py = python();
  const build = spawnSync(py[0], [...py.slice(1), 'tools/build-windows-exe.py', '--output', exePath], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true
  });
  assert.equal(build.status, 0, build.stderr || build.stdout || build.error?.message);
  assert.ok(fs.existsSync(exePath), 'Executable was generated');
  assert.ok(fs.statSync(exePath).size > 5 * 1024 * 1024, 'Executable embeds compressed game runtime');

  const selfCheck = spawnSync(exePath, ['--self-check', '--ready-file', selfCheckFile], {
    cwd: outDir,
    encoding: 'utf8',
    windowsHide: true
  });
  assert.equal(selfCheck.status, 0, selfCheck.stderr || selfCheck.stdout);
  const summary = fs.readFileSync(selfCheckFile, 'utf8').trim();
  assert.ok(summary.includes('sprites=995') && summary.includes('maps=9'), 'Self-check summary confirms assets: ' + summary);

  const server = spawn(exePath, ['--serve-only', '--port', '0', '--ready-file', readyFile], {
    cwd: outDir,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    const baseUrl = await new Promise((resolve, reject) => {
      const deadline = Date.now() + 10000;
      const poll = () => {
        if (fs.existsSync(readyFile)) {
          const txt = fs.readFileSync(readyFile, 'utf8').trim();
          if (/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(txt)) {
            resolve(txt.replace(/\/$/, ''));
            return;
          }
        }
        if (Date.now() > deadline) {
          reject(Error('Executable server ready timeout'));
          return;
        }
        setTimeout(poll, 40);
      };
      server.on('exit', code => reject(Error('Executable server exited early: ' + code)));
      poll();
    });

    const exactFiles = [
      ['/', 'index.html', 'text/html'],
      ['/index.html', 'index.html', 'text/html'],
      ['/style.css', 'style.css', 'text/css'],
      ['/game.js', 'game.js', 'text/javascript'],
      ['/src/world-animations.js', 'src/world-animations.js', 'text/javascript'],
      ['/src/custom-enemies.js', 'src/custom-enemies.js', 'text/javascript'],
      ['/src/planet-bosses.js', 'src/planet-bosses.js', 'text/javascript'],
      ['/src/campaign-soldiers.js', 'src/campaign-soldiers.js', 'text/javascript'],
      ['/src/custom-missions.js', 'src/custom-missions.js', 'text/javascript'],
      ['/assets/maps/5.png', 'assets/maps/5.png', 'image/png'],
      ['/assets/custom/snow-ice-teeth/terrain.png', 'assets/custom/snow-ice-teeth/terrain.png', 'image/png'],
      ['/assets/custom/orbital-parallel-derelicts/terrain.png', 'assets/custom/orbital-parallel-derelicts/terrain.png', 'image/png'],
      ['/assets/custom/orbital-parallel-derelicts/terrain.js', 'assets/custom/orbital-parallel-derelicts/terrain.js', 'text/javascript']
    ];
    for (const [reqPath, repoRel, expectedMime] of exactFiles) {
      const res = await get(baseUrl + reqPath);
      assert.equal(res.status, 200, `200 for ${reqPath}`);
      assert.ok((res.headers['content-type'] || '').startsWith(expectedMime), `Mime for ${reqPath}: ${res.headers['content-type']}`);
      assert.ok(Buffer.compare(res.body, fs.readFileSync(path.join(root, repoRel))) === 0, `Byte parity for ${reqPath}`);
    }

    const gmDlsPath = path.join(process.env.WINDIR || 'C:\\Windows', 'System32', 'drivers', 'gm.dls');
    const gmRes = await get(baseUrl + '/assets/audio/gm-bank.js');
    if (fs.existsSync(gmDlsPath)) {
      assert.equal(gmRes.status, 200, '200 for dynamic host /assets/audio/gm-bank.js');
      assert.ok((gmRes.headers['content-type'] || '').startsWith('text/javascript'), 'Mime for /assets/audio/gm-bank.js');
      const gmBox = { window: {} };
      require('node:vm').runInNewContext(gmRes.body.toString('utf8'), gmBox);
      const gmBank = gmBox.window.WINDOWS_MIDI_BANK;
      assert.equal(gmBank.waves.length, 495, 'Dynamic gm-bank.js exposes 495 PCM waves');
      assert.ok(Object.keys(gmBank.instruments).length >= 128, 'Dynamic gm-bank.js exposes >=128 instruments');
      assert.ok(gmBank.instruments['melodic:56'] && gmBank.instruments['drum:25'], 'Dynamic gm-bank.js includes Trumpet and TR-808 drum kit');
    } else {
      assert.equal(gmRes.status, 404, '404 for /assets/audio/gm-bank.js when host gm.dls is absent');
    }

    for (const blockedPath of ['/AGENTS.md', '/package.json', '/tools/dev.cjs', '/docs/STATUS.md', '/assets/../../package.json']) {
      const res = await get(baseUrl + blockedPath);
      assert.equal(res.status, 404, `404 for disallowed ${blockedPath}`);
    }

    console.log(`Passed Windows executable build, self-check (${summary}), byte-exact loopback serving, and allowlist enforcement.`);
  } finally {
    server.kill();
  }
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
