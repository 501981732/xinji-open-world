import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {placesFor,siteAt,byId} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {temple,QL} from '../src/temple.js'
import {Motion,initial} from '../src/motion.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
const land=new Landmarks({g,m:{}})
const place=new Place(land,QL.x,QL.z,QL.a)
temple(place)
const point=(u,v)=>{const [x,z]=place.pt(u,v);return {x,z,h:QL.a,y:g.ground(x,z)}}
const forward=(p)=>(p.z-QL.z)*place.co-(p.x-QL.x)*place.si
const q=byId['area-qingli']
assert(g.snap(q).s.r.id===785432207&&!g.solid(q.x,q.z,1.61))
assert(siteAt(g,q).poi.id===q.id)
let tested=0
for(const b of Object.values(place.k.data)){
 assert(b.p.length===b.n.length&&b.n.length===b.c.length&&b.uv.length*3===b.p.length*2)
 assert(b.p.every(Number.isFinite)&&b.uv.every(Number.isFinite))
 tested+=b.index.length/3
}
console.log('Triangle count',tested)
for(const [x,start,stop] of [[-10.4,85,61],[1.46,128.4,14.39],[10.4,85,61],[0,84,43],[5.14,84,64]]){
 const pos=point(x,start)
 const p={...initial(pos),y:pos.y,mode:'walk'}
 const movement=Object.assign(Object.create(Motion.prototype),{g,p,camera:{mode:0,yaw:p.h},game:{ui:{toast(){}},env:{time:4},navigation:{auto:false},profile:{distance:0,top:0}},car:{root:{},cockpit:{g:{}}},walker:{update(){}},hitTimer:0,boundaryTime:0})
 let max=0,wet=false
 for(let step=0;step<1750&&forward(p)>stop;step++){
  movement.update(.018,{gas:1,lr:0,stop:0,fast:true})
  wet||=g.isWater(p.x,p.z)
  max=Math.max(max,p.y-g.height(p.x,p.z))
 }
 console.log(x,forward(p).toFixed(2),max.toFixed(2),wet)
 if(x===5.14)assert(forward(p)>80)
 else{
  assert(Math.abs(forward(p)-stop)<.15)
  assert(max>1.18&&max<2.04)
  if(x===1.46)assert(max>1.99)
 }
 assert(!wet)
}
