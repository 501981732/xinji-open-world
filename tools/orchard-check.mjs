import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {groveCenter,groveWalk,grovePoint,groveUV,groveStop,GROVE,groveRows,groveZone,trails,trailLines,nearPath,groveClear,gatePoles} from '../src/orchardSite.js'
import {HOME,byId,placesFor,siteAt,pinOf} from '../src/places.js'
import {inPoly,dist} from '../src/math.js'
import {evidence} from '../src/siteEvidence.js'
import {Landmarks} from '../src/landmarks.js'

globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const q=byId.orchard,village=all.find(t=>t.id==='p201204')
assert.equal(village.name,'苗家营村')
assert.equal(village.parent,'前营乡')
assert.equal(siteAt(g,village).poi,undefined)
assert.equal(pinOf(q),q.anchor)
assert(dist(q.anchor,groveCenter)<.001)
assert(village.z<groveCenter.z&&groveCenter.z<groveWalk.z&&groveWalk.z<groveStop.z)
assert.equal(g.nearest(q.x,q.z,6).s.r.name,'六前公路')
assert.equal(g.nearest(q.x,q.z,6).s.r.id,785432974)
assert(q.mapLabel.includes('推定')&&evidence(q)[1].includes('无法确定'))
assert.equal(siteAt(g,groveWalk).poi,q)
assert.equal(siteAt(g,q.anchor).poi,q)
assert(!g.solid(groveWalk.x,groveWalk.z,.41))
assert(!g.solid(q.x,q.z,1.64))
for(const start of [HOME,byId.mall,byId.station,village]){
 const plan=g.plan(start,q)
 assert(plan&&plan.len<24000&&!plan.reverseFallback)
 assert(dist(plan.pts.at(-1),groveStop)<6)
}
assert.equal(trails.length,3)
const mock=new MeshBasicMaterial(),land=new Landmarks({g,scenery:new Group(),m:new Proxy({},{get(){return mock}}),exhibition:{sync(){}}})
land.refresh(GROVE.x,GROVE.z,0)
let steps=0,total=0
for(const [i,{path}] of trails.entries()){
 const line=trailLines[i]
 assert.equal(line.length,2*path.length)
 for(let j=1;j<path.length;j++){
  const [a,b]=path[j-1],[c,d]=path[j]
  const range=Math.hypot(c-a,d-b)
  total+=range
  assert(range<5)
  for(let j=0;j<range;j+=.15){
   const u=a+(c-a)*j/range,v=b+(d-b)*j/range
   const {x,z}=grovePoint(u,v),[U,V]=groveUV(x,z)
   assert(Math.hypot(u-U,v-V)<1e-6)
   assert(!g.solid(x,z,.48),'Blocked path at '+x+' '+z)
   assert(!g.isWater(x,z))
   if(v>1){
    assert(inPoly(groveZone,x,z))
    assert(nearPath(u,v))
    assert(Math.abs(g.ground(x,z)-g.height(x,z)-.101)<.01)
   }
   steps++
  }
 }
}
for(const t of [...groveRows,...gatePoles]){
 assert(groveClear(t.x,t.z))
 assert(g.solid(t.x,t.z,.12))
 assert(!g.nearRoad(t.x,t.z,2.5))
}
let shapes=0
const obj=land.items.find(a=>a.name===q.name).obj
obj.traverse(o=>{
 if(!o.isMesh)return
 for(const k of ['position','normal','color','uv'])assert(o.geometry.attributes[k].array.every(Number.isFinite))
 if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))
 shapes++
})
assert(shapes>20)
console.log({steps,paths:Math.round(total),trees:groveRows.length,shapes})
