'use strict';
process.chdir(require('node:path').resolve(__dirname, '..'));
const fs = require('node:fs');
const assert = require('node:assert/strict');

const source = fs.readFileSync('tools/check-recreation.cjs', 'utf8').split('const api=sandbox.window.triumph')[0];
const b = new Function('require', 'module', '__dirname', source + ';return sandbox;')(require, {}, __dirname);
const w = b.window;
const api = w.triumph;

let f, s;
const humanRouteBlocked = (x, y) => f.blocked(x, y, true);

function resumePlaying() {
 s.mode = 'playing';
 if (api.state().paused) b.document.querySelector('#pause').onclick();
}

function stabilizeWorld() {
 s.aliens = [];
 s.nests = [];
 s.vents = [];
 s.pickupClock = 1e6;
 if (s.customMission) {
  s.customWaves = w.TriumphMissions.createWaves({ ...s.customMission, waves: [] });
  s.customAirPending = false;
 }
 for (const u of s.humans) {
  u.external = { until: 1e6 };
  u.shieldUntil = 1e6;
 }
}

function loadOrig(mission = 1) {
 b.document.querySelector('#difficulty').value = 'normal';
 api.loadMission(mission);
 f = w.__fixture();
 s = f.state;
 stabilizeWorld();
 resumePlaying();
}

function loadCust(id = 'custom-rocks-relay') {
 b.document.querySelector('#difficulty').value = 'normal';
 api.loadCustomMission(id);
 f = w.__fixture();
 s = f.state;
 stabilizeWorld();
 resumePlaying();
}

function clearSupportAndEagles() {
 s.pickups = s.pickups.filter(p => p.type !== 'troops' && p.type !== 'air');
 s.reinforcements = [];
 s.drops = [];
}

function assertClearAndReachable(anchor, p, label) {
 assert(p.x >= 24 && p.x <= 1024 - 24 && p.y >= 48 && p.y <= 768 - 24, `${label}: within bounds`);
 assert(!f.blocked(p.x, p.y), `${label}: center clear`);
 assert(!f.blocked(p.x - 8, p.y - 8), `${label}: top-left margin clear`);
 assert(!f.blocked(p.x + 8, p.y + 8), `${label}: bottom-right margin clear`);
 assert(w.TriumphNavigation.reachable(anchor, p, humanRouteBlocked), `${label}: reachable from anchor`);
}

// 1. Full starting squad (t >= 3) does NOT trigger emergency eagle on original or custom missions.
loadOrig(1);
clearSupportAndEagles();
s.t = 5;
f.update(0.04);
assert(!s.pickups.some(p => p.autoEmergency), 'Original full starting squad at t >= 3 must not spawn emergency eagle');

loadCust('custom-rocks-relay');
clearSupportAndEagles();
s.t = 5;
f.update(0.04);
assert(!s.pickups.some(p => p.autoEmergency), 'Custom full starting squad at t >= 3 must not spawn emergency eagle');

// 2. Small starting squad (initialArmyCount === 2) does NOT spawn until taking >= 1 casualty.
loadCust('custom-rocks-relay');
clearSupportAndEagles();
{
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 2; i < nonCmd.length; i++) nonCmd[i].alive = false;
 s.initialArmyCount = 2;
 s.t = 5;
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), '2-troop mission at full initial strength must not spawn emergency eagle');
 nonCmd[0].alive = false;
 f.update(0.04);
 const eagle = s.pickups.find(p => p.autoEmergency);
 assert(eagle, 'Dropping to 1/2 triggers emergency eagle');
 assert.equal(eagle.type, 'troops');
 assert.equal(eagle.object, 63);
}

// 3. Dropping living soldiers below threshold on original mission spawns clear, reachable emergency eagle near commander.
loadOrig(1);
clearSupportAndEagles();
{
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 1; i < nonCmd.length; i++) nonCmd[i].alive = false;
 // Before t = 3, must not spawn yet.
 s.t = 2.0;
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Before t = 3 must not spawn emergency eagle');
 s.t = 3.5;
 f.update(0.04);
 const emergency = s.pickups.filter(p => p.autoEmergency);
 assert.equal(emergency.length, 1, 'Original mission spawns one emergency troops eagle when army drops below threshold');
 assert.equal(emergency[0].type, 'troops');
 assert.equal(emergency[0].object, 63);
 const cmd = s.humans.find(u => u.alive && u.type === 'commander');
 assertClearAndReachable(cmd, emergency[0], 'Original emergency eagle');
 assert.equal(s.nextLowArmyEagleAt, s.t + 22, 'Cooldown set to s.t + 22');
}

// 4. Custom mission emergency eagle + fallback anchor when all commanders are dead.
loadCust('custom-maritime-harbor-watch');
clearSupportAndEagles();
{
 for (const u of s.humans) if (u.type === 'commander') u.alive = false;
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 1; i < nonCmd.length; i++) nonCmd[i].alive = false;
 s.t = 4.0;
 f.update(0.04);
 const emergency = s.pickups.filter(p => p.autoEmergency);
 assert.equal(emergency.length, 1, 'Custom mission spawns emergency eagle anchored on living trooper when commanders dead');
 assertClearAndReachable(nonCmd[0], emergency[0], 'Custom emergency eagle');
}

// 5. Does not duplicate while troops/air pickup, reinforcements, drops, or 22s cooldown are active.
loadOrig(1);
clearSupportAndEagles();
{
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 1; i < nonCmd.length; i++) nonCmd[i].alive = false;
 // Existing air pickup blocks emergency spawn.
 s.pickups.push({ x: 200, y: 200, type: 'air', object: 64 });
 s.t = 5;
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Existing air eagle blocks emergency eagle');

 // Existing troops pickup blocks emergency spawn.
 s.pickups = [{ x: 200, y: 200, type: 'troops', object: 63 }];
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Existing troops eagle blocks emergency eagle');

 // Active reinforcements block emergency spawn.
 s.pickups = [];
 s.reinforcements = [{ kind: 'carrier', finished: false, path: { x: 100, y: 100, angle: 0, pause: 0, done: false } }];
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Active reinforcements block emergency eagle');
 s.reinforcements = [];

 // Active drops block emergency spawn.
 s.drops = [{ x: 150, y: 150, age: 0, duration: 10, finished: false }];
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Active drops block emergency eagle');
 s.drops = [];

 // Spawn once, then remove pickup and verify 22s cooldown prevents immediate respawn.
 f.update(0.04);
 assert.equal(s.pickups.filter(p => p.autoEmergency).length, 1, 'Emergency eagle spawns once clear');
 const cooldownEnd = s.nextLowArmyEagleAt;
 s.pickups = [];
 s.t = cooldownEnd - 1;
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Cooldown blocks duplicate emergency eagle before 22s');

 // After cooldown elapses, spawns again if still below threshold.
 s.t = cooldownEnd + 0.1;
 f.update(0.04);
 assert.equal(s.pickups.filter(p => p.autoEmergency).length, 1, 'Emergency eagle spawns again after 22s cooldown');
}

// 6. Respects maxAliens troop cap on custom missions.
loadCust('custom-rocks-relay');
clearSupportAndEagles();
{
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 1; i < nonCmd.length; i++) nonCmd[i].alive = false;
 s.rules.maxAliens = 1;
 s.t = 5;
 f.update(0.04);
 assert(!s.pickups.some(p => p.autoEmergency), 'Troop cap blocks emergency eagle when maxAliens reached');
 s.rules.maxAliens = 50;
 f.update(0.04);
 assert.equal(s.pickups.filter(p => p.autoEmergency).length, 1, 'Emergency eagle spawns once troop cap has room');
}

// 7. Total wipeout transitions cleanly to defeat without spawning an eagle.
loadOrig(1);
clearSupportAndEagles();
{
 s.humans = [];
 s.t = 10;
 f.update(0.04);
 assert.equal(s.mode, 'defeat', 'Total wipeout transitions cleanly to defeat');
 assert(!s.pickups.some(p => p.autoEmergency), 'Total wipeout must not spawn an emergency eagle');
}

// 8. Restart resets nextLowArmyEagleAt and restores clean authored pickups.
loadCust('custom-rocks-relay');
{
 const expectedPickups = JSON.parse(JSON.stringify(s.pickups));
 clearSupportAndEagles();
 const nonCmd = s.humans.filter(u => u.type !== 'commander' && u.type !== 'combat-drone');
 for (let i = 1; i < nonCmd.length; i++) nonCmd[i].alive = false;
 s.t = 5;
 f.update(0.04);
 assert(s.pickups.some(p => p.autoEmergency), 'Emergency eagle spawned before restart');
 assert(s.nextLowArmyEagleAt > 0, 'Cooldown timestamp set before restart');

 b.document.querySelector('#reset').onclick();
 f = w.__fixture();
 s = f.state;
 assert.equal(s.t, 0, 'Restart resets clock');
 assert.equal(s.nextLowArmyEagleAt, 0, 'Restart resets nextLowArmyEagleAt');
 assert(!s.pickups.some(p => p.autoEmergency), 'Restart removes emergency eagles');
 assert.deepEqual(JSON.parse(JSON.stringify(s.pickups)), expectedPickups, 'Restart restores clean authored pickups');
}

// 9. Robot inspector summary accurately describes single-barrel rapid-fire autocannon.
loadOrig(1);
{
 const guideBtn = b.document.querySelector('#units');
 assert(guideBtn, 'Units button exists');
 // Check INSPECTOR_FALLBACK via unit guide or direct check if exposed, and verify game.js source directly.
 const gameSrc = fs.readFileSync('game.js', 'utf8');
 assert(gameSrc.includes('single-barrel rapid-fire autocannon'), 'Robot summary updated to single-barrel rapid-fire autocannon');
 assert(!gameSrc.includes('twin rapid fire'), 'Old twin rapid fire text removed from robot summary');
}

console.log('Passed low-army emergency eagle checks: threshold/casualty guard, clear/reachable placement, anti-duplication/cooldown, maxAliens cap, total wipeout defeat, restart reset, and robot summary.');
