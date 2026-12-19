import {readFileSync} from 'node:fs'
import {readWorld} from '../src/geo.js'
import {walkPath} from '../src/footpaths.js'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=g.places.filter(q=>g.snap(q)?.d>80)
let hits=0,hops=0,walks=0,failures=[]
for(const q of all){
 const edge=g.snap(q)
 const t=performance.now()
 const trail=walkPath(g,edge,q)
 if(!trail){failures.push(q.name);continue}
 const ms=performance.now()-t
 walks++
 let hit=0
 for(let i=0;i<trail.len;i+=.24){
  const a=trail.at(i)
  if(g.solid(a.x,a.z,.26)||g.isWater(a.x,a.z)||!g.within(a.x,a.z))hit++
  hops++
 }
 hits+=hit
 console.log([q.name,edge.d.toFixed(1),trail.len.toFixed(1),trail.to.d.toFixed(1),trail.pts.length,hit,ms.toFixed(2)+'ms'].join(' '))
}
console.log({walks,failures,hits,hops})
assert.equal(hits,0);assert(!failures.length)

