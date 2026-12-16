'use strict';
// Authored Volcanic kits; all clock, movement and damage state belongs to caller.
window.TriumphVolcanicTroopers=(()=>{
 const rules=Object.freeze({charges:5,plant:.5,arm:.7,trigger:24,blast:48,damage:4,range:160,halfArc:Math.PI/8,pulse:.18,fire:1,recharge:1.3,slow:.65,slowDuration:2});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const diag=a=>Math.round(a/(Math.PI/4))*(Math.PI/4);
 function initialize(u){if(u.type==='demolition-trooper')u.demolition={remaining:rules.charges,nextAutoAt:0};if(u.type==='cooling-trooper')u.cooling={start:null,readyAt:0,nextPulse:0};}
 function hit(a,n,owner,s,{damage,burst,emitAcousticEvent}){if(s.nests.includes(a)){a.hp-=n;emitAcousticEvent?.(a,280);if(a.hp<=0){burst(a.x,a.y,40);if(owner)s.score[owner-1]+=100;}}else damage(a,n,owner);}
 function incomingEruptions(s){
  const list=[];
  for(const h of s.floorHazards||[]){
   if(h.kind!=='slag'||h.phase!=='warning')continue;
   if(h.terminalKey&&s.terminals?.some(t=>t.key===h.terminalKey&&t.active))continue;
   list.push({kind:'floor',ref:h,x:h.x,y:h.y,radius:h.radius||45,remaining:Math.max(0,h.timer||0)});
  }
  const calibrated=s.terminals?.length>0&&s.terminals.every(t=>t.active);
  if(!calibrated){
   for(const h of s.thermalHazards||[]){
    if(h.phase!=='warning')continue;
    list.push({kind:'thermal',ref:h,x:h.x,y:h.y,radius:h.radius||45,remaining:Math.max(0,h.timer||0)});
   }
  }
  for(const tg of s.bossTelegraphs||[]){
   if((tg.kind!=='lava-slam'&&tg.kind!=='molten-smash')||tg.resolved||tg.quenched||(tg.fireAt??0)<=s.t)continue;
   list.push({kind:'telegraph',ref:tg,x:tg.x,y:tg.y,radius:tg.radius||52,remaining:Math.max(0,tg.fireAt-s.t)});
  }
  return list;
 }
 function allyThreatCount(e,s){
  let n=0;
  for(const h of s.humans||[]){
   if(h.alive&&h.hp>0&&h.type!=='air'&&!h.jetpack?.leap&&Math.hypot(h.x-e.x,h.y-e.y)<=e.radius+12)n++;
  }
  return n;
 }
 function canConeHit(u,target,s,services){
  if(distance(u,target)>rules.range+1e-9)return false;
  const diff=Math.abs(Math.atan2(Math.sin(Math.atan2(target.y-u.y,target.x-u.x)-u.angle),Math.cos(Math.atan2(target.y-u.y,target.x-u.x)-u.angle)));
  if(diff>rules.halfArc+1e-9)return false;
  if(services.visible&&!services.visible(u,target))return false;
  return window.TriumphIndustrialTroopers.clear(u,target,{blocked:services.blocked||(()=>false),props:s.props||[]});
 }
 function quenchEruption(e,s,services){
  if(e.kind==='telegraph'){
   e.ref.quenched=true;
   e.ref.resolved=true;
   services.burst?.(e.x,e.y,Math.round((e.radius||52)*0.7),'#96ecff');
  }else{
   e.ref.phase='cooldown';
   e.ref.timer=(e.ref.cooldownDuration??1.5)+1.5;
   e.ref.damageTimer=0;
   e.ref.quenchedUntil=s.t+1.5;
   services.burst?.(e.x,e.y,Math.round((e.radius||45)*0.65),'#96ecff');
  }
 }
 function spray(u,s,services){const q=u.cooling;if(!q||s.t<q.readyAt-1e-9)return false;if(q.start!==null&&s.t>=q.start+rules.fire-1e-9){q.readyAt=q.start+rules.fire+rules.recharge;q.start=null;return false;}if(s.t<q.nextPulse-1e-9)return false;if(q.start===null)q.start=s.t;q.nextPulse=s.t+rules.pulse;
  for(const a of [...new Set([...s.aliens,...s.nests])])if(a.alive!==false&&a.hp>0&&a.type!=='desert-worm'&&canConeHit(u,a,s,services)){hit(a,1,u.id,s,services);if(s.aliens.includes(a))a.cooledUntil=s.t+rules.slowDuration;}
  for(const e of incomingEruptions(s))if(canConeHit(u,e,s,services))quenchEruption(e,s,services);
  s.coolingPulses??=[];s.coolingPulses.push({x:u.x,y:u.y,angle:u.angle,until:s.t+.16});services.emitAcousticEvent?.(u,280);return true;
 }
 function autoQuench(u,s,services={}){
  const q=u?.cooling;
  if(!u?.alive||u.type!=='cooling-trooper'||!q||u.attackMove?.force||u.useOrder)return false;
  if(s.t<q.readyAt-1e-9||s.t<q.nextPulse-1e-9)return false;
  if(q.start!==null&&s.t>=q.start+rules.fire-1e-9)return false;
  const blockedFn=services.blocked||(()=>false);
  const candidates=incomingEruptions(s).filter(e=>
   distance(u,e)<=rules.range+1e-9&&
   (!services.visible||services.visible(u,e))&&
   window.TriumphIndustrialTroopers.clear(u,e,{blocked:blockedFn,props:s.props||[]})
  );
  if(!candidates.length)return false;
  candidates.sort((a,b)=>{
   const ta=allyThreatCount(a,s),tb=allyThreatCount(b,s);
   if((tb>0)!==(ta>0))return tb>0?1:-1;
   if(tb!==ta)return tb-ta;
   if(Math.abs(a.remaining-b.remaining)>0.05)return a.remaining-b.remaining;
   return distance(u,a)-distance(u,b);
  });
  const best=candidates[0];
  u.angle=(services.diagonal||diag)(Math.atan2(best.y-u.y,best.x-u.x));
  if(!spray(u,s,services))return false;
  services.sound?.(13,.08);
  return true;
 }
 function movement(u,time){return u.cooledUntil>time?rules.slow:1;}
 function place(u,point,s,{navigation,blocked,revision}){if(point.x<12||point.x>1012||point.y<42||point.y>752||!u.alive||!u.demolition||u.demolition.remaining<=0||blocked(point.x,point.y)||!Number.isFinite(navigation.routeDistance(u,point,blocked,revision)))return false;u.placeCharge={x:point.x,y:point.y,planting:0};u.useOrder=null;u.focusTarget=null;u.attackMove=null;u.patrol=null;u.order=2;return true;}
 function autoPlace(u,s,{navigation,blocked,revision,visible}={}){
  if(!u?.alive||!u.demolition||u.demolition.remaining<=0||u.placeCharge||u.order===1||u.attackMove?.force||u.useOrder)return false;
  if(s.t<(u.demolition.nextAutoAt||0)-1e-9)return false;
  const threats=[...(s.aliens||[]),...(s.nests||[])].filter(a=>a.alive!==false&&a.hp>0&&a.type!=='desert-worm'&&!a.boss?.untargetable&&distance(u,a)>=20&&distance(u,a)<=220&&(!visible||visible(u,a))).sort((a,b)=>distance(u,a)-distance(u,b));
  if(!threats.length)return false;
  const foe=threats[0],d=distance(u,foe),ux=(foe.x-u.x)/d,uy=(foe.y-u.y)/d;
  const rawSpots=d<=90
   ?[{x:u.x,y:u.y},{x:u.x+ux*24,y:u.y+uy*24},{x:u.x-uy*18,y:u.y+ux*18},{x:u.x+uy*18,y:u.y-ux*18}]
   :[{x:u.x+ux*40,y:u.y+uy*40},{x:u.x+ux*24,y:u.y+uy*24},{x:u.x,y:u.y}];
  const duplicate=pt=>(s.demolitionCharges||[]).some(c=>!c.spent&&distance(c,pt)<64)||(s.humans||[]).some(h=>h!==u&&h.alive&&h.placeCharge&&distance(h.placeCharge,pt)<64);
  const prevAttackMove=u.attackMove&&!u.attackMove.force?{...u.attackMove}:null;
  for(const raw of rawSpots){
   const pt={x:Math.round(raw.x),y:Math.round(raw.y)};
   if(duplicate(pt))continue;
   if(blocked(pt.x,pt.y))continue;
   const routeDist=navigation.routeDistance(u,pt,blocked,revision);
   if(!Number.isFinite(routeDist)||routeDist>72)continue;
   if(place(u,pt,s,{navigation,blocked,revision})){
    if(prevAttackMove)u.placeCharge.resumeAttackMove=prevAttackMove;
    u.demolition.nextAutoAt=s.t+4.0;
    return true;
   }
  }
  return false;
 }
 function planting(u,s,dt,{navigate,blocked=()=>false}){const p=u.placeCharge;if(!p)return false;if(!u.alive||!u.demolition?.remaining){u.placeCharge=null;return false;}if(distance(u,p)>4||blocked(p.x,p.y)){p.planting=0;navigate(u,p.x-u.x,p.y-u.y,dt,36);return true;}p.planting+=dt;if(p.planting+1e-9>=rules.plant){s.demolitionCharges??=[];s.demolitionCharges.push({x:p.x,y:p.y,owner:u.id,armedAt:s.t+rules.arm});u.demolition.remaining--;const resume=p.resumeAttackMove;u.placeCharge=null;if(resume){u.attackMove=resume;u.order=2;}else{u.order=3;u.anchor={x:u.x,y:u.y};}}return true;}
 function step(s,services){if(s.coolingPulses)s.coolingPulses=s.coolingPulses.filter(p=>p.until>s.t);for(const u of s.humans){const q=u.cooling;if(q?.start!==null&&q&&s.t>=q.start+rules.fire-1e-9){q.readyAt=q.start+rules.fire+rules.recharge;q.start=null;}}for(const c of s.demolitionCharges||[]){if(c.spent||s.t<c.armedAt-1e-9||!s.aliens.some(a=>a.alive&&a.hp>0&&a.type!=='desert-worm'&&distance(c,a)<=rules.trigger&&services.visible(c,a)))continue;c.spent=true;services.burst(c.x,c.y,rules.blast,'#ffb86b');services.emitAcousticEvent?.(c,280);for(const a of [...new Set([...s.aliens,...s.nests])])if(a.alive!==false&&a.hp>0&&distance(c,a)<=rules.blast&&window.TriumphIndustrialTroopers.clear(c,a,{blocked:services.blocked,props:[]}))hit(a,rules.damage,c.owner,s,services);for(const p of s.props||[])if(!p.wall&&p.hp>0&&distance(c,p)<=rules.blast&&window.TriumphIndustrialTroopers.clear(c,p,{blocked:services.blocked,props:[]})){p.hp-=rules.damage;if(p.hp<=0)services.destroyProp(p);}}if(s.demolitionCharges)s.demolitionCharges=s.demolitionCharges.filter(c=>!c.spent);}
 return {rules,initialize,spray,autoQuench,incomingEruptions,movement,place,autoPlace,planting,step};
})();
