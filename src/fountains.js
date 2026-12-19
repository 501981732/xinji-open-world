import * as T from 'three'
import {TAU,round,sqrt,sin,cos,hypot,random} from './math.js'
const steel=0x6a757c
export const SPRAYS={jinlu:{x:-314,z:1478},lake:{x:-997,z:-1106}}
// Jets use a parabola for each drop, with small variations in nozzle speed.
// The point buffer is updated in place only while the player is nearby.
export function fountain(p,x,z,r,streams,height,base=.14,outflow=0){
 const {k,m}=p
 const [X,Z]=p.pt(x,z),dy=outflow?p.g.height(X,Z)-p.y:0
 for(let i=0;i<streams;i++){
  const a=i*TAU/streams,u=x+sin(a)*r,v=z+cos(a)*r
  m.pole(u,base,v,.096,.142,steel,.061,7)
  k.get('pane').pole(u+.15*sin(a),base,v+.15*cos(a),.133,.083,[0xffae65,0x42d3ed,0x89b3cf][i%3],.137,7)
 }
 p.effects.push(group=>{
  const rng=random(2383+round(x*x))
  const n=streams*237,g=new T.BufferGeometry()
  const d=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
  const state=[]
  for(let j=0;j<n;j++){
   const i=j%streams,a=i*TAU/streams
   state.push([(i+1)/streams,rng(),sin(a),cos(a),rng()-.5,rng()-.5,.92+rng()*.16,i])
  }
  g.setAttribute('position',d);g.boundingSphere=new T.Sphere(new T.Vector3(x,base,z),r+height*2.55)
  const points=new T.Points(g,k.mats.spray)
  points.renderOrder=5;group.add(points)
  let last=-2
  return (t,h,q)=>{
   const dx=q.x-X,dz=q.z-Z,D=hypot(dx,dz)
   points.visible=D<330
   if(!points.visible||t-last<1/(D>123?18:46))return
   last=t
   const period=sqrt(8*height/9.8)
   for(let j=0;j<n;j++){
    const [id,v,u,w,R,S,J,i]=state[j]
    const f=(v+t/(period*J))%1,heightScale=.73+.217*sin(t*1.778+i*.55)+.1*cos(t*.97+i)
    const length=r*(1-.206*f)+R*.071,lateral=.038+.39*f+.38*f*f
    const Y=base+.16+4*f*(1-f)*height*heightScale*J
    d.setXYZ(j,x+(length+outflow*f)*u+lateral*R,Y+dy,z+(length+outflow*f)*w+lateral*S)
   }
   d.needsUpdate=true
  }
 })
}
