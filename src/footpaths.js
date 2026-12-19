import {levelGoal} from './roadNames.js'
import {makeRoute} from './geo.js'
import {Heap,cos,sin,TAU,max,min,abs,ceil,mix,dist,hypot,round} from './math.js'

// Game directions only. Long walking and cycling trips use a two-way street
// graph without motorways. Try local shortcuts on dry, clear ground, keeping
// longer shortcuts close to mapped streets and away from railway tracks.
const dirs=Array.from({length:8},(_,i)=>[round(cos(i*TAU/8)),round(sin(i*TAU/8))])
export function walkPath(g,a,dest,bike=false,local=true){
 const length=dist(a,dest),long=length>382
 if(length<2.1||length>(local?382:2460)||levelGoal(dest)||g.onXinBridge(a)||g.onCanalBridge(a))return null
 const padBody=bike?.86:.5
 let artery=false
 const test=(x,z)=>{
  if(g.solid(x,z,padBody)||g.isWater(x,z))return false
  const road=g.nearest(x,z,long?17:11)
  if(long&&!road)return false
  if(!local&&road?.s.r.one&&road.s.r.grade===3&&road.d<1.42&&hypot(a.x-x,a.z-z)>7&&hypot(dest.x-x,dest.z-z)>7){
   if(!g.junctions.at(x,z).some(n=>n.cross&&hypot(n.x-x,n.z-z)<14)){artery=true;return false}
  }
  if(g.nearRail(x,z,1.4)&&!road?.s.r.bridge)return false
  if(road&&(road.s.r.grade===4||(road.s.r.bridge||road.s.canal)&&g.lift(road.s,road.t)>.69))return false
  return true
 }
 const clear=(a,b)=>{
  const n=ceil(dist(a,b)/.38)
  for(let i=1;i<=n;i++)if(!test(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n)))return false
  return true
 }
 const make=path=>{
  let line=[path[0]]
  for(let i=0;i<path.length-1;){
   let j=path.length-1
   while(j>i+1&&!clear(path[i],path[j]))j--
   if(j===i+1&&!clear(path[i],path[j]))return null
   line.push(path[j]);i=j
  }
  const goal=line.at(-1)
  const s={r:{name:bike?'骑行':'步行',w:5.7,grade:0,bridge:false}}
  const from={x:a.x,z:a.z,d:0,s},to={x:goal.x,z:goal.z,d:dist(goal,dest),s}
  const r=makeRoute(from,to,line.slice(1,-1).map(node=>({node,s})),dest)
  if(!r)return null
  r.walk=true;r.cycle=bike
  // Don't draw a route through a concavity of the playable boundary.
  for(let i=0;i<=r.len;i+=2.6){
   const p=r.at(i)
   if(!g.within(p.x,p.z))return null
  }
  return r
 }
 if(clear(a,dest))return make([a,dest])
 if(long||artery)return null
 const pitch=length>155?1.625:length>70?1.29:1.045
 const open=new Heap(),seen=new Map()
 const goal=dist(a,dest),pad=min(56,goal*.43+20)
 const left=min(a.x,dest.x)-pad,right=max(a.x,dest.x)+pad
 const top=min(a.z,dest.z)-pad,bottom=max(a.z,dest.z)+pad
 const start={x:a.x,z:a.z,i:0,j:0,g:0,h:goal}
 const candidate=(i,j)=>{
  const k=i*65536+j
  if(seen.has(k))return seen.get(k)
  const x=start.x+i*pitch,z=start.z+j*pitch
  const n=x<left||x>right||z<top||z>bottom||!test(x,z)?null:{x,z,i,j,g:Infinity,h:hypot(x-dest.x,z-dest.z)}
  seen.set(k,n)
  return n
 }
 seen.set(0,start);open.push(start,0)
 let best=start,tried=0,since=0
 while(open.a.length&&tried<7500){
  const n=open.pop()
  if(n.done)continue
  n.done=true;tried++;since++
  if(n.h<best.h){best=n;since=0}
  if(n.h<1.55||since>492&&best.h<8)break
  for(const [di,dj] of dirs){
   const m=candidate(n.i+di,n.j+dj)
   if(!m||m.done)continue
   const g2=n.g+pitch*(di&&dj?Math.SQRT2:1)
   if(g2+.001>=m.g)continue
   if(di&&dj&&(!candidate(n.i,n.j+dj)||!candidate(n.i+di,n.j)))continue
   if(!test((n.x+m.x)*.5,(n.z+m.z)*.5))continue
   if(!clear(n,m))continue
   m.prev=n;m.g=g2;open.push(m,g2+1.108*m.h)
  }
 }
 if(best===start||best.h>max(13,min(length*.16,26)))return null
 const path=[]
 for(let n=best;n;n=n.prev)path.push(n)
 return make(path.reverse())
}
export function activePath(g,p,q,mode=p.mode){
 if(mode!=='walk'&&mode!=='bike'||dist(p,q)<3.2)return null
 const cycle=mode==='bike'
 const direct=walkPath(g,p,q,cycle,false)
 if(direct)return direct
 const street=g.plan(p,q,true)
 if(!street)return null
 street.walk=true;street.cycle=cycle;street.street=true
 // Connect starts and ends off the street in actual navigable space.
 // Bridges keep their own elevation and endpoint.
 if(levelGoal(q)&&street.from.d<5)return street
 const enter=street.from.d>5?walkPath(g,p,street.from,cycle):null
 const exit=street.to.d>5?walkPath(g,street.to,q,cycle):null
 if(street.from.d>5&&!enter||street.to.d>5&&!exit&&!levelGoal(q))return null
 if(!enter&&!exit)return street
 // Keep each segment's source road so the arrows follow the deck.
 const ordered=[enter,street,exit].filter(Boolean)
 const via=ordered.flatMap(r=>r.segs.map(k=>({node:k.b,s:k.s})))
 const route=makeRoute(ordered[0].from,ordered.at(-1).to,via,q)
 if(route){route.walk=true;route.cycle=cycle;route.street=true}
 return route
}
export function stopAtRoad(g,q,normal){
 if(q.kind!==0&&q.kind!==1)return normal
 return g.snap(q)?.d>80?8:normal
}
export function approach(g,r){
 if(r&&!r.walk&&r.to.d>80&&r.to.d<382&&r.dest.kind!==4&&r.trail===undefined)r.trail=walkPath(g,r.to,r.dest)
 return r
}
