import {inMall} from './mallWalk.js'
import {inFoyer} from './pictureHouse.js'
import {abs,clamp,max,ceil,Heap,mix,hypot,ahead,sin,cos,dist,dist2} from './math.js'
import {inRetail} from './concourse.js'
import {inGallery} from './gallery.js'
import {inRinkHall} from './ice.js'

import {inXY} from './xinyuSite.js'
export const indoor=p=>inMall(p)||inXY(p)||inFoyer(p)||inRetail(p)||inGallery(p)||inRinkHall(p)
const step=.44
const besideCar=(q,car,margin)=>{
 if(!car||dist2(q,car)>11)return false
 const dx=q.x-car.x,dz=q.z-car.z,c=cos(car.h),s=sin(car.h)
 return abs(dx*c+dz*s)<1.04+margin&&abs(dx*s-dz*c)<2.37+margin
}
const walkable=(g,car,q,r=.235)=>!besideCar(q,car,r)&&!g.solid(q.x,q.z,r)&&!indoor(q)&&!g.isWater(q.x,q.z)&&g.within(q.x,q.z)

// Sweep the volume, including the passage between successive waypoints.
// Reject inaccessible height changes even where two roads overlap on a map.
export function straight(g,car,a,b,r=.235){
 const n=max(1,ceil(dist(a,b)/.27))
 let y=a.y??g.support(a.x,a.z)
 for(let i=1;i<=n;i++){
  const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n)
  if(!walkable(g,car,{x,z},r))return false
  const h=g.support(x,z,y)
  if(abs(h-y)>.49)return false
  y=h
 }
 return b.y==null||abs(y-b.y)<.65
}

// Local A* is used only when a direct line and recent footsteps both fail.
// It has its own occupancy cache per search, as the player's car can move.
export function walkRound(g,car,a,b,r=.235){
 const extent=ceil((dist(a,b)+4.1)/step)
 const heap=new Heap(),open=new Map(),closed=new Set()
 const key=(x,z)=>x*8192+z
 const push=o=>heap.push(o,o.f)
 push({x:a.x,z:a.z,y:a.y??g.support(a.x,a.z),f:dist(a,b),i:0,j:0,cost:0})
 while(heap.a.length&&closed.size<890){
  const cur=heap.pop(),id=key(cur.i,cur.j)
  if(closed.has(id))continue
  closed.add(id)
  if(dist2(cur,b)<.86&&straight(g,car,cur,b,r)){
   let q=cur
   const path=[b]
   while(q.parent){path.push(q);q=q.parent}
   const out=[]
   let from=a
   for(let i=path.length-1;i>=0;){
    let n=i
    while(n>0&&straight(g,car,from,path[n-1],r))n--
    out.push({x:path[n].x,z:path[n].z,y:path[n].y})
    from=path[n];i=n-1
   }
   return out
  }
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   if(!u&&!v)continue
   const i=cur.i+u,j=cur.j+v
   if(abs(i)>extent||abs(j)>extent)continue
   const id=key(i,j)
   if(closed.has(id))continue
   const cost=cur.cost+hypot(u,v)*step
   if((open.get(id)??Infinity)<=cost+.001)continue
   const x=a.x+i*step,z=a.z+j*step
   const n={x,z,i,j,parent:cur,y:g.support(x,z,cur.y),cost,f:cost+dist({x,z},b)*1.065}
   if(!straight(g,car,cur,n,r))continue
   open.set(id,cost)
   push(n)
  }
 }
 return []
}

export function companySpot(g,car,p,h,arrival=false){
 const q={x:p.x,z:p.z,y:p.y-(p.zJump||0)}
 // Leave the dominant hand free. In a narrow gate, fall in single file.
 for(const [forward,side] of (arrival?[[2.18,1.22],[2.18,-1.22],[1.44,.63],[1.44,-.63]]:[]).concat(
  [[1.08,.94],[1.14,-.91],[.46,1.09],[.61,-1.06],[-.72,.96],[-.72,-.96],[1.2,0],[-1.12,0]])){
  const u=ahead(q,h,forward,side)
  if(straight(g,car,q,u,.288)){
   u.y=g.support(u.x,u.z,q.y)
   return u
  }
 }
 return null
}

export class Trail{
 constructor(g){this.g=g;this.last=[];this.path=[];this.retry=0}
 clear(){this.path=[];this.last=[];this.retry=0}
 remember(p){
  if(p.zJump>.23)return
  const q={x:p.x,z:p.z,y:p.y-(p.zJump||0)}
  if(!this.last.length||dist2(this.last[0],q)>.15){
   this.last.unshift(q)
   if(this.last.length>102)this.last.pop()
  }
 }
 next(car,a,b,dt,walking){
  this.retry-=dt
  if(straight(this.g,car,a,b)){
   this.path=[];this.retry=0
   return b
  }
  if(walking){
   for(let i=0;i<this.last.length;i+=2){
    const mark=this.last[i]
    if(dist2(a,mark)<.16||dist2(a,mark)>100)continue
    if(straight(this.g,car,a,mark)){
     this.path=[]
     return mark
    }
   }
  }
  while(this.path.length&&dist2(a,this.path[0])<.035)this.path.shift()
  if(this.path.length&&!straight(this.g,car,a,this.path[0]))this.path.length=0
  if(this.retry<=0&&!this.path.length){
   this.path=walkRound(this.g,car,a,b)
   this.retry=.43
  }
  return this.path[0]||null
 }
}

// Compute a short flight in fixed 1/120 s steps so preview and playback
// have identical ground bounces on a slow phone and on a high-refresh GPU.
// The whole fetch path is checked before the player lets go of the ball.
const rate=120
export const ballRadius=.039
export function lob(g,car,start,h,v,wet=false){
 let p={x:start.x,y:start.y,z:start.z},vy=2.54+v*.14
 const path=[p],impacts=[]
 const dx=sin(h),dz=-cos(h)
 let floor=g.support(start.x,start.z),rolling=false,next=0
 for(let n=1;n<rate*5;n++){
  const x=p.x+v*dx/rate,z=p.z+v*dz/rate,y=p.y+vy/rate-4.905/(rate*rate)
  const support=g.support(x,z,floor)
  if(abs(support-floor)>.43)return null
  floor=support
  if(--next<=0){
   const near=g.nearest(x,z,14,s=>s.r.grade>=2)
   if(near&&near.d<near.s.r.w*.5+.69||g.nearRail(x,z,.59)||!walkable(g,car,{x,z},.34))return null
   next=max(1,Math.floor(23/(v+.2)))
  }
  vy-=9.81/rate
  p={x,z,y:max(floor+ballRadius,y)}
  if(y<=floor+ballRadius||rolling){
   if(rolling||abs(vy)<.87){rolling=true;vy=0;v=max(0,v-2.85/rate);p.y=floor+ballRadius}
   else {
    impacts.push(n/rate)
    vy=-vy*(wet?.308:.456)
    v*=wet?.433:.594
   }
  }
  path.push(p)
  if(rolling&&v<.04)break
 }
 if(!rolling||!walkable(g,car,p,.36))return null
 const level={...start,y:g.support(start.x,start.z)}
 if(!straight(g,car,level,p,.30))return null
 return {path,h,impacts,rate,length:dist(start,p),time:(path.length-1)/rate,end:p}
}
export function throwPlan(g,car,start,h,wet){
 for(const v of [10.6,7.25,4.12])for(const offset of [0,.125,-.125,.238,-.238]){
  const shot=lob(g,car,start,h+offset,v,wet)
  if(shot)return shot
 }
 return null
}
export function atTime(shot,t){
 const k=clamp(t*rate,0,shot.path.length-1),i=Math.floor(k)
 const q=shot.path[i],r=shot.path[i+1]||q
 return {x:mix(q.x,r.x,k-i),z:mix(q.z,r.z,k-i),y:mix(q.y,r.y,k-i)}
}
