import {mallEntry,mallSurface,mallLanding,mallEye,mallRoof,inMall,plaza,stepMall} from './mallWalk.js'
import {CarAccess,accessPoint,exitSpace,keepClear} from './alight.js'
import {inXY,xyPoint} from './xinyuSite.js'
import {inFoyer,entrance} from './pictureHouse.js'
import * as T from 'three'
import {PI,TAU,sin,cos,atan2,abs,min,max,clamp,ease,wrap,damp,dist,dist2,hypot,mix,turn,bearing,ahead,orientDistance,floor,round,inPoly,random,rnd} from './math.js'
import {inRetail,RETAIL,stepRetail,retailEye,floorHeight,portico} from './concourse.js'
import {inGallery} from './gallery.js'
import {inRinkHall,onRink,RINK} from './ice.js'
import {iceStep,prepareSkates,CHECKS,ICE_START} from './skate.js'
import {HOME,byId} from './places.js'
import {Traveller} from './people.js'
import {SportsCar} from './vehicles.js'
import {Kit} from './mesh.js'

export const MODE_NAME={car:'跑车',bike:'骑行',walk:'步行',fly:'动力伞'}
export const CAMERA_NAME=['追尾','近景','第一人称','高位']
const water=(g,x,z)=>g.isWater(x,z)
export const initial=(p)=>({x:p.x,z:p.z,h:p.h||0,y:0,skating:false,skatePush:0,skateRate:0,gliding:0,mode:'car',speed:0,side:0,steer:0,roll:0,bank:0,pitch:0,squat:0,v:0,zJump:0,boost:1,beam:true,gear:1,rpm:.16,braking:false,boosting:false,skid:0})
function stepToward(x,d){return abs(x)<d?0:x-Math.sign(x)*d}

export class Motion{
 constructor(game){
  this.game=game;this.g=game.geo
  this.p=initial(HOME)
  this.camera=new FollowCamera(game)
  this.car=new SportsCar(game.env);this.car.game=game
  this.walker=new Traveller(game.env)
  this.parked=null;this.headlights=true;this.access=new CarAccess(this)
  this.hitTimer=0;this.boundaryTime=0;this.stuck=0
  this.sparks=new Tires(game.env)
 }
 get parking(){
  const car=this.parked
  if(!car||this.p.mode==='car')return null
  if(this.marked!==car||this.marker.sedan!==this.car.touring){
   const q=accessPoint(this.g,car,this.car.touring)||exitSpace(this.g,car)||car
   this.marked=car
   this.marker={x:q.x,z:q.z,y:q.y,h:car.h,anchor:{x:car.x,z:car.z},sedan:this.car.touring,id:'parked',kind:6,radius:3.32,name:'我的车',aliases:['停车位','停车位置','找车','上车','我的跑车','我的座驾'],subtitle:(this.car.touring?'S 960':'GT 960')+' · 停车位置',note:this.game.ui?.touch?'走到车旁，点上车键开门。离车较远时点上车可以把车叫到附近。':'走到车旁按 E 开门。离车较远时按 E 可以把车叫到附近。'}
  }
  return this.marker
 }
 restoreParking(data){
  if(!data||this.p.mode==='car'||![data.x,data.z,data.h,data.surface].every(Number.isFinite))return
  const {x,z,surface}=data,g=this.g
  if(!g.within(x,z)||g.isWater(x,z)||abs(surface)>46||g.solid(x,z,.91,max(0,surface)))return
  const y=g.support(x,z,g.height(x,z)+surface)
  if(!Number.isFinite(y))return
  this.parked={...initial(data),y,parked:true}
 }
 resetParking(){
  if(this.game.navigation?.dest?.id==='parked')this.game.navigation.clear()
  this.parked=this.marked=this.marker=null
 }
 locate(p,mode='car',manual=false,alt=138){
  this.access?.finish()
  const user=this.game
  user.buddy?.reset()
  this.resetParking()
  let loc={...p}
  if(!manual&&mode!=='fly'){
   const sp=this.g.spawn(p,p.h)
   loc=sp
   if(p.id==='leather')loc={...HOME}
   else if(p.kind===4&&!this.g.solid(p.x,p.z,1.64)&&!water(this.g,p.x,p.z))loc={...p}
  }
  if(mode!=='fly'&&this.g.solid(loc.x,loc.z,mode==='car'?1.25:loc.hall!=null?.255:.44,mode==='walk'?loc.hall||0:0))loc=this.g.spawn(p,p.h)
  if(!this.g.within(loc.x,loc.z))loc={...HOME}
  if(mode!=='fly'&&water(this.g,loc.x,loc.z))loc=this.g.spawn(p,p.h)
  Object.assign(this.p,initial(loc),{mode,alt})
  this.walker.gait?.reset()
  const base=this.g.height(loc.x,loc.z)
  this.p.y=mode==='fly'?base+alt:this.g.support(loc.x,loc.z,Number.isFinite(loc.surface)?base+loc.surface:null)
  if(inMall(this.p)){
   if(mode!=='walk')return this.locate(byId.mall,'car',true)
   const {u,d}=mallLanding(this.p),floor=mallSurface(u,d,loc.hall)
   if(floor==null)return this.locate(mallEntry,'walk',true)
   this.p.y=plaza.ground+floor
  }
  if(inRetail(this.p)){
   if(mode!=='walk')return this.locate(HOME,'car',true)
   const floor=floorHeight(loc.z-RETAIL.z,loc.x-RETAIL.x,loc.hall)
   if(floor==null)return this.locate(portico,'walk',true)
   this.p.y=this.g.height(loc.x,loc.z)+floor
  }
  if(mode==='fly')this.p.speed=21
  this.stuck=0;this.hitTimer=0;this.sparks.clear()
  user.traffic.clear()
  user.world.update(this.p,mode==='fly'?alt:0,true)
  this.camera.snap(this.p)
 }
 change(mode,transition=false){
  this.access?.finish()
  const p=this.p,game=this.game
  if(game.active&&game.active.type!=='tour'){
   game.ui.toast(game.active.type==='ride'?'接送途中请保持驾驶 · 路书里可以结束行程':game.active.type==='skate'?'滑冰挑战中 · 在路书中可以结束':game.active.type==='air'?'穿环挑战中，请保持飞行':'计时中，请保持驾驶。可在路书中结束本次挑战')
   return
  }
  game.navigation.auto=false
  if(inMall(p)&&mode!=='car'){
   game.ui.toast('万达广场内请步行 · 从一楼东门或南门离场')
   return
  }
  if(inRetail(p)&&mode!=='car'){
   game.ui.toast('商场内请步行 · 在一楼西门离场或按上车键')
   return
  }
  if(inXY(p)&&mode!=='walk'&&mode!=='car'){
   game.ui.toast('门厅内请步行 · 出门后可切换交通方式')
   return
  }
  if(inFoyer(p)&&mode!=='walk'&&mode!=='car'){
   game.ui.toast('售票大厅内请步行 · 按回车看电影')
   return
  }
  if(inGallery(p)&&mode!=='walk'&&mode!=='car'){
   game.ui.toast('展厅内请步行 · 出门后可切换交通方式')
   return
  }
  if(inRinkHall(p)&&mode!=='walk'&&mode!=='car'){
   game.ui.toast('先从北门离馆，或按上车键回到路边')
   return
  }
  if(p.mode===mode&&mode!=='walk')mode='walk'
  let contact=p.mode==='fly'?null:p.y-p.zJump
  if(p.mode==='fly'){
   const altitude=p.y-this.g.height(p.x,p.z)
   if(altitude>12||this.g.solid(p.x,p.z,1.1)||water(this.g,p.x,p.z)){
    const hit=this.g.spawn(p,p.h)
    Object.assign(p,{x:hit.x,z:hit.z,h:hit.h})
    contact=this.g.height(hit.x,hit.z)+hit.surface
   }
  }
  if(p.mode==='car'&&mode!=='car'){
   const outside=mode==='fly'?null:exitSpace(this.g,p,mode==='bike')
   if(!outside&&mode!=='fly'){
    game.ui.toast('车旁没有落脚处 · 往前挪一点再试')
    return
   }
   this.parked={...p,speed:0,side:0,parked:true,steer:0,boosting:false,braking:false,squat:0,roll:0}
   if(outside){p.x=outside.x;p.z=outside.z;contact=outside.y}
  }
  if(mode==='car'){
   if(inRetail(p)&&!this.parked){Object.assign(p,HOME);contact=null}
   else if(inMall(p)&&(!this.parked||dist(p,this.parked)>296)){
    p.x=byId.mall.x;p.z=byId.mall.z;p.h=byId.mall.h;contact=null
   }
   else if(this.parked&&(dist(p,this.parked)<10||inMall(p)||inRetail(p)&&dist(p,this.parked)<190)){
    const old=this.parked
    p.x=old.x;p.z=old.z;p.h=old.h;contact=old.y-old.zJump
   }else{
    const spawn=this.g.spawn(p,p.h)
    p.x=spawn.x;p.z=spawn.z;p.h=spawn.h
    contact=this.g.height(spawn.x,spawn.z)+(spawn.surface||0)
   }
   this.resetParking()
  }
  this.walker.gait?.reset()
  p.mode=mode;p.skating=false;p.skatePush=0;p.speed=0;p.v=0;p.zJump=0;p.pitch=0;p.bank=0;p.steer=0;p.squat=0;p.skid=0;p.roll=0;p.side=0;p.boosting=false;p.braking=false
  const arriving=mode==='walk'&&this.camera.open
  if(arriving)p.h=this.camera.yaw
  if(mode==='fly'){
   p.alt=129;p.y=this.g.height(p.x,p.z)+p.alt;p.speed=17.8
  }else{p.y=this.g.support(p.x,p.z,contact);p.alt=0}
  if(!arriving)this.camera.snap(p)
  else {this.camera.mode=0;this.camera.y=p.y;this.camera.hold=2}
  if(transition)return
  game.ui.toast((game.ui.touch?
   {car:'已上车  ·  拖动方向键微调转向',walk:'步行  ·  按住方向键向前推可行走',bike:'骑行  ·  按住闪电键助力',fly:'动力伞  ·  按住升高或下降调节高度'}:
   {car:'已上车  ·  V 切换视角',walk:'步行  ·  Shift 奔跑  ·  空格跳跃',bike:'骑行  ·  Shift 助力',fly:'动力伞  ·  空格上升  ·  Q 下降'})[mode])
  if(game.navigation.dest)game.navigate(game.navigation.dest,false,true)
 }
 rescue(){
  if(this.game.rides?.locked)return
  this.access?.finish()
  const p=this.p
  if(this.game.active?.type==='skate'){
   const q=CHECKS[this.game.active.stage-1]||ICE_START
   this.locate(q,'walk',true);this.game.ui.toast('回到上一个标记');return
  }
  if(inMall(p)){
   const keep=this.parked
   this.locate(mallEntry,'walk',true)
   this.parked=keep
   this.game.ui.toast('已返回万达广场东门');return
  }
  if(inXY(p)){this.locate(xyPoint(0,8.7,.014),'walk',true);this.game.ui.toast('已返回信誉楼商厦门口');return}
  if(inFoyer(p)){this.locate(entrance,'walk',true);this.game.ui.toast('已返回北国商城门口');return}
  if(inRetail(p)){this.locate(portico,'walk',true);this.game.ui.toast('已返回皮革城西侧入口');return}
  if(p.mode==='fly'){p.y+=47;p.alt+=47;p.speed=18;return}
  const q=this.g.spawn(p,p.h)
  if(this.g.within(q.x,q.z))Object.assign(p,q)
  Object.assign(p,{speed:0,side:0,v:0,zJump:0,roll:0,skid:0})
  p.y=this.g.support(p.x,p.z,this.g.height(p.x,p.z)+(q.surface||0))
  this.game.navigation.auto=false
  this.camera.snap(p);this.game.ui.toast('已回到附近道路')
 }
 impact(d){
  if(this.hitTimer>0)return
  this.hitTimer=.63
  this.camera.shake=clamp(d/30)*.108
  this.game.audio.hit(d)
  if(this.game.active?.type==='ride')this.game.rides.hit(d)
  if(this.game.active?.type==='parcel'&&d>4){this.game.active.elapsed+=4;this.game.ui.toast('碰撞  ·  用时 +4 秒')}
 }
 update(dt,input){
  this.hitTimer-=dt;this.boundaryTime-=dt;this.contactLife=(this.contactLife||0)-dt
  const p=this.p,g=this.g,game=this.game
  const from={x:p.x,z:p.z,h:p.h,y:p.y,jump:p.zJump},speed=p.speed
  const road=g.nearest(p.x,p.z,11)
  p.onRoad=!!road&&road.d<road.s.r.w*.5+.71
  p.offroad=!p.onRoad&&!urbanHard(g,p.x,p.z)
  p.beam=p.mode==='car'&&this.headlights
  prepareSkates(p,this)
  if(p.skating)iceStep(this,dt,input)
  else if(game.navigation.auto&&p.mode==='car')game.autoDrive(dt)
  else if(p.mode==='car')this.drive(dt,input)
  else if(p.mode==='bike')this.cycle(dt,input)
  else if(p.mode==='walk')this.walk(dt,input)
  else this.fly(dt,input)
  let travelled=dist(from,p)
  if(travelled>0&&!g.within(p.x,p.z)){
   p.x=from.x;p.z=from.z;p.speed=0;p.side=0
   if(p.mode==='fly'){p.h+=PI;p.speed=18}
   if(this.boundaryTime<0){this.boundaryTime=3;game.ui.toast('到达辛集边缘，请转向或打开地图')}
   game.navigation.auto=false
  }
  if(p.mode!=='fly'){
   const near=g.nearest(p.x,p.z,11)
   const dry=water(g,p.x,p.z)&&(!near||near.d>=near.s.r.w*.5+.46)
   if(dry&&p.zJump<.28){
    p.x=from.x;p.z=from.z;p.speed*=.028;p.side=0
    if(this.boundaryTime<0){game.ui.toast('前面是水面，沿岸走或从桥上通过');this.boundaryTime=4}
   }
   if(!game.navigation.auto){
    const d=p.mode==='car'?1.177:p.mode==='bike'?.39:0,r=p.mode==='car'?.987:p.mode==='bike'?.41:.26
    let due=0
    const clearance=inRetail(p)?from.y-g.height(from.x,from.z)-RETAIL.base-from.jump+p.zJump:p.zJump
    for(const f of d?[d,-d,0]:[0]){
     const q=ahead(p,p.h,f),x=q.x,z=q.z
     due=max(due,g.resolve(q,r,clearance))
     p.x+=q.x-x;p.z+=q.z-z
    }
    if(p.mode!=='car'&&this.parked){
     if(keepClear(this.parked,p,r)){
      if(g.solid(p.x,p.z,r,clearance)){p.x=from.x;p.z=from.z}
      if(p.mode==='bike')p.speed*=.46
     }
    }
    if(p.mode==='car'){
     const obstacle=game.traffic.bump(p)
     if(obstacle){
      const facing=cos(obstacle.h-p.h),impact=abs(p.speed-obstacle.speed*facing)
      const fresh=this.contactLife<=0||obstacle!==this.lastContact
      if(fresh&&impact>2.7){
       this.impact(impact)
       p.speed=p.speed*.114+obstacle.speed*facing*.61
       p.side*=.46
      }else if(facing>.73){
       const lead=(obstacle.x-p.x)*sin(p.h)-(obstacle.z-p.z)*cos(p.h)
       if(lead>2.7&&p.speed>0)p.speed=min(p.speed,max(0,obstacle.speed*facing))
      }
      this.lastContact=obstacle;this.contactLife=.85
     }
    }
    if(due>.01){
     if(p.mode==='car'&&abs(p.speed)>4){this.impact(abs(p.speed));p.speed*=-.15;p.side*=.34}
     else p.speed*=.26
    }
   }
   const z0=stepMall(p,from,dt)??stepRetail(g,p,from,dt)??(inRinkHall(p)?g.height(p.x,p.z)+(p.skating?.166:.082):g.support(p.x,p.z,from.y-p.zJump,near))
   if(abs(z0-p.y)>2.4&&from.y>g.height(from.x,from.z)+2.36&&p.zJump<=0&&!game.navigation.auto){
    p.x=from.x;p.z=from.z;p.speed*=.5
   }else{
    p.y=z0+p.zJump
    const a=ahead(p,p.h,1.29),b=ahead(p,p.h,-1.29)
    p.pitch=damp(p.pitch,clamp((g.support(a.x,a.z,z0)-g.support(b.x,b.z,z0))/2.58,-.16,.16),10,dt)
   }
  }
  travelled=dist(from,p)
  if(travelled<max(6,dt*120))game.profile.distance+=travelled
  game.profile.top=Math.max(game.profile.top,round(Math.max(0,p.speed)*3.6))
  if(p.mode==='car')this.sparks.update(p,dt,g)
  const inside=this.camera.mode===2
  if(p.mode==='car'){
   this.car.update(p,dt,inside)
   this.walker.root.visible=false
  }else{
   if(this.parked&&dist2(p,this.parked)<700**2)this.car.update(this.parked,dt,false)
   else{this.car.root.visible=false;this.car.cockpit.g.visible=false}
   this.walker.update(p,dt,game.env.time,inside,this.g,from)
  }
 }
 drive(dt,input){
  const p=this.p,game=this.game,wet=game.env.U.xjWet.value
  const accel=input.gas,turnInput=input.lr,brake=input.stop
  const touring=this.car.touring
  const speed=p.speed,v=abs(speed),forward=accel>0
  const soft=p.offroad,boost=forward&&input.fast&&p.boost>.008&&!brake&&p.speed>2
  p.boosting=boost
  p.boost=clamp(p.boost+dt*(boost?-.236:accel>.8?.041:.087))
  p.braking=brake||v>.8&&accel*speed<0
  let dv=0
  if(accel*speed<0&&v>.62)dv=accel*(18.5-wet*3.4)
  else if(forward&&touring)dv=(5.26-2.74*clamp(v/45)+(boost?6.5:0))*accel
  else if(forward)dv=(10.6-3.93*clamp(v/45)+(.75*sin(v*1.1))*clamp(v/21)+(boost?11:0))*accel
  else if(accel<0)dv=accel*7.14
  if(!accel||brake){
   p.speed=stepToward(speed,(brake?(touring?10.3:13.8):1.43)*dt)
   dv=brake?0:dv
  }
  const drag=.00163*v*v+.012*v
  const friction=soft?.043*v*v*.28:0
  p.speed=clamp(stepToward(p.speed+dv*dt,(drag+friction)*dt),-13.4,touring?(boost?57:46.5):boost?74:61.5)
  if(this.car.service)game.rides.approach(p,dt,speed)
  const current=abs(p.speed)
  const turnVal=.55/(1+current*.04+current*current*.00295)
  const steer=turnInput*turnVal*(touring?.892:brake&&current>4?1.53:1)
  p.steer=damp(p.steer,steer,turnInput?9.7:13.4,dt)
  const yaw=clamp(Math.tan(p.steer)*p.speed/2.84,-2.24,2.24)
  const slide=brake&&current>6?touring?.114:1:0
  p.h=wrap(p.h+yaw*dt)
  const slip=clamp(current*abs(yaw)*.027+slide*.71+wet*.096,0,1)
  p.side-=yaw*p.speed*dt*.83
  p.side=damp(p.side,0,slide>.5?1.98:10.9-4.7*slip-2.41*wet,dt)
  p.side=clamp(p.side,-current*.91,current*.91)
  p.skid=clamp((abs(p.side)-2.6)/8+slide*.33+(brake?clamp(v-22)*.39:0))
  p.roll=damp(p.roll,-p.speed*yaw*.00205,6,dt)
  p.squat=damp(p.squat,clamp((p.speed-speed)/max(.001,dt),-18,14)*.00197,7.2,dt)
  if(p.skid>.31){
   game.slideTime=.65;game.combo+=dt*p.skid*current*3.8
  }
  const f=sin(p.h),c=cos(p.h)
  p.x+=(f*p.speed+c*p.side)*dt;p.z+=(-c*p.speed+f*p.side)*dt
  let gear=p.speed<-.21?-1:1+floor(current/10.8)
  p.gear=min(6,gear);p.rpm=clamp(.123+(current-max(p.gear-1,0)*9.15)/19.07+.075*max(0,accel))
 }
 walk(dt,input){
  const p=this.p
  if(this.game.buddy?.locked){p.speed=0;return}
  const move=clamp(hypot(input.gas,input.lr)),yaw=this.camera.yaw
  const first=this.camera.mode===2,dir=yaw+atan2(input.lr,input.gas)
  const held=move>.04,old=p.speed
  const angle=held&&!first?wrap(dir-p.h):0
  // Face into a turn before driving off the outside foot. Hard reversals
  // use a short pivot rather than translating backwards at full speed.
  const rate=mix(10.6,7.6,clamp(old/6.17))
  if(first)p.h=yaw
  else if(held)p.h+=clamp(angle*(1-Math.exp(-17*dt)),-rate*dt,rate*dt)
  const start=1-ease(.275,1.39,abs(angle))
  const target=held?move*(input.fast?6.17:1.66)*start:0
  const a=target>old?(input.fast?12.6:7.88):min(36,8.65+old*4.67)+23*ease(.87,1.87,abs(angle))
  // Linear braking reaches a real zero. Integrate the whole deceleration
  // instead of pinning the pelvis as soon as the player lifts a finger.
  const change=stepToward(old-target,dt*a)
  p.speed=target+change
  const moving=p.speed||old
  if(moving){
   const guide=first?dir:p.h+wrap(dir-p.h)*(1-ease(.15,1.58,abs(angle)))
   const h=held&&(first||abs(angle)<1.54||!old)?guide:(p.paceDir??p.h)
   p.paceDir=h
   const ds=p.speed*dt+(old-p.speed)*min(dt,abs(old-target)/a)*.5
   p.x+=sin(h)*ds;p.z-=cos(h)*ds
  }
  this.jump(input,dt,5.42)
 }
 jump(input,dt,v){
  const p=this.p
  if(input.stop&&!this.jumped&&p.zJump===0){p.v=v;this.jumped=true}
  if(!input.stop)this.jumped=false
  if(p.v||p.zJump){p.v-=dt*12.64;p.zJump+=p.v*dt
   if(p.zJump<0){p.zJump=0;p.v=0}
  }
 }
 cycle(dt,input){
  const p=this.p
  p.speed=clamp(stepToward(p.speed+input.gas*dt*(input.fast?6.15:3.43),dt*(input.gas?.55:1.25)), -3,input.fast?16.56:9.62)
  p.steer=damp(p.steer,input.lr,8,dt)
  p.h+=p.steer*clamp(p.speed*.474,-1.45,2.14)*dt
  p.roll=damp(p.roll,-clamp(p.speed/9)*p.steer*.28,5,dt)
  p.x+=sin(p.h)*p.speed*dt;p.z-=cos(p.h)*p.speed*dt
  this.jump(input,dt,3.74)
 }
 fly(dt,input){
  const p=this.p
  p.speed=damp(p.speed,input.gas<-.3?5:input.fast?82:input.gas>.3?43:21,1.61,dt)
  p.steer=damp(p.steer,input.lr,4.8,dt);p.h=wrap(p.h+p.steer*1.032*dt)
  p.roll=damp(p.roll,-p.steer*.42,3.89,dt)
  p.v=damp(p.v,(Number(input.stop)-Number(input.down))*(input.fast?34:19),4.57,dt)
  p.pitch=damp(p.pitch,p.v*.0072,4,dt)
  p.x+=sin(p.h)*p.speed*dt;p.z-=cos(p.h)*p.speed*dt
  let h=this.g.height(p.x,p.z),safe=7.1
  for(let u=0;u<=65;u+=8){
   const q=ahead(p,p.h,u)
   this.g.staticGrid.query(q.x,q.z,5,b=>{if(orientDistance(b,q.x,q.z)<6.2)safe=max(safe,b.h+8-u*.33)})
   const roof=mallRoof(q.x,q.z)
   if(roof)safe=max(safe,roof+8-u*.33)
   if(hypot(q.x+40,q.z+114)<22)safe=max(safe,171-u*.47)
  }
  p.y=clamp(p.y+p.v*dt,h+safe,h+1250)
  if(p.y<h+safe+5&&p.v<0)p.v=0
  p.alt=p.y-h
  p.boosting=input.fast
 }
}
const urbanHard=(g,x,z)=>g.surface(x,z)===50||!!g.zone(x,z,'land')

// The collision footprint follows the wall at ground level. A camera
// can also hit upper-storey balconies, projecting canopies and roof caps.
function blocksLens(g,x,z,h){
 for(const b of g.staticGrid.at(x,z)){
  const depth=b.scheme?1.87:b.type!=null&&h<4.5?1.89:.336
  if(h>b.h+(b.scheme?5.17:b.type!=null?1.67:.245))continue
  if(orientDistance(b,x,z,depth)<depth)return true
 }
 return false
}
export class FollowCamera{
 constructor(game){
  this.game=game;this.mode=0
  this.cam=game.env.camera;this.yaw=0;this.shake=0;this.extraPitch=0;this.zoom=1;this.dragging=false;this.hold=0;this.open=0;this.kick=0
 }
 snap(p){
  this.yaw=p.h;this.pitch=this.extraPitch=0;this.mode=0;this.y=p.y;this.zoom=1;this.hold=0;this.open=0;this.r=6.2;this.shake=0;this.feature=0;this.pan=0;this.wide=0;this.lift=0;this.angle=.315;this.showPatch=0
 }
 intro(){this.yaw=this.cam.aspect<.84?1.074:.91;this.extraPitch=this.cam.aspect<.84?-.055:-.035;this.open=1;this.hold=3}
 orbit(dx,dy){
  this.yaw-=dx*.0042
  this.extraPitch=clamp(this.extraPitch+dy*.0035,-.51,1.21)
  this.open=0;this.hold=2.1
 }
 wheel(d){this.zoom=clamp(this.zoom*Math.exp(d*.00079),.58,2.1)}
 switch(){
  this.mode=(this.mode+1)%4;this.hold=0;this.extraPitch=0;this.open=0;this.zoom=1
  this.game.ui.toast('视角  ·  '+CAMERA_NAME[this.mode])
 }
 update(p,dt,input){
  const game=this.game,env=game.env,cam=this.cam,geo=game.geo
  const walk=p.mode==='walk',fly=p.mode==='fly',bike=p.mode==='bike',car=p.mode==='car',moving=abs(p.speed)>.45
  if(input.rx||input.ry){this.orbit(-input.rx*dt*539,input.ry*dt*484)}
  if(!this.dragging)this.hold-=dt
  if(this.open&&moving){this.hold=0;this.open=0}
  const back=input.back||(car&&p.speed< -2.6&&input.gas<0&&this.mode!==2)
  if(p.skating&&!this.dragging&&this.hold<=0){
   this.yaw=turn(this.yaw,p.h+(back?PI:0),10,dt);this.extraPitch=damp(this.extraPitch,0,6.1,dt)
  }
  if(!walk&&!this.dragging&&(this.hold<=0||back)&&!this.open){
   this.yaw=turn(this.yaw,p.h+(back?PI:0)-p.side*.015,back?8.8:car?6.55:5,dt)
   this.extraPitch=damp(this.extraPitch,0,2.64,dt)
  }
  if(walk&&!p.skating&&this.mode===2)p.h=this.yaw
  this.shake=damp(this.shake,0,8.9,dt)
  const shake=this.shake+(p.offroad&&car?min(abs(p.speed)*.00079,.024):0)
  const s=sin(this.yaw),c=cos(this.yaw),jolt=shake*sin(env.time*93.2)
  const adjust=clamp((1.6-cam.aspect)*.29,0,.36)
  const preset=this.mode
  const speed=clamp(abs(p.speed)/60)
  const rr=p.skating?[4.96,3.31,0,8.13]:fly?[14.5,9.8,0,26]:walk?[3.52,2.01,0,6.4]:bike?[4.55,3.41,0,9.6]:[6.47,5.11,0,10.7]
  const base=p.skating?[.274,.145,.071,.681]:fly?[.23,.17,0,.56]:walk?[.186,.075,0,.61]:bike?[.165,.096,0,.5]:[.161,.112,.058,.43]
  let pitch=clamp(base[preset]+this.extraPitch-(car?p.pitch*.67:0),-.86,1.43)
  if((preset===0||preset===1)&&(inRetail(p)||inFoyer(p)||inXY(p)||inMall(p)))pitch-=preset===0?.121:.057
  const view=this.open&&preset===0?this.feature||0:0
  this.pan=view||damp(this.pan||0,0,4.93,dt)
  let radius=(rr[preset]+this.pan*((walk?4.8:3.9)+this.wide))*(1+adjust)*clamp(.68/cam.aspect,1,1.72)*(1+(car?.081:0)*speed)*this.zoom
  // Portrait screens normally pull the lens much further back. Here that
  // would put it under the canvas awning opposite the arch.
  if(walk&&game.street?.active&&game.street.current===3)radius=min(radius,10.1)
  let focus=fly?2.38:walk?inMall(p)?1.378:1.13:bike?1.04:game.motion.car?.touring?1.38:1.09
  const pet=game.buddy
  this.greeting=damp(this.greeting||0,walk&&pet?.pat&&preset<2&&!this.open&&!this.dragging?1:0,6.02,dt)
  if(this.greeting>.001&&walk&&preset<2){
   const q=this.greeting
   radius=mix(radius,2.05+adjust*2.3,q)
   pitch=mix(pitch,.213,q)
   focus=mix(focus,.69,q)
  }
  if(this.showPatch>0){
   this.showPatch=walk&&!moving&&!this.dragging&&!preset&&!input.lr&&!input.gas&&!input.stop?max(0,this.showPatch-dt):0
  }
  const patch=clamp((this.showPatch||0)*1.22)
  if(patch){
   this.yaw=p.h
   pitch=mix(pitch,.096,patch)
   radius=mix(radius,.936+adjust*.21,patch)
   focus=mix(focus,1.288,patch)
  }
  this.y=damp(this.y,p.y+(car&&moving?.088:0),fly?19:15.46,dt)
  let pos=cam.position
  if(preset===2){
   const u=car?-.34:0
   pos.set(p.x+c*u+s*.14,this.y+(car?1.172:fly?1.437:1.653)+jolt,p.z+s*u-c*.14)
   if(car)pitch-=p.pitch*.34
  }else{
   const off=walk&&preset<=1?(inMall(p)&&preset===0&&cam.aspect>1.1?.672:.36)*(1-patch):0
   const target={x:p.x+c*off,z:p.z+s*off}
   const elev=this.y+focus
   let co=cos(pitch),si=sin(pitch)
   if(!fly)for(let i=.54;i<radius;i+=.29){
    const x=target.x-s*i*co,z=target.z+c*i*co
    const floor=geo.height(x,z),y=elev+si*i
    const candidate=this.pan>.001?mix(y,this.y+(walk?2.03:1.79)+this.lift,this.pan):y
    if(blocksLens(geo,x,z,candidate-floor)){radius=max(.49,i-.31);break}
   }
   if(si>0&&(inFoyer(p)||inXY(p)))radius=min(radius,max(.55,(geo.height(p.x,p.z)+4.041-elev)/si))
   radius=mallEye(p,s,c,co,si,elev,target,radius)
   radius=retailEye(p,geo,s,c,co,si,elev,target,radius)
   this.r=radius<this.r?radius:damp(this.r,radius,10.5,dt)
   if(abs(this.r-radius)>4.7||this.open)this.r=radius
   const d=this.r*co,x=target.x-s*d,z=target.z+c*d
   const y=max(geo.support(x,z,p.y)+.31,elev+si*this.r)+jolt
   if(y>elev+si*this.r+.1)pitch=atan2(y-elev,d)
   pos.set(x,y,z)
   pitch-=fly?.049:walk?.021:this.open?.012:.055
  }
  if(this.pan>.001){
   const high=(walk?2.03:1.79)+this.lift
   pos.y=mix(pos.y,this.y+high,this.pan)
   pitch=mix(pitch,-this.angle-(walk?.021:0),this.pan)
  }
  let fov=this.pan*12+(preset===2?71:fly?66:walk?59:56.8)+(p.boosting?11:0)+speed*5.71+adjust*24
  if(car&&preset===0&&this.pan>.01&&cam.aspect<.86){
   // Narrow streets offer little room behind the vehicle. Fit the
   // projected length (bumper to bumper) without moving through a wall.
   const len=hypot(pos.x-p.x,pos.z-p.z)
   const facing=abs(sin(this.yaw-p.h))
   const clearance=(.84+1.94*facing)/(max(len-1.19,1.7)*cam.aspect)
   const needed=2*Math.atan(clearance)*180/PI
   fov=mix(fov,clamp(needed,fov,113),clamp(this.pan*2.6))
  }
  cam.fov=damp(cam.fov,mix(fov,36+adjust*15,patch),patch?9.74:5.26,dt);cam.near=fly?clamp(p.alt*.028,.32,preset===2?6:Math.max(.34,this.r*.385)):preset===2?(car?.062:.114):.229
  if(cam.aspect<.9&&car&&this.pan>.002&&preset===0){
   // On a tall screen, the opposite shop may cut the boom short and
   // put the whole car under the speedometer. Keep its roof in the scene.
   const height=env.viewHeight||818,limit=height<738?.475:.547
   const offset=Math.atan((2*limit-1)*Math.tan(cam.fov*PI/360))
   const center=atan2(pos.y-p.y-.78,hypot(pos.x-p.x,pos.z-p.z))
   const t=clamp((.91-cam.aspect)*5)*clamp(this.pan*2.1)
   pitch=mix(pitch,max(pitch,center-offset),t)
  }
  cam.far=fly?max(5400,4600+5.83*p.alt):5200
  env.chaseFocus?.value.set(p.x,this.y+focus,p.z,preset===2||fly?0:walk?1.09:bike?1.27:1.98)
  cam.rotation.set(-pitch,-this.yaw,-(p.roll||0)*.22+jolt*.062,'YXZ')
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
}

class Tires{
 constructor(env){
  const maxLines=360
  this.points=new Float32Array(maxLines*12);this.index=0
  const g=new T.BufferGeometry(),idx=[]
  g.setAttribute('position',new T.BufferAttribute(this.points,3))
  for(let i=0;i<maxLines;i++){const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3)}
  g.setIndex(idx)
  this.mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x17191b,side:T.DoubleSide,transparent:true,opacity:.54,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}))
  this.mesh.renderOrder=4;this.mesh.frustumCulled=false;env.scene.add(this.mesh)
  const b=new T.BufferGeometry(),count=58
  this.a=new Float32Array(count*3);this.a.fill(-1000)
  b.setAttribute('position',new T.BufferAttribute(this.a,3))
  const map=env.mats.shadow.map
  this.dust=new T.Points(b,new T.PointsMaterial({size:1.83,color:0xd6c5a3,map,transparent:true,depthWrite:false,opacity:.38}))
  this.dust.frustumCulled=false;env.scene.add(this.dust);this.count=count;this.at=0;this.times=new Float32Array(count)
 }
 clear(){this.last=null;this.points.fill(0);this.mesh.geometry.attributes.position.needsUpdate=true;this.times.fill(0);this.a.fill(-1000)}
 update(p,dt,g){
  const skidding=p.skid>.2,dir=abs(p.speed)
  this.dust.material.color.setHex(p.offroad?0xd6c49e:0xdae1e5)
  if(skidding||p.offroad&&dir>6){
   for(let j=0;j<2;j++){
    let i=this.at++%this.count
    const q=ahead(p,p.h,-1.5,j?-.91:.91)
    this.times[i]=.48+Math.random()*.44
    this.a.set([q.x,p.y+.22,q.z],i*3)
   }
  }
  for(let i=0;i<this.count;i++)if(this.times[i]>0){
   this.times[i]-=dt;this.a[i*3]+=(i%2?1:-1)*dt*.66;this.a[i*3+1]+=dt*1.16
   if(this.times[i]<=0)this.a[i*3+1]=-1000
  }
  this.dust.geometry.attributes.position.needsUpdate=true
  if(!skidding||dir<3||!p.onRoad){this.last=null;return}
  const a=[]
  for(const side of [-.9,.9]){
   for(const off of [-.105,.105]){
    const v=ahead(p,p.h,-1.42,side+off)
    a.push([v.x,p.y+.058,v.z])
   }
  }
  if(this.last){
   for(const i of [0,2]){
    const idx=(this.index++%360)*12
    this.points.set([...this.last[i],...this.last[i+1],...a[i+1],...a[i]],idx)
   }
   this.mesh.geometry.attributes.position.needsUpdate=true
  }
  this.last=a
 }
}
