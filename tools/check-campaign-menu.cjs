'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
process.chdir(root);

const dataCode = fs.readFileSync('src/campaign-menu-data.js', 'utf8');
const menuCode = fs.readFileSync('src/campaign-menu.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');

// 1. Verify index.html wiring, load order & CSS cascade isolation
assert.ok(html.includes('<button id="open-menu"'), 'index.html includes #open-menu button');
assert.ok(!/<button[^>]*\bid="pause"/.test(html), '#45: index.html removes #pause button from battle rail');
{
  const railHtml = html.match(/<aside class="battle-nav-rail"[^>]*>([\s\S]*?)<\/aside>/)?.[1] || '';
  assert.ok(railHtml.length > 0, '#45: index.html includes .battle-nav-rail');
  const railIds = [...railHtml.matchAll(/<(?:button|select)[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(
    railIds,
    ['start', 'reset', 'reinforcements', 'units', 'options', 'mission', 'open-menu'],
    '#45: .battle-nav-rail preserves exact control order without #pause'
  );
  assert.ok(railHtml.includes('>Exit mission</button>'), '#45: #open-menu reads Exit mission');
}
assert.ok(html.includes('<section id="campaign-shell"'), 'index.html includes #campaign-shell container');
assert.ok(
  html.includes('<script src="src/boss-pixel-art.js"></script><script src="src/planet-bosses.js"></script>'),
  '#45: src/boss-pixel-art.js loads immediately before src/planet-bosses.js'
);
assert.ok(
  html.indexOf('game.js') < html.indexOf('src/campaign-menu-data.js') &&
  html.indexOf('src/campaign-menu-data.js') < html.indexOf('src/campaign-menu.js'),
  'campaign-menu-data.js and campaign-menu.js load after game.js'
);
{
  const missionSelectHtml = html.match(/<select id="mission"[^>]*>([\s\S]*?)<\/select>/)?.[1] || '';
  const groups = [...missionSelectHtml.matchAll(/<optgroup label="([^"]+)">([\s\S]*?)<\/optgroup>/g)];
  assert.equal(groups.length, 14, 'Static index.html #mission groups missions into 14 planet optgroups');
  const staticValues = [];
  for (const [, , body] of groups) {
    for (const [, val] of body.matchAll(/<option value="([^"]+)">/g)) staticValues.push(val);
  }
  assert.equal(staticValues.length, 55, 'Static index.html #mission preserves all 55 mission options');
}
assert.ok(!css.includes('#pause[aria-pressed="true"]'), '#45: style.css removes stale #pause styling');
assert.ok(!/(?:^|\}|\s)section\s*\{/.test(css), 'style.css does not contain unscoped section{ rule');
assert.ok(!/(?:^|\}|\s)section\s+span\s*\{/.test(css), 'style.css does not contain unscoped section span{ cascade leak');
assert.ok(css.includes('main > section:not(.campaign-shell){'), 'style.css scopes footer toolbar section rule');
assert.ok(css.includes('main > section:not(.campaign-shell) > span{'), 'style.css scopes footer toolbar span rule');
assert.ok(/:where\(\.campaign-shell\s+span\)\s*\{[^}]*flex:\s*initial[^}]*min-width:\s*0/.test(css), 'style.css resets :where(.campaign-shell span) flex/min-width with zero specificity');
assert.ok(/\.cm-orbit-ring\{[^}]*stroke-width:\s*1\.2[^}]*vector-effect:\s*non-scaling-stroke/.test(css), 'style.css sets non-scaling-stroke on .cm-orbit-ring');
assert.ok(/\.cm-lane\{[^}]*stroke-width:\s*1\.4[^}]*vector-effect:\s*non-scaling-stroke/.test(css), 'style.css sets non-scaling-stroke on .cm-lane');
assert.ok(/\.cm-starmap-canvas\{[^}]*min-height:\s*clamp\(440px,\s*58vh,\s*560px\)/.test(css), 'style.css sets tuned Star-Map canvas min-height');
assert.ok(/\.cm-starmap-grid\s+\.cm-hero-frame\s+img\{[^}]*max-height:\s*190px/.test(css), 'style.css caps Star-Map hero art height for 1280x920 fit');

// 2. Load real recreation fixture + campaign menu modules
const fixturePrefix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const box = new Function('require', 'module', '__dirname', fixturePrefix + '\nreturn sandbox;')(require, {}, __dirname);

function makeElement(tag, initial = {}) {
  const listeners = new Map();
  const attrs = new Map();
  const children = [];
  let _innerHTML = '';
  return {
    tagName: String(tag || 'DIV').toUpperCase(),
    className: initial.className || '',
    textContent: '',
    hidden: false,
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
    style: { cssText: '' },
    value: initial.value || '',
    disabled: false,
    width: 256,
    height: 192,
    children,
    set innerHTML(v) {
      _innerHTML = String(v);
      children.length = 0;
    },
    get innerHTML() {
      return _innerHTML;
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
      if (k === 'value') this.value = String(v);
      if (k === 'label') this.label = String(v);
      if (k === 'data-planet-id') this.datasetPlanetId = String(v);
      if (k === 'data-mission-id') this.datasetMissionId = String(v);
      if (k === 'data-action') this.datasetAction = String(v);
    },
    getAttribute(k) {
      return attrs.get(k) ?? null;
    },
    appendChild(c) {
      children.push(c);
      return c;
    },
    addEventListener(type, fn) {
      const list = listeners.get(type) || [];
      list.push(fn);
      listeners.set(type, list);
    },
    dispatchEvent(evt) {
      for (const fn of listeners.get(evt?.type) || []) fn(evt);
    },
    click() {
      this.onclick?.();
      for (const fn of listeners.get('click') || []) fn({ target: this, preventDefault() {} });
    },
    getContext() {
      const stats = { maskPixels: 0, arcs: [], strokes: 0 };
      const state = {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        __radarStats: stats,
        fillRect(x, y, w, h) {
          if (w === 1 && h === 1) stats.maskPixels++;
        },
        strokeRect() {
          stats.strokes++;
        },
        beginPath() {},
        moveTo() {},
        lineTo() {},
        arc(x, y, r) {
          stats.arcs.push({ x, y, r, color: state.fillStyle });
        },
        fill() {},
        stroke() {}
      };
      return new Proxy(state, {
        get: (o, k) => (k in o ? o[k] : () => {}),
        set: (o, k, v) => ((o[k] = v), true)
      });
    }
  };
}

const shell = makeElement('section', { hidden: true });
shell.hidden = true;
const openMenuBtn = makeElement('button');
const origQuerySelector = box.document.querySelector;
box.document.querySelector = id => (id === '#campaign-shell' ? shell : id === '#open-menu' ? openMenuBtn : origQuerySelector(id));
box.document.createElement = tag => makeElement(tag);
box.document.createElementNS = (ns, tag) => makeElement(tag);
box.document.createTextNode = txt => ({ nodeType: 3, textContent: String(txt) });
box.document.readyState = 'complete';
box.window.__TRIUMPH_NO_AUTO_MENU = true;
box.window.triumph = box.window.triumph;
const captureListeners = new Map();
const origWinAdd = box.window.addEventListener;
box.window.addEventListener = (type, fn, useCapture) => {
  if (useCapture) {
    const arr = captureListeners.get(type) || [];
    arr.push(fn);
    captureListeners.set(type, arr);
    return;
  }
  return origWinAdd?.(type, fn, useCapture);
};

vm.runInContext(dataCode, box);
vm.runInContext(menuCode, box);

const menuData = box.window.TriumphCampaignMenuData;
const menuApi = box.window.TriumphCampaignMenu;
const customList = box.window.TriumphCustomMissions.list;

// 3. Verify 14 planets, zero orphan missions, zero duplicates, all artwork PNGs valid
assert.equal(menuData.PLANETS.length, 14, 'Exactly 14 planets defined');
assert.equal(menuData.PLANETS[0].id, 'khora-prime');
assert.equal(menuData.PLANETS[0].name, 'Khora Prime');

const expectedIds = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', ...customList.map(m => m.id)]);
const mappedIds = [];
for (const p of menuData.PLANETS) {
  assert.ok(fs.existsSync(p.art), `Missing planet art PNG: ${p.art}`);
  const hdr = fs.readFileSync(p.art).subarray(0, 8);
  assert.ok(hdr.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `Valid PNG signature for ${p.art}`);
  assert.ok(/^assets\/[\w./-]+\.png$/.test(p.art), `Allowlisted serve path for ${p.art}`);
  assert.ok(p.missions.length >= 3, `${p.name} has at least 3 missions`);
  for (const mid of p.missions) mappedIds.push(mid);
}

assert.equal(mappedIds.length, expectedIds.size, 'No duplicate mission mappings');
for (const id of expectedIds) {
  assert.ok(mappedIds.includes(id), `Mission mapped to a planet: ${id}`);
}

const bossIds = Object.keys(menuData.BOSS_DOSSIERS);
assert.equal(bossIds.length, 13, 'All 13 Planet Bug Boss dossiers present');
for (const bid of bossIds) {
  const b = menuData.BOSS_DOSSIERS[bid];
  assert.ok(fs.existsSync(b.image), `Missing boss portrait PNG: ${b.image}`);
  const hdr = fs.readFileSync(b.image).subarray(0, 8);
  assert.ok(hdr.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `Valid PNG signature for ${b.image}`);
  assert.ok(/^assets\/[\w./-]+\.png$/.test(b.image), `Allowlisted serve path for ${b.image}`);
  assert.ok(b.counterplay && b.counterplay.length > 10, `Counterplay tip present for ${bid}`);
}

// 3b. Verify all 35 TROOPER_DOSSIERS entries, 384x216 PNG headers/dimensions, allowlists & planet/mission splits
const expectedTrooperIds = [
  'commander', 'soldier', 'commando', 'tank', 'robot', 'rider-scout', 'dune-guard', 'field-mechanic',
  'snow-sniper', 'winter-gunner', 'demolition-trooper', 'cooling-trooper', 'recon', 'field-medic',
  'shield-trooper', 'laser-cannon', 'suppressor', 'grenadier', 'corner-ambusher', 'flamethrower-trooper',
  'heavy-riveter', 'arc-technician', 'weapon-specialist', 'bounty-hunter', 'tracker', 'chemical-trooper',
  'heavy-trooper', 'drone-operator', 'jetpack-infantry', 'mobile-skirmisher', 'platform-defender',
  'incendiary-trooper', 'recovery-trooper', 'mine-layer', 'breacher'
];
const trooperIds = Object.keys(menuData.TROOPER_DOSSIERS);
assert.equal(trooperIds.length, 35, 'Exactly 35 trooper dossiers present');
assert.deepEqual([...trooperIds].sort(), [...expectedTrooperIds].sort(), 'TROOPER_DOSSIERS covers all 35 roster units');

let mk2Count = 0;
for (const tid of expectedTrooperIds) {
  const t = menuData.getTrooper(tid);
  assert.ok(t, `getTrooper('${tid}') returns dossier`);
  assert.equal(t.id, tid);
  assert.ok(t.name && t.role && t.originPlanet && t.hp && t.range && t.damage && t.cadence && t.summary, `Complete dossier fields for ${tid}`);
  assert.equal(t.image, `assets/menu/troopers/${tid}.png`, `Canonical portrait path for ${tid}`);
  assert.ok(/^assets\/[\w./-]+\.png$/.test(t.image), `Allowlisted portrait path for ${t.image}`);
  assert.ok(fs.existsSync(t.image), `Missing trooper portrait PNG: ${t.image}`);
  const buf = fs.readFileSync(t.image);
  assert.ok(buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `Valid PNG header for ${t.image}`);
  assert.equal(buf.readUInt32BE(16), 384, `Width 384px for ${t.image}`);
  assert.equal(buf.readUInt32BE(20), 216, `Height 216px for ${t.image}`);
  if (t.mk2) {
    mk2Count++;
    assert.ok(t.mk2.includes('(Q)'), `Mk-II callout references (Q) for ${tid}`);
  } else {
    assert.equal(t.mk2, null, `Core/desert unit ${tid} has mk2: null`);
  }
}
assert.equal(mk2Count, 27, 'Exactly 27 specialist troopers have Mk-II (Q) dossiers');

// 3c. Verify all 8 ENEMY_DOSSIERS entries, 384x216 indexed PNG headers/dimensions, allowlists & mission/planet helpers
const expectedEnemyIds = [
  'brace-beetle', 'signal-moth', 'siege-spitter', 'tether-hunter',
  'brood-courier', 'echo-decoy', 'desert-worm', 'redbug'
];
const enemyIds = Object.keys(menuData.ENEMY_DOSSIERS);
assert.equal(enemyIds.length, 8, 'Exactly 8 enemy dossiers present');
assert.deepEqual([...enemyIds].sort(), [...expectedEnemyIds].sort(), 'ENEMY_DOSSIERS covers all 8 enemy bug types');

for (const eid of expectedEnemyIds) {
  const en = menuData.getEnemy(eid);
  assert.ok(en, `getEnemy('${eid}') returns dossier`);
  assert.equal(en.id, eid);
  assert.ok(en.name && en.role && en.hp && en.range && en.damage && en.cadence && en.threat && en.summary && en.counterplay, `Complete enemy dossier fields for ${eid}`);
  assert.equal(en.image, `assets/menu/enemies/${eid}.png`, `Canonical portrait path for ${eid}`);
  assert.ok(/^assets\/[\w./-]+\.png$/.test(en.image), `Allowlisted portrait path for ${en.image}`);
  assert.ok(fs.existsSync(en.image), `Missing enemy portrait PNG: ${en.image}`);
  const buf = fs.readFileSync(en.image);
  assert.ok(buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `Valid PNG header for ${en.image}`);
  assert.equal(buf.readUInt32BE(16), 384, `Width 384px for ${en.image}`);
  assert.equal(buf.readUInt32BE(20), 216, `Height 216px for ${en.image}`);
  assert.equal(buf[25], 3, `Indexed color type 3 for ${en.image}`);
}

assert.deepEqual([...menuData.getMissionEnemies('0').map(e => e.id)], ['redbug'], 'Khora Prime M1 resolves redbug dossier');
assert.deepEqual([...menuData.getMissionEnemies('custom-desert-beneath-dunes').map(e => e.id)], ['desert-worm'], 'Beneath the Dunes resolves desert-worm dossier');
assert.deepEqual([...menuData.getMissionEnemies('custom-snow-glacier-fork-m2').map(e => e.id)], ['brace-beetle', 'brood-courier'], 'Snow M2 resolves brace-beetle & brood-courier');
assert.deepEqual([...menuData.getMissionEnemies('custom-snow-ice-teeth-m3').map(e => e.id)], ['brace-beetle', 'brood-courier'], 'Snow M3 boss resolves brace-beetle & brood-courier');
for (const p of menuData.PLANETS) {
  const pe = menuData.getPlanetEnemies(p.id);
  assert.ok(pe.length >= 2, `Planet ${p.id} resolves >= 2 enemy dossiers`);
}

for (const p of menuData.PLANETS) {
  for (const rid of p.roster) {
    assert.ok(menuData.TROOPER_DOSSIERS[rid], `Planet ${p.id} roster unit ${rid} exists in TROOPER_DOSSIERS`);
  }
  const split = menuData.getPlanetTroopers(p.id);
  assert.ok(split.specialists.length >= 2, `Planet ${p.id} has non-empty specialists`);
  assert.ok(split.core.length >= 2, `Planet ${p.id} has core shared forces`);
}
const khoraSplit = menuData.getPlanetTroopers('khora-prime');
assert.deepEqual([...khoraSplit.specialists.map(t => t.id)], ['rider-scout', 'dune-guard', 'field-mechanic'], 'Khora Prime specialists list desert units');
assert.deepEqual([...khoraSplit.core.map(t => t.id)], ['commander', 'soldier', 'commando', 'tank', 'robot'], 'Khora Prime core lists standard shared forces');

const floatM2Troopers = menuData.getMissionTroopers('custom-floating-habitats-dock-chain-m2');
assert.ok(floatM2Troopers.specialists.some(t => t.id === 'jetpack-infantry'), 'Floating Habitats M2 mission troopers include jetpack-infantry');
assert.ok(floatM2Troopers.veterans.has('jetpack-infantry'), 'Floating Habitats M2 marks jetpack-infantry as active Mk-II veteran');

// 4. Verify per-mission theme generation across all 55 missions
const origThemes = Array.from({ length: 9 }, (_, i) => menuData.getMissionTheme(String(i)));
assert.notEqual(origThemes[0].accent, origThemes[4].accent, 'Original Act I vs Act II distinct accent');
assert.notEqual(origThemes[4].accent, origThemes[8].accent, 'Original Act II vs Act III distinct accent');
assert.equal(origThemes[8].planet.id, 'khora-prime');

for (const m of customList) {
  const th = menuData.getMissionTheme(m.id);
  assert.ok(th.title && th.accent && th.stageLabel && th.art, `Valid theme for ${m.id}`);
  if (m.boss) {
    assert.ok(th.boss && th.boss.image, `Boss theme resolves image for ${m.id}`);
  }
  if (/-m2$/.test(m.id)) {
    assert.ok(th.veterans.length >= 2, `M2 mission lists Mk-II veteran abilities: ${m.id}`);
  }
}

// 4b. Verify non-noop terrain radar mask pixel & objective marker drawing across original, terrainId & baseMapIndex missions
for (const radarSpec of [
  { id: '0', minPixels: 400, minArcs: 3 },
  { id: '8', minPixels: 400, minArcs: 5 },
  { id: 'custom-snow-ice-teeth-m3', minPixels: 400, minArcs: 4, expectBossColor: '#ff4d4d' },
  { id: 'custom-base-last-convoy', minPixels: 400, minArcs: 3 },
  { id: 'custom-flash-silent-return', minPixels: 400, minArcs: 4 }
]) {
  const radarCanvas = makeElement('canvas');
  const ctx = radarCanvas.getContext('2d');
  radarCanvas.getContext = () => ctx;
  const isOrig = /^\d+$/.test(radarSpec.id);
  const th = menuData.getMissionTheme(radarSpec.id, isOrig ? { baseMapIndex: box.window.ORIGINAL.maps[Number(radarSpec.id)].index } : {});
  menuApi.renderRadarCanvas(radarCanvas, th);
  assert.ok(ctx.__radarStats.maskPixels >= radarSpec.minPixels, `Expected >= ${radarSpec.minPixels} mask pixels on ${radarSpec.id}, got ${ctx.__radarStats.maskPixels}`);
  assert.ok(ctx.__radarStats.arcs.length >= radarSpec.minArcs, `Expected >= ${radarSpec.minArcs} objective/unit markers on ${radarSpec.id}, got ${ctx.__radarStats.arcs.length}`);
  if (radarSpec.expectBossColor) {
    assert.ok(ctx.__radarStats.arcs.some(a => a.color === radarSpec.expectBossColor), `Boss marker plotted on ${radarSpec.id}`);
  }
}

// 5. Exercise Concept A UI navigation + capture-phase keyboard isolation -> Khora Prime -> M9 Deploy + Snow -> M3 Boss Deploy + #open-menu toggle
function findAll(node, pred, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (pred(node)) out.push(node);
  for (const ch of node.children || []) findAll(ch, pred, out);
  return out;
}

const ctrl = menuApi.init({ disablePolling: true });
assert.equal(ctrl.getState().view, 'starmap', 'Starts on Concept A Star-Map landing view');
assert.equal(shell.hidden, false, 'Star-Map is visible initially');

const orbs = findAll(shell, n => n.datasetPlanetId === 'khora-prime');
assert.equal(orbs.length, 1, 'Khora Prime orb rendered on Star-Map');
const allOrbs = findAll(shell, n => Boolean(n.datasetPlanetId));
assert.equal(allOrbs.length, 14, 'All 14 planet orbs rendered on Star-Map');
for (const orb of allOrbs) {
  const mLeft = orb.style.cssText.match(/left:([\d.]+)%/);
  const mTop = orb.style.cssText.match(/top:([\d.]+)%/);
  const mSize = orb.style.cssText.match(/--orb-size:(\d+)px/);
  assert.ok(mLeft && mTop && mSize, `Orb ${orb.datasetPlanetId} has position and size styles`);
  const x = Number(mLeft[1]);
  const y = Number(mTop[1]);
  const sz = Number(mSize[1]);
  assert.ok(x >= 8 && x <= 92 && y >= 10 && y <= 90, `Orb ${orb.datasetPlanetId} stays inside safe canvas bounds (${x.toFixed(1)}%, ${y.toFixed(1)}%)`);
  assert.ok(sz >= 42 && sz <= 76, `Orb ${orb.datasetPlanetId} size ${sz}px within tuned range`);
}
const orbitSvgs = findAll(shell, n => typeof n.getAttribute === 'function' && n.getAttribute('class') === 'cm-orbit-svg');
assert.equal(orbitSvgs.length, 1, 'Star-Map renders one .cm-orbit-svg');
assert.equal(orbitSvgs[0].getAttribute('preserveAspectRatio'), 'none', 'Star-Map SVG sets preserveAspectRatio="none" to align with % orb coordinates');
const rings = findAll(shell, n => typeof n.getAttribute === 'function' && n.getAttribute('class') === 'cm-orbit-ring');
assert.deepEqual(
  rings.map(r => [r.getAttribute('rx'), r.getAttribute('ry')]),
  [['23.5', '23.5'], ['39.5', '37.5']],
  'Star-Map SVG orbital rings match tuned inner/outer radii'
);
const orbImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/troopers\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.ok(orbImgs.length >= 3, 'Star-Map Intel Panel renders painted trooper portrait thumbnails');
const orbEnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(orbEnemyImgs.map(i => i.getAttribute('src')).sort(), ['assets/menu/enemies/desert-worm.png', 'assets/menu/enemies/redbug.png'], 'Star-Map Intel Panel renders painted enemy bug thumbnails');
const orbEnemyThumbs = findAll(shell, n => (n.className || '').includes('cm-thumb-card-enemy'));
assert.equal(orbEnemyThumbs.length, 2, 'Star-Map Intel Panel renders .cm-thumb-card-enemy cards');
const starmapNewBadges = findAll(shell, n => n.className === 'cm-new-badge' && /NEW/.test(n.textContent || ''));
assert.ok(starmapNewBadges.length >= 3, 'Star-Map Intel Panel renders NEW specialist badges');

const enterBtn = findAll(shell, n => n.datasetAction === 'enter-planet')[0];
assert.ok(enterBtn, 'Enter planet CTA rendered');
{
  const preOrder = findAll(shell, () => true);
  const specIdx = preOrder.findIndex(n => (n.className || '').includes('cm-starmap-specialists'));
  const enemyIdx = preOrder.findIndex(n => (n.className || '').includes('cm-starmap-enemies'));
  assert.ok(specIdx >= 0 && enemyIdx > specIdx, 'Star-Map Intel Panel renders Allied Specialists before Hostile Bugs');
}
enterBtn.click();
assert.equal(ctrl.getState().view, 'planet', 'Navigates to Khora Prime campaign hub');
const demoApi = box.window.TriumphUnitDemos;
assert.ok(demoApi, 'TriumphUnitDemos loaded in campaign menu fixture');
const khoraHubDemos = findAll(shell, n => n.tagName === 'CANVAS' && (n.className || '').includes('cm-demo-canvas'));
assert.deepEqual(
  khoraHubDemos.map(c => c.getAttribute('data-demo-unit')).sort(),
  ['desert-worm', 'dune-guard', 'field-mechanic', 'redbug', 'rider-scout'],
  'Khora Prime Planet Hub mounts live combat demos for all specialist and enemy cards'
);
assert.equal(demoApi.activeCount(), 5, 'activeCount rises for Planet Hub specialist + enemy demos');
const coreMiniBtns = findAll(shell, n => (n.className || '').includes('cm-core-mini'));
assert.ok(coreMiniBtns.length >= 4, 'Shared Forces strip renders clickable buttons');
coreMiniBtns[0].click();
assert.equal(demoApi.activeCount(), 6, 'Clicking Shared Forces unit mounts inline preview demo');
coreMiniBtns[0].click();
assert.equal(demoApi.activeCount(), 5, 'Clicking same Shared Forces unit again collapses inline demo');
const khoraHubEnemyCards = findAll(shell, n => (n.className || '').includes('cm-enemy-card'));
assert.equal(khoraHubEnemyCards.length, 2, 'Khora Prime Planet Hub renders full .cm-enemy-card cards');
const khoraHubImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/troopers\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.ok(khoraHubImgs.length >= 8, 'Khora Prime Planet Hub renders specialist + shared force trooper portraits');
const khoraHubEnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(khoraHubEnemyImgs.map(i => i.getAttribute('src')).sort(), ['assets/menu/enemies/desert-worm.png', 'assets/menu/enemies/redbug.png'], 'Khora Prime Planet Hub renders full enemy card portraits');

// Verify non-Khora planet hub shows NEW ON <PLANET> specialist badges, Mk-II callouts & full enemy cards
ctrl.openPlanet('snow');
const snowHubImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/troopers\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.ok(snowHubImgs.length >= 4, 'Cryon Planet Hub renders painted trooper portraits');
const snowHubEnemyCards = findAll(shell, n => (n.className || '').includes('cm-enemy-card'));
assert.deepEqual(snowHubEnemyCards.map(c => c.getAttribute('data-enemy-id')).sort(), ['brace-beetle', 'brood-courier'], 'Cryon Planet Hub mounts full .cm-enemy-card cards');
const snowHubEnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(snowHubEnemyImgs.map(i => i.getAttribute('src')).sort(), ['assets/menu/enemies/brace-beetle.png', 'assets/menu/enemies/brood-courier.png'], 'Cryon Planet Hub renders full enemy card portraits');
const snowNewBadges = findAll(shell, n => n.className === 'cm-new-badge' && n.textContent === 'NEW ON CRYON');
assert.equal(snowNewBadges.length, 2, 'Cryon Planet Hub renders NEW ON CRYON specialist badges');
ctrl.openPlanet('khora-prime');

const m9Row = findAll(shell, n => n.datasetMissionId === '8')[0];
assert.ok(m9Row, 'Crystal Chamber row present inside Khora Prime hub');
m9Row.click();
assert.equal(ctrl.getState().selectedMissionId, '8');
const openBriefBtn = findAll(shell, n => n.datasetAction === 'open-briefing')[0];
openBriefBtn.click();
assert.equal(ctrl.getState().view, 'mission', 'Opens M9 bespoke main menu');
const keyHandlers = captureListeners.get('keydown') || [];
assert.ok(keyHandlers.length >= 1, 'Registers capture-phase keydown handler');
let stopped = false;
keyHandlers.forEach(fn => fn({ type: 'keydown', code: 'Enter', stopImmediatePropagation() { stopped = true; }, stopPropagation() {}, preventDefault() {} }));
assert.equal(stopped, true, 'Capture keydown blocks bleed-through while #campaign-shell is visible');
let escStopped = false;
keyHandlers.forEach(fn => fn({ type: 'keydown', code: 'Escape', stopImmediatePropagation() { escStopped = true; }, stopPropagation() {}, preventDefault() {} }));
assert.equal(escStopped, true, 'Escape captured while overlay open');
assert.equal(ctrl.getState().view, 'planet', 'Escape navigates Mission -> Planet Hub');
openBriefBtn.click();
assert.equal(ctrl.getState().view, 'mission');
const deployBtn = findAll(shell, n => n.datasetAction === 'deploy-mission')[0];
deployBtn.click();
assert.equal(shell.hidden, true, 'Deploying hides #campaign-shell');
let postDeployStopped = false;
keyHandlers.forEach(fn => fn({ type: 'keydown', code: 'KeyW', stopImmediatePropagation() { postDeployStopped = true; }, stopPropagation() {}, preventDefault() {} }));
assert.equal(postDeployStopped, false, 'Capture guard passes keys through cleanly after deploy hides #campaign-shell');
assert.equal(box.window.triumph.state().mission, 9, 'Deploys Mission 9 Crystal Chamber');
assert.equal(box.window.triumph.state().mode, 'playing', 'Enters tactical playing mode on deploy');

// Reopen via #open-menu button, enter Cryon (Snow) M3 Boss, deploy
openMenuBtn.click();
assert.equal(shell.hidden, false);
assert.equal(ctrl.getState().view, 'starmap');
ctrl.openMissionMenu('custom-snow-ice-teeth-m3');
assert.equal(ctrl.getState().view, 'mission');
const snowM3DemoUnits = findAll(shell, n => n.tagName === 'CANVAS' && (n.className || '').includes('cm-demo-canvas')).map(c => c.getAttribute('data-demo-unit')).sort();
assert.deepEqual(snowM3DemoUnits, ['brace-beetle', 'brood-courier', 'snow-sniper', 'winter-gunner'], 'Snow M3 Mission Briefing mounts trooper & enemy combat demos');
assert.equal(demoApi.activeCount(), 4, 'Snow M3 Mission Briefing activates 4 live demos');
const snowM3Imgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/troopers\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.ok(snowM3Imgs.some(img => img.getAttribute('src') === 'assets/menu/troopers/snow-sniper.png'), 'Mission Briefing renders Snow Sniper painted portrait');
const snowM3EnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(snowM3EnemyImgs.map(i => i.getAttribute('src')).sort(), ['assets/menu/enemies/brace-beetle.png', 'assets/menu/enemies/brood-courier.png'], 'Snow M3 Mission Briefing renders HOSTILE BUG INTEL enemy portraits');
const snowM3NewBadges = findAll(shell, n => n.className === 'cm-new-badge' && /NEW/.test(n.textContent || ''));
assert.ok(snowM3NewBadges.length >= 2, 'Mission Briefing renders NEW specialist badges');
ctrl.openMissionMenu('custom-floating-habitats-dock-chain-m2');
const floatM2Imgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/troopers\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.ok(floatM2Imgs.some(img => img.getAttribute('src') === 'assets/menu/troopers/jetpack-infantry.png'), 'Floating Habitats M2 Mission Briefing renders Jetpack Infantry portrait');
const floatM2EnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(floatM2EnemyImgs.map(i => i.getAttribute('src')).sort(), ['assets/menu/enemies/signal-moth.png', 'assets/menu/enemies/tether-hunter.png'], 'Floating Habitats M2 Mission Briefing renders HOSTILE BUG INTEL enemy portraits');
ctrl.openMissionMenu('custom-desert-beneath-dunes');
const dunesEnemyImgs = findAll(shell, n => n.tagName === 'IMG' && /^assets\/menu\/enemies\/.+\.png$/.test(n.getAttribute('src') || ''));
assert.deepEqual(dunesEnemyImgs.map(i => i.getAttribute('src')), ['assets/menu/enemies/desert-worm.png'], 'Beneath the Dunes Mission Briefing renders desert-worm portrait');

// Verify M1 Mission Briefings render full .cm-enemy-card cards via planet fallback without altering getMissionEnemies()
for (const m1Check of [
  { id: 'custom-snow-whiteout-signal', expected: ['brace-beetle', 'brood-courier'] },
  { id: 'custom-volcanic-forge-strike', expected: ['brace-beetle', 'siege-spitter'] },
  { id: 'custom-jungle-canopy-recon', expected: ['signal-moth', 'tether-hunter'] }
]) {
  assert.equal(menuData.getMissionEnemies(m1Check.id).length, 0, `${m1Check.id} keeps getMissionEnemies() empty`);
  ctrl.openMissionMenu(m1Check.id);
  const fallbackEnemyCards = findAll(shell, n => (n.className || '').includes('cm-enemy-card'));
  assert.deepEqual(fallbackEnemyCards.map(c => c.getAttribute('data-enemy-id')).sort(), m1Check.expected, `${m1Check.id} Mission Briefing renders planet fallback enemy cards`);
}

// Verify every non-stealth custom mission on every planet deploys all specialists in PLANETS[].roster
for (const planet of menuData.PLANETS) {
  const expectedSpecs = menuData.getPlanetTroopers(planet.id).specialists.map(sp => sp.id);
  for (const mid of planet.missions) {
    if (mid === 'custom-flash-silent-return' || /^\d+$/.test(mid)) continue;
    for (const diff of ['veryeasy', 'easy', 'normal', 'hard', 'veryhard']) {
      box.document.querySelector('#difficulty').value = diff;
      box.window.triumph.loadCustomMission(mid);
      const s = box.window.__fixture().state;
      for (const specId of expectedSpecs) {
        assert.ok(s.humans.some(u => u.type === specId), `${planet.id} ${mid} (${diff}) deploys specialist ${specId}`);
      }
    }
  }
}
box.document.querySelector('#difficulty').value = 'normal';

ctrl.openMissionMenu('custom-snow-ice-teeth-m3');
const deployBossBtn = findAll(shell, n => n.datasetAction === 'deploy-mission')[0];
deployBossBtn.click();
assert.equal(shell.hidden, true);
assert.equal(demoApi.activeCount(), 0, 'Deploying / closing campaign menu unmounts all live combat demos');
assert.equal(box.window.triumph.state().customId, 'custom-snow-ice-teeth-m3');
assert.equal(box.window.triumph.state().mode, 'playing');

// Verify in-game #unit-guide includes painted unit-card-art portraits for core, custom troopers & all 8 enemy bugs + live canvases
const enemyCanvasStats = new Map();
for (const eid of ['brace-beetle', 'signal-moth', 'siege-spitter', 'tether-hunter', 'brood-courier', 'echo-decoy', 'desert-worm']) {
  const c = makeElement('canvas');
  const calls = [];
  const ctx = new Proxy({}, {
    get: (o, k) => (Object.hasOwn(o, k) ? o[k] : (...args) => calls.push([k, ...args])),
    set: (o, k, v) => (calls.push(['set', k, v]), (o[k] = v), true)
  });
  c.getContext = () => ctx;
  enemyCanvasStats.set(eid, calls);
  const prevQS = box.document.querySelector;
  box.document.querySelector = id => (id === `#unit-enemy-portrait-${eid}` ? c : prevQS(id));
}
box.document.querySelector('#units').onclick();
const unitGuideHtml = box.document.querySelector('#unit-cards').innerHTML;
assert.equal(demoApi.activeCount(), 0, 'Opening #unit-guide does not auto-mount demo canvases');
for (const demoId of ['commander', 'soldier', 'commando', 'tank', 'robot', 'snow-sniper', 'jetpack-infantry', 'drone-operator', 'brace-beetle', 'desert-worm', 'redbug', 'krate-bug', 'queen']) {
  assert.ok(unitGuideHtml.includes(`class="unit-demo-btn" data-demo-unit="${demoId}"`), `In-game #unit-guide includes Watch combat demo button for ${demoId}`);
}
for (const tid of ['commander', 'soldier', 'commando', 'tank', 'robot', 'snow-sniper', 'jetpack-infantry', 'drone-operator']) {
  assert.ok(unitGuideHtml.includes(`class="unit-card-art" src="assets/menu/troopers/${tid}.png"`), `In-game #unit-guide includes painted portrait for ${tid}`);
}
for (const eid of expectedEnemyIds) {
  assert.ok(unitGuideHtml.includes(`class="unit-card-art" src="assets/menu/enemies/${eid}.png"`), `In-game #unit-guide includes painted enemy portrait for ${eid}`);
  if (eid !== 'redbug') {
    assert.ok(unitGuideHtml.includes(`id="unit-enemy-portrait-${eid}"`), `In-game #unit-guide includes #unit-enemy-portrait-${eid} canvas`);
    const calls = enemyCanvasStats.get(eid);
    assert.ok(calls.some(c => c[0] === 'fillRect' || c[0] === 'drawImage'), `In-game #unit-enemy-portrait-${eid} renders pixel art`);
  }
}
box.document.querySelector('#units-close').onclick();

// Verify interactive click-to-play demo toggle inside #unit-guide (at most 1 active, unmounted on close)
{
  const guideFix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('vm.createContext(sandbox);')[0];
  const fullPrefix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
  const setupPart = fullPrefix.slice(guideFix.length);
  const ctx2 = new Function('require', 'module', '__dirname', `
    ${guideFix}
    const createdNodes = [];
    const cardsListeners = [];
    const btnA = { className: 'unit-demo-btn', textContent: '', attrs: { 'data-demo-unit': 'commander' }, getAttribute(k){ return this.attrs[k] ?? null; }, setAttribute(k,v){ this.attrs[k] = String(v); }, closest(sel){ return sel === '.unit-demo-btn' ? this : null; } };
    const slotA = { className: 'unit-demo-slot', hidden: true, innerHTML: '', children: [], appendChild(c){ this.children.push(c); } };
    btnA.nextElementSibling = slotA;
    const btnB = { className: 'unit-demo-btn', textContent: '', attrs: { 'data-demo-unit': 'snow-sniper' }, getAttribute(k){ return this.attrs[k] ?? null; }, setAttribute(k,v){ this.attrs[k] = String(v); }, closest(sel){ return sel === '.unit-demo-btn' ? this : null; } };
    const slotB = { className: 'unit-demo-slot', hidden: true, innerHTML: '', children: [], appendChild(c){ this.children.push(c); } };
    btnB.nextElementSibling = slotB;
    elements['#unit-cards'] = {
      innerHTML: '',
      setAttribute: noop,
      addEventListener(type, fn){ if (type === 'click') cardsListeners.push(fn); },
      querySelectorAll(sel){ return sel === '.unit-demo-slot' ? [slotA, slotB] : sel === '.unit-demo-btn' ? [btnA, btnB] : []; }
    };
    elements['#unit-guide'] = {
      open: false,
      children: [elements['#unit-cards'], slotA, slotB],
      showModal(){ this.open = true; },
      close(){ this.open = false; this.onclose(); }
    };
    sandbox.document.createElement = tag => {
      const n = { tagName: tag.toUpperCase(), className: '', textContent: '', width: 288, height: 128, attrs: {}, children: [], setAttribute(k,v){ this.attrs[k]=String(v); }, appendChild(c){ this.children.push(c); }, addEventListener: noop, removeEventListener: noop, getContext: () => ctx };
      createdNodes.push(n);
      return n;
    };
    ${setupPart}
    return { sandbox, elements, cardsListeners, btnA, slotA, btnB, slotB };
  `)(require, {}, __dirname);

  ctx2.elements['#units'].onclick();
  assert.equal(ctx2.sandbox.window.TriumphUnitDemos.activeCount(), 0, '#unit-guide cold open mounts 0 demos');
  assert.equal(ctx2.cardsListeners.length, 1, '#unit-cards registers delegated click listener');
  ctx2.cardsListeners[0]({ target: ctx2.btnA });
  assert.equal(ctx2.sandbox.window.TriumphUnitDemos.activeCount(), 1, 'Clicking Watch combat demo mounts 1 demo');
  assert.equal(ctx2.slotA.hidden, false);
  assert.equal(ctx2.btnA.attrs['aria-expanded'], 'true');
  ctx2.cardsListeners[0]({ target: ctx2.btnB });
  assert.equal(ctx2.sandbox.window.TriumphUnitDemos.activeCount(), 1, 'Clicking second demo unmounts first so at most 1 plays');
  assert.equal(ctx2.slotA.hidden, true);
  assert.equal(ctx2.slotB.hidden, false);
  ctx2.elements['#units-close'].onclick();
  assert.equal(ctx2.sandbox.window.TriumphUnitDemos.activeCount(), 0, 'Closing #unit-guide unmounts active demo');
}

// 6. Verify unified Allied -> Hostile dossier order across Star-Map, Planet Hub, and Mission Briefings
{
  function assertAlliedBeforeHostile(label) {
    const pre = findAll(shell, () => true);
    const alliedSec = pre.findIndex(n => (n.className || '').includes('cm-allied-dossiers'));
    const enemySec = pre.findIndex(n => (n.className || '').includes('cm-enemy-dossiers'));
    const summaryIdx = pre.findIndex(n => (n.className || '').includes('cm-dossier-summary'));
    const overviewIdx = pre.findIndex(n => (n.className || '').includes('cm-dossier-overview'));
    assert.ok(overviewIdx >= 0, `${label}: renders unified .cm-dossier-overview`);
    assert.ok(summaryIdx > overviewIdx, `${label}: renders .cm-dossier-summary inside overview`);
    assert.ok(alliedSec > summaryIdx, `${label}: renders .cm-allied-dossiers after summary`);
    assert.ok(enemySec > alliedSec, `${label}: renders .cm-enemy-dossiers AFTER .cm-allied-dossiers`);
    const trooperIndices = pre.map((n, i) => (n.getAttribute?.('data-trooper-id') ? i : -1)).filter(i => i >= 0);
    const enemyIndices = pre.map((n, i) => (n.getAttribute?.('data-enemy-id') ? i : -1)).filter(i => i >= 0);
    assert.ok(trooperIndices.length > 0 && enemyIndices.length > 0, `${label}: has both trooper and enemy dossier cards`);
    assert.ok(Math.max(...trooperIndices) < Math.min(...enemyIndices), `${label}: ALL Allied Trooper cards precede ALL Hostile Bug cards`);
  }

  ctrl.openPlanet('khora-prime');
  assertAlliedBeforeHostile('Planet Hub Khora Prime');
  ctrl.openPlanet('snow');
  assertAlliedBeforeHostile('Planet Hub Cryon');

  for (const [mid, label] of [
    ['0', 'Briefing Khora Prime M1'],
    ['custom-snow-whiteout-signal', 'Briefing Cryon M1'],
    ['custom-snow-ice-teeth-m3', 'Briefing Cryon M3 Boss'],
    ['custom-floating-habitats-dock-chain-m2', 'Briefing Aetheris M2']
  ]) {
    ctrl.openMissionMenu(mid);
    assertAlliedBeforeHostile(label);
  }
}

// 7. Verify dynamic syncMissionSelect scopes #mission to active planet + __switch_planet__ and restores value on Star-Map switch
{
  const dynMissionSelect = makeElement('select', { value: '0' });
  const prevQS = box.document.querySelector;
  box.document.querySelector = id => (id === '#mission' ? dynMissionSelect : prevQS(id));
  const dynCtrl = menuApi.init({ disablePolling: true, startHidden: true });

  const initialGroups = dynMissionSelect.children.filter(c => c.tagName === 'OPTGROUP');
  assert.equal(initialGroups.length, 2, 'Dynamic #mission has 2 optgroups (active planet + Switch planet)');
  assert.equal(initialGroups[0].label, 'Khora Prime · Original Campaign + Desert');
  const khoraOpts = initialGroups[0].children.map(o => o.value);
  assert.deepEqual(khoraOpts, [...menuData.getPlanet('khora-prime').missions], 'Khora Prime #mission contains ONLY Khora Prime missions');
  assert.equal(initialGroups[1].children[0].value, '__switch_planet__');
  assert.equal(dynMissionSelect.value, '0');
  assert.ok(openMenuBtn.title.includes('Khora Prime'), '#open-menu title includes active planet name');

  // Switch to Cryon mission via loadCustomMission -> game.js triggers syncMissionSelect
  box.window.triumph.loadCustomMission('custom-snow-ice-teeth-m3');
  const cryonGroups = dynMissionSelect.children.filter(c => c.tagName === 'OPTGROUP');
  assert.equal(cryonGroups.length, 2);
  assert.equal(cryonGroups[0].label, 'Cryon · Snow');
  assert.deepEqual(cryonGroups[0].children.map(o => o.value), [...menuData.getPlanet('snow').missions], 'Cryon #mission contains ONLY Cryon missions');
  assert.equal(dynMissionSelect.value, 'custom-snow-ice-teeth-m3');
  assert.ok(openMenuBtn.title.includes('Cryon'), '#open-menu title updates to Cryon');

  // Selecting __switch_planet__ restores active mission value and opens Star-Map
  shell.hidden = true;
  dynMissionSelect.value = '__switch_planet__';
  dynMissionSelect.dispatchEvent({ type: 'change', target: dynMissionSelect });
  assert.equal(dynMissionSelect.value, 'custom-snow-ice-teeth-m3', 'Selecting __switch_planet__ restores active mission value');
  assert.equal(shell.hidden, false, 'Selecting __switch_planet__ opens campaign shell');
  assert.equal(dynCtrl.getState().view, 'starmap', 'Selecting __switch_planet__ opens Star-Map view');

  box.document.querySelector = prevQS;
}

// 8. Verify #26 top .cm-primary-bar above dossiers, #59 controls-before-descriptions/dossiers DOM order, #56 original briefing music & #27 Victory Modal
{
  ctrl.openStarMap();
  const preStar = findAll(shell, () => true);
  const starBar = preStar.findIndex(n => (n.className || '').includes('cm-primary-bar'));
  const starQuick = preStar.findIndex(n => (n.className || '').includes('cm-quick-strip'));
  const starCanvas = preStar.findIndex(n => (n.className || '').includes('cm-starmap-canvas'));
  const starGrid = preStar.findIndex(n => (n.className || '').includes('cm-starmap-grid'));
  const starIntel = preStar.findIndex(n => (n.className || '').includes('cm-intel-panel'));
  const starDesc = preStar.findIndex(n => (n.className || '').includes('cm-desc'));
  const starSpec = preStar.findIndex(n => (n.className || '').includes('cm-starmap-specialists'));
  const starEnemies = preStar.findIndex(n => (n.className || '').includes('cm-starmap-enemies'));
  const starChips = preStar.map((n, i) => ((n.className || '').includes('cm-chip') ? i : -1)).filter(i => i >= 0);
  assert.ok(starBar >= 0 && starQuick > starBar, '#59: Star-Map .cm-quick-strip follows .cm-primary-bar');
  assert.equal(starChips.length, 14, '#59: Star-Map .cm-quick-strip renders all 14 planet selector chips');
  assert.ok(
    starQuick < starGrid && starQuick < starCanvas && starQuick < starIntel && starQuick < starDesc && starQuick < starSpec && starQuick < starEnemies,
    '#59: Star-Map .cm-primary-bar and .cm-quick-strip appear BEFORE canvas, intel panel, description, specialists, and enemy cards'
  );
  assert.ok(
    Math.max(...starChips) < starCanvas && Math.max(...starChips) < starIntel && Math.max(...starChips) < starDesc,
    '#59: ALL Star-Map planet chips appear BEFORE canvas, intel panel, and description'
  );

  for (const pid of ['khora-prime', 'snow']) {
    ctrl.openPlanet(pid);
    const prePlanet = findAll(shell, () => true);
    const planetBar = prePlanet.findIndex(n => (n.className || '').includes('cm-primary-bar'));
    const planetTrack = prePlanet.findIndex(n => (n.className || '').includes('cm-hub-track'));
    const planetHero = prePlanet.findIndex(n => (n.className || '').includes('cm-hub-hero'));
    const planetDesc = prePlanet.findIndex(n => (n.className || '').includes('cm-desc'));
    const planetOverview = prePlanet.findIndex(n => (n.className || '').includes('cm-dossier-overview'));
    const backBtnIdx = prePlanet.findIndex(n => n.tagName === 'BUTTON' && n.textContent === '← BACK TO PLANETS');
    const briefCtaIdx = prePlanet.findIndex(n => n.datasetAction === 'open-briefing');
    const missionRows = prePlanet.map((n, i) => ((n.className || '').includes('cm-mission-row') ? i : -1)).filter(i => i >= 0);
    const footerNodes = prePlanet.filter(n => (n.className || '').includes('cm-footer'));
    assert.equal(footerNodes.length, 0, `#59: Planet Hub (${pid}) removes bottom .cm-footer`);
    assert.ok(planetBar >= 0 && backBtnIdx > planetBar && briefCtaIdx > planetBar, `#59: Planet Hub (${pid}) keeps ← BACK TO PLANETS and open-briefing inside .cm-primary-bar`);
    assert.ok(planetTrack > planetBar && planetTrack < planetHero, `#59: Planet Hub (${pid}) places .cm-hub-track mission list BEFORE .cm-hub-hero`);
    assert.ok(missionRows.length >= 3, `#59: Planet Hub (${pid}) renders mission selection rows`);
    assert.ok(
      backBtnIdx < planetDesc && briefCtaIdx < planetDesc && Math.max(...missionRows) < planetDesc &&
      planetDesc < planetOverview,
      `#59: Planet Hub (${pid}) places ALL navigation & mission buttons BEFORE .cm-desc and .cm-dossier-overview`
    );
    const buttonsAfterOverview = prePlanet.slice(planetOverview).filter(n => n.tagName === 'BUTTON' && !(n.className || '').includes('cm-core-mini'));
    assert.equal(buttonsAfterOverview.length, 0, `#59: Planet Hub (${pid}) has no navigation/action buttons after .cm-dossier-overview`);
  }

  for (const [mid, planetLabel] of [['0', 'KHORA PRIME'], ['custom-snow-ice-teeth-m3', 'CRYON']]) {
    ctrl.openMissionMenu(mid);
    const preBrief = findAll(shell, () => true);
    const briefBar = preBrief.findIndex(n => (n.className || '').includes('cm-primary-bar'));
    const briefStrip = preBrief.findIndex(n => (n.className || '').includes('cm-brief-strip'));
    const briefOverview = preBrief.findIndex(n => (n.className || '').includes('cm-dossier-overview'));
    const descIndices = preBrief.map((n, i) => ((n.className || '').includes('cm-desc') ? i : -1)).filter(i => i >= 0);
    const backMissionsIdx = preBrief.findIndex(n => n.tagName === 'BUTTON' && n.textContent === `← ${planetLabel} MISSIONS`);
    const starMapNavIdx = preBrief.findIndex(n => n.tagName === 'BUTTON' && n.textContent === 'STAR-MAP');
    const deployCtaIdx = preBrief.findIndex(n => n.datasetAction === 'deploy-mission');
    const footerNodes = preBrief.filter(n => (n.className || '').includes('cm-footer'));
    assert.equal(footerNodes.length, 0, `#59: Mission Briefing (${mid}) removes bottom .cm-footer`);
    assert.ok(
      briefBar >= 0 && backMissionsIdx > briefBar && starMapNavIdx > briefBar && deployCtaIdx > briefBar,
      `#59: Mission Briefing (${mid}) places ← ${planetLabel} MISSIONS, STAR-MAP, and deploy-mission inside .cm-primary-bar`
    );
    const maxNavIdx = Math.max(backMissionsIdx, starMapNavIdx, deployCtaIdx);
    assert.ok(maxNavIdx < briefStrip && maxNavIdx < briefOverview, `#59: Mission Briefing (${mid}) nav & deploy buttons appear BEFORE .cm-brief-strip and .cm-dossier-overview`);
    for (const dIdx of descIndices) {
      assert.ok(maxNavIdx < dIdx, `#59: Mission Briefing (${mid}) nav & deploy buttons appear BEFORE .cm-desc`);
    }
    const buttonsAfterOverview = preBrief.slice(briefOverview).filter(n => n.tagName === 'BUTTON' && !(n.className || '').includes('cm-core-mini'));
    assert.equal(buttonsAfterOverview.length, 0, `#59: Mission Briefing (${mid}) has no navigation/action buttons after .cm-dossier-overview`);
  }

  // #56: Original mission briefing preview uses TriumphMusic.getMissionTrackKey instead of hardcoding 'title'
  {
    const prevMusic = box.window.TriumphMusic;
    const calls = [];
    const selected = [];
    box.window.TriumphMusic = {
      unlock() {},
      getMissionTrackKey(arg) {
        calls.push(arg);
        return arg.id === '0' ? 0 : 13;
      },
      select(track) {
        selected.push(track);
      }
    };
    ctrl.openMissionMenu('0');
    ctrl.openMissionMenu('8');
    box.window.TriumphMusic = prevMusic;
    assert.deepEqual(
      calls.map(c => ({ id: c.id, kind: c.kind, hasBaseIdx: typeof c.baseMapIndex === 'number' })),
      [
        { id: '0', kind: 'original', hasBaseIdx: true },
        { id: '8', kind: 'original', hasBaseIdx: true }
      ],
      '#56: Original mission briefing passes { id, kind: "original", baseMapIndex } to TriumphMusic.getMissionTrackKey'
    );
    assert.deepEqual(selected, [0, 13], '#56: Original mission briefing selects resolved track handle (preserving 0)');
  }

  assert.equal(menuData.getNextMissionId('0'), '1', 'M1 next mission is M2 (1)');
  assert.equal(menuData.getNextMissionId('8'), null, 'M9 Crystal Chamber (8) is finale (null)');
  assert.equal(menuData.getNextMissionId('custom-volcanic-forge-strike'), 'custom-volcanic-fissure-bridges-m2', 'Ignis M1 leads to M2');
  assert.equal(menuData.getNextMissionId('custom-volcanic-quarry-trident-m3'), null, 'Ignis M3 Boss is planet finale (null)');

  const victoryModalEl = makeElement('dialog');
  const prevQS3 = box.document.querySelector;
  box.document.querySelector = id => (id === '#victory-modal' ? victoryModalEl : prevQS3(id));
  const vCtrl = menuApi.init({ disablePolling: true, startHidden: true });

  // Early campaign victory -> Next Mission + Replay Current Mission
  box.window.triumph.loadMission(1);
  vCtrl.onMissionVictory({ missionId: '0', merits: 150, kills: 12, army: 10 });
  assert.equal(victoryModalEl.open, true, '#27: Early victory opens #victory-modal');
  const vBtnsEarly = findAll(victoryModalEl, n => n.tagName === 'BUTTON');
  assert.ok(vBtnsEarly.some(b => b.datasetAction === 'victory-next' && b.textContent === 'Next Mission'), '#27: Shows Next Mission on early mission');
  const replayBtn = vBtnsEarly.find(b => b.datasetAction === 'victory-replay' && b.textContent === 'Replay Current Mission');
  assert.ok(replayBtn, '#27: Shows Replay Current Mission');

  const completedBeforeReplay = [...vCtrl.getState().completed];
  replayBtn.click();
  assert.equal(victoryModalEl.open, false, '#27: Replay closes victory modal');
  assert.equal(box.window.triumph.state().mission, 1, '#27: Replay restarts same mission');
  assert.deepEqual([...vCtrl.getState().completed], completedBeforeReplay, '#27: Replay does not change campaign progress');

  // Re-open early victory and click Next Mission -> advances to mission 2
  vCtrl.onMissionVictory({ missionId: '0', merits: 150, kills: 12, army: 10 });
  const nextBtn = findAll(victoryModalEl, n => n.datasetAction === 'victory-next')[0];
  nextBtn.click();
  assert.equal(victoryModalEl.open, false, '#27: Next Mission closes victory modal');
  assert.equal(box.window.triumph.state().mission, 2, '#27: Next Mission loads mission 2');

  // Finale victory -> Return to Star Map instead of Next Mission
  box.window.triumph.loadMission(9);
  vCtrl.onMissionVictory({ missionId: '8', merits: 500, kills: 40, army: 14 });
  assert.equal(victoryModalEl.open, true, '#27: Finale victory opens #victory-modal');
  const vBtnsFinale = findAll(victoryModalEl, n => n.tagName === 'BUTTON');
  assert.ok(!vBtnsFinale.some(b => b.datasetAction === 'victory-next'), '#27: Finale hides Next Mission');
  const starMapBtn = vBtnsFinale.find(b => b.datasetAction === 'victory-starmap' && b.textContent === 'Return to Star Map');
  assert.ok(starMapBtn, '#27: Finale shows Return to Star Map');
  assert.ok(vBtnsFinale.some(b => b.datasetAction === 'victory-replay'), '#27: Finale retains Replay Current Mission');
  starMapBtn.click();
  assert.equal(victoryModalEl.open, false);
  assert.equal(shell.hidden, false);
  assert.equal(vCtrl.getState().view, 'starmap', '#27: Return to Star Map opens Star-Map');
  assert.equal(vCtrl.onMissionVictory({ missionId: '8', merits: 500, kills: 40, army: 14 }), false, '#48: onMissionVictory with dismissed victory token does not reopen modal');
  assert.equal(victoryModalEl.open, false, '#48: #victory-modal stays closed after Return to Star Map');

  // #48: Poller + Return to Star Map + replay reset
  const pollers = [];
  const origSetInterval = box.window.setInterval;
  box.window.setInterval = (fn, ms) => {
    pollers.push({ fn, ms });
    return pollers.length;
  };
  const pollCtrl = menuApi.init({ startHidden: true });
  assert.equal(pollers.length, 1, '#48: registers 600ms victory poller');
  box.window.triumph.loadMission(9);
  const stVictory = box.window.__fixture().state;
  stVictory.mode = 'victory';
  stVictory.merits = 500;
  shell.hidden = true;
  pollers[0].fn();
  assert.equal(victoryModalEl.open, true, '#48: poller opens victory modal when st.mode === victory and shell is hidden');
  const starMapBtn48 = findAll(victoryModalEl, n => n.datasetAction === 'victory-starmap')[0];
  assert.ok(starMapBtn48, '#48: finale shows Return to Star Map');
  starMapBtn48.click();
  assert.equal(victoryModalEl.open, false, '#48: Return to Star Map closes #victory-modal');
  assert.equal(shell.hidden, false, '#48: Return to Star Map opens Star-Map');
  assert.equal(pollCtrl.getState().view, 'starmap', '#48: Star-Map view active');
  pollers[0].fn();
  assert.equal(victoryModalEl.open, false, '#48: polling tick while Star-Map open does not reopen #victory-modal');
  assert.equal(pollCtrl.onMissionVictory({ missionId: '8', merits: 500, kills: 40, army: 14 }), false, '#48: onMissionVictory with same dismissed victory token returns false');
  shell.hidden = true;
  pollers[0].fn();
  assert.equal(victoryModalEl.open, false, '#48: returning to battle after dismissing victory does not reopen #victory-modal for same token');

  pollCtrl.replayMission('8');
  assert.equal(box.window.triumph.state().mode, 'playing', '#48: replay resets mode to playing');
  pollers[0].fn();
  const stReplayVictory = box.window.__fixture().state;
  stReplayVictory.mode = 'victory';
  stReplayVictory.merits = 500;
  shell.hidden = true;
  pollers[0].fn();
  assert.equal(victoryModalEl.open, true, '#48: new victory after replay reopens #victory-modal');
  pollCtrl.closeVictoryModal();
  box.window.setInterval = origSetInterval;

  // Planet boss finale (Ignis M3)
  box.window.triumph.loadCustomMission('custom-volcanic-quarry-trident-m3');
  vCtrl.onMissionVictory({ missionId: 'custom-volcanic-quarry-trident-m3', merits: 300, kills: 20, army: 8 });
  const bossBtns = findAll(victoryModalEl, n => n.tagName === 'BUTTON');
  assert.ok(bossBtns.some(b => b.datasetAction === 'victory-starmap'), '#27: Planet boss finale shows Return to Star Map');
  vCtrl.closeVictoryModal();

  // Defeat keeps #victory-modal closed
  box.window.triumph.loadMission(1);
  if (box.window.triumph.state().paused) box.document.querySelector('#pause').onclick();
  const stDefeat = box.window.__fixture().state;
  stDefeat.mode = 'playing';
  stDefeat.humans = [];
  stDefeat.reinforcements = [];
  stDefeat.drops = [];
  box.window.__fixture().update(0.02);
  assert.equal(stDefeat.mode, 'defeat', 'Defeat state reached');
  assert.equal(victoryModalEl.open, false, '#27: Defeat never opens victory modal');

  box.document.querySelector = prevQS3;
}

console.log('Passed Concept A Orbital Star-Map, #26 top CTAs, #27 victory modal flow, Khora Prime hub, 14 planet + 13 boss + 35 trooper + 8 enemy PNGs, 55/55 per-mission themes, planet-scoped #mission selector, unified Allied->Hostile dossier order, live radar & deployment transitions.');
