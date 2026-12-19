import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {placesFor,siteAt} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {twinPonds} from '../src/twinPonds.js'
import {BAY,poolToWorld,poolLocal,bayRise,bayCrossing,bayPool,pondRing} from '../src/pondSite.js'
import {Motion,initial} from '../src/motion.js'
import {inPoly} from '../src/math.js'

globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
const q=placesFor(g).find(p=>p.id==='area-baying')
const land=new Landmarks({g,m:{}})
const place=new Place(land,BAY.x,BAY.z,BAY.a)
const road=g.nearest(q.x,q.z,1)
assert.equal(road.s.r.id,785432578)
assert(road.d<.08&&!g.solid(q.x,q.z,1.31))
assert.equal(siteAt(g,q.anchor).district.id,q.id)
assert(g.footbridges.find(b=>b.p===bayCrossing))
assert(g.ponds.find(b=>b.p===bayPool))
let samples=0
for(let u=-38;u<=37;u+=.417)for(let v=-12;v<=16;v+=.499){
 const {x,z}=poolToWorld(u,v)
 assert(!g.solid(x,z,.087),'existing building inside park '+u+' '+v)
 assert(g.nearest(x,z,3.27)==null,'park overlaps road')
 const water=inPoly(pondRing,u,v)
 if(Math.abs(u)>2.17||!water)assert.equal(g.isWater(x,z),water)
 ++samples
}
twinPonds(place)
let triangles=0
for(const b of Object.values(place.k.data)){
 assert(b.p.length===b.n.length&&b.n.length===b.c.length&&b.uv.length*3===b.p.length*2)
 assert(b.p.every(Number.isFinite)&&b.uv.every(Number.isFinite)&&b.n.every(Number.isFinite))
 assert(b.index.every(i=>i>=0&&i<b.p.length/3))
 triangles+=b.index.length/3
}
for(const [u,start,stop,heading] of [[0,15,-11,BAY.a],[-1.16,15,-11,BAY.a],[1.35,-11,15,BAY.a+Math.PI],[17.8,14.37,8,BAY.a],[-18,13,7,BAY.a]]){
 const pos={...poolToWorld(u,start),h:heading}
 const p={...initial(pos),y:g.ground(pos.x,pos.z),mode:'walk'}
 const motion=Object.assign(Object.create(Motion.prototype),{g,p,camera:{mode:0,yaw:p.h},game:{ui:{toast(){}},env:{time:4},navigation:{auto:false},profile:{distance:0,top:0}},car:{root:{},cockpit:{g:{}}},walker:{update(){}},hitTimer:0,boundaryTime:0})
 let lift=0,v=start
 for(let n=0;n<500&&(v-stop)*(start-stop)>0;n++){
  motion.update(.016,{gas:1,lr:0,stop:0,fast:true})
  const coords=poolLocal(p.x,p.z)
  v=coords[1]
  assert(!g.isWater(p.x,p.z))
  lift=Math.max(lift,p.y-g.height(p.x,p.z))
 }
 if(Math.abs(u)>3)assert(v>=9.94&&v<11.35)
 else{
  assert(Math.abs(v-stop)<.156)
  assert(Math.abs(lift-bayRise(0))<.042)
 }
}
console.log('Dongbaying',samples,'survey samples,',triangles,'triangles, both directions, bank stops, through gate',siteAt(g,q).district.name)
