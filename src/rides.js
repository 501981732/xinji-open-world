import * as T from 'three'
import {PI,abs,max,min,wrap,ease,mix,clamp,dist,bearing,ahead,cos,sin,sqrt} from './math.js'
import {Kit} from './mesh.js'
import {clearance,crossing} from './junction.js'
import {Human} from './human.js'
import {sit} from './coachwork.js'
import {RIDES,planRide,recordRide,nextRide} from './rideStops.js'

function makeBay(env){
 const k=new Kit({bay:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,transparent:true,opacity:.83,depthWrite:false,side:T.DoubleSide})})
 const f=k.get('bay')
 for(const s of [-1,1])for(const t of [-1,1]){
  f.flat(s*1.872,.084,t*6.64,.139,2.86,0,0xffd445)
  f.flat(s*1.321,.084,t*7.999,1,.146,0,0xffd445)
  for(let i=0;i<5;i++)f.flat(s*1.873,.084,t*(.23+i),.075,.529,0,0xffe288)
 }
 const group=k.make(null,false,false)
 env.scene.add(group);group.visible=false
 return group
}
const halt=p=>Object.assign(p,{speed:0,side:0,boosting:false,braking:true,skid:0,gear:1,rpm:.139,roll:0,squat:0,steer:0})
function wave(h,t,scale){
 h.armR.rotation.z=mix(h.armR.rotation.z,1.991+.144*cos(t*4.52),scale)
 h.armR.rotation.x=mix(h.armR.rotation.x,.468,scale)
 h.foreR.rotation.x=mix(h.foreR.rotation.x,.813,scale)
 h.foreR.rotation.z=.646*scale
 h.handR.rotation.z=.485*scale*sin(t*6.16)
}
function doorNoise(audio,close){
 audio.burst(2264,.058,.42);audio.burst(457,.221,.61,.037)
 audio.note(close?163:75,.193,.288,'triangle',close?54:167,.038)
 if(close){audio.burst(118,.277,.694,.057);audio.burst(816,.101,.263,.123)}
}
export class RideService{
 constructor(game){
  this.game=game;this.cache=new Map();this.bay=null;this.locked=false
 }
 get unlocked(){return RIDES.some(r=>this.game.profile.rides[r.id])}
 route(story){
  if(!story)return null
  if(!this.cache.has(story.id))this.cache.set(story.id,planRide(this.game.geo,story))
  return this.cache.get(story.id)
 }
 start(story){
  const g=this.game
  if(g.active)return
  const route=this.route(story)
  if(!route){g.ui.toast('这段路暂时无法通行');return}
  g.combo=0;g.slideTime=0;g.navigation.clear()
  this.locked=false
  const m=g.active={...route,stage:0,phase:0,count:0,elapsed:0,comfort:100,hits:0,hard:0,meters:0,assist:false,chatTime:0,remark:'',cool:0,asked:false}
  g.motion.car.useSaloon(true,true)
  g.motion.locate(m.start.lead,'car',true)
  this.bay??=makeBay(g.env)
  const passenger=this.person=new Human(g.env.mats.fiber,m.seed,false,true)
  passenger.detail(true)
  if(!this.shadow){
   const shadow=new Kit(g.env.mats)
   shadow.get('shadow').flat(0,.027,0,1.01,.97,0,0x292525)
   this.shadow=shadow.make(null,false,false)
  }
  g.env.scene.add(passenger.mesh,this.shadow)
  this.guide(m.start)
  this.waiting(0)
  g.ui.rideIndex=story.i
  g.open(null);g.warm();g.visit()
  g.audio.chime('start')
 }
 guide(stop){
  const {game:g,bay}=this
  this.current=stop
  g.traffic.pickup=stop
  bay.visible=true;bay.position.set(stop.x,g.geo.support(stop.x,stop.z),stop.z);bay.rotation.y=-stop.h
  g.navigation.set(stop,false,true)
  const m=g.active
  m.direct=dist(g.p,stop)
  m.lastSpeed=g.p.speed;m.lastH=g.p.h
 }
 cleanup(){
  const g=this.game
  this.person.mesh.removeFromParent();this.person.mesh.skeleton.dispose()
  g.traffic.pickup=null
  this.person=null;this.shadow.removeFromParent();this.bay.visible=false;this.current=null
  this.locked=false;g.active=null;g.navigation.clear();g.navigation.guides.hide()
  halt(g.p);g.p.braking=false
  g.motion.car.useSaloon(g.profile.sedan&&this.unlocked)
  g.motion.car.update(g.p,0,g.motion.camera.mode===2)
  g.motion.camera.update(g.p,.36,{})
  g.ui.hintLife=0;document.body.classList.remove('rideScene','onRide')
 }
 quit(){
  this.cleanup();this.game.open(null)
  this.game.ui.toast('已结束接送 · 可从路书重新出发')
 }
 complete(){
  const g=this.game,m=g.active,unlock=!this.unlocked
  const result=recordRide(g.profile.rides,m)
  g.rideResult={...m,...result,unlock,next:nextRide(g.profile.rides,m.id)}
  if(unlock)g.profile.sedan=true
  this.cleanup()
  g.audio.chime('win');g.open('letter',true)
 }
 // Parking assistance can trim speed only. Steering, approach, course and
 // lane choice remain with the player even on the two introductory drives.
 approach(p,dt,old){
  const {game:g,current:q}=this,m=g.active
  m.assist=false;m.brakeCause=''
  if(!q||p.speed<0||p.boosting||!g.profile.rideBrake)return
  const dx=q.x-p.x,dz=q.z-p.z,v=sin(p.h),u=cos(p.h)
  const to=dx*v-dz*u,across=dx*u+dz*v,aim=abs(cos(q.h-p.h))
  let limit=Infinity,reason=''
  if(to>=-1&&to<=111&&abs(across)<=4.51&&aim>=.737){
   limit=sqrt(max(0,8.18*(to-.62)))
   reason='正在辅助刹车'
  }
  // Early braking for slower traffic in the same lane. A neighbouring lane,
  // a car on an overpass or a low-speed manoeuvre should not cancel the gas.
  for(const other of g.traffic.cars){
   if(!other.live||abs(other.y-p.y)>2.34)continue
   const encounter=crossing(p,other)
   if(encounter?.yieldPlayer){
    const safe=clearance(encounter.toPlayer,encounter.me)
    if(safe<limit){limit=safe;reason='路口有来车 · 减速让行'}
   }
   const ox=other.x-p.x,oz=other.z-p.z
   const gap=ox*v-oz*u
   if(gap<3.82||gap>73||abs(ox*u+oz*v)>1.846||cos(p.h-other.h)<.789)continue
   const forward=max(0,other.speed*cos(other.h-p.h))
   const spare=gap-(other.kind===3?8.13:5.68)-forward*.26
   const safe=max(0,min(forward+spare*.706,sqrt(max(0,forward**2+8.38*spare))))
   if(safe<limit){limit=safe;reason='前方慢车 · 注意车距'}
  }
  if(limit<p.speed){
   m.assist=true;m.brakeCause=reason
   p.speed=min(p.speed,max(0,old-9.02*dt,limit))
   if(p.speed<old)p.braking=true
  }
 }
 say(text,duration=5.54){
  const m=this.game.active;m.remark=text;m.chatTime=duration
 }
 hit(speed){
  const m=this.game.active
  if(!m||m.stage!==2||speed<2.9)return
  m.hits++;m.cool=1.9
  m.comfort=max(0,m.comfort-clamp(speed*.711,6,19))
  this.say('慢点儿，咱安全到家就行。',3.7)
 }
 monitor(dt){
  const {game:g}=this,{active:m,p}=g
  if(dt<=0)return
  const v=abs(p.speed)
  m.meters+=v*dt;m.elapsed+=dt;m.cool-=dt
  const brake=(abs(m.lastSpeed)-v)/dt
  const side=abs(wrap(p.h-m.lastH))/dt*v
  const harsh=brake>8.41&&m.lastSpeed>11.76&&!m.assist
  const turn=side>9.21&&v>7.2
  if((harsh||turn)&&m.cool<=0){
   m.hard++;m.cool=1.87
   m.comfort-=turn?4:3
   this.say(turn?'拐弯慢点儿，我扶一下。':'别急，我坐稳了。',2.51)
  }
  m.comfort=clamp(m.comfort-dt*((p.offroad&&v>6?2.17:0)+(p.boosting?1.92:0)+max(0,v-25)*.108+(turn?1.21:0)),0,100)
  m.lastSpeed=p.speed;m.lastH=p.h
  if(!m.asked&&m.chatTime<=0&&dist(p,m.end)<m.length*.61){
   this.say(m.chat,5.32);m.asked=true
  }
 }
 placeWorld(x,z,h,y){
  const {person:r,shadow,game:g}=this
  const ground=g.geo.support(x,z,g.p.y)
  r.mesh.position.set(x,y??ground+.018,z);r.mesh.rotation.set(0,-h,0,'YXZ')
  shadow.position.set(x,ground+.009,z)
 }
 waiting(dt){
  const {game:g,person:r}=this,{p,active:m}=g
  const q=m.start.walk
  r.mesh.visible=m.direct<295
  this.shadow.visible=r.mesh.visible
  if(!r.mesh.visible)return
  r.animate(dt,0,'walk',g.env.time)
  const f=bearing(q,p)
  this.placeWorld(q.x,q.z,f)
  wave(r,m.phase,ease(0,.43,m.phase)*(.83+.17*cos(m.phase*1.47)))
 }
 canStop(){
  const {game:g,current:stop}=this,{p,active:m}=g
  const dx=p.x-stop.x,dz=p.z-stop.z
  const side=dx*cos(stop.h)+dz*sin(stop.h),along=dx*sin(stop.h)-dz*cos(stop.h)
  m.inBay=abs(along)<=8.13&&side>=-5.11&&side<2.21
  m.align=abs(cos(p.h-stop.h))>.61
  m.over=along>8&&along<94
  return m.inBay&&m.align&&abs(p.speed)<1.29&&abs(p.side)<1.09
 }
 stop(){
  const {game:g,current:stop,person:r}=this,{p,active:m}=g
  this.locked=true;halt(p)
  m.stage++;m.phase=0;m.assist=false;m.opened=false;m.closed=false
  m.side=cos(p.h-stop.h)>=0?1:-1
  // World-space points are chosen once, so the walk stays grounded on slopes.
  const sill=ahead(p,p.h,-.787,m.side*1.259)
  const wait=stop.walk
  const distAlong=dist(sill,wait)
  const pad=m.stage===1?clamp(distAlong/1.79,.66,5.5):1.6
  const dest=ahead(p,p.h,-1.269,m.side*3.32)
  const walk=g.geo.solid(dest.x,dest.z,.32)?wait:dest
  m.path={wait,sill,walk,pad,duration:m.stage===1?pad+2.32:4.31}
  g.navigation.clear();g.navigation.guides.hide()
  this.bay.visible=false
  g.motion.car.sedan.hazard=true
  g.audio.chime('ok')
  r.mesh.visible=true
  g.env.scene.add(r.mesh)
  g.motion.car.update(p,0,false)
  if(m.stage===1)this.say(m.hi,m.path.duration+3.85)
  else this.say('就这儿吧，谢谢你捎我一程！',4.14)
 }
 onboard(){
  const {game:g,person:r}=this,{active:m}=g
  g.motion.car.sedan.root.add(r.mesh)
  r.mesh.position.set(.393*m.side,0,.862)
  r.mesh.rotation.set(0,0,0);r.mesh.scale.setScalar(.945)
  this.shadow.visible=false
  m.stage=2;m.phase=0;m.inBay=false;m.over=false;m.align=true
  this.locked=false
  g.motion.car.sedan.close()
  this.guide(m.end)
  g.audio.chime('go')
  g.motion.car.update(g.p,0,g.motion.camera.mode===2)
 }


 scene(dt){
  const {game:g,person:r}=this,{p,active:m}=g,{pad,sill,walk,wait,duration}=m.path
  const enter=m.stage===1,t=m.phase,side=m.side,stamp=g.env.time
  const start=enter?max(.164,pad-.399):.179
  const sitAt=enter?pad+.241:.845
  const rise=1.338,shut=sitAt+rise+.038
  const hinge=ease(start,start+.535,t)*(1-ease(shut,shut+.482,t))
  const fraction=ease(sitAt,sitAt+rise,t)
  const k=enter?fraction:1-fraction
  const seat=ahead(p,p.h,-.862,.393*side)
  const swing=sin(k*PI)
  if(!m.opened&&t>start){doorNoise(g.audio,false);m.opened=true}
  if(!m.closed&&t>shut+.394){doorNoise(g.audio,true);m.closed=true}
  const car=g.motion.car
  car.sedan.door(side,hinge)
  car.update(p,dt,false)
  let h=p.h+side*.712,x=sill.x,z=sill.z,v=0
  if(enter&&t<pad){
   const u=t/pad
   x=mix(wait.x,sill.x,u);z=mix(wait.z,sill.z,u)
   const face=bearing(wait,sill),toward=face+wrap(h-face)*ease(.75,1,u)
   h=toward;v=dist(wait,sill)/pad
  }else if(!enter&&t>=sitAt+rise){
   const u=clamp((t-rise-sitAt)/pad),f=bearing(sill,walk),back=bearing(walk,p)
   x=mix(sill.x,walk.x,u);z=mix(sill.z,walk.z,u)
   h=f+wrap(back-f)*ease(.689,1,u)
   v=u<.983?dist(sill,walk)/pad:0
  }
  h+=wrap(p.h-h)*ease(.167,.819,k)
  x=mix(x,seat.x,k)+sin(p.h)*swing*.103
  z=mix(z,seat.z,k)-cos(p.h)*swing*.103
  const ground=g.geo.support(x,z,p.y)
  const height=mix(ground+.018,p.y+.028,k)
  r.mesh.scale.setScalar(1-.055*k)
  r.animate(dt,v,'walk',stamp)
  r.foreR.rotation.z=0
  this.placeWorld(x,z,h,height)
  sit(r,stamp,k,false,0,side)
  const reachDoor=ease(start-.18,start+.197,t)*(1-ease(start+.43,start+.88,t))
  const arm=r['arm'+(side>0?'R':'L')],fore=r['fore'+(side>0?'R':'L')]
  arm.rotation.x+=1.079*reachDoor;arm.rotation.z+=side*.177*reachDoor
  fore.rotation.x+=.338*reachDoor
  if(!enter)wave(r,t,ease(3.316,3.89,t))
  this.shadow.visible=k<.364
  this.camera(x,z)
  if(t>=duration){
   if(enter)this.onboard()
   else this.complete()
  }
 }
 camera(x,z){
  const g=this.game,{p,active:m,env}=g,{camera:cam}=env
  const side=m.side,t=m.phase,w=clamp((1.397-cam.aspect)*.88)
  const ending=m.stage===3,shift=ending?ease(2.27,4.32,t):1-ease(0,m.path.pad+.11,t)
  const wide=clamp(dist({x,z},p)/6.17)
  const target=ahead(p,p.h,-.564,.746*side)
  // Track from the kerb. Keep both hands and the back door in view on a phone.
  const a=mix(target.x,x,shift*.64),b=mix(target.z,z,shift*.64)
  const dolly=(.794+.116*cos(t*.747)+.33*wide)*(1+.367*w)
  const near=ahead({x:a,z:b},p.h,-2.71*dolly,side*3.04*dolly)
  let blend=ease(.015,.484,t)
  if(!ending)blend*=1-ease(m.path.duration-.46,m.path.duration,t)
  if(g.motion.camera.mode===2)blend=1
  const eye=cam.position
  const height=p.y+1.511+.353*wide+.347*w-.108*sin(t*.976)
  eye.x=mix(eye.x,near.x,blend)
  eye.y=mix(eye.y,height,blend)
  eye.z=mix(eye.z,near.z,blend)
  const rot=cam.quaternion.clone()
  cam.lookAt(a,p.y+.892+w*.152,b)
  cam.quaternion.slerp(rot,1-blend)
  cam.fov=mix(cam.fov,45.4+17.8*w+wide*9.27,blend)
  cam.near=.104;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  env.chaseFocus?.value.set(p.x,p.y+.93,p.z,0)
 }
 update(dt){
  const g=this.game,{p,active:m}=g
  if(m.type!=='ride')return
  m.phase+=dt;m.chatTime=max(0,m.chatTime-dt)
  if(this.locked){this.scene(dt);return}
  m.direct=dist(p,this.current)
  this.bay.visible=m.direct<250
  if(!m.stage)this.waiting(dt)
  else{
   this.person.animate(dt,0,'walk',g.env.time)
   sit(this.person,g.env.time,1)
   this.monitor(dt)
  }
  if(this.canStop()){this.stop();this.scene(0)}
 }
}

