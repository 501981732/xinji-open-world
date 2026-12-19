import assert from 'node:assert/strict'
import {MeshBasicMaterial,Group} from 'three'
import {aimAt,newCabinet,grab,clawCenter,loadPears,CASE,PEARS,tickCabinet,wonCount,hasPear,nearestPear,isSteady,resetToys} from '../src/grabber.js'
import {pearModel,Charm} from '../src/pears.js'
import {arcadeBlock,arcadePoint,arcadeArrival,mallSpot,nearArcade,mallSurface,mallLanding} from '../src/mallWalk.js'

const still={gas:0,lr:0}
const init=()=>newCabinet(loadPears({}))
const signals=[]
function wait(q,fps,s,input=still){
 for(let i=0;i<fps*s;i++){
  tickCabinet(q,1/fps,input,value=>signals.push(value))
  const {x,z}=clawCenter(q)
  assert.ok(Math.abs(x)<CASE.w/2&&Math.abs(z)<CASE.d/2)
  assert.ok(Number.isFinite(q.y)&&q.y<=CASE.high&&q.y>=CASE.low)
  if(q.held&&q.phase==='fall'){
   assert.ok(Math.abs(q.holdX-CASE.dropX)<.093)
   assert.ok(Math.abs(q.holdZ-CASE.dropZ)<.093)
  }
 }
}
assert.deepEqual(loadPears({won:9,rounds:-2,item:4}),{won:9,rounds:0,item:-1})
assert.deepEqual(loadPears({won:'9',rounds:0,item:'0'}),{won:0,rounds:0,item:-1})
assert.equal(hasPear(loadPears({won:7}),1.2),false)
for(const fps of [12,15,24,30,60,90,120,144]){
 const q=init()
 assert.equal(PEARS.length,q.toys.length)
 assert.ok(grab(q))
 assert.equal(grab(q),false)
 wait(q,fps,4.8)
 assert.ok(q.retry&&!q.slip)
 assert.equal(q.data.won,0)
 const t=q.toys[1]
 aimAt(q,t.x+.088,t.z)
 wait(q,fps,2.1)
 assert.ok(grab(q))
 aimAt(q,0,0)
 assert.equal(q.aim,null)
 wait(q,fps,5)
 assert.ok(q.slip&&q.retry)
 assert.equal(q.data.won,0)
 assert.equal(q.toys.length,PEARS.length)
 assert.ok(q.toys.every(s=>!s.y))
 wait(q,fps,1.37,{lr:1,gas:-1})
 assert.ok(q.z.pos>=.37&&q.x.pos>=.55)
 signals.length=0
 for(let i=0;i<PEARS.length;i++){
  const {type,x,z}=q.toys[0]
  assert.equal(type,i)
  aimAt(q,x,z)
  wait(q,fps,2.99)
  assert.ok(isSteady(q)&&nearestPear(q).distance<.01)
  assert.ok(grab(q))
  wait(q,fps,5)
  assert.equal(q.phase,'aim')
  assert.equal(q.awarded,i)
  assert.equal(q.data.item,i)
  assert.equal(wonCount(q.data),i+1)
  const restored=newCabinet(loadPears(q.data))
  assert.equal(restored.toys.length,PEARS.length-1-i)
  assert.ok(restored.toys.every(p=>!hasPear(q.data,p.type)))
 }
 assert.equal(signals.filter(q=>q==='prize').length,PEARS.length)
 assert.equal(q.cycle,1)
 assert.equal(q.toys.length,PEARS.length)
 assert.equal(q.data.rounds,8)
 const r=newCabinet(loadPears(q.data))
 resetToys(r)
 assert.equal(r.toys[0].type,1)
}
const mats=new Proxy({},{get:()=>new MeshBasicMaterial()})
const charm=new Charm(new Group(),mats,.36,.02,-.43)
for(let i=0;i<PEARS.length;i++){
 const item=pearModel(mats,i)
 assert.ok(item.children.length)
 item.traverse(m=>{
  if(m.isMesh)for(const attr of Object.values(m.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
 })
 charm.update(loadPears({won:1<<i,item:i}),{speed:8,steer:i%2?-1:1},i+1)
 assert.ok(charm.root.visible&&charm.last===i)
 assert.ok(charm.root.quaternion.toArray().every(Number.isFinite))
}
charm.update(loadPears({}),{speed:0,steer:0},9)
assert.ok(!charm.root.visible)
const player=o=>({...o,mode:'walk',y:3.44+o.hall,zJump:0})
const g={p:player(arcadeArrival),restricted:false}
assert.equal(mallLanding(g.p).level,1)
assert.ok(nearArcade(g))
assert.ok(!nearArcade({...g,restricted:true}))
assert.ok(!nearArcade({...g,p:player(mallSpot(-15.12,54,0,2))}))
assert.ok(arcadeBlock(arcadePoint.u,arcadePoint.d,0))
assert.ok(!arcadeBlock(-14.78,arcadePoint.d,.5))
assert.equal(mallSurface(arcadePoint.u,arcadePoint.d,g.p.hall),undefined)
assert.equal(mallSurface(arcadePoint.u,arcadePoint.d,.168+2*6.18),.168+2*6.18)
assert.equal(mallSurface(arcadePoint.u,arcadePoint.d,.168),.168)
assert.equal(mallSurface(-15.125,arcadePoint.d,g.p.hall),g.p.hall)
assert.ok(arcadePoint.u-.643>-19.65+.155)
assert.ok(arcadePoint.d+2.611<56-.27&&arcadePoint.d-2.611>49.4)
console.log('Six toys. Eight rates. Empty grip, slip, delivery, restock, save, hanging ornament, upstairs trigger.')
