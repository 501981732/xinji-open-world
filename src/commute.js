import * as T from 'three'
import {Human} from './human.js'
import {Kit} from './mesh.js'
import {choice,PI,TAU,cos,sin,ease,clamp,abs,hypot,min,max,dist2,damp,wrap,turn} from './math.js'

// Small frame for street traffic. All moving joints share the rider's pedal phase.
function cityBike(m,paint,carrier){
 const kit=new Kit(m),b=kit.get(),wheel=new Kit(m),rim=wheel.get()
 const wire=0x94a0a9,dark=0x262a2e
 for(let i=0;i<22;i++){
  const a=TAU*i/22,q=TAU*(i+1)/22
  rim.tube(0,.326*sin(a),.326*cos(a),0,.326*sin(q),.326*cos(q),.031,dark,.031,5)
  rim.tube(0,.299*sin(a),.299*cos(a),0,.299*sin(q),.299*cos(q),.014,wire,.014,4)
  if(!(i%2))rim.tube(0,0,0,0,.299*sin(a),.299*cos(a),.005,wire,.005,3)
  if(!(i%11))rim.tube(0,.174*sin(a),.174*cos(a),0,.265*sin(a),.265*cos(a),.017,0xe89823,.017,4)
 }
 const parts=[
  [[0,.356,-.616],[0,.931,-.465],.028,dark],
  [[0,.356,.616],[0,.804,.082],.017,paint],
  [[0,.356,.616],[0,.336,-.095],.021,paint],
  [[0,.336,-.095],[0,.916,.117],.026,paint],
  [[0,.336,-.095],[0,.757,-.515],.034,paint],
  [[0,.57,-.012],[0,.85,-.49],.022,paint],
  [[0,.868,-.487],[0,1.015,-.545],.023,wire],
  [[-.337,1.02,-.59],[.337,1.02,-.59],.023,dark],
  [[0,1.02,-.59],[0,1.015,-.545],.023,dark]
 ]
 for(const [a,c,r,color] of parts)b.tube(...a,...c,r,color,r,6)
 b.ellipsoid(0,.906,.097,.102,.049,.151,dark,8,4)
 b.tube(-.058,.336,-.095,.069,.336,-.095,.083,0x444643,.083,12,true)
 if(carrier){
  b.box(0,.731,.528,.183,.03,.395,dark)
  for(const d of [-1,1])b.tube(.076*d,.356,.616,.076*d,.73,.52,.011,wire)
  b.box(0,.762,-.754,.327,.026,.259,dark)
  for(const j of [-1,1]){
   for(let i=0;i<6;i++){
    b.tube(j*.16,.76,-.885+i*.052,j*.191,.984,-.903+i*.06,.006,dark,.006,3)
    b.tube(-.16+i*.064,.76,-.754+j*.13,-.191+i*.076,.984,-.754+j*.15,.006,dark,.006,3)
   }
   b.tube(-.19,.985,-.754+j*.15,.19,.985,-.754+j*.15,.012,dark)
   b.tube(j*.19,.985,-.904,j*.19,.985,-.604,.012,dark)
  }
 }
 kit.get('light').box(0,.787,.7,.079,.053,.034,0xef3324)
 kit.get('light').box(0,.947,carrier?-.923:-.57,.071,.073,.053,0xffefd1)
 const root=kit.make(),front=wheel.make(),rear=front.clone(),pedals=new Kit(m)
 for(const side of [-1,1]){
  pedals.get().tube(.082*side,0,0,.09*side,-side*.167,0,.018,dark)
  pedals.get().tube(.089*side,-side*.167,0,.17*side,-side*.167,0,.024,dark)
 }
 const crank=pedals.make()
 front.position.set(0,.356,-.616);rear.position.set(0,.356,.616);crank.position.set(0,.336,-.095)
 root.add(front,rear,crank)
 root.spin=(s,phase)=>{front.rotation.x=rear.rotation.x=-s/.356;crank.rotation.x=-phase}
 return root
}
const paint=[0xee9c19,0x4189ac,0x608067,0xd63931,0x304c5e,0xc6c1ad,0x248f90]
function suitable(s){
 return s.r.grade>=1&&s.r.grade<=3&&s.r.w>=4.9&&!(s.r.flags&4)&&!s.r.bridge&&s.r.name!=='皮革城广场'
}
function lane(s,u,dir){
 const off=dir*(s.r.w*.5-.814)
 return {x:s.a.x+s.dx*u+s.rx*off,z:s.a.z+s.dz*u+s.rz*off}
}
export class Commuters{
 constructor(traffic){
  this.t=traffic;this.g=traffic.g;this.r=traffic.r;this.bikes=[];this.candidates=[]
  for(let i=0;i<10;i++){
   const person=new Human(traffic.env.mats.fiber,314+i,false,true)
   const bike=cityBike(traffic.env.mats,paint[i%paint.length],i%3!==1)
   const root=new T.Group()
   root.add(bike,person.mesh)
   person.mesh.scale.setScalar(1)
   const shade=new T.Mesh(new T.PlaneGeometry(1.34,2.81).rotateX(-PI/2),traffic.env.mats.shadow)
   shade.position.y=.016;shade.renderOrder=4;root.add(shade)
   root.visible=false;traffic.group.add(root)
   this.bikes.push({person,bike,root,id:i,live:false})
  }
 }
 roads(p,fresh){
  this.candidates=[]
  this.g.streetGrid.query(p.x,p.z,215,s=>{
   if(suitable(s)&&s.len>12&&hypot(s.x-p.x,s.z-p.z)<218)this.candidates.push(s)
  })
  if(fresh)for(const c of this.bikes)c.live=false
 }
 spawn(c,p,fresh){
  const r=this.r
  for(let k=0;k<32;k++){
   const s=choice(this.candidates,r)
   if(!s)return
   const dir=s.r.one||r()<.5?1:-1,u=s.len*r(),q=lane(s,u,dir)
   const d=dist2(p,q)
   if(d<(fresh?13:94)**2||d>(fresh&&k<18?93:180)**2)continue
   if(fresh&&k<16&&c.id<4&&(q.x-p.x)*sin(p.h)-(q.z-p.z)*cos(p.h)<14)continue
   if(this.bikes.some(v=>v.live&&dist2(v,q)<90)||this.t.cars.some(v=>v.live&&dist2(v,q)<22))continue
   if(this.g.solid(q.x,q.z,.63)||this.g.isWater(q.x,q.z))continue
   Object.assign(c,q,{s,u,dir,h:s.h+(dir<0?PI:0),speed:3.6,live:true,travel:0,lean:0,side:0})
   return
  }
 }
 next(c){
  const node=c.dir===1?c.s.b:c.s.a
  let best=null,score=-2
  for(const a of node.links){
   if(a.s===c.s||!suitable(a.s))continue
   const h=a.s.h+(a.rev?PI:0),dot=cos(h-c.h)
   if(dot<-.26)continue
   const value=dot+this.r()*.49+(a.s.r.grade===c.s.r.grade?.2:0)
   if(value>score){score=value;best=a}
  }
  if(!best){c.live=false;return}
  c.s=best.s;c.dir=best.rev?-1:1;c.u=best.rev?best.s.len:0
 }
 move(c,p,dt){
  const {s,dir}=c,node=dir===1?s.b:s.a,rem=dir===1?s.len-c.u:c.u
  let target=3.72+(c.id%4)*.689,side=0
  if(node.signal&&rem<19&&rem>5&&this.t.world.signalPhase()!==(abs(s.dz)>abs(s.dx)?0:1))target=min(target,max(0,rem-9))
  const fx=sin(c.h),fz=-cos(c.h)
  const react=(q,width,len)=>{
   const dx=q.x-c.x,dz=q.z-c.z,along=fx*dx+fz*dz,across=-fz*dx+fx*dz
   if(along< -3.2||along>12||abs(across)>width+.58)return
   if(across<0)side=max(side,clamp(width+.26+across,0,.472))
   if(along>0&&abs(across-side)<width)target=min(target,max(0,(along-len)*1.33))
  }
  for(const q of this.t.cars)if(q.live&&dist2(q,c)<160)react(q,1.45,q.kind===3?5.79:3.86)
  for(const q of this.bikes)if(q.live&&q!==c&&dist2(q,c)<64)react(q,.82,2.46)
  if(p.mode!=='fly')react(p,p.mode==='car'?1.61:.933,p.mode==='car'?4.14:2.5)
  // Reserve the door swing and the waiting passenger's position. Matching
  // lane users leave room to the left from well before the parked car.
  const stop=this.t.pickup
  if(stop&&dist2(c,stop)<37**2&&abs(cos(stop.h-c.h))>.714){
   const lanePoint=lane(s,c.u,dir)
   const dx=lanePoint.x-stop.x,dz=lanePoint.z-stop.z
   const gap=dx*cos(stop.h)+dz*sin(stop.h),along=dx*sin(stop.h)-dz*cos(stop.h)
   const dirSign=cos(stop.h-c.h)>0?1:-1
   if(gap> -2.099&&gap<3.41){
    const reserve=1-ease(9,29,abs(along))
    const avoid=-(gap+2.04)*dirSign
    if(reserve>0){
     side+=reserve*(avoid-side)
     const across=(c.x-stop.x)*cos(stop.h)+(c.z-stop.z)*sin(stop.h)
     if(abs(along)<9.4&&across> -1.65&&along*dirSign<0)target=0
    }
   }
  }
  c.side=damp(c.side,side,6.5,dt)
  c.speed=damp(c.speed,target,target<c.speed?5.89:1.4,dt)
  c.travel+=c.speed*dt
  let left=c.speed*dt
  for(let j=0;j<5&&left>.00001;j++){
   const rest=c.dir===1?c.s.len-c.u:c.u
   if(left<=rest){c.u+=left*c.dir;break}
   left-=rest;this.next(c);if(!c.live)return
  }
  const q=lane(c.s,c.u,c.dir),to=c.s.h+(c.dir<0?PI:0),a=wrap(to-c.h)
  c.h=turn(c.h,to,6.6,dt);c.lean=damp(c.lean,-clamp(a*.179,-.32,.32),5.8,dt)
  c.x=damp(c.x,q.x+cos(c.h)*c.side,16,dt);c.z=damp(c.z,q.z+sin(c.h)*c.side,16,dt)
  if(this.g.solid(c.x,c.z,.24)||this.g.isWater(c.x,c.z)){c.live=false;return}
  c.root.position.set(c.x,this.g.height(c.x,c.z)+.129,c.z)
  c.root.rotation.set(0,-c.h,c.lean,'YXZ')
  c.person.detail(dist2(c,p)<(c.person.hi?31:25)**2)
  c.person.animate(dt,c.speed,'bike',this.t.env.time)
  c.bike.spin(c.travel,c.person.phase)
 }
 update(p,dt,fresh,burst,count){
  for(const c of this.bikes){
   if(c.id>=count||dist2(p,c)>209**2)c.live=false
   if(c.id<count&&!c.live&&burst)this.spawn(c,p,fresh)
   if(c.live)this.move(c,p,dt)
   c.root.visible=c.live
  }
 }
}

