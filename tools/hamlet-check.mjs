import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld,urban} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {aroundSign,ruralDecor} from '../src/verges.js'
import {streetLife} from '../src/produce.js'
import {building} from '../src/buildings.js'
import {Kit} from '../src/mesh.js'
import {dist2} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),items=placesFor(g)
const counts=new Map()
let direct=0
for(const sign of g.nameSigns){
 const place=g.places.find(q=>q.code===sign.code)
 assert.equal(sign.name,place.name)
 assert.equal(sign.parent,place.parent)
 assert.ok(g.within(sign.x,sign.z))
 assert.ok(!g.solid(sign.x,sign.z,.51)&&!g.nearRail(sign.x,sign.z,.42)&&!g.nearRoad(sign.x,sign.z,sign.half+.09))
 assert.ok(aroundSign(g,sign.x,sign.z,.15))
 assert.ok(sign.s.nameSigns.includes(sign))
 assert.ok(Math.cos(sign.h-sign.s.h)*sign.dir>.99)
 const mask=counts.get(place.code)||0,bit=1<<sign.out
 assert.ok(!(mask&bit))
 counts.set(place.code,mask|bit)
 if(!sign.out){
  const spawn=g.spawn(place,place.h)
  if(dist2(spawn,sign)<32**2&&Math.cos(spawn.h-sign.h)>.87)direct++
 }
}
assert.ok(direct>249)
assert.equal(counts.size,332)
assert.equal(g.towns.filter(q=>counts.has(q.code)).length,14)
assert.equal(g.villages.filter(q=>counts.has(q.code)).length,318)
assert.ok(g.ruralStats.rows>8500&&g.ruralStats.houses>160000)
let adjusted=0
for(const t of g.tiles.values())for(const b of t.buildings){
 if(b.vergeTrim)adjusted++
 if(!b.hamlet)continue
 assert.ok(!urban(b.x,b.z)&&!b.scheme)
 assert.notEqual(g.zone(b.x,b.z,'land')?.sub,'industrial')
 if(b.type===2)assert.ok(b.roof!==11&&b.roof!==12&&b.h<=7.12)
}
assert.equal(adjusted,5)
function geometry(batch){
 for(const part of Object.values(batch.data)){
  for(const prop of ['p','uv','n','c'])assert.ok(part[prop].every(Number.isFinite))
  assert.equal(part.p.length,part.n.length);assert.equal(part.p.length,part.c.length)
  assert.equal(part.uv.length*3,part.p.length*2)
  assert.ok(part.index.every(n=>n>=0&&n*3<part.p.length))
 }
}
for(const q of g.household){
 const k=new Kit()
 assert.equal(g.solid(q.x,q.z,.1)?.kind,'乡间摆设')
 assert.ok(!g.nearRoad(q.x,q.z,1.5))
 streetLife(k,g,q);geometry(k)
}
assert.equal(new Set(g.household.map(q=>q.type)).size,4)
g.settlementUV=new Map()
let wires=0,poles=0,house=0
for(const n of ['孟章村','东巴营村','郭永庄村','王口镇','西曹家庄村','马庄乡']){
 const q=items.find(a=>a.name===n)
 for(const t of g.tiles.values()){
  const k=new Kit()
  for(const b of t.buildings){
   if(!b.hamlet||dist2(q,b)>173**2)continue
   house++;building(k,g,b,2)
  }
  for(const s of t.roads){
   if(dist2(q,s)>230**2||s.r.grade===0)continue
   ruralDecor(k,g,s,true,urban)
   for(const p of s.poles||[]){
    poles++;assert.ok(!g.solid(p.x,p.z,.39)&&!g.nearRoad(p.x,p.z,.39))
    if(p.next){
     wires++
     assert.ok(dist2(p,p.next)<52**2)
     assert.ok(p.next.s.poles.includes(p.next))
    }
   }
  }
  geometry(k)
 }
}
assert.ok(wires>15&&house>245)
console.log({signs:g.nameSigns.length,direct,house,poles,wires,props:g.household.length,visual:g.ruralStats})

