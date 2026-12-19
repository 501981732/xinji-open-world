import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readWorld} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {Landmarks} from '../src/landmarks.js'
import {bound} from '../src/math.js'
import {Kit} from '../src/mesh.js'
import {buildBasin,cutBasins,bankside,basinAt,walkToShore,basinMark} from '../src/basins.js'
import {waterways,signedArea} from '../src/channels.js'

globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
new Landmarks({g,m:{}})
function areaOf(m){
 let total=0
 const p=m.p
 for(let i=0;i<m.index.length;i+=3){
  const a=m.index[i]*3,b=m.index[i+1]*3,c=m.index[i+2]*3
  total+=Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[b+2]-p[a+2])*(p[c]-p[a]))/2
 }
 return total
}
function validate(k){
 for(const b of Object.values(k.data)){
  assert(b.p.length===b.n.length&&b.n.length===b.c.length&&b.uv.length*3===b.p.length*2)
  assert(b.p.every(Number.isFinite)&&b.uv.every(Number.isFinite)&&b.n.every(Number.isFinite))
  assert(b.index.every(i=>i>=0&&i<b.p.length/3))
 }
}
const basins=g.basins,terrain=new Set()
assert.equal(basins.length,14)
let aperture=0,water=0
for(const b of basins){
 const k=new Kit({})
 const loc=basinMark(b)
 assert(loc.note&&loc.aliases.includes('推定水面'))
 assert(loc.viewpoint.range>100)
 assert(g.isWater(b.x,b.z)&&basinAt(g,b.x,b.z)===b)
 const coast=walkToShore(g,b)
 assert(coast&&!g.isWater(coast.x,coast.z)&&!g.solid(coast.x,coast.z,.822))
 buildBasin(k,g,b)
 const [x,z,X,Z]=b.cut
 for(let i=Math.floor(x/1024);i<=Math.floor(X/1024);i++)for(let j=Math.floor(z/1024);j<=Math.floor(Z/1024);j++)terrain.add(i+','+j)
 assert(Math.abs(areaOf(k.data.ground)+signedArea(b.bank)-(X-x)*(Z-z))<.001)
 assert(Math.abs(areaOf(k.data.water)-signedArea(b.water))<.001)
 water+=areaOf(k.data.water)
 aperture+=(X-x)*(Z-z)
 for(let i=0;i<b.bank.length;i+=2){
  const n=(i+2)%b.bank.length
  for(let m=0;m<1;m+=.023){
   const x=b.bank[i]*(1-m)+b.bank[n]*m,z=b.bank[i+1]*(1-m)+b.bank[n+1]*m
   assert(g.within(x,z)&&!g.solid(x,z,1.2)&&!g.nearRoad(x,z,1.2)&&!g.nearRail(x,z,1.25))
   assert(g.height(x,z)-b.y>.32)
  }
 }
 bankside(k,g,b);validate(k)
}
let removed=0
for(const name of terrain){
 const [i,j]=name.split(',').map(Number)
 const geo=new T.PlaneGeometry(1024,1024,32,32);geo.rotateX(-Math.PI*.5)
 const start=geo.index.count
 cutBasins(geo,g,i*1024+512,j*1024+512)
 removed+=(start-geo.index.count)*32*32/6
}
assert.equal(aperture,removed)
const track=g.roads.find(r=>r.id===785432660)
assert.deepEqual(track.p.slice(-2),[-2914.9,-2902.7])
assert(!g.nearest(-2912,-2651,50))
assert(g.isWater(-2912,-2651))
let shore=0,total=0,sheets=0,places=0
for(const [,,p] of g.data.water){
 const b=bound(p)
 if(Math.max(b.x1-b.x0,b.z1-b.z0)>=1000)shore+=Math.abs(signedArea(p))
}
for(const c of g.tiles.values())if(c.sheets){
 const k=new Kit({});waterways(k,g,c,2)
 validate(k)
 sheets+=c.sheets.length
 total+=areaOf(k.data.water)
}
assert(Math.abs(shore-total)<.01)
for(const seg of g.segments){
 for(let i=0;i<seg.len;i+=3.75){
  const x=seg.a.x+seg.dx*i,z=seg.a.z+seg.dz*i
  if(!g.zone(x,z,'water')&&!g.nearStream(x,z,.42))continue
  assert(!g.isWater(x,z),'routed crossing '+seg.r.id)
  places++
 }
}
assert(places>120)
let east=0
for(let z=-7900;z<-5100;z+=16){
 const sample=new Set()
 for(let x=21400;x<22900;x+=16)if(g.within(x,z))sample.add(g.surface(x,z))
 if(sample.size>=2)east++
}
assert(east>10,'eastern land cover must not be replicated from the west')
console.log({basins:basins.length,water,sheets,total,places,east})

