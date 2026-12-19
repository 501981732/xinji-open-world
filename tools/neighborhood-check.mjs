// Independent footprint, approach and route checks on the commercial corridor.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {Kit} from '../src/mesh.js'
import {building} from '../src/buildings.js'
import {readWorld} from '../src/geo.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {siteAt,pinOf,placesFor,byId} from '../src/places.js'
import {inPoly} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld(),all=placesFor(g),m=new MeshBasicMaterial()
const land=new Landmarks({g,m:new Proxy({},{get(){return m}})})
const walls=[]
const landmarks=['magnolia','express','mall','hotel','leather']
for(const id of landmarks){
 const {name}=byId[id]
 const it=land.items.find(q=>q.name===name)
 assert.ok(it,name)
 land.collide=b=>{walls.push({...b,id});g.addCollider(b)}
 const scene=new Place(land,it.x,it.z,it.a)
 it.make(scene)
 for(const part of Object.values(scene.k.data))assert.ok(part.p.every(Number.isFinite),name+' nonfinite')
}
const pad=(a,u,v)=>Math.abs(a.co*u+a.si*v)*a.hw+Math.abs(-a.si*u+a.co*v)*a.hd
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z
 const check=(u,v)=>pad(a,u,v)+pad(b,u,v)-Math.abs(dx*u+dz*v)
 return Math.min(check(a.co,a.si),check(-a.si,a.co),check(b.co,b.si),check(-b.si,b.co))
}
const near=[...g.tiles.values()].flatMap(t=>t.buildings).filter(b=>b.x>660&&(b.x<1600||b.x<2364&&b.z< -1565)&&b.z> -2850&&b.z< -1270)
const homes=near.filter(b=>b.scheme)
let triangles=0
for(const level of [0,1,2]){
 const k=new Kit({})
 for(const b of homes)building(k,g,b,level)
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
 for(const b of [...walls,...near]){
  if(b===a||a.scheme&&b.scheme&&a.x<b.x)continue
  const link=overlap(a,b)
  if(link>.04)issues.push([show(a),show(b),link.toFixed(2)])
 }
}
let samples=0,segments=0
for(const s of g.segments){
 if(Math.min(s.a.x,s.b.x)>2310||Math.max(s.a.x,s.b.x)<794||Math.min(s.a.z,s.b.z)>-1450||Math.max(s.a.z,s.b.z)<-2713)continue
 if(s.r.grade<1)continue
 segments++
 const w=s.r.w*.5
 for(let i=0;i<=Math.ceil(s.len);i++){
  const u=Math.min(i,s.len),x=s.a.x+u*s.dx,z=s.a.z+u*s.dz
  if(x<798||x>1484&&!(z> -1918&&z< -1657&&x<1979||z> -2351&&z< -1918&&x>=1970&&x<2310||z<= -2368&&x<=1931)||z< -2713||z> -1495)continue
  for(const v of [.36-w,0,w-.36]){
   samples++
   const b=g.solid(x+s.rx*v,z+s.rz*v,.255)
   if(b){issues.push([s.r.id,s.r.name,show(b),x,z]);i=1e9;break}
  }
 }
}
const approach=all.filter(q=>landmarks.includes(q.id)||['area-baiheeast','area-furs','area-199','area-218','area-198','area-60','area-78'].includes(q.id))
let pairs=0
for(const a of approach){
 const start=g.spawn(a,a.h)
 const p=pinOf(a),local=siteAt(g,p)
 if(a.kind===4){
  assert.ok(a.areas.some(b=>inPoly(b.p,p.x,p.z)),a.name)
  assert.equal(local.poi?.id,a.id,a.name)
 }
 assert.ok(!g.solid(start.x,start.z,1.01))
 for(const b of approach){
  if(b===a)continue
  const route=g.plan(start,b)
  assert.ok(route,a.name+' → '+b.name)
  for(let k=0;k<route.len;k+=1.55){
   const q=route.at(k),block=g.solid(q.x,q.z,.95)
   assert.ok(!block,JSON.stringify([a.name,b.name,q.x,q.z,block?.kind]))
  }
  pairs++
 }
}
console.log({triangles,homes:homes.length,walls:walls.length,samples,segments,pairs,issues:issues.length})
if(issues.length)console.log(JSON.stringify(issues.slice(0,16)))
assert.equal(issues.length,0)

