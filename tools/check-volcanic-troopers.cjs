'use strict';
process.chdir(require('node:path').resolve(__dirname,'..'));
const fs=require('fs'),assert=require('assert/strict');
const source=fs.readFileSync('tools/check-recreation.cjs','utf8').split('const api=sandbox.window.triumph')[0];
function fresh(type='cooling-trooper'){const b=new Function('require','module','__dirname',source+';return {sandbox,elements,canvasHandlers,handlers};')(require,{},__dirname);b.w=b.sandbox.window;b.w.triumph.loadCustomMission('custom-volcanic-forge-strike');b.f=b.w.__fixture();b.s=b.f.state;b.u=b.f.addTroop(52,400,400,type);Object.assign(b.u,{x:400,y:400,angle:0,cool:0,order:3,anchor:{x:400,y:400}});Object.assign(b.s,{t:0,mode:'playing',mask:null,rocks:[],doors:[],props:[],nests:[],vents:[],pickups:[],cannons:[],bullets:[],humans:[b.u],aliens:[],customWaves:null});b.v=b.w.TriumphVolcanicTroopers;return b;}
const foe=(x=480,y=400)=>({x,y,hp:30,type:'soldier',team:'alien',alive:true,cool:100});
const services=b=>({damage:b.f.damage,burst:()=>{},emitAcousticEvent:()=>{},destroyProp:p=>{p.destroyed=true},blocked:b.f.blocked,visible:b.f.visible});
for(const d of [160,160.001]){const b=fresh(),a=foe(400+d);b.s.aliens=[a];b.f.aimHuman(b.u,a,0);assert.equal(a.hp,d===160?29:30);}
{const b=fresh(),a=foe(),edge=foe(400+100*Math.cos(Math.PI/8),400+100*Math.sin(Math.PI/8)),outside=foe(480,435);b.s.aliens=[a,edge,outside];b.f.aimHuman(b.u,a,0);assert.equal(a.hp,29);assert.equal(edge.hp,29);assert.equal(outside.hp,30);assert.equal(a.cooledUntil,2);b.f.move(a,1,0,1,40);assert.equal(a.x,506);b.s.t=.18;b.f.aimHuman(b.u,a,0);assert.equal(a.cooledUntil,2.18);assert.equal(b.v.movement(a,2.17),.65);assert.equal(b.v.movement(a,2.18),1);b.s.t=1;b.f.fire(b.u);assert.equal(b.u.cooling.readyAt,2.3);const hp=a.hp;b.s.t=2.299;b.f.fire(b.u);assert.equal(a.hp,hp);b.s.t=2.3;b.f.fire(b.u);assert.equal(a.hp,hp-1);}
for(const kind of ['rock','door','prop']){const b=fresh(),a=foe();b.s.aliens=[a];if(kind==='rock')b.s.rocks=[{x:450,y:380,w:1,h:40}];if(kind==='door')b.s.doors=[{x:450,y:380,w:1,h:40,open:false}];if(kind==='prop')b.s.props=[{left:450,top:380,w:1,h:40,hp:8}];b.f.aimHuman(b.u,a,0);assert.equal(a.hp,30);assert.equal(a.cooledUntil,undefined);}
{const b=fresh('demolition-trooper'),nav={navigation:b.w.TriumphNavigation,blocked:b.f.blocked,revision:0};assert(!b.v.place(b.u,{x:0,y:400},b.s,nav));assert(b.v.place(b.u,{x:400,y:400},b.s,nav));b.v.planting(b.u,b.s,.499,{navigate:b.f.navigate});assert.equal(b.u.demolition.remaining,5);b.s.t=.5;b.v.planting(b.u,b.s,.001,{navigate:b.f.navigate});assert.equal(b.u.demolition.remaining,4);assert.equal(b.s.demolitionCharges[0].armedAt,1.2);const a=foe(424),far=foe(448.001),n={x:440,y:400,hp:8},wall={x:430,y:400,hp:8,wall:true};b.s.aliens=[a,far];b.s.nests=[n];b.s.props=[wall];b.s.t=1.199;b.v.step(b.s,services(b));assert.equal(a.hp,30);b.s.t=1.2;b.v.step(b.s,services(b));assert.equal(a.hp,26);assert.equal(far.hp,30);assert.equal(n.hp,4);assert.equal(wall.hp,8);assert.equal(b.u.hp,2);assert.equal(b.s.demolitionCharges.length,0);for(let i=0;i<4;i++){assert(b.v.place(b.u,b.u,b.s,nav));b.v.planting(b.u,b.s,.5,{navigate:b.f.navigate});}assert.equal(b.u.demolition.remaining,0);assert(!b.v.place(b.u,b.u,b.s,nav));}
{const b=fresh('demolition-trooper');b.s.rocks=[{x:450,y:36,w:20,h:732}];assert(!b.v.place(b.u,{x:500,y:400},b.s,{navigation:b.w.TriumphNavigation,blocked:b.f.blocked,revision:1}));b.s.rocks=[];b.f.selection.add(b.u);b.elements['#place-charge'].onclick();b.canvasHandlers.pointerdown({button:0,clientX:300,clientY:250,pointerId:1,preventDefault(){}});assert(b.u.placeCharge);assert.equal(b.u.demolition.remaining,5);b.f.attackMoveTo({x:600,y:400},true);assert.equal(b.u.placeCharge,null);assert.equal(b.u.demolition.remaining,5);}
for(const type of ['demolition-trooper','cooling-trooper']){const b=fresh(type);assert(b.f.selectable(b.u));assert(b.f.infantryType(b.u));assert.equal(b.f.pickup(b.u,{type:'plasma'}),false);for(const support of ['troops','air']){assert(b.w.TriumphCustomMissions.worldRosters.Volcanic.includes(type));b.s.rules.maxAliens=2;b.s.reinforcementCompositions[support]=Array(5).fill(type);assert(b.f.reinforce(support));for(let i=0;i<1800;i++){b.s.t+=.04;b.f.updateSupport(.04);}assert.equal(b.s.humans.length,2);assert(b.s.humans[1].demolition||b.s.humans[1].cooling);assert.equal(b.f.reinforcementStatus(support).reason,'TROOPS FULL · WAIT FOR SPACE');b.s.humans=[b.u];}}
{const b=fresh();for(const d of ['veryeasy','easy','normal','hard','veryhard']){b.elements['#difficulty'].value=d;b.w.triumph.loadCustomMission('custom-volcanic-forge-strike');const s=b.w.__fixture().state;assert.equal(s.humans.filter(u=>u.type==='demolition-trooper').length,1);assert.equal(s.humans.filter(u=>u.type==='cooling-trooper').length,1);assert.equal(s.humans.length,{veryeasy:12,easy:12,normal:12,hard:10,veryhard:8}[d]);}for(const m of b.w.TriumphCustomMissions.list){if(m.environment==='Volcanic')continue;b.w.triumph.loadCustomMission(m.id);b.w.__fixture().state.mode='playing';b.elements['#reinforcements'].onclick();assert(!b.elements['#reinforcement-slots'].innerHTML.includes('value="cooling-trooper"'));assert(!b.elements['#reinforcement-slots'].innerHTML.includes('value="demolition-trooper"'));b.elements['#reinforcement-close'].onclick();}for(let i=1;i<=9;i++){b.w.triumph.loadMission(i);assert(!b.w.__fixture().state.humans.some(u=>u.cooling||u.demolition));}}
// Explicit input placement cancel precedence, queued simulation freeze and actual walking/planting.
{const b=fresh('demolition-trooper');b.s.humans.push({x:100,y:400,id:1,type:'commander',team:'human',alive:true,hp:1});b.f.selection.add(b.u);const click=(button=0)=>b.canvasHandlers.pointerdown({button,clientX:320,clientY:250,pointerId:1,preventDefault(){}});for(const cancel of ['Escape','KeyR','commander','right','button']){b.f.selection.add(b.u);b.elements['#place-charge'].onclick();assert.equal(b.elements['#place-charge'].textContent,'Cancel placement');if(cancel==='commander')b.f.selectCommander(1);else if(cancel==='right')click(2);else if(cancel==='button')b.elements['#place-charge'].onclick();else b.handlers.keydown({code:cancel,preventDefault(){}});b.f.update(.01);assert.equal(b.elements['#place-charge'].textContent,'Place charge');assert.equal(b.u.demolition.remaining,5);if(cancel==='KeyR')b.f.toggleRally();if(cancel==='commander')b.f.selectCommander(1);b.handlers.keyup({code:cancel});}b.f.selection.add(b.u);b.elements['#place-charge'].onclick();click();assert(b.u.placeCharge);b.f.update(10);assert.equal(b.s.t,0,'Placement queued while tactical');assert.equal(b.u.demolition.remaining,5);b.elements['#pause'].onclick();for(let i=0;i<120;i++)b.f.update(.02);assert.equal(b.u.demolition.remaining,4,'Walked and planted through actual update');assert(b.s.demolitionCharges[0].armedAt>=1.2);b.w.triumph.loadMission(1);assert.equal(b.elements['#place-charge'].textContent,'Place charge');assert.equal(b.w.__fixture().state.demolitionCharges,undefined);assert.equal(b.w.__fixture().state.coolingPulses,undefined);}
{const b=fresh('demolition-trooper');b.v.place(b.u,b.u,b.s,{navigation:b.w.TriumphNavigation,blocked:b.f.blocked,revision:0});b.v.planting(b.u,b.s,.3,{navigate:b.f.navigate});b.s.rocks=[{x:395,y:395,w:10,h:10}];b.v.planting(b.u,b.s,1,{navigate:b.f.navigate,blocked:b.f.blocked});assert.equal(b.u.demolition.remaining,5);assert.equal(b.u.placeCharge.planting,0);}
{const b=fresh();b.elements['#reinforcements'].onclick();for(const type of ['demolition-trooper','cooling-trooper'])assert(b.elements['#reinforcement-slots'].innerHTML.includes('value="'+type+'"'));b.elements['#reinforcement-close'].onclick();const a=foe();a.cooledUntil=10;b.f.move(a,1,0,1,40);assert.equal(a.x,506);a.cool=0;b.f.fire(a);assert.equal(b.s.bullets.length,1,'Slow allows ordinary attacks');}
for(const delta of [24,24.001]){const b=fresh('demolition-trooper'),a=foe(400+delta);b.s.aliens=[a];b.s.demolitionCharges=[{x:400,y:400,owner:0,armedAt:0}];b.v.step(b.s,services(b));assert.equal(a.hp,delta===24?26:30,'Inclusive enemy trigger');}
{const b=fresh('demolition-trooper'),a=foe(420);b.s.aliens=[a];b.s.rocks=[{x:410,y:390,w:1,h:20}];b.s.demolitionCharges=[{x:400,y:400,owner:0,armedAt:0}];b.v.step(b.s,services(b));assert.equal(a.hp,30);assert.equal(b.s.demolitionCharges.length,1,'Terrain blocks trigger');b.s.rocks=[];const p={x:430,y:400,left:429,top:399,w:2,h:2,hp:4},friendly=b.u;b.s.props=[p];b.v.step(b.s,services(b));assert.equal(p.hp,0);assert(p.destroyed);assert.equal(friendly.hp,2);}
for(const type of ['demolition-trooper','cooling-trooper']){const b=fresh(type),a=foe(610);a.stoppedUntil=100;b.s.aliens=[a];b.u.ai={target:a,nextScan:100,hesitateUntil:0};b.u.order=3;b.elements['#pause'].onclick();for(let i=0;i<200;i++)b.f.update(.02);assert(Math.hypot(b.u.x-400,b.u.y-400)<=50.01,'Real-update Defend leash');const c=fresh(type),target=foe();target.stoppedUntil=100;c.s.aliens=[target];c.u.ai={target,nextScan:100,hesitateUntil:0};c.u.order=1;c.s.humans.push({x:100,y:400,id:1,type:'commander',team:'human',hp:100,alive:true,cool:100,external:{until:1e6}});c.elements['#pause'].onclick();for(let i=0;i<50;i++)c.f.update(.02);assert(c.u.x<380,'Real-update Follow retains leader movement with nearby target');}
// #31: Cooling Trooper automatically quenches incoming magma eruptions (prioritizing imminent ally threats, respecting range/LOS/cooldown).
{
  const b = fresh('cooling-trooper');
  const ally = { x: 480, y: 400, team: 'human', type: 'soldier', alive: true, hp: 1 };
  b.s.humans.push(ally);
  // Two incoming warning hazards inside 160px: urgent hazard right under ally (imminent), plus harmless hazard further away
  b.s.floorHazards = [
    { kind: 'slag', phase: 'warning', x: 350, y: 340, radius: 24, timer: 1.8 },
    { kind: 'slag', phase: 'warning', x: 480, y: 400, radius: 26, timer: 0.4 }
  ];
  b.s.t = 0.2;
  b.elements['#pause'].onclick(); // unpause for live update
  b.f.update(0.04);
  assert.equal(b.s.floorHazards[1].phase, 'cooldown', '#31 Cooling Trooper automatically quenches imminent ally-threatening magma warning');
  assert(b.s.floorHazards[1].quenchedUntil > b.s.t, '#31 Quench window applied');
  assert.equal(b.s.floorHazards[0].phase, 'warning', '#31 Prioritizes imminent ally-threatening eruption');

  // Out-of-range (>160px) and cooldown cases produce no fake quench
  const farHaz = { kind: 'slag', phase: 'warning', x: 700, y: 400, radius: 26, timer: 0.5 };
  b.s.floorHazards = [farHaz];
  b.u.cooling.readyAt = 0;
  b.u.cool = 0;
  b.f.update(0.04);
  assert.equal(farHaz.phase, 'warning', '#31 Out-of-range warning is never fake-quenched');

  const nearHaz = { kind: 'slag', phase: 'warning', x: 460, y: 400, radius: 26, timer: 0.5 };
  b.s.floorHazards = [nearHaz];
  b.u.cooling.readyAt = 99;
  b.u.cool = 0;
  b.f.update(0.04);
  assert.equal(nearHaz.phase, 'warning', '#31 Cooling Trooper on recharge cooldown does not fake-quench');
}

// #37: Demolition Trooper autonomous satchel placement (legal spot, no duplicates, skips without threats or force-move or 0 remaining).
{
  const b = fresh('demolition-trooper');
  b.elements['#pause'].onclick(); // unpause
  // No enemy threat -> places nothing
  b.f.update(0.2);
  assert.equal((b.s.demolitionCharges || []).length, 0, '#37 No satchel placed when no approaching threat');
  assert.equal(b.u.demolition.remaining, 5);

  // Approaching ground enemy within engagement proximity -> autonomously queues and plants charge
  const a = foe(455, 400);
  b.s.aliens = [a];
  for (let i = 0; i < 35; i++) b.f.update(0.04);
  assert.equal(b.u.demolition.remaining, 4, '#37 Demolition Trooper autonomously plants 1 satchel on approaching enemy');
  assert.equal((b.s.demolitionCharges || []).length, 1);
  // Running longer with same threat must NOT duplicate within 64px
  for (let i = 0; i < 30; i++) b.f.update(0.04);
  assert.equal(b.u.demolition.remaining, 4, '#37 Avoids duplicate satchel placement nearby');

  // Force-move skips autonomous placement
  const b2 = fresh('demolition-trooper');
  b2.s.aliens = [foe(455, 400)];
  b2.f.selection.add(b2.u);
  b2.f.attackMoveTo({ x: 600, y: 400 }, true);
  b2.elements['#pause'].onclick();
  for (let i = 0; i < 20; i++) b2.f.update(0.04);
  assert.equal(b2.u.demolition.remaining, 5, '#37 Force-move skips autonomous satchel placement');
}

console.log('Passed Volcanic production cone/timing/slow/terrain, #31 auto-quench, #37 auto-satchel, charges/placement/cancel/finite/arming/trigger/blast, factories/caps and world isolation.');
