import fs from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {placesFor,byId,siteAt,HOME} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {findCrossings} from '../src/districts.js'
import {memoryStops,historicLots,oldPlan,lanePoint} from '../src/oldTownSite.js'
import {StreetWalk} from '../src/streetWalk.js'
import {dist,sin,cos} from '../src/math.js'
import {Motion} from '../src/motion.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const m=new MeshBasicMaterial(),land=new Landmarks({g,exhibition:{sync(){}},m:new Proxy({},{get(){return m}})})
land.collide=b=>g.addCollider(b)
const it=land.items.find(t=>t.name==='商场街')
const l=new Place(land,it.x,it.z,it.a)
it.make(l)
for(const [k,b] of Object.entries(l.k.data)){
 assert.ok(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.uv.every(Number.isFinite),k)
 assert.ok(b.index.every(i=>i*3<b.p.length),k)
}
const cross=q=>findCrossings(q,g.crossings,HOME)
const start=cross('兴华路商场街口')
const end=cross('东华路商场街口')
assert.equal(start.length,1);assert.equal(end.length,1)
assert.ok(start[0].z>cross('兴华路皮店街口')[0].z+105)
assert.ok(dist(end[0],cross('东华路复康街口')[0])<.01)
assert.equal(cross('东华路顺城街口').length,1)
assert.equal(cross('兴华路复康街口').length,0)
assert.ok(g.plan(HOME,byId.shangchang).len>4300)
assert.equal(g.streetNames.get('商场街')[0].id,785433077)
assert.equal(g.streetNames.get('复康街')[0].id,785433077)
assert.ok(g.streetNames.get('商场街')[0].len>400)
assert.deepEqual(g.roads.filter(r=>r.review==='oldTown').map(r=>r.name).sort(),['商场街','皮店街','顺城街','复康街','新开街','新开街'].sort())
assert.deepEqual(g.streetNames.get('新开街').map(r=>r.id).sort(),[785432756,785432993])
assert.ok(cross('兴华路新开街口').every(q=>q.z<cross('兴华路顺城街口')[0].z-150))
assert.ok(all.find(q=>q.ref&&q.name==='商场街村'))
assert.ok(all.find(q=>q.kind===5&&q.name==='商场街'))
assert.equal(oldPlan.length,historicLots.length)
assert.equal(siteAt(g,byId.shangchang).poi.id,'shangchang')
for(let i=-2;i<85;i+=.15)assert.ok(!g.solid(...lanePoint(0,i),.497),'alley '+i)
const north={x:158,z:2210},south={x:156,z:2306}
const route=g.plan(north,south)
assert.ok(route&&!route.segs.some(seg=>seg.s.r.review==='arcade'))
assert.ok(g.plan(north,south,true).len<route.len)
for(const q of historicLots){
 assert.ok(g.solid(q.x,q.z,.108),q.style)
 const f=[q.x-sin(q.a)*q.d*.5,q.z+cos(q.a)*q.d*.5]
 if(q.style==='general'){
  for(let i=-1;i<5.2;i+=.18)assert.ok(!g.solid(f[0]+sin(q.a)*i,f[1]-cos(q.a)*i,.44))
 }
}
for(const stop of memoryStops)assert.ok(!g.solid(stop.x,stop.z,.47),stop.name)
const blank={gas:0,lr:0,rx:0,ry:0}
for(const [rate,fast] of [[15,true],[60,false],[93,true]]){
 const cam={mode:0,yaw:0,extraPitch:0,feature:0}
 const game={p:{},motion:{camera:cam},profile:{},audio:{chime(){}},save(){},ui:{hideTip(){},update(){}},travel(q){Object.assign(this.p,q,{mode:'walk',speed:0});cam.yaw=q.h},navigation:{}}
 const tour=new StreetWalk(game)
 const avatar={game,camera:cam,p:game.p,jump(){}}
 tour.begin()
 const dt=1/rate
 let frames=0,D=0
 // About 380 m at 1.66 m/s plus seven 7.75 s readings and short bends.
 const limit=fast?160:322
 while(tour.active&&frames<rate*limit){
  const p=game.p,from={...p},input=tour.update(dt,{...blank,fast})
  const steps=Math.ceil(dt/.021)
  for(let i=0;i<steps;i++)Motion.prototype.walk.call(avatar,dt/steps,input)
  D+=dist(from,p);frames++
  assert.ok(!g.solid(p.x,p.z,.374),[rate,frames,p.x,p.z].join(' '))
 }
 assert.equal(game.profile.journal,127)
 assert.ok(D>367&&D<388)
 assert.ok(!tour.active)
 tour.begin(4);assert.equal(tour.current,4)
 tour.toggle();assert.equal(tour.halted,true)
 tour.update(dt,{...blank,gas:1})
 assert.ok(!tour.active)
 console.log({rate,frames,D})
}
