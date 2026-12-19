import * as T from 'three'
import {RINK,onRink,inRinkHall} from './ice.js'
import {PI,TAU,clamp,mod,sin,cos,atan2,abs,min,max,hypot,damp,dist,bearing,wrap,turn} from './math.js'
import {Kit} from './mesh.js'
// Short track with two straights and two semicircles. A full turn is ~111 m.
const bend=9,leg=14.31,len=4*leg+2*PI*bend
function trackAt(s){
 s=mod(s+leg,len)
 if(s<leg*2)return [bend,leg-s,0]
 s-=leg*2
 if(s<PI*bend)return [bend*cos(s/bend),-leg-bend*sin(s/bend),-s/bend]
 s-=PI*bend
 if(s<leg*2)return [-bend,s-leg,-PI]
 s-=leg*2
 return [-bend*cos(s/bend),leg+bend*sin(s/bend),-PI-s/bend]
}
export const CHECKS=Array.from({length:24},(_,i)=>{
 const [x,z,h]=trackAt((i+1)*len/12)
 return {x:x+RINK.x,z:z+RINK.z,h,name:'冰上标记 '+(i+1)}
})
export const ICE_START={x:RINK.x+bend,z:RINK.z,h:0,name:'辛集滑冰馆'}
export function prepareSkates(p,motion){
 const next=p.mode==='walk'&&onRink(p.x,p.z,p.skating?.018:-.03)
 if(next!==!!p.skating){
  p.skating=next;p.gliding=p.h;p.skatePush=0;p.bank=0;p.skateRate=0
  if(next){
   p.h=p.speed<.01?p.h:motion.camera.yaw
   p.gliding=p.h;p.zJump=0;p.v=0
   motion.camera.open=0;motion.camera.hold=0;motion.camera.extraPitch=0
   if(!motion.game.active)motion.game.ui.toast('已上冰 · 蹬冰后松开可滑行，按住刹车减速',3.8)
  }else{
   p.speed=min(p.speed,3.6);p.roll=0
   if(p.mode==='walk'&&!motion.game.active)motion.game.ui.toast('离开冰面 · 已恢复步行')
  }
 }
}
// Steering turns the body first. The velocity direction follows the blade
// contact with a delay, so releasing the pushing foot preserves glide.
export function iceStep(motion,dt,input){
 const p=motion.p,game=motion.game,challenge=game.active?.type==='skate'
 const gas=max(0,input.gas),brake=max(0,-input.gas)
 const target=input.fast?12.85:8.89,effort=gas*clamp((target-p.speed)*.44)
 const omega=clamp(2.64-.136*p.speed,1.32,2.71)
 const slow=input.stop?12.45:brake*7.62
 p.skatePush=damp(p.skatePush,effort,7.7,dt)
 p.skateRate=damp(p.skateRate,input.lr*omega,10.42,dt)
 p.h+=p.skateRate*dt
 const slip=abs(wrap(p.h-p.gliding))
 const drag=.157+.008*p.speed**2+slip*p.speed*.362
 const force=(input.fast?6.21:4.29)*effort
 p.speed=clamp(p.speed+dt*(force-drag-slow),0,13.52)
 p.gliding=turn(p.gliding,p.h,p.speed<.83?25:input.stop?3.76:8.16,dt)
 p.roll=damp(p.roll,-clamp(p.skateRate*p.speed/30,-.414,.414),6.3,dt)
 let vx=sin(p.gliding)*p.speed,vz=-cos(p.gliding)*p.speed
 let x=p.x+vx*dt,z=p.z+vz*dt
 if(!onRink(x,z,-.51)){
  const u=x-RINK.x,v=z-RINK.z
  const open=!challenge&&u>5.52&&u<8.21&&v< -29.42
  if(!open){
   const dx=u-clamp(u,-8.6,8.6),dz=v-clamp(v,-24.1,24.1)
   const l=hypot(dx,dz)||1,nx=dx/l,nz=dz/l
   const speed=vx*nx+vz*nz
   x-=nx*max(0,l-5.87);z-=nz*max(0,l-5.87)
   if(speed>.01){
    vx-=1.42*speed*nx;vz-=1.42*speed*nz
    p.gliding=atan2(vx,-vz);p.h=turn(p.h,p.gliding,27,.035)
    p.speed=hypot(vx,vz)*.84
    if(speed>2.36){
     motion.camera.shake=.042
     if(motion.hitTimer<0){motion.hitTimer=.57;game.audio.burst(710,.13,.43)}
    }
   }
  }
 }
 p.x=x;p.z=z
}
export function stageIce(game,show){
 const {env,active}=game
 if(!show){
  if(game.iceLights)game.iceLights.root.visible=false
  return
 }
 if(!game.iceLights){
  const root=new T.Group(),slots=[]
  for(let j=0;j<4;j++){
   const k=new Kit(env.mats),m=k.get('hall'),accent=j===0?0xff8c13:0x009dc7
   for(const s of [-1,1]){
    m.disc(s*2.32,.126,0,.329,.329,0x11394f,16)
    m.pole(2.32*s,.151,0,.236,.479,accent,.09,10)
    m.pole(s*2.32,.414,0,.181,.113,0xfffbdf,.121,10)
    m.pole(s*2.32,.61,0,.098,.112,accent,.065,10)
   }
   for(let h=0;h<2;h++){
    const z=h*.49-.12
    for(let s of [-1,1])m.flat(s*.631,.149,z,1.411,.197,s*.393,accent)
   }
   m.flat(0,.137,.98,4.5,.094,0,accent)
   const group=k.make(null,false,false)
   slots.push(group);root.add(group)
  }
  const ribbon=new T.Group(),mat=new T.MeshBasicMaterial({color:0xffb310,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide,toneMapped:false})
  for(const s of [-1,1]){
   let beacon=new T.Mesh(new T.CylinderGeometry(.118,.25,2.28,13,1,true),mat)
   beacon.position.set(s*2.32,1.35,0);ribbon.add(beacon)
  }
  slots[0].add(ribbon)
  const feel=new Kit(env.mats),m=feel.get('hall')
  for(let j=0;j<52;j++){
   const [x,z,h]=trackAt(j*len/52)
   for(const sign of [-1,1])m.flat(x-.21*sign*cos(h),.133,z-.21*sign*sin(h),.56,.1,h-sign*.43,0x2393bf)
  }
  root.add(feel.make(null,false,false))
  game.iceLights={root,slots,ribbon,mat}
  root.position.set(RINK.x,game.geo.height(RINK.x,RINK.z),RINK.z)
  env.scene.add(root)
 }
 const {root,slots,mat}=game.iceLights
 root.visible=true;mat.opacity=.34+.151*cos(game.time*4.5)
 for(let j=0;j<4;j++){
  const q=CHECKS[active.stage+j]
  slots[j].visible=!!q
  if(!q)continue
  slots[j].position.set(q.x-RINK.x,0,q.z-RINK.z);slots[j].rotation.y=-q.h
 }
}

