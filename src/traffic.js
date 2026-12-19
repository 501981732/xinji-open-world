import {clearance,crossing} from './junction.js'
import {XZ,parkWorld} from './parkSport.js'
import {Commuters} from './commute.js'
import {Train} from './railway.js'
import * as T from 'three'
import {random,choice,hash,PI,TAU,hypot,clamp,sin,cos,atan2,dist,min,max,abs,wrap,dist2,turn,damp,mix,round,floor,rect,nearLine,distanceSq} from './math.js'
import {TrafficFleet,civilianPaint} from './fleet.js'
export {parkedLot} from './fleet.js'
import {aroundGrove,grovePoint,groveUV,pearLane,laneHeading} from './orchardSite.js'
import {streetZ} from './blossom.js'
import {Human} from './people.js'
import {urban} from './geo.js'
function laneOffset(s,dir,kind){
 if(s.r.one)return min(s.r.w*.24,kind===3?1.78:1.46)
 return min(2.52,s.r.w*.237)*dir
}
function lanePoint(s,u,dir,kind){
 const t=laneOffset(s,dir,kind)
 return {x:s.a.x+s.dx*u+s.rx*t,z:s.a.z+s.dz*u+s.rz*t}
}
export class Traffic{
 constructor(env,world){
  this.env=env;this.world=world;this.g=world.g;this.r=random(7832)
  this.group=new T.Group();env.scene.add(this.group)
  this.cars=[];this.walkers=[];this.trains=[]
  this.hub={x:1e9,z:1e9};this.check=0
  for(let j=0;j<44;j++){
   const kind=j%12===4?3:j%8===1?1:j%5===2?2:j%7===5?4:j%3===2?5:j%6===3?6:0
   const paint=civilianPaint(kind,this.r)
   this.cars.push({kind,paint,plate:kind===3||kind===6?6+j%4:j%6,id:j,x:1e8,z:1e8,live:false,gap:kind===3?7.4:4.45})
  }
  this.fleet=new TrafficFleet(env,this.group,this.cars)
  for(let j=0;j<29;j++){
   const person=new Human(env.mats.fiber,145+j)
   this.walkers.push({person,live:false});this.group.add(person.mesh);person.mesh.visible=false
  }
  const feet=this.feet=new T.InstancedMesh(new T.PlaneGeometry(1.19,1.291).rotateX(-PI/2),env.mats.shadow,this.walkers.length)
  feet.frustumCulled=false;feet.renderOrder=4;feet.count=0
  for(let i=0;i<this.walkers.length;i++)feet.setColorAt(i,new T.Color(0x121418))
  this.group.add(feet)
  this.pedestrian=new T.Matrix4()
  this.commute=new Commuters(this)
  this.trains=[new Train(env,this.g,false),new Train(env,this.g,true),new Train(env,this.g,false,true),new Train(env,this.g,true,true)]
 }
 clear(){this.parked=null;this.hub.x=1e8;for(const c of [...this.cars,...this.walkers])c.live=false}
 spawnCar(c,p,fresh){
  const rng=this.r,local=fresh&&c.id<15
  for(let k=0;k<36;k++){
   // Populate the visible street on arrival. Replacements start farther out,
   // biased toward vehicles approaching on the same corridor as the player.
   const corridor=k<18&&c.id<(fresh?8:18)&&this.approaches.length
   const around=k<26&&(local||c.id<25)&&this.near.length
   const s=choice(corridor?this.approaches:around?this.near:this.auto,rng)
   if(!s||s.len<5||s.r.w<4.5&&c.kind===3)continue
   const dir=s.r.one||rng()<.5?1:-1,u=rng()*s.len
   const pose=lanePoint(s,u,dir,c.kind),d=dist(pose,p)
   if(d<(fresh?24:136)||d>(local&&k<24?c.id<5?91:179:455))continue
   const dx=pose.x-p.x,dz=pose.z-p.z
   const front=dx*sin(p.h)-dz*cos(p.h),approach=(dx*s.dx+dz*s.dz)*dir
   if(fresh&&k<14&&c.id<6&&front<d*.51)continue
   if(!fresh&&k<12&&(approach>0||front< -d*.74))continue
   if(k<12&&c.kind===3&&s.r.grade<2)continue
   if(this.cars.some(q=>q.live&&dist2(q,pose)<158)||this.parked&&dist2(this.parked,pose)<61)continue
   if(this.g.solid(pose.x,pose.z,1.38))continue
   Object.assign(c,pose,{s,u,dir,h:s.h+(dir<0?PI:0),live:true,y:this.g.height(pose.x,pose.z)+.117+this.g.lift(s,u/s.len),speed:7+rng()*5,wait:0,free:0,coachWait:false,cross:null,changed:0,yielding:0,offset:0})
   return
  }
 }
 signal(p){
  for(const c of this.cars){
   if(!c.live)continue
   const dx=c.x-p.x,dz=c.z-p.z,f=dx*sin(p.h)-dz*cos(p.h)
   if(f<1||f>55||abs(dx*cos(p.h)+dz*sin(p.h))>3.45||cos(c.h-p.h)<.77)continue
   c.yielding=4.7
  }
  for(const n of this.walkers)if(n.live&&dist2(n,p)<280){
   n.pause=.56
   const v=(n.x-p.x)*sin(n.angle)-(n.z-p.z)*cos(n.angle)
   n.dir=v>0?1:-1
  }
 }
 next(c){
  const n=c.dir===1?c.s.b:c.s.a
  let best,score=-1e5
  for(const e of n.links){
   if(e.s===c.s||e.s.r.grade<1||e.s.r.flags&8)continue
   const dir=e.rev?-1:1,h=e.s.h+(dir<0?PI:0),a=cos(h-c.h)
   if(a<-.64)continue
   const v=a+this.r()*1.27+e.s.r.grade*.107+(e.s.r.name&&e.s.r.name===c.s.r.name?.23:0)
   if(v>score){score=v;best={s:e.s,dir,h}}
  }
  if(!best){c.live=false;return}
  if(n.group)c.cross=n.group
  const delta=wrap(best.h-c.h)
  if(abs(delta)>.48){c.indicator=delta<0?2:3;c.blink=1.87}
  c.s=best.s;c.u=best.dir===1?0:c.s.len;c.dir=best.dir
 }
 move(c,p,dt){
  const s=c.s,dir=c.dir
  const node=dir===1?s.b:s.a,remaining=dir===1?s.len-c.u:c.u
  let target=(s.r.grade===4?27.8:s.r.grade===3?14.6:s.r.grade===2?11.2:8.6)*(.86+c.id%5*.058)
  if(!urban(c.x,c.z))target*=s.r.grade<=2?1.41:1.24
  if(c.kind===3)target*=.78
  c.yielding=max(0,c.yielding-dt)
  let obstacle=false,queued=false
  if(c.cross&&dist2(c,c.cross)>36**2)c.cross=null
  const entering=node.signal&&node.group!==c.cross&&remaining<31
  const inJunction=c.cross&&dist2(c,c.cross)<24**2
  if(entering&&remaining>3.5&&c.free<=0){
   const red=(abs(s.dz)>abs(s.dx)?0:1)!==this.world.signalPhase()
   if(red)target=min(target,max(0,(remaining-10)*.82))
  }
  const forwardX=sin(c.h),forwardZ=-cos(c.h)
  const avoid=(o,r,driver=false)=>{
   const x=o.x-c.x,z=o.z-c.z,d=x*forwardX+z*forwardZ
   if(d<=.18||d>29)return
   const lat=abs(x*forwardZ-z*forwardX)
   if(lat>(driver?p.transit?2.323:2.07:1.95))return
   // A vehicle already crossing a junction clears it before the next queue moves.
   const parallel=cos(o.h-c.h)
   if(!driver&&parallel<-.65)return
   // At a skewed merge each nose can appear ahead of the other car.
   // A shared axis and a stable tie-break give exactly one car priority.
   if(!driver&&parallel>.62&&d<2.28){
    const combined=d+x*sin(o.h)-z*cos(o.h)
    if(combined<-.13||combined<=.13&&c.id<o.id)return
   }
   if(abs(parallel)<.51){
    if(driver&&inJunction&&lat>1.3)return
    if(!driver&&(d<2.25||inJunction&&!o.cross||inJunction&&c.speed<2&&o.speed<2&&c.id<o.id))return
   }
   if(!driver&&c.free>0&&parallel<.73)return
   const gap=d-r
   target=min(target,max(0,gap*.78))
   if(gap<1)obstacle=true
   if(gap<1.58&&parallel>.82)queued=true
  }
  for(const a of this.cars)if(a.live&&a!==c&&abs(a.y-c.y)<3.6)avoid(a,(c.gap+a.gap)*.5+2.8)
  if(abs(p.y-c.y)<3.6&&!p.transit)avoid(p,c.gap+2.46,true)
  if(this.parked&&abs(this.parked.y-c.y)<2.69){
   avoid(this.parked,c.gap+2.19,true)
   if(obstacle)queued=true
  }
  c.free-=dt
  c.wait=(target<1||obstacle)?c.wait+dt:0
  if(c.wait>(inJunction?2.6+c.id*.052:16.2)){
   if(dist(c,p)>72&&obstacle){c.live=false;return}
   c.free=4.8;c.wait=0
  }
  if(inJunction&&!queued&&c.free>0&&c.speed<1.65)target=max(target,3.71)
  const waitingForCoach=c.coachWait
  c.coachWait=false
  if(p.transit&&abs(p.y-c.y)<2.68&&dist2(c,p)<63**2){
   // A bus pulls into the right lane and swings out at each stop. Do not
   // overtake through its blind spot. Cross traffic yields until the rear
   // clears, except when the coach is waiting behind the stop line.
   const dx=c.x-p.x,dz=c.z-p.z,side=dx*cos(p.h)+dz*sin(p.h),along=dx*sin(p.h)-dz*cos(p.h)
   const tangent=inJunction?s.h+(dir===-1?PI:0):c.h
   const turn=tangent-p.h,parallel=cos(turn),drift=sin(turn)
   const gap=6.45+c.gap*.5
   // Use the future curve, not just the coach's instantaneous heading.
   // Oncoming drivers need to see a left turn before the two noses meet.
   const arrive=abs(drift)>.24?-side/drift:-1
   const before=along+parallel*arrive
   const canClear=!waitingForCoach&&arrive>0&&c.speed>3.2&&before>9&&
    (arrive+4.4)/c.speed+.21<(before-6.55)/max(3.6,p.speed)
   if(!canClear&&this.turnArc&&!inJunction&&along>0){
    let crossingAt=1000
    for(const a of this.turnArc){
     const cx=a.x-c.x,cz=a.z-c.z
     const side=cx*forwardZ-cz*forwardX
     if(abs(side)>2.55)continue
     const t=cx*forwardX+cz*forwardZ
     if(t<4.25||t>52)continue
     const rel=a.sin*forwardX-a.cos*forwardZ
     if(abs(rel)>.945)continue
     if(!waitingForCoach&&(a.ahead-5.1)/max(2.4,p.speed)>t/max(2,c.speed)+.54)continue
     crossingAt=min(crossingAt,t)
    }
    if(crossingAt<53){
     const left=crossingAt-5.12-c.gap*.5
     target=min(target,max(0,left*1.03),Math.sqrt(max(0,left)*7.1));c.coachWait=true
    }
   }
   if(parallel>.726&&along<0&&abs(side)<5.12){
    target=min(target,max(0,p.speed*parallel+(-along-gap-c.speed*.593)*.735))
   }else if(!canClear&&(abs(drift)>.53||parallel<-.72&&abs(drift)>.29)){
    const cross=-side/drift,d=along+parallel*cross
    if(cross>1.2&&cross<53&&d>-6.847&&d<max(13,p.speed*2.94)&&(!(p.standing||p.speed<.37)||d<6.87)){
     const leave=cross-(max(4.85,2.63/abs(drift)+2.52)+c.gap*.5)
     // A vehicle already turning across a divided junction has left
     // the stop bar. Let it clear instead of freezing both vehicles
     // diagonally across the lanes.
     const committed=inJunction&&cross<11.4&&c.speed>1.7&&!waitingForCoach
     if(!committed&&(waitingForCoach||cross>6.27||c.speed<3.2&&abs(side)>3.27)){
      c.coachWait=true
      target=min(target,max(0,leave*1.18))
     }
    }
   }
  }
  if(!p.transit&&p.mode==='car'&&p.speed>.8){
   const meet=crossing(p,c)
   if(meet&&!meet.yieldPlayer&&meet.toOther>meet.them-.16){
    target=min(target,clearance(meet.toOther,meet.them))
   }
  }
  c.brake=target<c.speed-1.55||target<.35
  c.speed=damp(c.speed,target,target<c.speed?4.3:1.2,dt)
  let delta=c.speed*dt
  for(let j=0;j<6&&delta>.00001;j++){
   let rest=c.dir===1?c.s.len-c.u:c.u
   if(rest>=delta){c.u+=delta*c.dir;break}
   delta-=rest;this.next(c);if(!c.live)return
  }
  const pt=lanePoint(c.s,c.u,c.dir,c.kind)
  const shoulder=c.s.r.w*.5-1.13
  const offset=c.yielding>0&&!c.s.r.bridge?clamp(shoulder-abs(laneOffset(c.s,c.dir,c.kind)),0,1.73):0
  const by=c.s.rx*c.dir,bz=c.s.rz*c.dir
  c.offset=damp(c.offset,this.g.solid(pt.x+by*offset,pt.z+bz*offset,1.29)?0:offset,3.6,dt)
  pt.x+=by*c.offset;pt.z+=bz*c.offset
  const turnStart=c.h
  c.h=turn(c.h,c.s.h+(c.dir<0?PI:0),7.5,dt)
  c.x=damp(c.x,pt.x,15,dt);c.z=damp(c.z,pt.z,15,dt)
  c.y=this.g.height(c.x,c.z)+.117+this.g.lift(c.s,c.u/c.s.len)
  c.path=(c.path||0)+c.speed*dt
  c.blink=(c.blink||0)-dt
  if(c.blink<0)c.indicator=c.yielding>4?3:c.yielding>0&&c.yielding<.89?2:1
  const halfBase=c.kind===3?2.86:1.39
  const front=clamp(c.u+c.dir*halfBase,0,c.s.len),back=clamp(c.u-c.dir*halfBase,0,c.s.len)
  const grade=at=>this.g.height(c.s.a.x+at*c.s.dx,c.s.a.z+at*c.s.dz)+this.g.lift(c.s,at/c.s.len)
  c.tilt=damp(c.tilt||0,clamp((grade(front)-grade(back))/max(1,abs(front-back)),-.14,.14),9,dt)
  c.roll=damp(c.roll||0,clamp(wrap(c.h-turnStart)*c.speed*.063,-.04,.04),7,dt)
 }
 spawnWalker(n,p,fresh,index){
  const r=this.r
  if(p.x>1613&&p.x<1942&&p.z>-2558&&p.z< -2326&&index<21){
   // Walkers follow the shopfronts, leaving the vehicle lanes clear.
   const row=Math.max(0,Math.min(3,Math.round((-p.z-2386)/38)))
   const j=index<11?row:(row+(row===3?-1:1))
   const side=index%2&&j!==0?1:-1
   for(let i=0;i<4;i++){
    const x=Math.max(1664,Math.min(1899,p.x+122*(r()-.5)))
    const z=[-2385.77,-2424.91,-2462.56,-2500.19][j]+.009*(x-1784)+side*(4.14+r()*.64)
    if(hypot(x-p.x,z-p.z)<(fresh?6:42))continue
    this.walkLine(n,x,z,PI*.5+.009,24+r()*39,r)
    if(n.live)return
   }
  }
  if(aroundGrove(p.x,p.z)&&index<(this.env.spring?15:7)){
   const near=groveUV(p.x,p.z)[1]
   for(let i=0;i<5;i++){
    const d=fresh&&index<2&&near<18?23.3+index*2.61:near+(r()-.43)*149
    if(d<7||d>244)continue
    const side=(index%2?1:-1)*(.26+.31*r())
    const q=grovePoint(pearLane(d)+side,d)
    if(dist(p,q)<(fresh?8:45))continue
    this.walkLine(n,q.x,q.z,laneHeading(d),.01+2*min(d-3.9,246-d,42),r)
    if(n.live){
     n.orchard={d,side}
     return
    }
   }
  }
  if(p.x>1078&&p.x<1477&&Math.abs(p.z-streetZ(p.x))<82&&index<(this.env.spring?17:6)){
   const x=Math.max(1148,Math.min(1419,p.x+(r()-.43)*154)),z=streetZ(x)+(index%3?-1:1)*(7.55+r()*1.39)
   if(hypot(x-p.x,z-p.z)>6){
    this.walkLine(n,x,z,PI/2+.012,25+r()*39,r);return
   }
  }
  if(p.x>1418&&p.x<1817&&abs(p.z-2464)<148&&index<17){
   const court=p.x>1593
   const paths=court?[[129,20.41,42],[125.8,4.8,71],[106.4,66.8,51],[103.1,22.24,29],[139.6,9.36,36],[49,-.54,36]]:[[-58,-4.09,68],[-51,4.46,61],[-93,13.84,18],[-93,-13.66,19],[-33,-5.22,46],[-6,-10.86,21],[7,12.09,22]]
   const [cx,cz,length]=paths[index%paths.length],t=(r()-.5)*length
   const at=parkWorld(cx+t,cz+(r()-.5)*1.56)
   if(hypot(at.x-p.x,at.z-p.z)>6.8){
    this.walkLine(n,at.x,at.z,PI*.5+XZ.a,max(5,length-2*abs(t)),r)
    if(n.live&&!n.person.p.parcel&&!n.person.p.old&&index%4===0)n.speed=2.65+r()*1.09
    return
   }
  }
  if(fresh&&index<13){
   if(hypot(p.x-1404,p.z+2015)<136&&(p.x<1463||index%3===0)){
    const cross=index%4===0
    const x=cross?1405:1394+r()*8,z=cross?-2015+r()*6-3:-2016+69*(r()-.5)
    this.walkLine(n,x,z,cross?PI*.5:.01,cross?22:28+46*r(),r);return
   }
   // Give each walker an unobstructed lane towards the middle entrance or a row of shops.
   if(p.x>1484&&p.x<1667&&p.z> -2289&&p.z< -1958){
    if(index%3===0)this.walkLine(n,1579.48+r()*4.61,-2100-112*r(),.005,121*r()+32,r)
    else this.walkLine(n,1512.5+43.56*r(),-2127.6+(r()-.5)*12.6,PI*.5+.005,43+r()*35,r)
    return
   }
   // Small groups move between doors, bus stops and the plaza.
   for(const [x,z,h,w] of [[84,-1274,PI*.5,86],[-461,5223,1.925,82],[-868,-1101,0,142],[2201,1507,1.57,35],[-309,1388,1.59,111],[-318,1436,1.57,63],[-57,2831,2.29,29]]){
    if(hypot(p.x-x,p.z-z)<168){
     const off=12*r()-6,advance=(r()-.5)*w*.61
     this.walkLine(n,x+cos(h)*off+sin(h)*advance,z+sin(h)*off-cos(h)*advance,h,w*r()+14,r);return
    }
   }
  }
  for(let j=0;j<35;j++){
   const s=choice(this.stroll,r)
   if(!s||s.len<20||s.r.bridge||s.canal)continue
   const side=s.r.one||r()<.5?1:-1,u=r()*s.len,t=side*(s.r.w*.5+1.52+r()*1.84)
   const x=s.a.x+s.dx*u+s.rx*t,z=s.a.z+s.dz*u+s.rz*t
   const d=hypot(p.x-x,p.z-z)
   if(d<(fresh?7:80)||d>174||this.g.solid(x,z,1)||this.g.isWater(x,z)||this.g.nearRoad(x,z,.2))continue
   this.walkLine(n,x,z,s.h,min(57,s.len*.67),r)
   return
  }
 }
 walkLine(n,x,z,h,w,r){
  if(this.g.isWater(x,z)||this.g.solid(x,z,.29)||this.walkers.some(w=>w.live&&hypot(x-w.x,z-w.z)<1.073)){n.live=false;return}
  const dir=r()>.5?1:-1
  Object.assign(n,{x,z,orchard:null,startX:x,startZ:z,angle:h,h:h+(dir<0?PI:0),dir,u:0,lateral:0,w,speed:.741+r()*.933,live:true,pause:0,breakIn:1.83+.413*(n.person.seed%9),look:0})
 }
 walk(n,dt,p,time){
  let step=n.speed*dt
  if(n.pause>0){n.pause-=dt;step=0}
  const sa=sin(n.angle),ca=cos(n.angle),near=dist2(n,p)
  let right=0,wait=0,look=0
  const pass=(x,z,r,fast=false)=>{
   const dx=x-n.x,dz=z-n.z,q=(sa*dx-ca*dz)*n.dir,y=ca*dx+sa*dz
   if(q<-.91||q>r+1.614||abs(y)>r+.48)return
   const change=(abs(y)>.087?-Math.sign(y):n.dir)*(r-abs(y))
   if(abs(change)>0&&abs(y)<r)right+=change*clamp(2.57-q,.05,1)
   if(q>0&&q<r*.96&&abs(y)<r*.832)wait=fast?1:.73
  }
  if(near<175){
   for(const w of this.walkers)if(w!==n&&w.live&&dist2(n,w)<9)pass(w.x,w.z,.729)
   for(const c of this.cars)if(c.live&&dist2(c,n)<48)pass(c.x,c.z,1.89,true)
   if(this.pickup&&dist2(n,this.pickup.walk)<25)pass(this.pickup.walk.x,this.pickup.walk.z,1.16,true)
   if(this.parked&&dist2(n,this.parked)<48)pass(this.parked.x,this.parked.z,2.19,true)
   if(p.mode!=='fly')pass(p.x,p.z,p.mode==='car'?2.209:p.mode==='bike'?1.46:.958,true)
   if(near<22){
    const a=wrap(n.h-atan2(p.x-n.x,n.z-p.z))
    if(abs(a)<1.39)look=clamp(a,-.637,.637)*clamp((23-near)/16)
   }
  }
  n.breakIn-=dt
  if(n.breakIn<0){
   n.breakIn=6.5+(n.person.seed%7)*1.34
   if(n.person.p.parcel||n.person.p.old||n.person.seed%6===0)n.pause=1.04+(n.person.seed%3)*.47
  }
  const u=n.u+n.dir*step*(1-wait)
  const sidestep=clamp(n.lateral+right,-1.44,1.44)
  const lateral=abs(right)>.013?n.lateral+clamp(sidestep-n.lateral,-1.53*dt,1.53*dt):damp(n.lateral,0,.73,dt)
  let x=n.startX+u*sa+lateral*ca,z=n.startZ-u*ca+lateral*sa
  if(n.orchard){
   const d=n.orchard.d+u
   n.angle=laneHeading(d)
   const q=grovePoint(pearLane(d)+n.orchard.side+lateral,d)
   x=q.x;z=q.z
  }
  const speed=dt>0?hypot(n.x-x,n.z-z)/dt:0
  const stop=abs(u)>n.w*.5||this.g.solid(x,z,.33)||this.g.isWater(x,z)
  if(stop&&step>0){
   n.dir=-n.dir;n.pause=.401+this.r()*1.46
   if(abs(n.u)<.04&&this.g.solid(x,z,.3))n.live=false
  }else if(!stop){n.u=u;n.x=x;n.z=z;n.lateral=lateral}
  n.h=turn(n.h,n.angle+(n.dir===1?0:PI)+n.dir*clamp(right,-.55,.55),5,dt)
  const o=n.person.mesh
  o.position.set(n.x,this.g.ground(n.x,n.z)+.013,n.z);o.rotation.y=-n.h
  const f=this.feet
  f.setMatrixAt(f.count++,this.pedestrian.makeTranslation(n.x,o.position.y+.043,n.z))
  n.person.detail(near<(n.person.hi?28:23)**2)
  n.look=damp(n.look,look||(n.pause>0?.33*n.dir:0),3.21,dt)
  n.person.animate(dt,stop?0:speed,'walk',time,n.look)
 }
 update(p,dt,alt,coach=null){
  this.turnArc=coach?.approachingTurn()||null
  this.group.visible=alt<275
  for(const q of this.trains)q.update(p,dt)
  if(!this.group.visible)return
  const fresh=dist2(this.hub,p)>450*450
  if(fresh||dist2(this.hub,p)>72*72){
   this.hub={x:p.x,z:p.z};this.auto=[];this.stroll=[];this.near=[];this.approaches=[]
   this.g.streetGrid.query(p.x,p.z,493,s=>{
    if(s.r.grade>=2||s.r.grade===1&&!urban(s.x,s.z)&&!(s.r.flags&8)){
     const d=distanceSq(s,p.x,p.z)
     if(d<490**2)this.auto.push(s)
     if(d<265**2){
      this.near.push(s)
      if(abs((p.x-s.a.x)*s.rx+(p.z-s.a.z)*s.rz)<35&&s.r.grade>=2)this.approaches.push(s)
     }
     if(d<166**2&&s.r.grade<4)this.stroll.push(s)
    }
   })
   this.commute.roads(p,fresh)
   if(fresh)for(const q of [...this.cars,...this.walkers])q.live=false
  }
  const low=this.env.quality==='low',town=urban(p.x,p.z),burst=fresh||this.check++%12===0
  const h=this.env.hour,late=h<5||h>=23,rush=h>=7&&h<9||h>=16&&h<19
  const density=late?.32:rush?1:.83
  const cars=round(density*(town?(low?26:44):(low?8:14)))
  const people=round((late?.24:1)*(low?11:aroundGrove(p.x,p.z)?this.env.spring?18:9:town||this.g.surface(p.x,p.z)===50?29:6))
  for(let i=0;i<this.cars.length;i++){
   const c=this.cars[i];if(i>=cars||dist2(c,p)>473**2)c.live=false
   if(!c.live&&burst&&i<cars)this.spawnCar(c,p,fresh)
   if(c.live)this.move(c,p,dt)
  }
  this.fleet.draw(p)
  this.commute.update(p,dt,fresh,burst,late?1:town?(low?4:rush?10:8):low?1:3)
  this.feet.count=0
  for(let i=0;i<this.walkers.length;i++){
   const n=this.walkers[i]
   if(i>=people||dist2(n,p)>201**2)n.live=false
   if(!n.live&&burst&&i<people)this.spawnWalker(n,p,fresh,i)
   if(n.live)this.walk(n,dt,p,this.env.time)
   n.person.mesh.visible=n.live
  }
  this.feet.instanceMatrix.needsUpdate=true;this.feet.visible=this.feet.count>0
 }
 bump(p){
  for(const a of this.cars){
   if(!a.live||abs(p.y-a.y)>2.45||dist2(p,a)>8.1**2)continue
   const dx=p.x-a.x,dz=p.z-a.z,ca=cos(a.h),sa=sin(a.h)
   const lat=dx*ca+dz*sa,lon=dx*sa-dz*ca
   const wide=a.kind===3?2.19:1.91,d=a.kind===3?6.82:4.18
   const ax=wide-abs(lat),az=d-abs(lon)
   if(ax<=0||az<=0)continue
   if(ax<az){
    const u=ax*(Math.sign(lat)||1)
    p.x+=ca*u;p.z+=sa*u
   }else{
    const u=az*(Math.sign(lon)||1)
    p.x+=sa*u;p.z-=ca*u
   }
   return a
  }
 }
}
