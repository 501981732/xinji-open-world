import {Group} from 'three'
import {PI,sin,ease,mix} from './math.js'
import {col,white} from './mesh.js'
import {reach} from './human.js'

// Shared surface builder for player vehicles. Vertices on a panel share a normal,
// creases between panels stay sharp. Seal trim follows the same parametric edge.
const sides=[-1,1]
export function cabinGlass(m,opacity){
 const glass=m.clone()
 Object.assign(glass,{transparent:true,opacity,depthWrite:false,onBeforeCompile:m.onBeforeCompile,customProgramCacheKey:m.customProgramCacheKey})
 return glass
}
export function panel(m,func,n,h,c=white){
 const start=m.p.length/3,color=col(c),width=n+1
 for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/h,a=func(u,v),k=start+j*width+i
  m.vertex(a,[0,0,0],color,u,v)
  if(i&&j)m.index.push(k-width-1,k-1,k,k-width-1,k,k-width)
 }
}
export function bead(m,start,end,n,fn,r,c,N=6){
 let a=fn(start)
 for(let i=1;i<=n;i++){
  const b=fn(mix(start,end,i/n));m.tube(...a,...b,r,c,r,N)
  a=b
 }
}
export function finish(k){
 const g=k.make()
 g.traverse(o=>{
  if(!o.geometry)return
  if(['body','trim','clearCab','autoGlass','alloy','shell'].includes(o.name))o.geometry.computeVertexNormals()
  if(o.name==='clearCab')o.castShadow=false
 })
 return g
}
// Geometry is authored in vehicle coordinates. Retain the closed seam as
// the bind pose and put the rigid door, glass, seals and mirror on one hinge.
export function driverHinge(root,kit,x,z){
 const leaf=finish(kit),pivot=new Group()
 pivot.name='左前门'
 pivot.position.set(x,0,z)
 leaf.position.set(-x,0,-z)
 pivot.add(leaf);root.add(pivot)
 return pivot
}
export function sit(human,time,k,driver=false,steer=0,side=1){
 // Blend the pelvis and both kinetic chains so the feet still touch down on exit.
 const lean=4*k*(1-k)
 const {hips,spine,head}=human
 hips.position.y=mix(hips.position.y,.534,ease(.013,.731,k))
 hips.position.x*=1-k
 spine.rotation.x=mix(spine.rotation.x,.066,k)-.697*lean
 head.rotation.x=mix(head.rotation.x,-.047+.039*sin(time*1.25),k)-.037*lean
 head.rotation.y=mix(head.rotation.y,(driver?-.41*steer:-.174)+.091*sin(time+human.seed),k)
 for(let s of sides){
  const l=s>0?'R':'L',thigh=human['thigh'+l],shin=human['shin'+l],foot=human['foot'+l]
  const advance=s===side?ease(.312,.913,k):ease(.023,.612,k)
  const toe=.099+.263*advance+.103*sin(advance*PI)
  const [angle,knee]=reach(.028+.579*advance,hips.position.y-toe)
  const planted=ease(0,.211,k)
  thigh.rotation.set(mix(thigh.rotation.x,angle,planted),0,mix(thigh.rotation.z,s*.103,planted))
  shin.rotation.x=mix(shin.rotation.x,knee,planted)
  foot.rotation.x=mix(foot.rotation.x,-angle-knee+.052*advance,planted)
  const upper=human['arm'+l],fore=human['fore'+l],hand=human['hand'+l]
  upper.rotation.set(mix(upper.rotation.x,driver?1.157-s*steer:.217,k),0,mix(upper.rotation.z,-s*.108,k))
  fore.rotation.x=mix(fore.rotation.x,driver?.815+s*.42*steer:1.118,k)
  hand.rotation.x=mix(hand.rotation.x,-.284,k)
  if(!driver&&s===side){upper.rotation.z+=.417*lean;upper.rotation.x+=.364*lean;fore.rotation.x+=.35*lean}
 }
}
export function doorNoise(audio,close){
 audio.burst(2264,.058,.42);audio.burst(457,.221,.61,.037)
 audio.note(close?163:75,.193,.288,'triangle',close?54:167,.038)
 if(close){audio.burst(118,.277,.694,.057);audio.burst(816,.101,.263,.123)}
}
