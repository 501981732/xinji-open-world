import {readFileSync} from 'node:fs'
import {streetStops,planShelter} from '../src/busStops.js'
import {readWorld} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {dist,ahead,wrap} from '../src/math.js'
import {stopList,transfer,canBoard,busRoute,BusProgress,curbside,stationsOf} from '../src/service503.js'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
for(const code of [503,2]){
const all=new Set(),city=code===2,venue=city?'国际皮革城':'国际皮革城（万达广场）'
for(const d of [1,-1]){
 const line=busRoute(g,d,code)
 assert.equal(line.stops.length,city?(d>0?42:44):(d>0?45:47))
 assert(city?line.len>19400&&line.len<19700:line.len>30000&&line.len<31000)
 const mall=line.stops.find(q=>q.name===venue)
 assert(mall&&line.stops.find(q=>q.name==='国际皮革城北').z<mall.z)
 const a=line.stops,markers=stationsOf(g,d,code)
 assert.equal(line.code,code)
 assert.equal(canBoard(a.at(-1),d),false)
 if(city){
  for(const [name,toward] of [['电影院',1],['市府花园',-1],['观澜壹号',-1],['束鹿大街路口',-1]]){
   assert.equal(a.some(q=>q.name===name),d===toward)
  }
  assert.equal(a.filter(q=>transfer(q)).length,11)
  const road=[...new Set(line.raw.segs.map(s=>s.s.r.name))]
  for(const name of ['农贸街','化工路','车站街','兴华路','建设大街','朝阳路','市府大街','兴业路','工业路'])assert(road.includes(name))
 }
 assert(line.north?mall.x>1462:mall.x<1462)
 for(let i=0;i<a.length;i++){
  const s=a[i],p=line.at(s.offset)
  assert.equal(canBoard(s,d),i<a.length-1)
  const other=transfer(s)
  if(other){
   assert.equal(transfer(other).id,s.id)
   const counterpart=stationsOf(g,d,other.code).find(v=>v.id===other.id)
   if(!counterpart)assert.ok(s.name==='书香园'&&d===1&&city)
   else assert(dist(counterpart.marker,markers[i].marker)<.16)
  }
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
 assert(run.travel>(city?19399:29900)&&run.visited===a.length-1&&speeds.every(v=>v===0))
 console.log(d,line.target.name,a.length,'stops',Math.round(distance),'m',frames,'steps',run.elapsed.toFixed(1),'s','red',red,'max curvature',peak.toFixed(4),'max incline',grade.toFixed(3),'blocked',blocked)
}
assert.equal(all.size,city?45:50)
assert.equal(stopList(code).length,city?45:50)
}
// A shared curb has one boarding sign and its two routes. Recheck clear
// walking positions after the shelters are added, in the same order as the game.
const posts=streetStops(g)
assert.equal(posts.length,157)
let total=0,covered=0
for(const s of posts){
 const plan=planShelter(g,s,posts)
 if(!plan)continue
 total++;if(s.sharedBoard)covered++
 for(const wall of plan.walls)g.addCollider(wall)
}
assert(total>=65&&covered>=12)
for(const s of posts){
 assert(!g.solid(s.foot.x,s.foot.z,.66),s.name+' original drop')
 const line=busRoute(g,s.dir,s.code),at=line.at(s.offset),p=curbside(g,at,s.width)
 assert(!g.solid(p.x,p.z,.58)&&dist(at,p)>2&&dist(s.marker,p)<23,s.name+' alighting')
 assert(!g.solid(at.x,at.z,1.38),s.name+' coach width')
}
console.log(total+' shelters, '+covered+' shared, '+posts.length+' poles')
