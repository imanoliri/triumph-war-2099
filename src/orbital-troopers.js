'use strict';
// Authored Orbital kits; shared crawler mine damage conventions remain unchanged.
window.TriumphOrbitalTroopers=(()=>{
 const rules=Object.freeze({mines:6,mineArm:1,mineLife:Infinity,mineTrigger:20,mineBlast:32,mineDamage:3,range:130,reload:1.4});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function initialize(u){if(u.type==='mine-layer')u.mineKit={remaining:rules.mines,nextAutoAt:0};}
 function clear(p,blocked){return Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=12&&p.x<=1012&&p.y>=42&&p.y<=752&&window.TriumphDesertRiders.clear(p.x,p.y,4,blocked);}
 function place(u,point,s,{navigation,blocked,revision}){if(!u.alive||!u.mineKit?.remaining||!clear(point,blocked)||!Number.isFinite(navigation.routeDistance(u,point,blocked,revision)))return false;u.placeCharge={x:point.x,y:point.y};u.useOrder=null;u.focusTarget=null;u.attackMove=null;u.patrol=null;u.order=2;return true;}
 function autoPlace(u,s,{navigation,blocked,revision,visible}={}){
  if(!u?.alive||!u.mineKit||u.mineKit.remaining<=0||u.placeCharge||u.order===1||u.attackMove?.force||u.useOrder)return false;
  if(s.t<(u.mineKit.nextAutoAt||0)-1e-9)return false;
  const threats=(s.aliens||[]).filter(a=>a.alive&&a.hp>0&&a.type!=='air'&&a.phase!=='burrow'&&!a.boss?.untargetable&&distance(u,a)>=20&&distance(u,a)<=220&&(!visible||visible(u,a))).sort((a,b)=>distance(u,a)-distance(u,b));
  if(!threats.length)return false;
  const foe=threats[0],d=distance(u,foe),ux=(foe.x-u.x)/d,uy=(foe.y-u.y)/d;
  const rawSpots=d<=85
   ?[{x:u.x,y:u.y},{x:u.x+ux*22,y:u.y+uy*22},{x:u.x-uy*16,y:u.y+ux*16},{x:u.x+uy*16,y:u.y-ux*16}]
   :[{x:u.x+ux*36,y:u.y+uy*36},{x:u.x+ux*22,y:u.y+uy*22},{x:u.x,y:u.y}];
  const duplicate=pt=>(s.orbitalMines||[]).some(m=>distance(m,pt)<56)||(s.humans||[]).some(h=>h!==u&&h.alive&&h.placeCharge&&distance(h.placeCharge,pt)<56);
  const prevAttackMove=u.attackMove&&!u.attackMove.force?{...u.attackMove}:null;
  for(const raw of rawSpots){
   const pt={x:Math.round(raw.x),y:Math.round(raw.y)};
   if(duplicate(pt)||!clear(pt,blocked))continue;
   const routeDist=navigation.routeDistance(u,pt,blocked,revision);
   if(!Number.isFinite(routeDist)||routeDist>72)continue;
   if(place(u,pt,s,{navigation,blocked,revision})){
    if(prevAttackMove)u.placeCharge.resumeAttackMove=prevAttackMove;
    u.mineKit.nextAutoAt=s.t+3.5;
    return true;
   }
  }
  return false;
 }
 function planting(u,s,dt,{navigate,blocked}){if(!u.mineKit||!u.placeCharge)return false;const p=u.placeCharge;if(!u.alive||!u.mineKit.remaining){u.placeCharge=null;return false;}if(!clear(p,blocked)){u.placeCharge=null;u.order=3;u.anchor={x:u.x,y:u.y};return true;}if(Math.hypot(u.x-p.x,u.y-p.y)>4){navigate(u,p.x-u.x,p.y-u.y,dt,36);return true;}s.orbitalMines??=[];s.orbitalMines.push({x:p.x,y:p.y,age:0,owner:u.id});u.mineKit.remaining--;const resume=p.resumeAttackMove;u.placeCharge=null;if(resume){u.attackMove=resume;u.order=2;}else{u.order=3;u.anchor={x:u.x,y:u.y};}return true;}
 function step(s,dt,services){window.TriumphDesertRiders.updateMines(s.orbitalMines||[],dt,{...services,aliens:s.aliens},rules);}
 return {rules,initialize,place,autoPlace,planting,step};
})();
