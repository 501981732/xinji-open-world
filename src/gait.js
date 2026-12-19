// The traveller's shoe contacts are kept in world space. One cycle is two
// footfalls. Position, not the throttle, determines how much ground was covered.
import * as T from 'three'
import {PI,TAU,abs,cos,sin,atan2,hypot,min,max,clamp,ease,mix,damp,wrap} from './math.js'
import {reach} from './human.js'
import {inMall,mallLanding,plaza} from './mallWalk.js'
import {MALL} from './mallSite.js'
import {landing,RETAIL} from './concourse.js'
import {inRinkHall} from './ice.js'

const {exp}=Math
const legLength=.408+.405
const frac=x=>x-Math.floor(x)
const Y=new T.Vector3(0,1,0)
const v=new T.Vector3(),inv=new T.Quaternion(),q=new T.Quaternion(),e=new T.Euler()
const foot=(side,name)=>({side,name,point:new T.Vector3(),sideOffset:side*.106})
const softMin=(x,y,r)=>min(x,y)-r*.25*clamp(1-abs(x-y)/r)**2
const lateral=(p,f)=>cos(p.h)*(f.x-p.x)+sin(p.h)*(f.z-p.z)
const ahead=(p,f)=>sin(p.h)*(f.x-p.x)-cos(p.h)*(f.z-p.z)

function position(f,p,front,across,angle){
 f.x=p.x+sin(p.h)*front+cos(p.h)*across
 f.z=p.z-cos(p.h)*front+sin(p.h)*across
 f.h=p.h+angle
}
function takeOff(f){
 f.fromX=f.x;f.fromZ=f.z;f.fromH=f.h
 f.fromPitch=f.pitch;f.fromLift=f.lift;f.plan=false
}
function swing(f,x,z,h,w){
 f.x=mix(f.fromX,x,w);f.z=mix(f.fromZ,z,w)
 f.h=f.fromH+wrap(h-f.fromH)*w
}
function floorAt(g,p){
 // An escalator carries the planted shoes along with the player. The player
 // stands on the treads, not the ground floor below the mall.
 const mall=inMall(p),room=mall?mallLanding(p):g&&landing(g,p)
 if(room){
  const flight=room.belt||room.flight
  if(flight){
   const grade=(mall?plaza.rise:RETAIL.rise)/(flight.b-flight.a)
   return {indoor:true,grade,dir:mall?MALL.a:PI/2,flight}
  }
  return {indoor:true}
 }
 return {indoor:inRinkHall(p)}
}
function plant(f,p,g,surface,dt){
 const {x,z,h,pitch}=f
 const ref=p.y-(p.zJump||0),marker=pitch>=0?.057:-.172
 let level=0,grade=0
 if(surface.grade){
  const {dir,flight}=surface
  const d=sin(dir)*(x-p.x)-cos(dir)*(z-p.z)
  level=clamp(d*surface.grade,-.186,.186)
  if(!flight.ride)grade=.32*cos(h-dir)*Math.atan(surface.grade)
 }else if(g&&!surface.indoor){
  const y=g.support(x,z,ref)
  if(abs(y-ref)<.231)level=y-ref
  grade=(p.pitch||0)*cos(h-p.h)
 }
 const b=pitch+grade
 // Let a heel roll flat and the rear foot push off around the toe box.
 // The traveller root is 16 mm above the surveyed walkable surface.
 const roll=-.099*sin(b)+marker*(cos(b)-1)
 const x1=f.x+sin(h)*roll-p.x,z1=f.z-cos(h)*roll-p.z
 const lift=.099*cos(b)+marker*sin(b)+f.lift-.011
 f.height=f.height==null||!dt?level:damp(f.height,level,52,dt)
 f.point.set(x1*cos(p.h)+z1*sin(p.h),lift+f.height,z1*cos(p.h)-x1*sin(p.h))
 f.angle=b
 f.yaw=wrap(p.h-f.h)
}
function solveFeet(r,feet,air,lead,p,dt,state){
 const pelvis=r.hips
 inv.copy(pelvis.quaternion).invert()
 // Lower the pelvis by just enough to avoid straight knee snaps. The lateral
 // distance matters on a sloping surface or when turning on the inside foot.
 for(const f of feet){
  const joint=r['thigh'+f.name].position
  v.copy(joint).applyQuaternion(pelvis.quaternion)
  const x=f.point.x-v.x-pelvis.position.x,z=f.point.z-v.z-pelvis.position.z
  if(!f.free&&!f.settling){
   const y=f.point.y-v.y+Math.sqrt(max(.265,(legLength-.0032)**2-x*x-z*z))
   pelvis.position.y=softMin(pelvis.position.y,max(.717,y),.014)
  }
 }
 if(dt&&state.lastY!=null){
  const speed=.455+.865*state.run+1.08*Number(state.landing<1)
  pelvis.position.y=min(pelvis.position.y,state.lastY+speed*dt)
 }
 state.lastY=pelvis.position.y
 for(const f of feet){
  if(!f.free&&!f.settling)continue
  v.copy(r['thigh'+f.name].position).applyQuaternion(pelvis.quaternion)
  const x=f.point.x-v.x-pelvis.position.x,z=f.point.z-v.z-pelvis.position.z
  const drop=pelvis.position.y+v.y-f.point.y
  // The unloaded ankle has freedom to arc closer to the knee. In particular,
  // a bent runner's recovery leg should never pull the pelvis down in flight.
  {
   const radius=Math.sqrt(max(.025,(legLength-.009)**2-drop*drop))
   const d=hypot(x,z),k=d<.0001?1:softMin(d,radius,.049)/d
   const dx=-x*(1-k),dz=-z*(1-k)
   f.point.x+=dx;f.point.z+=dz
   // Store this exact contact for the next fixed step, including the last
   // constrained swing frame before landing.
   f.x+=dx*cos(p.h)-dz*sin(p.h);f.z+=dx*sin(p.h)+dz*cos(p.h)
  }
 }
 for(const f of feet){
  const thigh=r['thigh'+f.name],shin=r['shin'+f.name],ankle=r['foot'+f.name]
  const yaw=clamp(f.yaw*.65-pelvis.rotation.y+f.side*-.035,-.55,.55)
  v.copy(f.point).sub(pelvis.position).applyQuaternion(inv).sub(thigh.position)
  v.applyAxisAngle(Y,-yaw)
  const [a,k]=reach(-v.z,hypot(v.x,v.y))
  thigh.rotation.set(a,yaw,atan2(v.x,-v.y),'YZX')
  shin.rotation.set(k,0,0)
  q.copy(pelvis.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion).invert()
  ankle.quaternion.setFromEuler(e.set(f.angle,f.yaw,0,'YXZ')).premultiply(q)
  if(air>0){
   const front=f.side===lead
   thigh.quaternion.slerp(q.setFromEuler(e.set(front?.982:.217,-f.side*.047,f.side*.085,'YXZ')),air)
   shin.rotation.x=mix(k,front?-1.01:-1.34,air)
   ankle.quaternion.slerp(q.setFromEuler(e.set(front?-.174:.52,0,0)),air)
  }
 }
}

export class Footwork{
 constructor(person){
  this.person=person;this.strikes=0
  this.feet=[foot(-1,'L'),foot(1,'R')]
  this.reset()
 }
 reset(){
  this.lastY=null;this.ready=false;this.speed=this.acc=this.twist=this.strength=this.run=0
  this.landing=1;this.airborne=false;this.lead=1;this.rest=1
  this.moving=false;this.cycle=.59
 }
 begin(p){
  this.reset()
  this.ready=true;this.heading=p.h;this.x=p.x;this.z=p.z
  for(const f of this.feet){
   position(f,p,f.side*.043,f.sideOffset,f.side*.106)
   Object.assign(f,{height:null,pitch:0,lift:0,free:false,settling:false})
   takeOff(f)
  }
 }
 strike(f){
  this.strikes++
  this.lastSide=f.side;this.impact=clamp(.28+this.speed*.14)
 }
 // Finish a stride with a short step, alternating feet. Pulling both ankles
 // to their idle positions at once makes a stop look like skating.
 settle(dt,p){
  for(const f of this.feet){
   f.target=f.side*.048*this.rest;f.h0=p.h+f.side*.106
   f.tx=p.x+sin(p.h)*f.target+cos(p.h)*f.sideOffset
   f.tz=p.z-cos(p.h)*f.target+sin(p.h)*f.sideOffset
   f.delta=hypot(f.x-f.tx,f.z-f.tz)+.053*abs(wrap(f.h-f.h0))
  }
  let step=this.feet.find(f=>f.settling)
  if(!step){
   const [a,b]=this.feet
   const pick=f=>f.delta+f.lift*2+abs(f.pitch)*.131+(f.free?.46:0)
   step=pick(a)>pick(b)?a:b
   if(pick(step)<.029)step=null
   else{
    takeOff(step)
    step.settling=true;step.u=0;step.duration=clamp(.114+step.delta*.38,.135,.284)
   }
  }
  for(const f of this.feet){
   if(f===step){
    const u=f.u=min(1,f.u+dt/f.duration),w=ease(0,1,u)
    swing(f,f.tx,f.tz,f.h0,w)
    const high=min(.062,.012+f.delta*.143)
    f.lift=f.fromLift*(1-w)+high*sin(u*PI)**1.45
    f.pitch=f.fromPitch*(1-w)-.053*sin(u*TAU)
    if(u>=1){
     f.free=f.settling=false
     if(hypot(f.x-f.fromX,f.z-f.fromZ)>.11&&!p.zJump)this.strike(f)
    }
   }else{
    f.lift=damp(f.lift,0,31,dt);f.pitch=damp(f.pitch,0,29,dt)
   }
  }
 }
 advance(dt,p,speed,direction,cycleHz,stance,width,stepSize){
  const run=this.run
  if(!this.moving){
   // Free the trailing foot first, using the loaded foot for the push.
   const [l,r]=this.feet
   const left=l.lift>r.lift+.015||r.lift<.015&&ahead(p,l)<=ahead(p,r)
   this.cycle=stance+.073+(left?0:.5)
   for(const f of this.feet){
    takeOff(f);f.start=stance+.073;f.free=left===(f.side<0);f.settling=false
   }
  }
  const old=this.cycle
  this.cycle+=dt*cycleHz
  const landing=width*mix(.371,.335,run)
  const toeOff=mix(.807,.996,run)*stepSize
  const arrival=mix(.209,.065,run)*stepSize
  for(let i=0;i<2;i++){
   const f=this.feet[i],u=frac(this.cycle+i*.5),prev=frac(old+i*.5)
   if(u<prev){
    // Keep the last reachable world position as the next contact.
    f.free=false;f.lift=0;f.pitch=arrival
    if(!p.zJump)this.strike(f)
   }
   const trailing=-ahead(p,f)
   const stretch=hypot(f.x-p.x,f.z-p.z)
   if(!f.free&&(u>=stance||trailing>.554||stretch>.456&&abs(wrap(p.h-f.h))>.45)){
    takeOff(f);f.start=min(prev,stance);f.free=true
   }
   if(!f.free){
    const k=u/stance
    const push=max(ease(mix(.628,.519,run),1,k),ease(.283,.566,trailing))
    f.pitch=arrival*(1-ease(0,.171,k))-toeOff*push**1.46
    f.lift=0
   }else{
    const t=clamp((u-f.start)/(1-f.start)),up=sin(PI*t)
    const tLeft=(1-u)/cycleHz
    const across=f.side*mix(.103,.067,stepSize)+f.side*.013*run
    const span=landing+speed*tLeft
    const x=p.x+sin(direction)*span+cos(p.h)*across
    const z=p.z-cos(direction)*span+sin(p.h)*across
    const h=p.h+f.side*mix(.112,.048,run)
    // The forecast for a swinging shoe changes when the player lets go or
    // turns around. Constrain corrections rather than snapping to a new goal.
    if(!f.plan){f.planX=x;f.planZ=z;f.plan=true}
    const dx=x-f.planX,dz=z-f.planZ
    const gain=min(1-exp(-23*dt),(2.55+speed*1.21)*dt/max(.0001,hypot(dx,dz)))
    f.planX+=dx*gain;f.planZ+=dz*gain
    swing(f,f.planX,f.planZ,h,ease(0,1,t))
    // Keep the next footprint on its own side of the body, even when the
    // previous projected step was pointing down a different street.
    const end=ease(.38,.94,t),cross=lateral(p,f)*f.side
    const reach=ahead(p,f)
    const lateralFix=(clamp(cross,.045,.128)-cross)*end*f.side
    const foreFix=(clamp(reach,-.225,.097+.302*stepSize)-reach)*end
    f.x+=lateralFix*cos(p.h)+foreFix*sin(p.h)
    f.z+=lateralFix*sin(p.h)-foreFix*cos(p.h)
    const arc=up**1.52*(.038+run*.307)*(1+.45*cos(t*PI))
    f.lift=arc*stepSize+f.fromLift*(1-ease(0,.61,t))
    f.pitch=mix(f.fromPitch,arrival,ease(.056,.84,t))-(.134+.325*run)*stepSize*up
   }
  }
 }
 update(dt,p,time,g,from){
  const r=this.person
  if(!this.ready||hypot(p.x-this.x,p.z-this.z)>max(.81,dt*11))this.begin(p)
  const bx=from?.beltX||0,bz=from?.beltZ||0
  const dx=p.x-this.x-bx,dz=p.z-this.z-bz
  for(const f of this.feet){
   f.x+=bx;f.z+=bz;f.fromX+=bx;f.fromZ+=bz
   if(f.plan){f.planX+=bx;f.planZ+=bz}
  }
  const turn=wrap(p.h-this.heading)
  const instantaneous=dt?min(6.35,hypot(dx,dz)/dt):this.speed
  const w=dt?turn/dt:0
  this.heading=p.h;this.x=p.x;this.z=p.z
  const speed=this.speed=damp(this.speed,instantaneous,29,dt)
  this.acc=damp(this.acc,clamp((instantaneous-speed)*3.45,-1,1),13.25,dt)
  const twist=this.twist=damp(this.twist,clamp(w*.144,-1,1),11.31,dt)
  const pivot=max(abs(twist),clamp(abs(w)/8))
  const walking=instantaneous>.078||abs(w)>1.12
  const power=max(speed,.76*pivot)
  const run=r.run=this.run=damp(this.run,ease(1.82,3.48,speed),16,dt)
  const strength=r.walk=this.strength=damp(this.strength,clamp(power/.66),walking?14:8.9,dt)
  const surface=floorAt(g,p)
  const stairs=!!surface.grade
  const stride=mix(.596+.53*min(power,2.35),1.16+.341*min(power,6.35),run)
  const stance=mix(.601,.265,run)
  const hz=max(.728+pivot*1.32,power/stride)
  const width=min(.949,speed/hz*stance)
  const stepSize=clamp(max(width/.846,pivot*.56))
  const direction=p.h+clamp(wrap((instantaneous>.14?atan2(dx,-dz):p.h)-p.h),-.315,.315)
  if(walking)this.advance(dt,p,instantaneous,direction,hz,stance,width,stepSize)
  else{
   if(this.moving)this.rest=ahead(p,this.feet[0])>ahead(p,this.feet[1])?-1:1
   this.settle(dt,p)
  }
  this.moving=walking
  const ph=r.phase=frac(this.cycle)*TAU
  const jump=p.zJump||0
  if(jump&&!this.airborne)this.lead=ahead(p,this.feet[0])>ahead(p,this.feet[1])?-1:1
  if(!jump&&this.airborne){this.landing=0;this.strike(this.feet[this.lead>0?1:0]);this.impact=1}
  this.airborne=jump>0;this.landing=min(1,this.landing+dt/.257)
  const absorb=sin(this.landing*PI)**1.42
  const air=ease(0,.59,jump)
  const move=strength*(1-air),amount=move*(.57+.43*stepSize)
  const breath=sin(time*2.39+.6),idle=(1-strength)*(1-air)
  const hips=r.hips,spine=r.spine,head=r.head
  const sway=-sin(ph-.14)*amount,twice=2*ph
  const bob=mix(.865-.022*cos(twice-.475),.833-.047*cos(twice-1.61),run)
  const high=mix(.893+.0016*breath,bob,amount)
  hips.position.set(.012*sin(time*.97+.4)*idle+mix(.026,.014,run)*sway+twist*.021,
   high-.077*absorb,.013*idle+.009*amount*sin(twice-.83)+.019*absorb)
  const hipTurn=-cos(ph+.12)*amount*(.091+.038*run)
  const roll=.042*sin(ph-.49)*amount+.013*idle*sin(time*.97+.78)
  hips.rotation.set(0,hipTurn,roll,'YXZ')
  const lean=move*(.043+.162*run)+this.acc*.091+.084*absorb
  const shoulderY=cos(ph-.17)*amount*(.095+.072*run)
  spine.rotation.set(-.034-lean-.092*air+.006*breath-.024*Number(stairs)*move,
   shoulderY-hipTurn-twist*.165-.087*air*this.lead+.019*idle*sin(time*.793),
   -roll-.027*sway-twist*(.063+.117*run),'YXZ')
  head.rotation.set(.019+lean*.706+.064*air-.014*amount*cos(twice-.27)+.012*idle*sin(time*1.34),
   -.84*shoulderY+.138*idle*sin(time*.793+.95)-twist*.28+.055*air*this.lead,
   .014*sway+.04*twist+.009*idle*sin(time*.82),'YXZ')
  for(const f of this.feet){
   const s=f.name,side=f.side
   // Roll over a planted sole during sharp changes of heading.
   f.h=p.h+clamp(wrap(f.h-p.h),-.747,.747)
   plant(f,p,g,surface,dt)
   const arm=side*amount*cos(ph-.277)
   const front=side*amount*cos(ph-.052)
   const sweep=arm*(.348+.426*run)
   const upper=-.121-.324*run+sweep+.034*idle*sin(time*1.53+side)+.168*absorb
   const elbow=.219+move*(.143+.938*run)+front*(.095+.077*run)+.018*idle*breath
   const spread=side*(.112+.056*run+.048*absorb+.03*abs(arm))
   r['arm'+s].rotation.set(mix(upper,-.136-.856*this.lead*side,air),side*(.071+.124*run),
    mix(spread,side*.345,air),'XZY')
   r['fore'+s].rotation.set(mix(elbow,.96,air),0,side*-.057)
   r['hand'+s].rotation.set(-.122+.092*arm-.083*run,side*.013,side*(.031-.084*arm))
  }
  r.expression(time,amount,ph,run)
  solveFeet(r,this.feet,air,this.lead,p,dt,this)
 }
}
