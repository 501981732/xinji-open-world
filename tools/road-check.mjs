import {readWorld} from '../src/geo.js'
import {placesFor,HOME} from '../src/places.js'
import {canalTargets,rightLevel} from '../src/roadNames.js'
import {findCrossings} from '../src/districts.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const names=q=>findCrossings(q,g.crossings,HOME).map(a=>a.name)
assert.equal(g.roads.filter(a=>a.review==='frontage').length,23)
assert.equal(g.roads.filter(a=>a.review==='brewery').length,2)
assert.equal(g.roads.filter(a=>a.review==='north').length,2)
assert.ok(all.find(a=>a.id==='road-酒厂路'))
assert.equal(new Set(g.crossings.map(a=>a.id)).size,g.crossings.length)
assert.ok(g.crossings.length>=123)
assert.ok(g.crossings.every(a=>a.names[0]!==a.names[1]))
for(const [q,way] of [
 ['兴华路和酒厂路交叉口','兴华路 × 酒厂路'],['教育北路府北街口','府北街 × 教育路'],
 ['国道307与兴华路','兴华路 × 通武线'],['教育中路×府北街','府北街 × 教育路'],
 ['市府街×G230','工业路 × 市府大街'],['府北街教育中路路口','府北街 × 教育路']
])assert.deepEqual(names(q),[way],q)
for(const q of ['教育路与307国道交叉口','国道307教育北路路口','G307x教育路']){
 assert.deepEqual(names(q),canalTargets.map(a=>a.name))
}
const [over,under]=canalTargets
const north=g.plan(HOME,over),side=g.plan(HOME,under)
assert.ok(north.len>3300&&north.len<3800)
assert.ok(side.len>5400&&side.len<6100)
assert.ok(g.plan(over,under).len>700)
assert.ok(g.plan(under,over).len>680)
console.log('Length in m',north.len,side.len)
let samples=0,cross=0
// Follow both carriageways on both levels in 0.5 m steps, including
// both approaches. Sample the lane centres and realistic wheel offsets.
for(const r of g.roads.filter(r=>r.canalApproach||r.numbers?.includes('G307')&&r.numbers.length===2)){
 const deck=!!r.canalApproach
 for(const lane of [-1.42,0,1.42]){
  let prev
  for(const s of r.segs){
   if(deck&&!s.canal)continue
   const steps=Math.ceil(s.len/.5)
   for(let i=0;i<=steps;i++){
    const t=i/steps,x=s.a.x+s.dx*s.len*t-s.dz*lane,z=s.a.z+s.dz*s.len*t+s.dx*lane
    if(x<1410||x>1554||z> -5310||z< -5773)continue
    const base=g.height(x,z)
    const expected=.105+g.lift(s,t)
    const y=g.support(x,z,prev??base+expected)
    assert.ok(Math.abs(y-base-expected)<.085,JSON.stringify({r:r.id,x,z,expected,actual:y-base}))
    if(prev!==undefined)assert.ok(Math.abs(y-prev)<.15)
    prev=y;samples++
    if(x<1464||x>1495||z> -5516||z< -5540)continue
    cross++
    const p={x,z,y,mode:'car'}
    assert.equal(!!g.snap(p).s.canal,deck)
    assert.equal(g.onCanalBridge(p),deck)
    assert.equal(rightLevel(g,p,deck?under:over),false)
    assert.equal(rightLevel(g,p,deck?over:under),true)
    const parked=g.spawn(p,s.h)
    assert.equal(parked.surface>6,deck)
    assert.ok(Math.abs(g.support(x,z,base+Number(expected.toFixed(4)))-y)<.04)
   }
  }
 }
}
assert.ok(samples>6000&&cross>600)
console.log({samples,cross})
