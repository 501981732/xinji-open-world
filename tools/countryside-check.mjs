import {readWorld} from '../src/geo.js'
import {placesFor,HOME} from '../src/places.js'
import {selectedWays} from '../src/roadNames.js'
import {countrySources} from '../src/countryRoads.js'
import {findCrossings} from '../src/districts.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g),inferred=g.roads.filter(r=>r.review==='country')
const q=name=>all.find(a=>a.id==='road-'+name)
assert.equal(inferred.length,26)
assert.equal(new Set(inferred.map(r=>r.name)).size,7)
const total=inferred.reduce((n,r)=>n+r.len,0)
assert.ok(Math.abs(total-132059.4)<.1)
for(const r of inferred){
 const anchor=q(r.name)
 assert.ok(anchor.note.includes('推定'))
 assert.ok(selectedWays(g,anchor).includes(r)&&countrySources(r).every(link=>link.startsWith('https://')))
 const route=g.plan(HOME,anchor)
 assert.ok(route&&route.to.d<1)
}
for(const item of all.filter(t=>t.id.startsWith('road-'))){
 const ways=selectedWays(g,item)
 assert.ok(ways.length)
 assert.ok(ways.some(r=>r.segs.some(s=>s.x===item.x&&s.z===item.z)),item.name)
}
assert.deepEqual(selectedWays(g,q('故前线')),selectedWays(g,q('X002')))
for(const [text,expected] of [
 ['县道002与乡道206路口',['小辛庄线 × 故前线']],
 ['故前线和西小公路',['故前线 × 西小线（往军齐）','故前线 × 西小线（往中里厢）']],
 ['国道307和天王公路交叉口',['G307 × 天王线（往前营）','G307 × 天王线（往天宫营）']],
 ['县道058×贾大线',['回新线 × 贾大线（往东刘家庄）','回新线 × 贾大线（往郭永庄）']],
 ['大宁公路与通武线',['大宁线 × 通武线']],
 ['天王线六前路口',['六前公路 × 天王线']],
 ['Y206 / G230',['小辛庄线 × 通武线']],
 ['故前线与天王线',[]],['西小线与回新线',[]]
]){
 const found=findCrossings(text,g.crossings,HOME)
 assert.deepEqual(found.map(r=>r.name).sort(),expected.sort(),text)
 for(const r of found){
  assert.ok(g.plan(HOME,r)?.to?.d<=.1,r.name)
  assert.equal(findCrossings(r.name,g.crossings,HOME)[0],r)
 }
}
const [dan]=selectedWays(g,q('大宁线'))
assert.equal(dan.w,19.5);assert.equal(dan.flags&32,32)
assert.ok(dan.len>=2630&&dan.len<2690)
let checks=0
for(const s of dan.segs)for(let i=0,n=Math.ceil(s.len/.5);i<=n;i++){
 const dx=s.a.x+s.dx*i*s.len/n,dz=s.a.z+s.dz*i*s.len/n
 for(const offset of [-9.52,-5.9,-2,2,5.9,9.52]){
  const x=dx+offset*s.dz,z=dz-offset*s.dx
  assert.ok(!g.solid(x,z,1.12),JSON.stringify({x,z}))
  checks++
 }
}
console.log({checks,total,crossings:g.crossings.length})
