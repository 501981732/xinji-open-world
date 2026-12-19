// Run against the packaged map. Check inferred road width, stopping sides,
// landmark geometry, school and housing parcel separation, all route pairs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {activePath} from '../src/footpaths.js'
import {siteAt,pinOf,placesFor} from '../src/places.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld(),all=placesFor(g),m=new MeshBasicMaterial()
const land=new Landmarks({g,m:new Proxy({},{get(){return m}})})
const names=['辛集市第一医院','市一院新院区','辛集镇第十二小学','裴辛庄新民居','辛集客运站','辛集站','都市118（辛集火车站店）','站前广场',...Array.from({length:4},(_,i)=>'车站街沿线 '+i)]
let walls=0,triangles=0
land.collide=b=>{walls++;g.addCollider(b)}
for(const name of names){
 const it=land.items.find(q=>q.name===name)
 assert.ok(it,name)
 const p=new Place(land,it.x,it.z,it.a)
 it.make(p)
 for(const part of Object.values(p.k.data)){
  assert.ok(Object.values(part).every(a=>a.every(Number.isFinite)),name+' nonfinite')
  triangles+=part.index.length/3
 }
}
const issues=[]
let pairs=0,metres=0,tests=0
const rds=g.roads.filter(r=>!r.id&&r.segs[0]?.a.x>3000&&r.segs[0].a.z>-170&&r.segs[0].a.z<912)
assert.equal(rds.length,7)
const stops=[785432045,785432019,785433079,785433105,785433127,785432018,785432015,785432016]
for(const r of [...rds,...g.roads.filter(r=>stops.includes(r.id))]){
 if(!r.id)assert.ok(r.flags&64)
 let d=0
 for(const s of r.segs){
  if(r.id&&(s.z<2540||s.z>2830||s.x< -164||s.x>29))continue
  d+=s.len
  for(let i=0;i<=Math.ceil(s.len);i++){
   const u=Math.min(i,s.len),x=s.a.x+u*s.dx,z=s.a.z+u*s.dz
   for(const v of [.36-r.w/2,0,r.w/2-.36]){
    const b=g.solid(x+s.rx*v,z+s.rz*v,.244)
    tests++
    if(b){issues.push(['road',r.name,x,z,b.x,b.z]);i=1e9;break}
   }
  }
 }
 if(r.name==='方碑大街'){assert(d>580&&d<603);assert.equal(r.w,14.86)}
}
const target=['leather','area-first','area-newhospital','area-192','area-57','p100220','area-coach','area-railhotel','station'].map(id=>all.find(p=>p.id===id))
assert(target[5].x>target[3].x+950)
for(const a of target){
 const start=g.spawn(a,a.h)
 if(a.kind!==0)for(const p of [a,pinOf(a)]){
  const b=siteAt(g,p)
  assert.equal((b.poi||b.district)?.id,a.id,a.name)
 }
 assert(!g.solid(start.x,start.z,1.01))
 for(const b of target){
  if(b===a)continue
  const r=g.plan(start,b)
  assert.ok(r,a.name+' → '+b.name)
  for(let u=0;u<=r.len;u++){
   const q=r.at(u),wall=g.solid(q.x,q.z,.99)
   metres++
   if(wall){issues.push(['route',a.name,b.name,q.x,q.z,wall.x,wall.z]);break}
  }
  pairs++
 }
}
for(let a of target.slice(-3))for(let b of target.slice(-3))if(a!==b)for(let mode of ['walk','bike']){
 const r=activePath(g,{...a,mode},b)
 assert(r?.walk&&r.len<212)
 for(let d=0;d<r.len;d+=.43){
  let q=r.at(d)
  assert(!g.solid(q.x,q.z,mode==='bike'?.72:.285))
 }
}
console.log({walls,triangles,roads:rds.length,tests,pairs,metres,issues:issues.length})
if(issues.length)console.log(JSON.stringify(issues.slice(0,15)))
assert.equal(issues.length,0)