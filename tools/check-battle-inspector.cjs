'use strict';
if (require.main === module) process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const fixturePrefix = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const commands = [];
const patchedPrefix = fixturePrefix
  .replace(
    "const ctx=new Proxy({}, {get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});",
    "const ctx=new Proxy({}, {get:(o,k)=>Object.hasOwn(o,k)?o[k]:(...args)=>commands.push([k,...args]),set:(o,k,v)=>(commands.push(['set',k,v]),o[k]=v,true)});"
  )
  .replace(
    'window.__fixture=()=>({state:s,',
    'window.__fixture=()=>({draw,inputState,state:s,'
  );

const box = new Function('require', 'module', '__dirname', 'commands', patchedPrefix + '\nreturn {sandbox,handlers,canvasHandlers,elements};')(
  require, {}, __dirname, commands
);

const { sandbox, canvasHandlers, elements } = box;
// Add a real #unit-inspector mock node with attributes/hidden/innerHTML.
const inspectorAttrs = new Map();
const inspectorEl = {
  hidden: true,
  innerHTML: '',
  setAttribute(k, v) { inspectorAttrs.set(k, String(v)); },
  getAttribute(k) { return inspectorAttrs.get(k) ?? null; },
  removeAttribute(k) { inspectorAttrs.delete(k); }
};
const emptyEl = { hidden: false };
const rosterEl = {
  hidden: true,
  innerHTML: '',
  onclick: null,
  clickType(type) {
    this.onclick?.({ target: { closest: () => ({ getAttribute: () => type }) } });
  }
};
const origQS = sandbox.document.querySelector;
sandbox.document.querySelector = id => (id === '#unit-inspector' ? inspectorEl : id === '#unit-inspector-empty' ? emptyEl : id === '#unit-roster' ? rosterEl : origQS(id));

const html = fs.readFileSync('index.html', 'utf8');
assert(html.includes('<div class="battle-stage">'), 'index.html wraps battlefield, nav rail, and right rail in .battle-stage');
assert(html.includes('<aside class="battle-nav-rail"'), 'index.html places campaign nav on left .battle-nav-rail');
assert(html.includes('<div class="battle-right-rail">'), 'index.html uses right .battle-right-rail');
assert(html.includes('<aside class="inspector-dock"'), 'index.html defines .inspector-dock beside battlefield');
assert(html.includes('id="unit-roster"'), 'index.html defines #unit-roster inside Unit Intel');
assert(html.includes('id="unit-inspector-empty"'), 'index.html defines #unit-inspector-empty');
assert(!html.includes('id="special-ability"'), '#35: standalone #special-ability button removed from index.html');
assert(!html.includes('id="place-charge"'), '#37: manual #place-charge button removed from index.html');
assert(!html.split('<nav class="command-panel"')[1].split('</nav>')[0].includes('id="unit-inspector"'), 'index.html removes #unit-inspector from .command-panel');

// Load campaign-menu-data.js just like index.html does so dossiers/portraits resolve.
vm.runInContext(fs.readFileSync('src/campaign-menu-data.js', 'utf8'), sandbox);

const api = sandbox.window.triumph;
let timestamp = 0;
function clickCanvas(x, y, shiftKey = false) {
  timestamp += 100;
  canvasHandlers.pointerdown({ clientX: 100 + x / 2, clientY: 50 + y / 2, button: 0, shiftKey, pointerId: 1, timeStamp: timestamp, preventDefault() {} });
  timestamp += 50;
  canvasHandlers.pointerup({ clientX: 100 + x / 2, clientY: 50 + y / 2, button: 0, shiftKey, pointerId: 1, timeStamp: timestamp, preventDefault() {} });
}
function dragCanvas(x1, y1, x2, y2) {
  timestamp += 100;
  canvasHandlers.pointerdown({ clientX: 100 + x1 / 2, clientY: 50 + y1 / 2, button: 0, shiftKey: false, pointerId: 1, timeStamp: timestamp, preventDefault() {} });
  timestamp += 50;
  canvasHandlers.pointermove({ clientX: 100 + x2 / 2, clientY: 50 + y2 / 2, button: 0, shiftKey: false, pointerId: 1, timeStamp: timestamp, preventDefault() {} });
  timestamp += 50;
  canvasHandlers.pointerup({ clientX: 100 + x2 / 2, clientY: 50 + y2 / 2, button: 0, shiftKey: false, pointerId: 1, timeStamp: timestamp, preventDefault() {} });
}
function tickFrame() {
  sandbox.nextFrame(timestamp + 16);
}

// 1. Briefing hides inspector and shows empty prompt.
api.loadCustomMission('custom-maritime-twin-basins-m3');
tickFrame();
assert.equal(inspectorEl.hidden, true, 'Inspector stays hidden during briefing');
assert.equal(emptyEl.hidden, false, 'Empty prompt stays visible during briefing');

// Enter playing mode (tactical pause).
elements['#start'].onclick();
let f = sandbox.window.__fixture();
const s = f.state;
assert.equal(s.mode, 'playing');

// Clear obstacles/entities into controlled coordinates for deterministic click verification.
s.mask = null;
s.rocks = [];
s.doors = [];
s.props = [];
s.cannons = [];
s.pickups = [];
s.flowers = [];

const commanders = s.humans.filter(h => h.type === 'commander');
for (const c of commanders) { c.x = 40; c.y = 40; c.alive = true; c.hp = 1; }
const cmd = commanders[0];
cmd.x = 120; cmd.y = 140; cmd.grenades = 3;

const soldier = { x: 200, y: 200, team: 'human', type: 'soldier', alive: true, hp: 1, maxHp: 1, order: 0 };
const shieldTrooper = { x: 260, y: 200, team: 'human', type: 'shield-trooper', alive: true, hp: 2, maxHp: 2, order: 0, shield: { hp: 3, brokenUntil: 0, lastHit: null } };
const snowSniper = { x: 320, y: 200, team: 'human', type: 'snow-sniper', alive: true, hp: 2, maxHp: 2, order: 0, veteran: true, ability: { id: 'piercing-cryo-rail', name: 'Piercing Cryo-Rail', cooldown: 6, readyAt: 0 } };
const combatDrone = { x: 380, y: 200, team: 'human', type: 'combat-drone', alive: true, hp: 2, maxHp: 2, order: 0 };
const damagedTank = { x: 430, y: 200, team: 'human', type: 'tank', alive: true, hp: 4, maxHp: 8, order: 0 };
const damagedRobot = { x: 200, y: 310, team: 'human', type: 'robot', alive: true, hp: 5, maxHp: 7, order: 0 };
const damagedHeavy = { x: 260, y: 310, team: 'human', type: 'heavy-trooper', alive: true, hp: 3, maxHp: 4, order: 0 };
const damagedRiveter = { x: 320, y: 310, team: 'human', type: 'heavy-riveter', alive: true, hp: 2, maxHp: 3, order: 0 };
const damagedBreacher = { x: 380, y: 310, team: 'human', type: 'breacher', alive: true, hp: 2, maxHp: 3, order: 0 };
s.humans = [...commanders, soldier, shieldTrooper, snowSniper, combatDrone, damagedTank, damagedRobot, damagedHeavy, damagedRiveter, damagedBreacher];

const krateBug = { x: 500, y: 260, team: 'alien', type: 'soldier', alive: true, hp: 4 };
const siegeSpitter = sandbox.window.TriumphCustomEnemies.create('siege-spitter', 580, 260);
const boss = sandbox.window.TriumphPlanetBosses.create('abyssal-leviathan', 680, 260);
s.aliens = [krateBug, siegeSpitter, boss];
const nest = { x: 780, y: 260, hp: 30 };
s.nests = [nest];

// Click friendly soldier
clickCanvas(200, 200);
assert.equal(f.inputState.inspected, soldier);
assert.equal(inspectorEl.hidden, false);
assert.equal(emptyEl.hidden, true);
assert.equal(inspectorEl.getAttribute('data-kind'), 'ally');
assert(inspectorEl.innerHTML.includes('Soldier'));
assert(inspectorEl.innerHTML.includes('HP 1<'), '#53: Ordinary 1-HP friendly soldier shows only current HP');
assert(!inspectorEl.innerHTML.includes('HP 1/1'), '#53: Friendly soldier must not show HP 1/1');
assert(inspectorEl.innerHTML.includes('assets/menu/troopers/soldier.png'));

// Click Shield Trooper -> shows SH 3/4, portrait, and current-only HP (#53)
clickCanvas(260, 200);
assert.equal(f.inputState.inspected, shieldTrooper);
assert(inspectorEl.innerHTML.includes('Shield Trooper'));
assert(inspectorEl.innerHTML.includes('HP 2'));
assert(!inspectorEl.innerHTML.includes('HP 2/2'), '#53: Multi-HP ally shows only current HP');
assert(inspectorEl.innerHTML.includes('SH 3/4'));
assert(inspectorEl.innerHTML.includes('assets/menu/troopers/shield-trooper.png'));

// Click Veteran Snow Sniper -> shows Mk-II readiness
clickCanvas(320, 200);
assert.equal(f.inputState.inspected, snowSniper);
assert(inspectorEl.innerHTML.includes('Snow Sniper'));
assert(inspectorEl.innerHTML.includes('MK-II Piercing Cryo-Rail: READY'));
assert(inspectorEl.innerHTML.includes('assets/menu/troopers/snow-sniper.png'));

// Click Combat Drone -> unselectable via drag, inspectable via direct click, has dedicated portrait (#52/#53)
clickCanvas(380, 200);
assert.equal(f.inputState.inspected, combatDrone);
assert(inspectorEl.innerHTML.includes('Combat Drone'));
assert(inspectorEl.innerHTML.includes('HP 2'));
assert(!inspectorEl.innerHTML.includes('HP 2/2'));
assert(inspectorEl.innerHTML.includes('assets/menu/troopers/combat-drone.png'), '#52: Combat Drone has dedicated portrait');

// Click damaged Tank (7 HP out of 8, then 4 HP, then 1 HP) -> shows only current HP, never cur/max (#53)
damagedTank.hp = 7;
clickCanvas(430, 200);
assert.equal(f.inputState.inspected, damagedTank);
assert(inspectorEl.innerHTML.includes('Tank'));
assert(inspectorEl.innerHTML.includes('HP 7<'));
assert(!inspectorEl.innerHTML.includes('7/8'), '#53: Damaged tank shows only current HP 7');

damagedTank.hp = 4;
tickFrame();
assert(inspectorEl.innerHTML.includes('HP 4<'));
assert(!inspectorEl.innerHTML.includes('4/8'), '#53: Damaged tank shows only current HP 4');

damagedTank.hp = 1;
tickFrame();
assert(inspectorEl.innerHTML.includes('HP 1<'));
assert(!inspectorEl.innerHTML.includes('1/8') && !inspectorEl.innerHTML.includes('1/1'), '#53: Critically damaged tank shows only HP 1');

// Click damaged multi-HP specialist (Shield Trooper at 1 HP) -> shows HP 1 only
shieldTrooper.hp = 1;
clickCanvas(260, 200);
assert(inspectorEl.innerHTML.includes('HP 1<'));
assert(!inspectorEl.innerHTML.includes('1/2') && !inspectorEl.innerHTML.includes('1/1'), '#53: Damaged multi-HP specialist shows only HP 1');
assert(inspectorEl.innerHTML.includes('SH 3/4'), '#53: Shield capacity pill stays intact');
shieldTrooper.hp = 2;

// Verify damaged Robot (5/7), Heavy Trooper (3/4), Heavy Riveter (2/3), and Breacher (2/3) show current HP only (#53)
for (const [unitObj, ux, uy, label, cur, max] of [
  [damagedRobot, 200, 310, 'Robot', 5, 7],
  [damagedHeavy, 260, 310, 'Heavy Trooper', 3, 4],
  [damagedRiveter, 320, 310, 'Heavy Riveter', 2, 3],
  [damagedBreacher, 380, 310, 'Breacher', 2, 3]
]) {
  clickCanvas(ux, uy);
  assert.equal(f.inputState.inspected, unitObj, `#53: Click inspects ${label}`);
  assert(inspectorEl.innerHTML.includes(`HP ${cur}<`), `#53: Damaged ${label} displays HP ${cur}`);
  assert(!inspectorEl.innerHTML.includes(`${cur}/${max}`), `#53: Damaged ${label} omits ${cur}/${max}`);
  assert.equal(unitObj.maxHp, max, `#53: ${label} maxHp remains unchanged`);
}

// Clicking #unit-roster chip for a damaged Tank routes to live current-only HP readout (#53)
damagedTank.hp = 7;
f.inputState.selection.clear();
f.inputState.inspected = null;
tickFrame();
rosterEl.clickType('tank');
tickFrame();
assert(inspectorEl.innerHTML.includes('Tank'), '#53: Roster chip inspects Tank');
assert(inspectorEl.innerHTML.includes('HP 7<'), '#53: Roster chip for live damaged Tank shows HP 7 only');
assert(!inspectorEl.innerHTML.includes('7/8'), '#53: Roster chip for live damaged Tank omits 7/8');
assert.equal(damagedTank.maxHp, 8, '#53: Tank maxHp remains 8');
rosterEl.clickType('tank'); // toggle off roster inspection before subsequent canvas tests
damagedTank.hp = 4;

// Click Commander directly on canvas
clickCanvas(120, 140);
assert.equal(f.inputState.inspected, cmd);
assert(inspectorEl.innerHTML.includes('Commander P' + cmd.id));
assert(inspectorEl.innerHTML.includes('GRENADES 3'));
assert(inspectorEl.innerHTML.includes('assets/menu/troopers/commander.png'));

// Click Krate bug
clickCanvas(500, 260);
assert.equal(f.inputState.inspected, krateBug);
assert.equal(inspectorEl.getAttribute('data-kind'), 'enemy');
assert(inspectorEl.innerHTML.includes('Krate Bug'));
assert(inspectorEl.innerHTML.includes('HP 4'));

// Click custom enemy (Siege Spitter)
clickCanvas(580, 260);
assert.equal(f.inputState.inspected, siegeSpitter);
assert.equal(inspectorEl.getAttribute('data-kind'), 'enemy');
assert(inspectorEl.innerHTML.includes('Siege Spitter'));
assert(inspectorEl.innerHTML.includes('HP 6/6'));
assert(inspectorEl.innerHTML.includes('assets/menu/enemies/siege-spitter.png'));
assert(inspectorEl.innerHTML.includes('2.0 s'));

// Click Planet Boss using widened 26px radius (24px offset from center!)
clickCanvas(680 + 24, 260);
assert.equal(f.inputState.inspected, boss, 'Boss widened 26px click radius must match at 24px offset');
assert.equal(inspectorEl.getAttribute('data-kind'), 'boss');
assert(inspectorEl.innerHTML.includes('Abyssal Leviathan'));
assert(inspectorEl.innerHTML.includes('assets/menu/bosses/abyssal-leviathan.png'));
assert(inspectorEl.innerHTML.includes('Suppressor Mk-II'));

// Click Nest
clickCanvas(780, 260);
assert.equal(f.inputState.inspected, nest);
assert.equal(inspectorEl.getAttribute('data-kind'), 'enemy');
assert(inspectorEl.innerHTML.includes('Krate Nest'));
assert(inspectorEl.innerHTML.includes('HP 30'));

// Click empty ground -> clears inspected, hides #unit-inspector and shows empty prompt
clickCanvas(900, 600);
assert.equal(f.inputState.inspected, null);
assert.equal(inspectorEl.hidden, true);
assert.equal(emptyEl.hidden, false);

// Multi-unit drag selection -> shows squad composition summary
dragCanvas(180, 170, 340, 230);
tickFrame();
assert.equal(inspectorEl.hidden, false);
assert.equal(emptyEl.hidden, true);
assert(inspectorEl.innerHTML.includes('SQUAD (3):'), 'Multi-unit selection renders squad composition');
assert(inspectorEl.innerHTML.includes('Soldier') && inspectorEl.innerHTML.includes('Shield Trooper') && inspectorEl.innerHTML.includes('Snow Sniper'));

// Commander mouse-mode click on enemy inspects enemy while acting
elements['#cmd-1'].onclick();
assert.equal(f.inputState.inspected, cmd);
clickCanvas(580, 260);
assert.equal(f.inputState.inspected, siegeSpitter, 'Commander mode click on enemy inspects enemy');

// draw() executes cleanly without drawing on-canvas inspection rings or floating HP labels.
for (const [label, target] of [
  ['friendly', shieldTrooper],
  ['enemy', siegeSpitter],
  ['boss', boss],
  ['nest', nest]
]) {
  f.inputState.inspected = target;
  commands.length = 0;
  f.draw();
  assert(!commands.some(c => c[0] === 'fillText' && String(c[1]).includes('HP ')), 'draw() must NOT draw floating HP label for ' + label);
  assert(!commands.some(c => c[0] === 'set' && c[1] === 'strokeStyle' && ['#6ee7ff', '#ffaa44', '#ff6e6e'].includes(c[2])), 'draw() must NOT draw inspection ring for ' + label);
}

// Dead/removed inspected unit is skipped cleanly by draw(), hides inspector, and shows empty prompt.
boss.hp = 0;
boss.alive = false;
f.inputState.inspected = boss;
f.inputState.selection.clear();
f.inputState.activeCommander = null;
f.inputState.mouseMode = 'troops';
commands.length = 0;
f.draw();
tickFrame();
assert.equal(inspectorEl.hidden, true, 'Dead inspected unit hides inspector');
assert.equal(emptyEl.hidden, false, 'Dead inspected unit restores empty prompt');
assert(!commands.some(c => c[0] === 'fillText' && String(c[1]).includes('ABYSSAL LEVIATHAN')), 'Dead inspected unit skips pill draw');

// Destroyed powerTurret clears Unit Intel & inputState.inspected immediately (#62)
{
  const turret = { key: 'test-turret', x: 320, y: 420, hp: 14, maxHp: 14, alive: true, destroyed: false, active: true, team: 'human', isPowerTurret: true };
  s.powerTurrets = [turret];
  clickCanvas(320, 420);
  assert.equal(f.inputState.inspected, turret, '#62: Clicking active plasma turret inspects it');
  assert(inspectorEl.innerHTML.includes('Plasma Turret'), '#62: Inspector shows Plasma Turret');
  assert(inspectorEl.innerHTML.includes('HP 14<') && !inspectorEl.innerHTML.includes('14/14'), '#53/#62: Plasma Turret shows current HP only');
  sandbox.window.TriumphMapElements.damageTurret(s, turret, 14);
  tickFrame();
  assert.equal(f.inputState.inspected, null, '#62: Destroyed inspected turret is cleared from inputState.inspected');
  assert.equal(inspectorEl.hidden, true, '#62: Destroyed inspected turret hides Unit Intel');
  assert.equal(emptyEl.hidden, false, '#62: Empty prompt returns after inspected turret is destroyed');
  s.powerTurrets = [];
}

// loadMission / reset clears inspected.
f.inputState.inspected = soldier;
api.loadMission(1);
assert.equal(sandbox.window.__fixture().inputState.inspected, null, 'loadMission resets inputState.inspected');
tickFrame();
assert.equal(inspectorEl.hidden, true, 'Briefing after loadMission keeps inspector hidden');
assert.equal(emptyEl.hidden, false, 'Briefing after loadMission keeps empty prompt visible');

// #36: #unit-roster displays every collected soldier type (including 0-count fallen/undeployed types) and inspects without issuing orders.
{
  api.loadCustomMission('custom-snow-whiteout-signal');
  const fsState = sandbox.window.__fixture();
  const sRoster = fsState.state;
  sRoster.mode = 'playing';
  const sniper = sRoster.humans.find(h => h.type === 'snow-sniper');
  const gunner = sRoster.humans.find(h => h.type === 'winter-gunner');
  assert(sniper && gunner, 'Mission starts with snow-sniper and winter-gunner');
  sRoster.collectedTroopTypes = [...new Set([...(sRoster.collectedTroopTypes || []), 'snow-sniper', 'winter-gunner', 'commando'])];
  // Kill all winter-gunners so it is a collected 0-count type
  for (const h of sRoster.humans) if (h.type === 'winter-gunner') { h.alive = false; h.hp = 0; }
  tickFrame();
  assert.equal(rosterEl.hidden, false, '#unit-roster is visible during mission');
  assert(rosterEl.innerHTML.includes('data-troop-type="snow-sniper"'), 'Roster includes snow-sniper');
  assert(rosterEl.innerHTML.includes('data-troop-type="winter-gunner"'), 'Roster includes 0-count winter-gunner');
  assert(rosterEl.innerHTML.includes('data-troop-type="commando"'), 'Roster includes undeployed commando');

  // Issue explicit selection/order baseline and click 0-count roster entry -> must inspect without changing orders or selection
  fsState.inputState.selection.clear();
  fsState.inputState.selection.add(sniper);
  sniper.order = 3;
  const orderBefore = sniper.order;
  const modeBefore = fsState.inputState.mouseMode;
  rosterEl.clickType('winter-gunner');
  tickFrame();
  assert.equal(inspectorEl.hidden, false, 'Clicking 0-count roster entry shows Unit Intel');
  assert(inspectorEl.innerHTML.includes('Winter Gunner'), 'Intel displays Winter Gunner');
  assert(inspectorEl.innerHTML.includes('DEPLOYED 0'), 'Intel reflects 0 currently deployed');
  assert(rosterEl.innerHTML.includes('data-troop-type="winter-gunner" aria-pressed="true"'), 'Selected roster chip shows aria-pressed=true');
  assert.equal(sniper.order, orderBefore, 'Roster click never alters battle order');
  assert.equal(fsState.inputState.selection.size, 1 && fsState.inputState.selection.has(sniper) ? 1 : 0, 'Roster click preserves unit selection');
  assert.equal(fsState.inputState.mouseMode, modeBefore, 'Roster click preserves mouseMode');

  // Click another collected live type (snow-sniper) -> switches displayed intel in place
  rosterEl.clickType('snow-sniper');
  tickFrame();
  assert(inspectorEl.innerHTML.includes('Snow Sniper'), 'Clicking second roster chip updates Unit Intel to Snow Sniper');
}

console.log('Passed docked unit inspector + #35/#36 HUD rail and clickable collected roster checks.');
