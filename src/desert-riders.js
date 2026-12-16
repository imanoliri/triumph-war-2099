// Custom-authored Desert Rider rules and canvas silhouettes; no recovered assets.
(function(){
 'use strict';
 const rules=Object.freeze({scoutRange:62,scoutEvade:38,scoutSpeed:100,scoutCooldown:2.5,scoutCounterRounds:3,scoutCounterInterval:.06,guardRange:120,guardCooldown:1.1,pelletDamage:1,pelletSpeed:290,pelletArc:Math.PI/6,repairRange:62,repairRate:.5,crawlerHP:6,crawlerRadius:17,crawlerSpeed:30,evadeAxis:32,evadeSpeed:100,evadeCooldown:2,mineAmmo:4,mineArm:.65,mineLife:30,mineTrigger:22,mineBlast:38,mineDamage:4});
 const types=['rider-scout','dune-guard','field-mechanic','convoy-crawler'],isRider=u=>types.includes(u?.type),radius=u=>u.type==='convoy-crawler'?rules.crawlerRadius:8,alive=u=>u.alive&&u.hp>0;
 function clear(x,y,r,blocked){for(let dx=-r;dx<=r;dx+=1)for(let dy=-r;dy<=r;dy+=1)if(blocked(x+dx,y+dy))return false;return true;}
 const policies=new WeakMap();
 function footprint(blocked,r){let byRadius=policies.get(blocked);if(!byRadius){byRadius=new Map();policies.set(blocked,byRadius);}if(!byRadius.has(r))byRadius.set(r,(x,y)=>!clear(x,y,r,blocked));return byRadius.get(r);}
 function sweep(u,goal,blocked){const d=Math.hypot(goal.x-u.x,goal.y-u.y);for(let n=0;n<=Math.ceil(d);n++){const f=d?n/Math.ceil(d):0;if(!clear(u.x+(goal.x-u.x)*f,u.y+(goal.y-u.y)*f,radius(u),blocked))return false;}return true;}
 function create(type,x,y,blocked,route=[]){if(!types.includes(type)||!Number.isFinite(x)||!Number.isFinite(y)||!clear(x,y,type==='convoy-crawler'?17:8,blocked))return null;return {type,x,y,team:'human',alive:true,hp:type==='convoy-crawler'?6:1,maxHP:type==='convoy-crawler'?6:1,id:0,angle:0,cool:0,order:3,leader:1,grenades:0,weapon:0,weaponTime:0,route:route.map(p=>({...p})),routeIndex:0,evadeCool:0,mineAmmo:type==='convoy-crawler'?rules.mineAmmo:0};}
 function travel(u,goal,speed,dt,blocked){const d=Math.hypot(goal.x-u.x,goal.y-u.y);if(!d)return true;const n=Math.min(d,speed*dt),next={x:u.x+(goal.x-u.x)/d*n,y:u.y+(goal.y-u.y)/d*n};if(!sweep(u,next,blocked))return false;u.angle=Math.atan2(goal.y-u.y,goal.x-u.x);u.x=next.x;u.y=next.y;return n===d;}
 function clearLine(ax,ay,bx,by,blocked){const d=Math.hypot(bx-ax,by-ay),steps=Math.max(1,Math.ceil(d/4));for(let i=1;i<=steps;i++){const f=i/steps;if(blocked(ax+(bx-ax)*f,ay+(by-ay)*f))return false;}return true;}
 function pointSegDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,len2=vx*vx+vy*vy;if(!len2)return Math.hypot(px-ax,py-ay);const t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/len2));return Math.hypot(px-(ax+vx*t),py-(ay+vy*t));}
 function threatAt(x,y,r,w){const t=w.telegraph;if(!alive(w)||w.type!=='desert-worm'||!t||!['warning','charge'].includes(w.phase))return false;const along=(x-t.x)*t.dx+(y-t.y)*t.dy,across=Math.abs((x-t.x)*t.dy-(y-t.y)*t.dx);return along>=-r&&along<=t.range+r&&across<=t.width/2+r;}
 function threat(u,w){return threatAt(u.x,u.y,radius(u),w);}
 function projectileHits(x,y,b,blocked){if(!b||b.team!=='alien')return false;const speed=b.speed||120,dx=b.dx??0,dy=b.dy??0;if(!dx&&!dy)return false;const maxDist=Math.min(Math.max(0.2,b.life??0.6)*speed,160),proj=(x-b.x)*dx+(y-b.y)*dy;if(proj<-10||proj>maxDist)return false;const perp=Math.abs((x-b.x)*dy-(y-b.y)*dx);if(perp>14)return false;return clearLine(b.x,b.y,b.x+dx*Math.max(0,proj),b.y+dy*Math.max(0,proj),blocked);}
 function dangerScore(x,y,u,env){
  const {blocked,aliens=[],visible=()=>true}=env,r=radius(u);
  let score=0,primary=null;
  const mark=(amt,src)=>{score+=amt;if(!primary)primary=src;};
  for(const b of env.bullets||[])if(projectileHits(x,y,b,blocked))mark(10,{kind:'projectile',x:b.x,y:b.y,dx:b.dx,dy:b.dy});
  for(const g of env.siegeGlobs||[]){if(g.resolved)continue;const rad=(g.impactRadius||g.radius||28)+10;if(Math.hypot(x-g.x,y-g.y)<=rad)mark(12,{kind:'circle',x:g.x,y:g.y,radius:rad,actor:g.source});}
  for(const hz of env.hazards||[]){const rad=(hz.radius||36)+10;if(Math.hypot(x-hz.x,y-hz.y)<=rad)mark(12,{kind:'circle',x:hz.x,y:hz.y,radius:rad});}
  for(const tg of env.bossTelegraphs||[]){
   if(tg.resolved||tg.quenched)continue;
   if(tg.kind==='dash-ambush'){if(pointSegDist(x,y,tg.x,tg.y,tg.tx,tg.ty)<=(tg.width||28)+10)mark(12,{kind:'line',x:tg.x,y:tg.y,dx:Math.cos(tg.angle||0),dy:Math.sin(tg.angle||0)});}
   else if(['frost-cone','twin-salvo','wind-slash','shrapnel-cone'].includes(tg.kind)){const d=Math.hypot(x-tg.x,y-tg.y),ang=Math.atan2(y-tg.y,x-tg.x);if(d<=(tg.range||200)+8&&Math.abs(Math.atan2(Math.sin(ang-tg.angle),Math.cos(ang-tg.angle)))<=(tg.halfArc||Math.PI/5)+0.1)mark(12,{kind:'circle',x:tg.x,y:tg.y,radius:60,actor:tg.boss});}
   else{const rad=(tg.radius||44)+10;if(Math.hypot(x-tg.x,y-tg.y)<=rad)mark(12,{kind:'circle',x:tg.x,y:tg.y,radius:rad,actor:tg.boss});}
  }
  const calibrated=env.terminals?.length>0&&env.terminals.every(t=>t.active);
  if(!calibrated)for(const h of env.thermalHazards||[])if((h.phase==='warning'||h.phase==='active')&&Math.hypot(x-h.x,y-h.y)<=55)mark(12,{kind:'circle',x:h.x,y:h.y,radius:55});
  for(const h of env.floorHazards||[]){
   if(h.terminalKey&&env.terminals?.some(t=>t.key===h.terminalKey&&t.active))continue;
   const active=(h.kind==='slag'&&(h.phase==='warning'||h.phase==='active'))||(h.kind==='acid'&&h.active!==false);
   const rad=(h.radius||45)+10;
   if(active&&Math.hypot(x-h.x,y-h.y)<=rad)mark(12,{kind:'circle',x:h.x,y:h.y,radius:rad});
  }
  for(const a of aliens){
   if(!alive(a))continue;
   if(a.type==='desert-worm'&&threatAt(x,y,r,a))mark(12,{kind:'worm',actor:a});
   if(a.type==='tether-hunter'&&a.customEnemy?.tether?.target===u&&!a.customEnemy.tether.locked&&Math.hypot(x-a.x,y-a.y)<=a.customEnemy.range&&clearLine(a.x,a.y,x,y,blocked))mark(8,{kind:'enemy',actor:a});
   if((a.type!=='desert-worm'||a.phase!=='burrow')&&visible(u,a)){
    const d=Math.hypot(a.x-x,a.y-y);
    if(d<rules.scoutRange)mark(d<30?8:6,{kind:'enemy',actor:a});
   }
  }
  return {score,primary};
 }
 function scoutCandidates(u,env,info){
  const out=[],seen=new Set();
  const push=(x,y)=>{const rx=Math.round(x*100)/100,ry=Math.round(y*100)/100,k=`${rx},${ry}`;if(!seen.has(k)){seen.add(k);out.push({x,y});}};
  const {aliens=[],visible=()=>true}=env;
  const bug=aliens.filter(a=>alive(a)&&(a.type!=='desert-worm'||a.phase!=='burrow')&&visible(u,a)&&Math.hypot(a.x-u.x,a.y-u.y)<rules.scoutRange).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  if(bug){
   const a=Math.atan2(u.y-bug.y,u.x-bug.x),t=bug.telegraph;
   if(t&&threat(u,bug))for(const sign of [1,-1])push(u.x+t.dy*rules.scoutEvade*sign,u.y+t.dx*rules.scoutEvade*sign);
   else for(const o of [0,.6,-.6])push(u.x+Math.cos(a+o)*rules.scoutEvade,u.y+Math.sin(a+o)*rules.scoutEvade);
  }
  const p=info.primary;
  if(p?.kind==='projectile'||p?.kind==='line'){
   const dx=p.dx||1,dy=p.dy||0;
   for(const distTry of [rules.scoutEvade,54])for(const sign of [1,-1]){
    push(u.x-dy*distTry*sign,u.y+dx*distTry*sign);
    push(u.x+(-dy*sign+dx)*0.707*distTry,u.y+(dx*sign+dy)*0.707*distTry);
    push(u.x+(-dy*sign-dx)*0.707*distTry,u.y+(dx*sign-dy)*0.707*distTry);
   }
  }else if(p?.kind==='circle'){
   const away=Math.atan2(u.y-p.y,u.x-p.x),escape=Math.min(64,Math.max(rules.scoutEvade,(p.radius||45)-Math.hypot(u.x-p.x,u.y-p.y)+14));
   for(const distTry of [escape,rules.scoutEvade,56])for(const off of [0,.55,-.55,1.1,-1.1,1.65,-1.65])push(u.x+Math.cos(away+off)*distTry,u.y+Math.sin(away+off)*distTry);
  }
  for(const distTry of [rules.scoutEvade,54])for(let i=0;i<8;i++){const ang=i*Math.PI/4;push(u.x+Math.cos(ang)*distTry,u.y+Math.sin(ang)*distTry);}
  return out;
 }
 function evade(u,goals,blocked,source){const goal=goals.find(p=>sweep(u,p,blocked));if(!goal)return false;u.evade={goal,start:{x:u.x,y:u.y},source};return true;}
 function pellets(u,target){const a=Math.round(Math.atan2(target.y-u.y,target.x-u.x)/(Math.PI/4))*Math.PI/4;u.angle=a;return [-2,-1,0,1,2].map(i=>{const angle=a+i*rules.pelletArc/4;return {x:u.x+Math.cos(angle)*10,y:u.y+Math.sin(angle)*10,dx:Math.cos(angle),dy:Math.sin(angle),team:'human',owner:u.id,life:rules.guardRange/rules.pelletSpeed,speed:rules.pelletSpeed,damage:rules.pelletDamage,desertPellet:true};});}
 function step(u,dt,env){if(!alive(u)||dt<=0||!isRider(u))return false;const {blocked,aliens,humans,mines,visible,route}=env;if(u.type==='convoy-crawler'&&u.rescue){if(u.disabled&&u.hp>=rules.crawlerHP){u.disabled=false;u.repaired=true;}u.escorted=humans.some(h=>alive(h)&&h.type!=='convoy-crawler'&&h.type!=='air'&&Math.hypot(h.x-u.x,h.y-u.y)<=env.escortRange&&visible(u,h));if(u.disabled||u.extracted)return true;}u.evadeCool=Math.max(0,u.evadeCool-dt);if(!env.sharedControls)u.cool=Math.max(0,u.cool-dt);
  if(u.type==='convoy-crawler'&&!u.evade){const w=aliens.find(w=>threat(u,w)&&u.lastTelegraph!==w.telegraph);if(w){u.lastTelegraph=w.telegraph;if(u.evadeCool<=0){const t=w.telegraph,axis=rules.evadeAxis;evade(u,[{x:u.x+t.dx*axis+t.dy*axis,y:u.y+t.dy*axis+t.dx*axis},{x:u.x+t.dx*axis-t.dy*axis,y:u.y+t.dy*axis-t.dx*axis},{x:u.x-t.dx*axis+t.dy*axis,y:u.y-t.dy*axis+t.dx*axis},{x:u.x-t.dx*axis-t.dy*axis,y:u.y-t.dy*axis-t.dx*axis}],blocked,w);}}}
  if(u.type==='rider-scout'&&!u.evade&&u.evadeCool<=0){
   const cur=dangerScore(u.x,u.y,u,env);
   if(cur.score>0){
    const cands=scoutCandidates(u,env,cur).filter(p=>p.x>=12&&p.x<=1012&&p.y>=38&&p.y<=752&&sweep(u,p,blocked));
    let best=null,bestScore=cur.score;
    for(const p of cands){
     const s=dangerScore(p.x,p.y,u,env).score;
     if(s===0){best=p;bestScore=0;break;}
     if(s<bestScore){best=p;bestScore=s;}
    }
    if(best&&bestScore<cur.score)u.evade={goal:best,start:{x:u.x,y:u.y},source:cur.primary?.actor||null};
   }
  }
  if(u.evade){const e=u.evade,done=travel(u,e.goal,u.type==='convoy-crawler'?rules.evadeSpeed:rules.scoutSpeed,dt,blocked);if(done||!sweep(u,e.goal,blocked)){u.evade=null;u.evadeCool=u.type==='convoy-crawler'?rules.evadeCooldown:rules.scoutCooldown;if(done&&u.type==='rider-scout'&&e.source&&e.source.team==='alien'&&alive(e.source)){u.counterattack={target:e.source,remaining:rules.scoutCounterRounds,wait:0};counterattack(u,0,env);}if(done&&u.type==='convoy-crawler'&&u.mineAmmo>0&&clear(e.start.x,e.start.y,4,blocked)&&!mines.some(m=>Math.hypot(m.x-e.start.x,m.y-e.start.y)<12)){mines.push({x:e.start.x,y:e.start.y,age:0,owner:u.id});u.mineAmmo--;}}return true;}
  if(u.counterattack&&counterattack(u,dt,env))return true;
  if(u.type==='convoy-crawler'){if(u.rescue&&!u.escorted)return true;const goal=u.route[u.routeIndex];if(goal){if(Math.hypot(goal.x-u.x,goal.y-u.y)<=2)u.routeIndex++;else {const next=route(u,goal,footprint(blocked,radius(u)));if(next)travel(u,next,rules.crawlerSpeed,dt,blocked);}}return true;}
  if(u.type==='field-mechanic'){const vehicle=humans.filter(v=>alive(v)&&['tank','robot','convoy-crawler'].includes(v.type)&&v.hp<(v.maxHP||({tank:8,robot:7,'convoy-crawler':6}[v.type]))&&Math.hypot(v.x-u.x,v.y-u.y)<=rules.repairRange&&visible(u,v)).sort((a,b)=>a.hp-b.hp)[0];if(vehicle)vehicle.hp=Math.min(vehicle.maxHP||({tank:8,robot:7,'convoy-crawler':6}[vehicle.type]),vehicle.hp+rules.repairRate*dt);}
  return false;
 }
 // The completed dash owns one short volley; the triggering actor is never replaced.
 function counterattack(u,dt,env){
  const b=u.counterattack;if(!b)return false;const t=b.target;
  if(!env.aliens.includes(t)||!alive(t)||t.team!=='alien'||t.type==='desert-worm'&&t.phase==='burrow'||!env.visible(u,t)||Math.hypot(t.x-u.x,t.y-u.y)>180){u.counterattack=null;return false;}
  b.wait-=dt;
  while(b.wait<=1e-9){
   if(!env.counterShot||!env.counterShot(u,t)){u.counterattack=null;return false;}
   if(--b.remaining===0){u.counterattack=null;break;}
   b.wait+=rules.scoutCounterInterval;
  }
  return true;
 }
 function updateMines(mines,dt,{aliens,blocked,visible,damage,burst},mineRules=rules){for(let i=mines.length-1;i>=0;i--){const m=mines[i];m.age+=dt;if(m.age>=mineRules.mineLife||!clear(m.x,m.y,4,blocked)){mines.splice(i,1);continue;}if(m.age<mineRules.mineArm)continue;const exposed=a=>alive(a)&&a.team==='alien'&&a.type!=='air'&&a.phase!=='burrow';if(!aliens.some(a=>exposed(a)&&Math.hypot(a.x-m.x,a.y-m.y)<=mineRules.mineTrigger&&visible(m,a)))continue;for(const a of aliens)if(exposed(a)&&Math.hypot(a.x-m.x,a.y-m.y)<=mineRules.mineBlast&&visible(m,a))damage(a,mineRules.mineDamage,m.owner);burst(m.x,m.y,mineRules.mineBlast);mines.splice(i,1);}}
 function draw(ctx,u){ctx.save();ctx.translate(Math.round(u.x),Math.round(u.y));if(u.type==='convoy-crawler'){ctx.fillStyle='#463d31';ctx.fillRect(-17,-17,34,34);ctx.fillStyle='#ba9357';ctx.fillRect(-13,-12,26,24);ctx.fillStyle='#d6c599';ctx.fillRect(-9,-8,18,16);ctx.fillStyle='#5f7470';ctx.fillRect(-7,-5,14,5);ctx.restore();}else{ctx.restore();if(typeof window!=='undefined'&&window.TriumphRendering?.variantMark){window.TriumphRendering.variantMark(ctx,u);return;}ctx.save();ctx.translate(Math.round(u.x),Math.round(u.y));ctx.rotate(u.angle||0);if(u.type==='rider-scout'){ctx.fillStyle='#d8c896';ctx.fillRect(-5,-5,9,10);ctx.fillStyle='#b9b46e';ctx.fillRect(-6,-4,4,8);ctx.fillStyle='#ffe066';ctx.fillRect(2,-2,4,3);ctx.fillStyle='#ffd700';ctx.fillRect(3,-1,2,2);ctx.fillStyle='#292922';ctx.fillRect(3,-1,10,2);}else if(u.type==='dune-guard'){ctx.fillStyle='#bf8057';ctx.fillRect(-6,-6,11,12);ctx.fillStyle='#3a2e26';ctx.fillRect(-6,2,11,4);ctx.fillStyle='#e69145';ctx.fillRect(2,-3,4,3);ctx.fillStyle='#292922';ctx.fillRect(3,-2,12,4);}else if(u.type==='field-mechanic'){ctx.fillStyle='#75aaa0';ctx.fillRect(-5,-5,9,10);ctx.fillStyle='#def2d5';ctx.fillRect(-4,3,4,3);ctx.fillStyle='#50e3a6';ctx.fillRect(2,-3,4,3);ctx.fillStyle='#292922';ctx.fillRect(3,-1,9,3);}ctx.restore();}}
 window.TriumphDesertRiders=Object.freeze({rules,isRider,radius,clear,footprint,sweep,create,travel,threat,pellets,step,updateMines,draw});
})();
