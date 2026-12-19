import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {MALL} from '../src/mallSite.js'
import {market,wanda} from '../src/commerce.js'
import {layout} from '../src/forecourt.js'
import {HOME,byId,placesFor} from '../src/places.js'
import {orientDistance,rect} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld()
placesFor(g)
const mat=new MeshBasicMaterial(),land=new Landmarks({g,m:new Proxy({},{get(){return mat}})})
import {eastStalls} from '../src/marketEast.js'
const east=eastStalls(g).spaces.map(q=>({...q,x:q.a,z:q.v}))
const stalls=[...layout(g).stalls,...east],full=stalls.filter(a=>a.occupied)
console.log('east slots',east.length,'parked',east.filter(a=>a.occupied).length)
let walls=[]
land.collide=a=>{walls.push(a);g.addCollider(a)}
function construct(){
 const place=new Place(land,1591,-2126,Math.PI/2)
 market(place)
 return Object.values(place.k.data).map(b=>b.index.length/3)
}
const counts=construct()
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 const span=(a,u,v)=>Math.abs(a.co*u+a.si*v)*a.hw+Math.abs(-a.si*u+a.co*v)*a.hd
 const inside=(u,v)=>Math.abs(dx*u+dz*v)<span(a,u,v)+span(b,u,v)
 return inside(a.co,a.si)&&inside(-a.si,a.co)&&inside(b.co,b.si)&&inside(-b.si,b.co)
}
let obstructions=0
for(const slot of full){
 const cx=1591-slot.z,cz=slot.x-2126
 const collider=walls.find(w=>Math.hypot(w.x-cx,w.z-cz)<.01)
 assert(collider,'parked car has collision')
 const other=walls.filter(a=>a!==collider&&overlap(a,collider))
 if(other.length&&obstructions++<8)console.log('blocked',slot.model,slot.x,slot.z,other.map(q=>[q.z+2126,1591-q.x,q.hw,q.hd]))
}
console.log({slots:stalls.length,parked:full.length,obstructions})
assert.equal(obstructions,0)
let tested=0
for(const road of g.roads){
 for(const s of road.segs){
  if(s.x<1460||s.x>1978||s.z< -2320||s.z> -1940)continue
  for(let i=0;i<=s.len;i+=.29){
   const x=s.a.x+i*s.dx,z=s.a.z+i*s.dz
   tested++
   for(const side of [-1.03,0,1.03]){
    const h=g.solid(x+s.rx*side,z+s.rz*side,1.064)
    if(h)throw new Error('Drive aisle obstructed '+JSON.stringify([road.id,x,z,h.x,h.z,h.hw,h.hd]))
   }
  }
 }
}
assert(!g.solid(HOME.x,HOME.z,1.38))
assert.equal(g.snap(HOME).s.r.id,785432150)
assert.equal(g.roads.filter(a=>a.name==='皮革城广场').length,0)
land.collide=()=>{}
assert.deepEqual(construct(),counts,'loaded geometry should be deterministic after clearing the previous chunk')
land.collide=a=>g.addCollider(a)
wanda(new Place(land,MALL.x,MALL.z,MALL.a))
for(const [a,b] of [[HOME,byId.mall],[byId.mall,byId.leather]]){
 const path=g.plan(a,b)
 assert(path&&!path.reverseFallback)
 for(let i=0;i<path.len;i+=.29){
  const hit=path.at(i)
  assert(!g.solid(hit.x,hit.z,1.12),'gap in route')
  tested++
 }
 console.log('Side to side',Math.round(path.len),'m')
}
console.log(tested,'samples clear')