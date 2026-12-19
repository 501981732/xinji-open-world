// Verify the Runze Lake and Jiaoyu neighbourhoods and approaches at
// every detail level, including entrance signs and pedestrian plantings.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {placesFor,pinOf,HOME,siteAt} from '../src/places.js'
import {eastGates} from '../src/citySlabs.js'
import {Kit} from '../src/mesh.js'
import {building} from '../src/buildings.js'
import {courtyard} from '../src/residences.js'
import {blossomStreet} from '../src/blossom.js'
import {inPoly} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const targets=['191','317','193','194','74','319'].map(k=>all.find(a=>a.id==='area-'+k))
const starts=[HOME,...targets]
const arrivals=new Set()
for(const [i,a] of targets.entries()){
 const [x,z,angle]=eastGates[i]
 const t=pinOf(a)
 assert.ok(Math.hypot(t.x-x,t.z-z)<2)
 assert.equal(siteAt(g,t).district?.id,a.id)
 assert.ok(a.areas.some(q=>inPoly(q.p,x,z)))
 const spawn=g.spawn(a,a.h)
 const road=g.nearest(spawn.x,spawn.z,11)
 assert.ok(road)
 assert.equal(['安定大街','安定大街','教育路','方碑大街','教育路','束鹿大街'][i],road.s.r.name)
 assert(!g.solid(spawn.x,spawn.z,1.42))
 arrivals.add(Math.round(a.x)+'_'+Math.round(a.z))
 for(const from of starts){
  if(from===a)continue
  const p=g.plan(from,a)
  assert.ok(p&&p.len>106&&p.len<9900,[from.id,a.id,p?.len])
 }
 // Two pedestrian passages must clear the security hut on both sides.
 for(const s of [-1,1])for(let q=-4;q<8;q+=.3){
  const px=x+Math.cos(angle)*3.36*s-Math.sin(angle)*q,pz=z+Math.sin(angle)*3.36*s+Math.cos(angle)*q
  assert(!g.solid(px,pz,.44),a.name)
 }
}
assert.equal(arrivals.size,6)
const b=[...g.tiles.values()].flatMap(t=>t.buildings).filter(v=>v.scheme>=18&&v.scheme<=25)
assert.equal(b.length,97)
let samples=0,faces=0
for(const h of b){
 for(let i=0;i<4;i++){
  const n=Math.ceil(i%2?h.hd:h.hw)
  for(let j=0;j<n;j++){
   const u=[-1+j*2/n,1,1-j*2/n,-1][i]*h.hw,v=[-1,-1+j*2/n,1,1-j*2/n][i]*h.hd
   const x=h.x+u*h.co-v*h.si,z=h.z+u*h.si+v*h.co
   assert.ok(!g.nearRoad(x,z,.64),[x,z,h.scheme])
   samples++
  }
 }
}
for(let lv=0;lv<3;lv++)for(let i=-5;i<=8;i++)for(let j=-4;j<=4;j++){
 if(i> -3&&i<4)continue
 const kit=new Kit({})
 for(const q of b)if(Math.floor(q.x/256)===i&&Math.floor(q.z/256)===j)building(kit,g,q,lv)
 if(lv){courtyard(kit,g,i,j,lv===2);blossomStreet(kit,g,i,j,lv===2)}
 for(const part of Object.values(kit.data)){
  assert.ok(part.p.every(Number.isFinite)&&part.uv.every(Number.isFinite)&&part.c.every(Number.isFinite))
  assert.ok(part.index.every(n=>n>=0&&n<part.p.length/3))
  faces+=part.index.length/3
 }
}
assert.ok(samples>5000)
console.log({arrivals:arrivals.size,samples,faces,homes:g.homeCount,blocks:b.length,towers:b.filter(a=>a.floors>=14).length})

