'use strict';
// Shared four-neighbour distance fields route whole squads around map obstacles.
(() => {
 const size=16,cols=64,rows=48,total=cols*rows;
 let cache=new Map(),contexts=new WeakMap(),curCtx=null,collision;
 // Partition fields by stable collision policy; revisions invalidate only that policy.
 function prepare(blocked,revision){let context=contexts.get(blocked);if(!context){context={cache:new Map(),stamp:undefined,pass:null};contexts.set(blocked,context);}if(revision!==undefined&&revision!==context.stamp){context.cache.clear();context.pass=null;context.stamp=revision;}cache=context.cache;curCtx=context;collision=blocked;}
 function clear(x,y){return y>=40&&y<752&&x>=8&&x<1016&&!(collision(x-4,y-4)||collision(x+4,y-4)||collision(x-4,y+4)||collision(x+4,y+4)||collision(x,y));}
 function line(a,b){const distance=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.ceil(distance/5),dx=b.x-a.x,dy=b.y-a.y;for(let n=1;n<=steps;n++)if(!clear(a.x+dx*n/steps,a.y+dy*n/steps))return false;return true;}
 function passGrid(){if(curCtx?.stamp!==undefined&&curCtx.pass)return curCtx.pass;const pass=new Uint8Array(total);for(let i=0;i<total;i++){const px=(i%cols)*size+size/2,py=Math.floor(i/cols)*size+size/2;if(clear(px,py))pass[i]=1;}if(curCtx?.stamp!==undefined)curCtx.pass=pass;return pass;}
 function field(goal){const gx=Math.max(0,Math.min(cols-1,Math.floor(goal.x/size))),gy=Math.max(2,Math.min(rows-2,Math.floor(goal.y/size))),key=gy*cols+gx;
  if(cache.has(key))return cache.get(key);const pass=passGrid(),distance=new Int16Array(total);distance.fill(-1);let nearest=-1,best=Infinity,visibleNearest=-1,visibleBest=Infinity;
  const pt={x:0,y:0};
  for(let i=0;i<total;i++){if(!pass[i])continue;const px=(i%cols)*size+size/2,py=Math.floor(i/cols)*size+size/2,d=(px-goal.x)**2+(py-goal.y)**2;if(d<best){best=d;nearest=i;}if(d<=1024&&d<visibleBest){pt.x=px;pt.y=py;if(line(pt,goal)){visibleBest=d;visibleNearest=i;}}}
  if(visibleNearest>=0)nearest=visibleNearest;
  if(nearest<0)return null;const queue=new Int16Array(total);let head=0,tail=1;queue[0]=nearest;distance[nearest]=0;
  while(head<tail){const i=queue[head++],x=i%cols,y=Math.floor(i/cols),nd=distance[i]+1;
   if(x>0){const next=i-1;if(pass[next]&&distance[next]<0){distance[next]=nd;queue[tail++]=next;}}
   if(x<cols-1){const next=i+1;if(pass[next]&&distance[next]<0){distance[next]=nd;queue[tail++]=next;}}
   if(y>0){const next=i-cols;if(pass[next]&&distance[next]<0){distance[next]=nd;queue[tail++]=next;}}
   if(y<rows-1){const next=i+cols;if(pass[next]&&distance[next]<0){distance[next]=nd;queue[tail++]=next;}}
  }
  const target={x:(nearest%cols)*size+size/2,y:Math.floor(nearest/cols)*size+size/2};
  const result={distance,target};if(cache.size>=24)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
 }
 const point=i=>({x:(i%cols)*size+size/2,y:Math.floor(i/cols)*size+size/2});
 window.TriumphNavigation={routeDistance(unit,goal,blocked,revision){prepare(blocked,revision);if(!clear(goal.x,goal.y))return Infinity;if(line(unit,goal))return Math.hypot(unit.x-goal.x,unit.y-goal.y);const f=field(goal);if(!f)return Infinity;let best=Infinity;const x=Math.floor(unit.x/size),y=Math.floor(unit.y/size);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const i=ny*cols+nx,p=point(i);if(f.distance[i]>=0&&line(unit,p)&&line(f.target,goal))best=Math.min(best,Math.hypot(unit.x-p.x,unit.y-p.y)+f.distance[i]*size+Math.hypot(f.target.x-goal.x,f.target.y-goal.y));}return best;},reachable(unit,goal,blocked,revision){prepare(blocked,revision);if(!clear(goal.x,goal.y))return false;if(line(unit,goal))return true;const f=field(goal);if(!f)return false;const x=Math.floor(unit.x/size),y=Math.floor(unit.y/size);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const i=ny*cols+nx;if(f.distance[i]>=0&&line(unit,point(i)))return true;}return false;},reset(){contexts=new WeakMap();cache=new Map();curCtx=null;collision=undefined;},destination(unit,goal,blocked){prepare(blocked);if(clear(goal.x,goal.y))return goal;cache.clear();if(curCtx)curCtx.pass=null;const f=field(unit);if(!f)return null;let best=Infinity,chosen=null;for(let i=0;i<total;i++)if(f.distance[i]>=0){const p=point(i),d=(p.x-goal.x)**2+(p.y-goal.y)**2;if(d<best){best=d;chosen=p;}}return chosen;},line(a,b,blocked){prepare(blocked);return line(a,b);},step(unit,goal,blocked,revision){prepare(blocked,revision);
  if(line(unit,goal))return goal;const f=field(goal);if(!f)return null;const x=Math.floor(unit.x/size),y=Math.floor(unit.y/size),index=y*cols+x;let selected=null,best=Infinity;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const next=ny*cols+nx,d=f.distance[next],p=point(next);if(d<0||!line(unit,p))continue;const score=d*size*2+Math.hypot(unit.x-p.x,unit.y-p.y);if(score<best){best=score;selected=p;}}
  return selected;
 }};
})();
