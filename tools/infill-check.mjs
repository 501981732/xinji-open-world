import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {distanceSq} from '../src/math.js'
import {placesFor} from '../src/places.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
let roofs=0,unknown=0,added=0,samples=0
let min=Infinity,margin=[Infinity,Infinity,Infinity,Infinity,Infinity],failures=[]
for(const t of g.tiles.values())for(const b of t.buildings){
 if(b.roof){assert(b.roof>0&&b.roof<15);roofs++}else unknown++
 if(!b.infill)continue
 assert(b.rings?.length&&b.h>0);added++
 const r=b.rings[0]
 for(let i=0;i<r.length;i+=2){
  const j=(i+2)%r.length,dx=r[j]-r[i],dz=r[j+1]-r[i+1]
  const n=Math.ceil(Math.hypot(dx,dz)*2)
  samples+=n
  for(let v=0;v<n;v++){
   const x=r[i]+dx*v/n,z=r[i+1]+dz*v/n
   for(const s of g.streetGrid.at(x,z)){
    const edge=Math.sqrt(distanceSq(s,x,z))-s.r.w*.5,grade=s.r.grade
    margin[grade]=Math.min(margin[grade],edge)
    min=Math.min(min,edge)
    if(edge<.61&&failures.length<5)failures.push({x,z,id:s.r.id,edge})
   }
  }
 }
}
const places=placesFor(g),blocked=[]
for(const p of places){
 const q=g.spawn(p,p.h)
 if(g.solid(q.x,q.z,.99)?.infill)blocked.push(p.id)
}
console.log({added,count:g.count,roofs,unknown,samples,min,margin,destinations:places.length,blocked,failures})
assert.equal(added,g.fillCount);assert.equal(roofs,g.tinted)
assert.equal(unknown+roofs,g.count)
assert(added>5100&&roofs>120000)
assert(!blocked.length&&!failures.length)
