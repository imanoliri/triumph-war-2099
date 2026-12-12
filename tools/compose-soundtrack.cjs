'use strict';
// Newly authored local TRI067 & TRI114 motifs: see docs/SOUNDTRACK.md.
function compose(){
const themes=[
 ['title',72,0,[0,4,7,11,7,4,2,7],[0,5,9,7]],
 ['snow',60,88,[0,7,12,10,7,3,5,2],[0,3,8,5]],
 ['maritime',65,10,[0,2,4,7,9,7,4,2],[0,7,9,5]],
 ['capital',62,62,[0,3,7,5,10,7,3,2],[0,5,3,7]],
 ['desert',64,104,[0,1,4,7,8,7,4,1],[0,1,5,7]],
 ['jungle',67,12,[0,3,5,7,10,5,3,7],[0,5,3,10]],
 ['volcanic',57,81,[0,1,7,6,3,1,6,7],[0,1,6,3]],
 ['undercity',59,89,[0,2,3,7,6,3,2,6],[0,6,3,2]]
];
const matrix={};
for(const [key,root,program,melody,bass] of themes){
 const notes=[],beat=key==='snow'?.6:key==='volcanic'?.375:.5;
 for(let bar=0;bar<8;bar++){
  const t=bar*4*beat,base=root-24+bass[bar%4];
  notes.push([t,beat*3.5,base,.55,0,32]);
  for(let step=0;step<8;step++){
   const at=t+step*beat/2;
   notes.push([at,beat*.42,root+melody[(step+bar*3)%8],.52,1,program]);
   if(step%2===0)notes.push([at,beat*.18,step===4?38:35,.4,9,0]);
  }
  notes.push([t,beat*3.2,root-12+bass[bar%4],.25,2,89]);
 }
 notes.sort((a,b)=>a[0]-b[0]);
 matrix[key]={duration:32*beat,notes};
}
const planetThemes=[
 {
  key:'industrial',root:55,beat:.42,lead:30,bassProg:38,pad:90,
  melody:[0,3,5,6,7,10,7,3],bass:[0,0,5,3],
  bassSteps:[0,2,3,4,6],bassVel:.6,leadSteps:[0,1,2,3,4,5,6,7],leadDur:.38,leadVel:.54,
  drums:{0:[36,.52],1:[56,.28],2:[38,.46],3:[36,.42],4:[36,.52],5:[51,.32],6:[38,.48],7:[56,.3]}
 },
 {
  key:'mercenary',root:61,beat:.46,lead:27,bassProg:34,pad:50,
  melody:[0,2,4,7,9,7,5,2],bass:[0,5,7,10],
  bassSteps:[0,2,3,4,6],bassVel:.56,leadSteps:[0,1,2,3,4,5,6,7],leadDur:.4,leadVel:.52,
  drums:{0:[36,.48],1:[42,.24],2:[38,.46],3:[42,.24],4:[36,.48],5:[38,.28],6:[38,.48],7:[38,.32]}
 },
 {
  key:'toxic-marsh',root:58,beat:.56,lead:71,bassProg:39,pad:92,
  melody:[0,1,4,6,7,6,3,1],bass:[0,1,6,3],
  bassSteps:[0,3,6],bassVel:.5,leadSteps:[0,1,2,4,5,6],leadDur:.52,leadVel:.48,
  drums:{0:[35,.42],2:[37,.28],4:[41,.36],5:[35,.34],6:[44,.26]}
 },
 {
  key:'airless-moon',root:66,beat:.64,lead:98,bassProg:35,pad:91,
  melody:[0,7,12,14,7,5,2,7],bass:[0,7,5,2],
  bassSteps:[0,4],bassVel:.44,leadSteps:[0,2,5,6],leadDur:.72,leadVel:.46,
  drums:{0:[51,.22],3:[42,.16],4:[53,.24],7:[42,.16]}
 },
 {
  key:'floating-habitats',root:69,beat:.48,lead:80,bassProg:36,pad:88,
  melody:[0,4,6,7,11,9,6,4],bass:[0,7,9,4],
  bassSteps:[0,2,4,6],bassVel:.52,leadSteps:[0,1,2,3,4,5,6,7],leadDur:.44,leadVel:.5,
  drums:{0:[36,.44],1:[46,.22],2:[38,.42],3:[51,.22],4:[36,.44],5:[46,.22],6:[38,.42],7:[51,.24]}
 },
 {
  key:'abandoned',root:56,beat:.58,lead:48,bassProg:33,pad:49,
  melody:[0,2,3,7,8,7,3,2],bass:[0,8,5,7],
  bassSteps:[0,4],bassVel:.48,leadSteps:[0,2,4,6],leadDur:.82,leadVel:.46,
  drums:{0:[35,.38],4:[41,.3],6:[44,.2]}
 },
 {
  key:'orbital-scrapyard',root:63,beat:.44,lead:99,bassProg:39,pad:95,
  melody:[0,3,6,10,12,10,6,1],bass:[0,6,3,1],
  bassSteps:[0,1,4,5],bassVel:.54,leadSteps:[0,1,2,3,4,5,6,7],leadDur:.36,leadVel:.5,
  drums:{0:[36,.46],1:[42,.24],2:[37,.38],3:[36,.42],4:[38,.44],5:[51,.26],6:[36,.42],7:[42,.24]}
 }
];
for(const p of planetThemes){
 const notes=[],beat=p.beat,totalDuration=32*beat;
 const push=(at,dur,pitch,vel,ch,prog)=>{
  const clamped=Math.min(dur,totalDuration-at);
  if(clamped>0)notes.push([at,clamped,pitch,vel,ch,prog]);
 };
 for(let bar=0;bar<8;bar++){
  const t=bar*4*beat,base=p.root-24+p.bass[bar%4];
  for(const step of p.bassSteps){
   const at=t+step*beat/2;
   const octaveBoost=step===3||step===6?12:0;
   push(at,beat*(p.bassSteps.length<=2?1.8:.44),base+octaveBoost,p.bassVel,0,p.bassProg);
  }
  for(let step=0;step<8;step++){
   const at=t+step*beat/2;
   if(p.leadSteps.includes(step)){
    push(at,beat*p.leadDur,p.root+p.melody[(step+bar*3)%8],p.leadVel,1,p.lead);
   }
   const hit=p.drums[step];
   if(hit)push(at,beat*.18,hit[0],hit[1],9,0);
  }
  push(t,beat*3.2,p.root-12+p.bass[bar%4],.25,2,p.pad);
 }
 notes.sort((a,b)=>a[0]-b[0]);
 matrix[p.key]={duration:totalDuration,notes};
}
return matrix;
}
module.exports={compose};
if(require.main===module){
const fs=require('node:fs');
const file=require('node:path').resolve(__dirname,'../assets/audio/music-data.js'),original=fs.readFileSync(file,'utf8').split(/\r?\n/)[0];fs.writeFileSync(file,original+'\n\n// Original TRI067 & TRI114 compositions; reproducible source: tools/compose-soundtrack.cjs.\nwindow.ROYALTY_FREE_MUSIC='+JSON.stringify(compose())+';\n');
}
