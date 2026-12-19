import assert from 'node:assert/strict'
import * as T from 'three'
import {Human} from '../src/human.js'
import {initial,Motion} from '../src/motion.js'
import {Footwork} from '../src/gait.js'
import {mallSpot,stepMall} from '../src/mallWalk.js'
import {dist} from '../src/math.js'

const mat=new T.MeshBasicMaterial()
function make(q={x:4,z:148,h:0}){
 const p={...initial(q),mode:'walk'},camera={mode:0,yaw:p.h}
 const body=new Human(mat,1996,true),root=new T.Group(),gait=new Footwork(body)
 const mover=Object.assign(Object.create(Motion.prototype),{p,camera,game:{}})
 root.add(body.mesh)
 function pose(dt,from){
  root.position.set(p.x,p.y+.016,p.z);root.rotation.y=-p.h
  gait.update(dt,p,dt?clock:0,null,from)
  root.updateMatrixWorld()
 }
 let clock=0
 function tick(dt,gas=1,fast=false,stop=false){
  clock+=dt
  const from={...p}
  mover.walk(dt,{gas,lr:0,fast,stop})
  p.y=p.zJump;pose(dt,from)
 }
 pose(0)
 return {p,root,gait,body,camera,pose,tick}
}
let samples=0,planted=0,maxDrift=0
for(const hz of [50,60,90,120]){
 for(const fast of [false,true]){
  const {p,body:r,gait:g,tick}=make(),dt=1/hz,seen=[]
  let stance=0,clear=0,air=0,left=0,arm=0,old
  const feet={}
  for(let i=0;i<5*hz;i++){
   const before=g.strikes
   tick(dt,1,fast)
   if(i<hz)continue
   if(g.strikes!==before)seen.push(g.lastSide)
   let lowest=Infinity
   for(const f of g.feet){
    const ankle=r['foot'+f.name],heel=f.pitch>=0
    const point=ankle.localToWorld(new T.Vector3(0,-.099,heel?.057:-.172))
    const last=feet[f.name]
    if(!f.free&&last?.heel===heel&&!last.free){
     const slip=point.distanceTo(last.point)
     maxDrift=Math.max(maxDrift,slip);planted++
     assert(slip<.001,JSON.stringify({hz,fast,i,slip}))
    }
    lowest=Math.min(lowest,point.y)
    clear=Math.max(clear,point.y)
    feet[f.name]={point,heel,free:f.free};samples++
   }
   if(lowest<.007)stance++
   if(lowest>.044)air++
   assert(lowest>=-.001)
   const hand=r.handL.getWorldPosition(new T.Vector3())
   const foot=r.footL.getWorldPosition(new T.Vector3())
   left+=Math.abs(foot.z-p.z)
   arm+=(hand.z-p.z)*(foot.z-p.z)
   if(old!=null)assert(Math.abs(r.hips.position.y-old)*hz<(fast?2.32:1.2))
   old=r.hips.position.y
  }
  assert(arm<0&&left>4)
  assert(seen.every((side,i)=>side!==seen[i-1]))
  if(!fast){
   assert(p.speed>1.55&&p.speed<1.72)
   assert(seen.length>=8&&seen.length<=10)
   assert.equal(stance,4*hz);assert(clear>.035&&clear<.071)
  }else{
   assert(seen.length>=14&&seen.length<=16)
   assert(air>hz*.55&&clear>.26)
  }
  const end={...p}
  for(let i=0;i<hz;i++)tick(dt,0)
  const braking=dist(p,end)
  assert(braking>.055&&braking<(fast?.864:.214))
  assert.equal(p.speed,0)
  const settled=g.strikes
  for(let i=0;i<hz;i++)tick(dt,0)
  assert.equal(g.strikes,settled)
  for(const f of g.feet)assert(f.lift<.0001&&!f.free&&!f.settling)
 }
 const {p,gait,pose,body,camera,tick}=make()
 const dt=1/hz
 for(let i=0;i<5*hz;i++){
  camera.yaw=i<hz?0:i<hz*2?Math.PI:Math.PI*.5
  tick(dt,i<hz*4?1:0,i<2*hz,i===hz*3)
  if(i===Math.floor(3.41*hz))assert(p.zJump>.9)
  assert(body.hips.position.y>.733&&body.hips.position.y<.91)
  for(const bone of body.rig.bones)assert(bone.matrixWorld.elements.every(Number.isFinite))
 }
 assert.equal(p.zJump,0)
 // A wall blocks a held pedal. The gait should stop, not walk in place.
 const strikes=gait.strikes
 for(let i=0;i<hz;i++){p.speed=1.66;pose(dt,{...p})}
 assert.equal(gait.strikes,strikes)
 const belt=mallSpot(-14.78,38)
 const idle=make(belt)
 Object.assign(idle.p,{y:3.44+.168+6.18*(38-35.7)/13.7})
 for(let i=0;i<2*hz;i++){
  const old={...idle.p,jump:0}
  idle.p.y=stepMall(idle.p,old,dt)
  idle.pose(dt,old)
 }
 assert(idle.p.y>5.27)
 assert(idle.gait.speed<.001&&idle.gait.strikes===0)
}
console.log({samples,planted,maxDrift,rate:'50/60/90/120 Hz'})
