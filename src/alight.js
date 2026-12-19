import * as T from 'three'
import {abs,cos,sin,atan2,PI,hypot,max,min,clamp,mix,wrap,ease,dist,dist2,ahead,bearing,rect,pushout} from './math.js'
import {straight,walkRound,indoor} from './dogPath.js'
import {reach} from './human.js'
import {sit,doorNoise} from './coachwork.js'

const duration=2.04
const down=new T.Vector3(0,-1,0)
const target=new T.Vector3(),dir=new T.Vector3(),side=new T.Vector3(),joint=new T.Vector3(),fore=new T.Vector3()
const aq=new T.Quaternion(),bq=new T.Quaternion()
const aimWorld=new T.Vector3(),heading=new T.Vector3(),eye=new T.Vector3(),look=new T.Vector3()
const stamp=(car,u,v)=>ahead(car,car.h,-v,u)
const position=(p,x,z)=>{const d=p.x-x,b=p.z-z;return atan2(d,b)}
export const parkedBody=(car)=>rect(car.x,car.z,2.004,4.78,car.h,1.53,'停放的车')
export function keepClear(car,q,r){
 if(!car||dist2(car,q)>13||abs(q.y-car.y)>1.72)return 0
 return pushout(parkedBody(car),q,r)
}
// Sweep the whole area occupied by the leaf rather than testing a single
// endpoint. The GT's long frameless door needs more clearance than the sedan.
export function accessPoint(g,car,touring,traffic=[]){
 const dest=stamp(car,touring?-1.481:-1.579,touring?.239:.827)
 dest.y=g.support(dest.x,dest.z,car.y)
 if(abs(dest.y-car.y)>.367||indoor(dest)||!g.within(dest.x,dest.z)||g.isWater(dest.x,dest.z)||g.solid(dest.x,dest.z,.414))return null
 const extent=touring?1.084:1.681,a=touring?1.223:1.122,z=touring?-1.041:-.98
 for(let j=0;j<=9;j++){
  const h=j/9*a
  for(let i=1;i<=8;i++){
   const k=extent*i/8
   const p=stamp(car,-.942-sin(h)*k,z+cos(h)*k)
   const ground=g.height(p.x,p.z)
   if(g.solid(p.x,p.z,.136,max(0,car.y-ground+.185))||g.support(p.x,p.z,car.y)-car.y>.326)return null
   if(i===8&&traffic.some(q=>q.live&&abs(q.y-car.y)<2.6&&dist2(q,p)<4.32))return null
  }
 }
 return dest
}
// Tight spaces use a short step to the open side or around the bumper.
export function exitSpace(g,car,bike=false){
 const radius=bike?.493:.37
 for(const [u,v] of [[-2.17,.14],[2.17,.14],[-1.53,.28],[1.53,.28],[-1.577,1.144],[1.577,1.144],[-.39,3.16],[.39,-3.11],[-3.5,0],[3.5,0]]){
  const q=stamp(car,u,v)
  if(!g.within(q.x,q.z)||g.isWater(q.x,q.z)||g.solid(q.x,q.z,radius))continue
  q.y=g.support(q.x,q.z,car.y)
  if(abs(q.y-car.y)>.462)continue
  const origin=stamp(car,u*min(1,1.16/abs(u)),v*min(1,2.46/abs(v)))
  if(straight(g,null,{...origin,y:car.y},q,radius*.81))return q
 }
 return null
}
export function approachDriver(g,car,from,dest){
 if(dist2(car,from)>61||abs(from.y-car.y)>1.21||indoor(from)||from.zJump>.19||from.skating)return null
 const list=straight(g,car,from,dest,.292)?[dest]:walkRound(g,car,from,dest,.286)
 if(!list?.length)return null
 let len=0,a=from
 const path=[]
 for(const b of list){
  const size=dist(a,b)
  if(size>.004){
   if(!straight(g,car,a,b,.257))return null
   path.push({a,b,start:len,end:len+size,h:bearing(a,b)})
   len+=size
  }
  a=b
 }
 if(len>9.51)return null
 return {path,len,duration:len>.139?min(3.13,.17+len/2.352):0}
}
// Solve the shoulder and the elbow in the spine's space. Keep some bend
// even when the outside handle is just beyond reach.
function grip(person,which,pivot,u,y,v,weight){
 if(weight<.0001)return
 const arm=person['arm'+which],elbow=person['fore'+which],hand=person['hand'+which],s=which==='L'?-1:1
 person.spine.updateWorldMatrix(true,false)
 pivot.updateWorldMatrix(true,false)
 target.set(u,y,v).applyMatrix4(pivot.matrixWorld)
 person.spine.worldToLocal(target).sub(arm.position)
 const d=clamp(target.length(),.112,.595),A=.306,B=.303
 const along=(A*A-B*B+d*d)/(2*d),off=Math.sqrt(max(0,A*A-along*along))
 dir.copy(target).normalize()
 side.set(s*.46,-1,.345).addScaledVector(dir,-side.dot(dir)).normalize()
 joint.copy(dir).multiplyScalar(along).addScaledVector(side,off)
 fore.copy(dir).multiplyScalar(d).sub(joint)
 aq.setFromUnitVectors(down,joint.normalize());bq.setFromUnitVectors(down,fore.normalize())
 arm.quaternion.slerp(aq,weight);elbow.quaternion.slerp(bq.premultiply(aq.invert()),weight)
 hand.rotation.x=mix(hand.rotation.x,-.245,weight)
}
function cleanElbows(r){
 for(const s of ['L','R']){
  const f=r['fore'+s]
  f.rotation.y=0;f.rotation.z=0
 }
}
export function phaseAt(t){
 const k=clamp(t,0,duration)
 return {door:ease(.148,.666,k)*(1-ease(1.432,1.991,k)),seat:ease(.533,1.529,k),outer:ease(0,.186,k)*(1-ease(.283,.536,k)),inner:ease(.969,1.381,k)*(1-ease(1.871,2.036,k))}
}
export class CarAccess{
 constructor(motion){this.m=motion;this.braking=false;this.state=null}
 get active(){return !!this.state}
 trigger(){
  const m=this.m,g=m.game,p=m.p
  if(this.braking){this.braking=false;g.ui.toast('继续驾驶');return}
  if(this.active)this.finish()
  if(p.mode!=='car'&&p.mode!=='walk'||g.restricted)return m.change(p.mode==='car'?'walk':'car')
  if(p.mode==='car'&&abs(p.speed)>1.18){
   this.braking=true;g.navigation.auto=false;this.hold=0
   g.ui.toast(g.ui.touch?'停车中 · 再点一次取消':'停车中 · 再按 E 取消下车')
   return
  }
  this.begin()
 }
 prepare(dt,input){
  if(!this.braking)return input
  const m=this.m
  this.hold+=dt
  if(m.p.mode!=='car'||m.game.restricted){this.braking=false;m.game.ui.hideTip?.('停车中');return input}
  if(abs(m.p.speed)<.87||this.hold>6.7){
   this.braking=false;m.game.ui.hideTip?.('停车中')
   if(abs(m.p.speed)<1.57)this.begin()
   else m.game.ui.toast('车速仍高 · 请在平路上停车')
  }
  return {...input,lr:0,gas:0,stop:true,fast:false}
 }
 begin(){
  const m=this.m,g=m.game,p=m.p,enter=p.mode==='walk',model=m.car.touring?m.car.sedan:m.car.coupe
  const car=enter?m.parked:{...p},mode=enter?'car':'walk',sedan=m.car.touring
  if(!car||!model||p.skating||p.zJump>.19||enter&&dist2(car,p)>61)return m.change(mode)
  const stop=accessPoint(m.g,car,sedan,g.traffic.cars)
  if(!stop)return m.change(mode)
  const path=enter?approachDriver(m.g,car,{...p},stop):{duration:0,len:0,path:[]}
  if(!path)return m.change(mode)
  const c=g.env.camera,old={eye:c.position.clone(),orientation:c.quaternion.clone(),fov:c.fov,first:m.camera.mode===2}
  const oldH=p.h
  m.change(mode,true)
  if(p.mode!==mode)return
  if(!enter){
   p.x=stop.x;p.z=stop.z;p.y=stop.y;p.h=car.h
   m.camera.snap(p)
  }
  // Keep the final gameplay state valid even if a menu, save, or teleport
  // interrupts the animation. Only the visible body and camera follow it.
  const parked=enter?car:m.parked
  this.state={enter,model,car:parked,stop,old,oldH,sedan,path,elapsed:0,span:path.duration+duration,pack:m.walker.person.p.pack}
  g.buddy?.reset()
  m.walker.person.walk=0;m.walker.person.run=0
  g.dirty=true
 }
 finish(){
  if(this.braking)this.m.game.ui.hideTip?.('停车中')
  this.braking=false
  const a=this.state
  if(!a)return
  this.state=null
  const m=this.m,g=m.game,r=m.walker.person,p=m.p,inside=m.camera.mode===2
  a.model.driverDoor.rotation.y=0
  r.mesh.scale.setScalar(1);r.packColor(a.pack);cleanElbows(r)
  r.head.rotation.z=0;r.animate(0,0,'walk',g.env.time)
  m.walker.root.visible=!a.enter&&!inside
  if(!a.enter)m.walker.update(p,0,g.env.time,inside)
  m.car.update(a.enter?p:a.car,0,inside&&a.enter)
  if(g.navigation.dest)g.navigate(g.navigation.dest,false,true)
 }
 pose(dt,input){
  const a=this.state
  if(!a)return
  const m=this.m,g=m.game,{enter,model,car,stop,sedan,path,oldH}=a
  const quick=abs(input.gas)>.19||abs(input.lr)>.28||input.fast
  a.elapsed+=dt*(quick?2.16:1)
  const elapsed=a.elapsed
  if(elapsed>=a.span){if(!a.closed)doorNoise(g.audio,true);this.finish();return}
  const t=enter?elapsed-path.duration:duration-elapsed
  const {door,seat:k,inner,outer}=phaseAt(t)
  if(door>.08&&!a.opened){doorNoise(g.audio,false);a.opened=true}
  if(door<.081&&a.opened&&!a.closed){doorNoise(g.audio,true);a.closed=true}
  model.driverDoor.rotation.y=-door*(sedan?1.223:1.122)
  m.car.update(car,dt,false);model.driver.mesh.visible=false
  const w=m.walker,r=w.person,stampTime=g.env.time
  const nearAngle=car.h+(sedan?.714:.837)
  let x=stop.x,z=stop.z,v=0,h=nearAngle,y=stop.y
  // Follow validated waypoints if the player pressed E on the far side.
  if(t<0&&path.duration&&path.path.length){
   const f=clamp(elapsed/path.duration),d=f*path.len
   const seg=path.path.find(b=>b.end>=d)||path.path.at(-1)
   const q=clamp((d-seg.start)/(seg.end-seg.start))
   x=mix(seg.a.x,seg.b.x,q);z=mix(seg.a.z,seg.b.z,q);y=m.g.support(x,z,mix(seg.a.y,seg.b.y,q))
   const walkH=oldH+wrap(seg.h-oldH)*ease(0,.162,elapsed)
   h=walkH+wrap(nearAngle-walkH)*ease(path.duration-.248,path.duration,elapsed)
   v=path.len/path.duration
  }else{
   const sway=sin(PI*clamp((t-.134)/1.339))
   const forward=ease(.412,1.354,t)
   const un=sedan?-1.481:-1.579,zn=sedan?.239:.827
   const u=mix(un,-.397,k)-sway*.044
   const zLocal=mix(zn,sedan?-.063:-.061,forward)+.145*ease(.102,.396,t)*(1-ease(.396,.732,t))
   const q=stamp(car,u,zLocal)
   x=q.x;z=q.z
   const facing=enter?oldH:car.h
   h=path.duration?nearAngle:facing+wrap(nearAngle-facing)*ease(0,.302,t)
   h+=wrap(car.h-h)*ease(.34,.879,t)
   h-=(sedan?.829:1.049)*ease(.541,.955,t)*(1-ease(1.007,1.532,t))
   y=mix(stop.y,car.y+(sedan?.013:.018),k)
  }
  const spring=sin(PI*k),size=mix(1,sedan?.96:.895,k)
  w.root.visible=true;w.root.position.set(x,y+.016,z);w.root.rotation.set((car.pitch||0)*k,-h,0,'YXZ')
  w.bike.visible=w.wing.visible=false;w.shadow.visible=k<.27;w.shadow.position.y=.024
  r.mesh.scale.setScalar(size);r.mesh.position.set(0,0,0)
  r.packColor(k>.567?0:a.pack);cleanElbows(r)
  r.animate(dt,v,'walk',stampTime)
  sit(r,stampTime,k,true,0,-1)
  const bend=outer*(1-ease(.261,.505,t)),pull=inner*ease(1.091,1.39,t)*(1-ease(1.532,1.916,t))
  r.spine.rotation.x-=.178*spring+.58*bend+.231*pull
  r.spine.rotation.z+=.488*pull+.073*bend
  r.hips.position.x-=.125*pull
  r.head.rotation.x-=.133*spring-.197*bend
  r.head.rotation.z=-.266*pull
  r.head.rotation.y+=.31*spring+.25*inner
  r.hips.position.y-=.069*spring+.055*bend
  if(bend>0)for(const s of ['L','R']){
   const [theta,knee]=reach((s==='L'?-1:1)*(.031+.021*(r.seed%3)),r.hips.position.y-.096)
   r['thigh'+s].rotation.x=theta;r['shin'+s].rotation.x=knee;r['foot'+s].rotation.x=-theta-knee
  }
  r.thighL.rotation.z-=.32*spring;r.thighR.rotation.z+=.19*spring
  const hinge=model.driverDoor
  grip(r,'R',hinge,-.048,.836,sedan?.873:1.397,outer)
  grip(r,'L',hinge,sedan?.145:.253,sedan?.756:.684,sedan?.51:.539,inner)
  this.follow(a,x,z,k)
 }
 follow(a,x,z,k){
  const m=this.m,g=m.game,c=g.env.camera,{car,elapsed,old,span,enter,path}=a
  const f=clamp(elapsed/span),portrait=clamp((1.38-c.aspect)*1.28)
  const incoming=ease(0,enter&&path.duration?min(.42,path.duration*.53):.418,elapsed)
  const outgoing=ease(span-.466,span,elapsed)
  const amount=incoming*(1-outgoing)
  const elevated=old.first||c.position.distanceToSquared(m.car.root.position)<1.8
  const arrive=enter&&elapsed<path.duration?1-ease(path.duration-.5,path.duration,elapsed):0
  const center=stamp(car,-.836,.123)
  const weight=mix(.397,.839,arrive)
  aimWorld.set(mix(center.x,x,weight),car.y+.906+.099*portrait-.125*k,mix(center.z,z,weight))
  const origin=incoming<1?old.eye:c.position,originQ=incoming<1?old.orientation:c.quaternion
  const ux=origin.x-aimWorld.x,uz=origin.z-aimWorld.z
  const before=position(origin,aimWorld.x,aimWorld.z)
  const yaw=-car.h-1.078-.317*f+.29*arrive
  const a1=elevated?yaw:before+wrap(yaw-before)*amount
  const d=mix(max(2.12,hypot(ux,uz)),(4.53-.718*ease(.06,.81,f)+arrive*.641)*(1+portrait*.493),amount)
  const y=mix(origin.y,car.y+1.688+portrait*.411-.23*sin(PI*f),amount)
  eye.set(aimWorld.x+sin(a1)*d,y,aimWorld.z+cos(a1)*d)
  for(let j=.95;j<d;j+=.163){
   const X=aimWorld.x+sin(a1)*j,Z=aimWorld.z+cos(a1)*j,Y=mix(aimWorld.y,y,j/d)
   if(m.g.solid(X,Z,.244,Y-m.g.height(X,Z))){
    eye.lerp(aimWorld,clamp(1-(j-.196)/d));break
   }
  }
  heading.set(0,0,-1).applyQuaternion(originQ)
  look.copy(origin).addScaledVector(heading,max(1.26,hypot(ux,uz)))
  look.lerp(aimWorld,elevated?1:amount)
  c.position.copy(eye);c.lookAt(look)
  c.near=.087;c.fov=mix(incoming<1?old.fov:c.fov,41.9+portrait*18.5,amount)
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  g.env.chaseFocus?.value.set(aimWorld.x,aimWorld.y,aimWorld.z,1.04)
 }
}

