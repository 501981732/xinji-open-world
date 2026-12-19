import {readFileSync} from 'node:fs'
import {readWorld} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {dist,ahead,wrap} from '../src/math.js'
import {STOPS,route503,BusProgress,curbside,stations503} from '../src/service503.js'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
const all=new Set(),venue='国际皮革城（万达广场）'
for(const d of [1,-1]){
 const line=route503(g,d)
 assert.equal(line.stops.length,d>0?45:47)
 assert(line.len>30000&&line.len<31000)
 const mall=line.stops.find(q=>q.name===venue)
 assert(mall&&line.stops.find(q=>q.name==='国际皮革城北').z<mall.z)
 const a=line.stops,markers=stations503(g,d)
 assert(line.north?mall.x>1462:mall.x<1462)
 for(let i=0;i<a.length;i++){
  const s=a[i],p=line.at(s.offset)
  const post=markers[i].marker
  assert.ok(post&&dist(post,markers[i].foot)>1&&dist(post,s)<25&&!g.nearRoad(post.x,post.z,.3))
  assert.ok(!g.solid(post.x,post.z,.45))
  all.add(s.i)
  assert(s.dir===0||s.dir===d)
  assert(s.error<39)
  if(i>0)assert(s.offset>a[i-1].offset+88,'Stops overlap '+s.name)
  const q=curbside(g,p,s.width)
  assert(!g.solid(q.x,q.z,.57)&&!g.isWater(q.x,q.z)&&dist(p,q)>2)
 }
 for(let s of line.raw.segs)assert(!s.s.r.one||s.dx*s.s.dx+s.dz*s.s.dz>.99)
 let distance=0,peak=0,grade=0,blocked=0
 let prev=line.at(0)
 for(let u=0;u<=line.len;u+=.45){
  const p=line.at(u)
  for(const t of [-3.16,0,3.16]){
   const q=ahead(p,p.h,t)
   if(!g.within(q.x,q.z)||g.solid(q.x,q.z,1.38)||!g.nearRoad(q.x,q.z,1.2))blocked++
  }
  peak=Math.max(peak,Math.abs(wrap(p.h-prev.h))/.45)
  grade=Math.max(grade,Math.abs(p.pitch))
  distance+=dist(prev,p);prev=p
 }
 assert.equal(blocked,0);assert(peak<.17&&grade<.113)
 const run=new BusProgress(line,0)
 const speeds=[]
 let frames=0,red=0
 while(run.next&&run.elapsed<4750){
  if(run.waitLight)red++
  if(run.advance(1/30,Math.floor(run.elapsed/13)%2))speeds.push(run.v)
  frames++
 }
 assert(!run.next,'Did not reach '+line.target.name)
 assert(run.travel>29900&&run.visited===a.length-1&&speeds.every(v=>v===0))
 console.log(d,line.target.name,a.length,'stops',Math.round(distance),'m',frames,'steps',run.elapsed.toFixed(1),'s','red',red,'max curvature',peak.toFixed(4),'max incline',grade.toFixed(3),'blocked',blocked)
}
assert.equal(all.size,50)
assert.equal(STOPS.length,50)
