import * as T from 'three'
import {PI,TAU,abs,cos,sin,hypot,atan2,clamp,min,max,mix,damp,random,choice,hash} from './math.js'
import {Batch,Kit,white,tint,lineShape} from './mesh.js'

import {bicycle} from './cycle.js'
import {Human} from './human.js'
import {Footwork} from './gait.js'
export {Human}
const dark=0x181a20
function wing(m){
 const k=new Kit(m),cloth=k.get('solid'),cable=k.get('detail')
 const point=(u,v)=>{
  const w=1-.46*u*u
  return [u*6.7,7.9-2.69*u*u+sin(v*PI)*.33,1.25*u*u+w*(v*3.15-1.62)]
 }
 for(let i=0;i<40;i++){
  const a=i/20-1,b=(i+1)/20-1
  for(let j=0;j<6;j++){
   const t=j/6,u=(j+1)/6
   const color=abs(a)>.84?0x162e3c:j===0?0x172e3a:j===1||i===16||i===23?0xeee3c2:0xeb5b22
   cloth.quad(point(a,t),point(b,t),point(b,u),point(a,u),color)
   cloth.tube(...point(a,t),...point(a,u),.025,tint(color,.67),.026,4)
  }
  if(i%4===0)for(let v of [.17,.76])cable.tube(Math.sign(a)*.447,1.793,.039,...point(a,v),.009,0x41362b,.008,3)
 }
 cloth.ellipsoid(0,.697,.127,.389,.391,.479,0x152530,12,8)
 for(let i=0;i<24;i++){
  let p=t=>[.624*cos(t),1.022+.624*sin(t),.617]
  cloth.tube(...p(i*TAU/24),...p((i+1)*TAU/24),.026,0x36464e)
 }
 cloth.tube(0,1.022,.43,0,1.022,.72,.143,0xe56d22,.121,11)
 return k.make()
}
export class Traveller{
 constructor(env){
  const m=env.mats
  this.root=new T.Group()
  this.person=new Human(m.fiber,1996,true)
  this.gait=new Footwork(this.person)
  this.blades=[]
  for(const s of ['L','R']){
   const blade=new Kit(m),b=blade.get('metal')
   b.box(0,-.165,-.057,.014,.041,.343,0xb0c4cf)
   for(let v of [-.126,.01])b.box(0,-.126,v,.055,.06,.038,0x526573)
   const mesh=blade.make()
   this.person['foot'+s].add(mesh)
   mesh.visible=false;this.blades.push(mesh)
  }
  this.bike=bicycle(m);this.wing=wing(m)
  this.root.add(this.person.mesh,this.bike,this.wing)
  const k=new Kit(m);k.get('shadow').flat(0,.031,0,1.147,1.07,0,0x353330)
  this.shadow=k.make(null,false,false);this.root.add(this.shadow)
  env.scene.add(this.root)
 }
 update(p,dt,t,inside=false,terrain,from){
  const walking=p.mode==='walk'&&!p.skating
  this.root.visible=!inside
  this.root.position.set(p.x,p.y+(p.mode==='bike'?.009:.016),p.z);this.root.rotation.set(walking?0:p.pitch||0,-p.h,walking?0:p.roll||0,'YXZ')
  this.bike.visible=p.mode==='bike';this.wing.visible=p.mode==='fly';this.shadow.visible=p.mode!=='fly'&&!p.zJump
  for(const mesh of this.blades)mesh.visible=!!p.skating
  this.shadow.position.y=p.skating?-.052:0
  if(walking)this.gait.update(dt,p,t,terrain,from)
  else{
   if(this.gait.ready)this.gait.reset()
   this.person.animate(dt,p.speed,p.skating?'skate':p.mode,t)
  }
  if(p.skating)this.person.seatBlades(p.y-.056)
  else this.person.mesh.position.y=0
  if(this.bike.visible)this.bike.spin(dt,p.speed,this.person.phase,p.steer)
 }
}
