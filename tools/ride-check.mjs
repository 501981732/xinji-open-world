import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Vector3} from 'three'
import {readWorld} from '../src/geo.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {RIDES,planRide,scoreRide,recordRide,nextRide} from '../src/rideStops.js'
import {Human} from '../src/human.js'
import {sit} from '../src/coachwork.js'
import {placesFor} from '../src/places.js'
import {STOPS} from '../src/service503.js'
import {ahead,wrap,dist} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const mat=new MeshBasicMaterial(),land=new Landmarks({g,exhibition:{sync(){}},m:new Proxy({},{get(){return mat}})})
land.collide=b=>g.addCollider(b)
for(const item of land.items)item.make(new Place(land,item.x,item.z,item.a))
const book={},link=id=>all.find(q=>q.id===id)||STOPS.find(s=>s.id===id)
const ids=new Set()
for(const r of RIDES){
 const a=planRide(g,r);assert.ok(a,r.name);assert.ok(!ids.has(r.id));ids.add(r.id)
 assert.equal(nextRide(book).id,r.id)
 console.log(a.name,a.start.road,a.end.road,a.length,a.goal)
 for(const q of [a.start,a.end]){
  const target=link(q.link)
  assert.ok(target,q.link)
  assert.ok(dist(target,q)<300,a.name+' '+q.name)
  for(const pos of [q,q.lead,q.walk,ahead(q,q.h,-1.269,3.32)]){
   assert.ok(!g.solid(pos.x,pos.z,pos===q||pos===q.lead?1.24:.35),a.name+' '+q.name)
   assert.ok(!g.isWater(pos.x,pos.z))
  }
 }
 const rt=g.plan(a.start,a.end)
 assert.ok(rt&&!rt.reverseFallback)
 assert.ok(Math.abs(wrap(rt.at(1).h-a.start.h))<.24)
 assert.ok(Math.abs(wrap(rt.at(rt.len-1).h-a.end.h))<.24)
 assert.ok(dist(a.start,a.end)<=a.length+3)
 const p={...a,elapsed:a.goal-2,hits:0,comfort:100}
 assert.deepEqual(scoreRide(p),{rating:100,stars:5,calm:true,safe:true,met:true,punctual:true})
 assert.equal(recordRide(book,p).best,true)
 const late={...p,elapsed:a.goal+20}
 assert.equal(scoreRide(late).met,p.wish==='稳')
 const rough={...p,comfort:42}
 assert.equal(scoreRide(rough).met,p.wish==='时')
 assert.equal(recordRide(book,{...p,hits:1,comfort:90}).best,false)
 assert.equal(book[r.id].rating,100)
 assert.equal(book[r.id].runs,2)
 const passenger=new Human(mat,a.seed,false,true);passenger.detail(true)
 assert.ok(!passenger.p.pack&&!passenger.p.parcel)
 const v=new Vector3()
 for(const side of [1,-1])for(let i=0;i<61;i++){
  const k=i/60
  passenger.animate(.016,0,'walk',1)
  sit(passenger,1,k,false,0,side)
  passenger.mesh.updateMatrixWorld()
  for(const foot of [passenger.footL,passenger.footR]){
   foot.getWorldPosition(v)
   assert.ok(v.y>.082,'feet under floor '+v.y)
  }
 }
}
assert.equal(ids.size,10)
assert.equal(nextRide(book,RIDES.at(-1).id),RIDES[0])
console.log('Verified stops, pickup lanes, seating poses, time, comfort, replay and unlock conditions.')

import {crossing,clearance} from '../src/junction.js'
const driver={x:0,y:0,z:0,h:0,speed:12}
const van={x:-12,y:0,z:-19,h:Math.PI/2,speed:10,kind:2}
assert.ok(crossing(driver,van)?.yieldPlayer)
assert.equal(crossing(driver,{...van,x:-32,z:-12}),null)
assert.equal(crossing(driver,{...van,h:0}),null)
assert.equal(crossing(driver,{...van,y:7}),null)
assert.equal(crossing(driver,{...van,x:10}),null)
assert.equal(crossing(driver,{...van,x:-15,z:-8})?.yieldPlayer,false)
assert.equal(clearance(3,4.1),0)
assert.ok(clearance(18,4.1)>7)
console.log('Cross traffic takes turns. Parallel roads and separated decks do not yield to phantom crossings.')

