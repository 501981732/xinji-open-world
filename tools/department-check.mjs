import assert from 'node:assert/strict'
import fs from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {placesFor,byId,siteAt,HOME} from '../src/places.js'
import {matchingStop,stationsOf} from '../src/service503.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {inXY,xyPoint,xyLocal,xyReplace,xyCars} from '../src/xinyuSite.js'
import {walkPath} from '../src/footpaths.js'
import {dist} from '../src/math.js'
import {evidence} from '../src/siteEvidence.js'
import {findCrossings} from '../src/districts.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g),q=byId.xinyulou,bus=matchingStop(q)
const m=new MeshBasicMaterial(),land=new Landmarks({g,m:new Proxy({},{get:()=>m})})
const item=land.items.find(t=>t.name==='信誉楼商厦')
const p=new Place(land,item.x,item.z,item.a)
item.make(p)
let triangles=0,checks=0
for(const [k,b] of Object.entries(p.k.data)){
 assert.ok(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.uv.every(Number.isFinite),k)
 assert.ok(b.index.every(i=>i*3<b.p.length),k)
 triangles+=b.index.length/3
}
assert.ok(triangles>3000)
const road=s=>findCrossings(s,g.crossings,HOME)
assert.deepEqual(g.streetNames.get('新开街').map(r=>r.id).sort(),[785432756,785432993])
const xk=road('兴华路新开街口')[0],sc=road('兴华路顺城街口')[0]
assert.ok(xk.z<q.anchor.z&&sc.z>q.anchor.z&&q.anchor.x>sc.x+30)
assert.ok(q.z<sc.z&&q.x<q.anchor.x-20)
assert.equal(bus.code,2);assert.equal(bus.name,'信誉楼');assert.ok(bus.z>sc.z)
assert.ok(evidence(q).flat().some(t=>t.includes('xinyulou.cn')))
assert.ok(all.some(t=>t.id==='road-新开街'&&evidence(t)))
for(const t of [q,q.anchor,xyPoint(0,-2)])assert.equal(siteAt(g,t).poi?.id,q.id)
for(const t of [sc,{x:-8,z:1770},bus])assert.notEqual(siteAt(g,t).poi?.id,q.id)
assert.ok(g.plan(HOME,q).len>3500)
assert.ok(!g.solid(q.x,q.z,1.68))
for(const [x,z] of xyCars){
 const a=xyPoint(x,z)
 assert.equal(g.solid(a.x,a.z,.14)?.kind,'停放车辆')
}
for(let c of g.tiles.values())for(let b of c.buildings)assert.ok(!xyReplace(b.x,b.z))
for(const u of [-.657,-.3,0,.29,.656]){
 let last
 for(let v=29;v> -13.326;v-=.113){
  const t=xyPoint(u,v),[U,V]=xyLocal(t.x,t.z),y=g.ground(t.x,t.z)
  assert.ok(Math.abs(U-u)+Math.abs(V-v)<.00001)
  assert.ok(!g.solid(t.x,t.z,.352),'aisle '+u+'/'+v)
  if(last!=null)assert.ok(Math.abs(last-y)<.156)
  if(v<.27)assert.ok(inXY({...t,mode:'walk'})&&!inXY({...t,mode:'fly'}))
  last=y;checks++
 }
}
const entrance=xyPoint(0,9.03)
for(const start of [q,...[1,-1].map(d=>stationsOf(g,d,2).find(t=>t.i===12).foot)]){
 const r=walkPath(g,start,entrance)
 assert.ok(r&&r.walk&&r.len<210)
 for(let i=.21;i<r.len;i+=.23){const t=r.at(i);assert.ok(!g.solid(t.x,t.z,.323));checks++}
}
assert.ok(dist(entrance,q.anchor)>18&&dist(q,bus)>41)
console.log(triangles,'triangles,',checks,'doorway and pavement checks',q.anchor,'vs.',bus.name,bus.z)

