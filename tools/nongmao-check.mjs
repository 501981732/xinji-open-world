// Roof, lane, parcel and gate checks along Nongmao Jie.
import {jingGate,farmCourts,farmBlocks} from '../src/nongmao.js'
import {findCrossings} from '../src/districts.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Kit} from '../src/mesh.js'
import {building} from '../src/buildings.js'
import {readWorld} from '../src/geo.js'
import {placesFor,siteAt} from '../src/places.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const pad=(a,u,v)=>Math.abs(a.co*u+a.si*v)*a.hw+Math.abs(-a.si*u+a.co*v)*a.hd
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 const check=(u,v)=>pad(a,u,v)+pad(b,u,v)-Math.abs(dx*u+dz*v)
 return Math.min(check(a.co,a.si),check(-a.si,a.co),check(b.co,b.si),check(-b.si,b.co))
}

const near=[...g.tiles.values()].flatMap(t=>t.buildings).filter(b=>b.x>553&&b.x<1460&&b.z>2260&&b.z<3025)
const homes=near.filter(b=>b.scheme)
let triangles=0
for(const level of [0,1,2]){
 const k=new Kit({})
 for(const b of homes)building(k,g,b,level)
 for(let i=2;i<6;i++)for(let j=9;j<=11;j++)farmCourts(k,g,i,j,level===2,()=>{})
 for(const mesh of Object.values(k.data)){
  triangles+=mesh.index.length/3
  for(const values of Object.values(mesh))assert.ok(values.every(Number.isFinite),'non-finite geometry')
  assert.ok(mesh.index.every(i=>i>=0&&i<mesh.p.length/3))
  assert.equal(mesh.c.length,mesh.p.length)
  assert.equal(mesh.n.length,mesh.p.length)
  assert.equal(mesh.uv.length*3,mesh.p.length*2)
 }
}
const issues=[]
const show=b=>[b.id||b.scheme||'auto',Math.round(b.x),Math.round(b.z)]
for(const a of homes){
 for(const b of near){
  if(b===a||a.scheme&&b.scheme&&a.x<b.x)continue
  const link=overlap(a,b)
  if(link>.04)issues.push([show(a),show(b),link.toFixed(2)])
 }
}
let samples=0,segments=0
for(const s of g.segments){
 if(Math.min(s.a.x,s.b.x)>1446||Math.max(s.a.x,s.b.x)<604||Math.min(s.a.z,s.b.z)>2952||Math.max(s.a.z,s.b.z)<2326)continue
 if(s.r.grade<1)continue
 segments++
 const w=s.r.w*.5
 for(let i=0;i<=Math.ceil(s.len);i++){
  const u=Math.min(i,s.len),x=s.a.x+u*s.dx,z=s.a.z+u*s.dz
  if(x<604||x>1446||z<2326||z>2952)continue
  for(const v of [.36-w,0,w-.36]){
   samples++
   const b=g.solid(x+s.rx*v,z+s.rz*v,.255)
   if(b){issues.push([s.r.id,s.r.name,show(b),x,z]);i=1e9;break}
  }
 }
}

if(issues.length)console.log(JSON.stringify(issues.slice(0,18)))
assert.ok(g.courtBays.filter(q=>!q.empty).length>=35)
for(const v of g.courtBays){
 assert.ok(!g.nearRoad(v.x,v.z,3.24))
 assert.equal(!!g.solid(v.x,v.z,.2),!v.empty)
}
assert.equal(homes.length,farmBlocks.flatMap(q=>q[1]).length)
const ids=['area-172','area-323','area-324','area-chengyuan']
assert.equal(siteAt(g,{x:774,z:2733}).district?.id,ids[0])
assert.equal(siteAt(g,{x:1115,z:2726}).district?.id,ids[3])
assert.equal(siteAt(g,{x:906,z:2512}).district?.id,ids[1])
assert.equal(siteAt(g,{x:1308,z:2410}).district?.id,ids[2])
for(const name of ['化工路与农化街','教育路农化街'])assert.equal(findCrossings(name,g.crossings,jingGate).length,1,name)
for(const offset of [-1.28,0,1.28]){
 for(let i=-20;i<=16;i+=.5)assert.ok(!g.solid(jingGate.x+i,jingGate.z+offset,1.036))
}
const approach=all.filter(q=>['mall','leather','station','school','shangchang',...ids].includes(q.id))
assert.equal(approach.filter(q=>ids.includes(q.id)).length,4)
let pairs=0
for(const a of approach){
 const start=g.spawn(a,a.h)
 assert.ok(!g.solid(start.x,start.z,1.01))
 for(const b of approach){
  if(b===a)continue
  const route=g.plan(start,b)
  assert.ok(route,a.name+' → '+b.name)
  for(let k=0;k<route.len;k+=1.55){
   const q=route.at(k)
   if(q.x<604||q.x>1446||q.z<2326||q.z>2952)continue
   const block=g.solid(q.x,q.z,.95)
   assert.ok(!block,JSON.stringify([a.name,b.name,q.x,q.z,block?.kind]))
  }
  pairs++
 }
}
console.log({triangles,homes:homes.length,samples,segments,pairs,issues:issues.length})
assert.equal(issues.length,0)
