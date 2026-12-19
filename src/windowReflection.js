import * as T from 'three'
import {abs,cos,sin,PI,min,max,clamp,round,ease} from './math.js'
import {MALL} from './mallSite.js'
import {XY} from './xinyuSite.js'
import {STORE} from './pictureHouse.js'
import {COACH} from './coachSite.js'

// Reflect the scene across the dominant nearby shop front. Frontages are
// in the same local frames as the meshes. Only one texture is rendered,
// even where the glass is split into hundreds of panes.
const half=PI*.5
function front(key,site,w,top,depth,range,reach=3.1,strength=.52,offset=0,rotation=0){
 const a=site.a+rotation,c=cos(a),s=sin(a)
 const x=site.x+c*offset-s*depth,z=site.z+s*offset+c*depth
 return {key,x,z,c,s,top,w,range,reach,strength,n:new T.Vector3(-s,0,c),shift:s*x-c*z}
}
const holiday={x:1401,z:-1886,a:.009-half},inn={x:1395,z:-2400,a:.01}
export const facades=[
 front('万达广场',MALL,53,33,.987,153,6.3,.62,-1.3),
 front('国际皮革城',{x:1591,z:-2126,a:half},165,24,-2.2,157,13.65,.48),
 front('信誉楼',XY,39,22,.45,94,9.4,.68),
 front('北国商城',STORE,42,17,.475,101,4.6,.58),
 front('辛集客运站',COACH,19,7,14.18,59,2.9,.62),
 front('智选假日',holiday,20,47,13.427,86,3.3,.57),
 front('智选北面',holiday,13,47,19.82,74,3.3,.52,0,-half),
 front('白玉兰南面',inn,26.5,24,5.231,78,2.92,.61,-30),
 front('白玉兰东面',inn,26.5,24,5.231,78,2.92,.61,31,-half)
]
export function facadeAt(eye,look,geo,prev=null){
 let fit=0,front
 for(const q of facades){
  const dx=eye.x-q.x,dz=eye.z-q.z
  if(abs(dx)>q.w+q.range||abs(dz)>q.w+q.range)continue
  const near=-q.s*dx+q.c*dz
  if(near<.75||near>q.range)continue
  const u=q.c*dx+q.s*dz
  const x=q.x+q.c*clamp(u,-q.w,q.w),z=q.z+q.s*clamp(u,-q.w,q.w)
  const height=eye.y-geo.height(x,z)
  if(height>q.top+36||height< -2)continue
  const scoreAt=t=>{
   const a=q.x+q.c*t-eye.x,b=q.z+q.s*t-eye.z
   const y=clamp(height,2.6,q.top*.71)-height
   const d=Math.hypot(a,b,y)
   const facing=(a*look.x+b*look.z+y*look.y)/max(d,.001)
   return max(0,facing-.497)*max(0,1-d/q.range)*Math.sqrt(min(1,near/max(d,.001)))
  }
  const travel=clamp(near/max(.035,-q.n.dot(look)),0,q.range)
  const mid=u+travel*(q.c*look.x+q.s*look.z)
  const score=max(scoreAt(clamp(mid,-q.w,q.w)),scoreAt(clamp(u,-q.w,q.w)),scoreAt(0))*(q===prev?1.11:1)
  if(score>max(fit,.013)){fit=score;front=q}
 }
 return front
}
// x(z) is the same bowed front used in commerce.js. Approximate it by
// the tangent at the viewing ray, rather than the chord of the street.
export function tangentView(q,eye,look,normal){
 let shift=q.shift
 normal.copy(q.n)
 if(q.key==='国际皮革城'){
  let u=eye.z-q.z
  const k=11.41/(165*165)
  for(let i=0;i<3;i++){
   const t=clamp((q.x-k*u*u-eye.x)/max(.24,look.x),0,158)
   u=clamp(eye.z-q.z+t*look.z,-164,164)
  }
  normal.set(-1,0,-2*k*u).normalize()
  shift=-(normal.x*(q.x-k*u*u)+normal.z*(q.z+u))-.85
 }
 return shift
}
const declarations=`
 uniform sampler2D xjShopStreet;
 uniform mat4 xjShopMatrix;
 uniform vec4 xjShopPlane;
 uniform vec4 xjShopLight;
 uniform vec3 xjShopViewer;
 uniform float xjShopNight;
 varying vec3 xjWindowWorld;
`
const shade=`
 if(xjShopLight.x>.001 && distance(cameraPosition,xjShopViewer)<.19){
  float depth=dot(xjShopPlane,vec4(xjWindowWorld,1.));
  float limit=xjShopLight.y;
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  float align=dot(n,xjShopPlane.xyz);
  float live=smoothstep(.12,.89,align)*(1.-smoothstep(.60*limit,limit,abs(depth)));
  if(live>.001){
   vec3 viewDir=normalize(xjWindowWorld-cameraPosition);
   vec3 beam=reflect(viewDir,n);
   // Flat panes are exact. For a bevel or the leather market's bow,
   // project the reflected ray towards buildings across the road.
   float strike=dot(beam,xjShopPlane.xyz);
   float ground=max(0.,xjWindowWorld.y-xjShopLight.z);
   float lengthOfRay=min(xjShopLight.w/max(.19,strike),ground/max(.008,-beam.y));
   vec3 localHit=xjWindowWorld-xjShopPlane.xyz*depth;
   vec3 hit=mix(localHit,xjWindowWorld+beam*clamp(lengthOfRay,.35,165.),smoothstep(.925,.998,align));
   vec4 projected=xjShopMatrix*vec4(hit,1.);
   vec2 uv=projected.xy/max(projected.w,.0001)*.5+.5;
   vec2 frame=smoothstep(vec2(.0),vec2(.058),min(uv,1.-uv));
   live*=frame.x*frame.y*step(.1,projected.w)*smoothstep(-.76,-.04,strike);
   vec3 panes=texture2D(xjShopStreet,clamp(uv,vec2(.001),vec2(.999))).rgb;
   float fresnel=pow(1.-abs(dot(n,viewDir)),3.);
   vec3 coating=diffuseColor.rgb/(.062+max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
   vec3 street=panes*(vec3(.442,.478,.523)+coating*.546);
   vec3 pigment=.097*diffuseColor.rgb+.354*outgoingLight;
   // A downward-raked return sees the sunlit pavement, with low contrast.
   if(n.y<-.34){
    street=(vec3(.067,.054,.039)+street*vec3(.303,.233,.176))*(1.-.78*xjShopNight);
    pigment+=.104*diffuseColor.rgb;
   }
   outgoingLight=mix(outgoingLight,pigment+street*(.79+.32*fresnel),xjShopLight.x*live);
  }
 }
 #include <opaque_fragment>
`
export class ShopReflection{
 constructor(env){
  this.env=env
  this.target=new T.WebGLRenderTarget(512,336,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  this.eye=new T.PerspectiveCamera()
  this.matrix=new T.Matrix4()
  this.plane=new T.Vector4()
  this.light=new T.Vector4(0,0,0,0)
  this.viewer=new T.Vector3()
  this.surface=new T.Vector3();this.clip=new T.Plane();this.axis=new T.Vector4();this.extreme=new T.Vector4()
  this.look=new T.Vector3();this.direction=new T.Vector3();this.prev=new T.Vector3()
  this.stamp=-100;this.frames=0
  this.image={value:this.target.texture}
  for(const [m,name] of [[env.mats.glass,'facade-reflection'],[env.mats.shopGlass,'door-reflection'],[env.mats.portal,'portal-reflection']]){
   const prepare=m.onBeforeCompile.bind(m)
   m.customProgramCacheKey=()=>name
   m.onBeforeCompile=(program,renderer)=>{
    prepare(program,renderer)
   Object.assign(program.uniforms,{
    xjShopNight:env.U.xjNight,xjShopStreet:this.image,xjShopViewer:{value:this.viewer},
    xjShopMatrix:{value:this.matrix},xjShopPlane:{value:this.plane},xjShopLight:{value:this.light}
   })
   const mark='#include <project_vertex>'
   program.vertexShader='varying vec3 xjWindowWorld;\n'+program.vertexShader.replace(mark,mark+'\nxjWindowWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
   program.fragmentShader=declarations+program.fragmentShader.replace('#include <opaque_fragment>',shade)
   }
  }
 }
 draw(){
  const {env,eye,viewer,target,light}=this
  const {camera:cam,renderer:r,scene}=env
  light.x=0
  if(this.off||env.quality==='low'||!env.p||env.inHall){this.current=null;return}
  cam.getWorldDirection(this.look)
  const q=facadeAt(cam.position,this.look,env.geo,this.current)
  if(!q){this.current=null;return}
  const high=env.quality==='high',wide=!!env.survey,t=performance.now()
  const n=this.surface,shift=tangentView(q,cam.position,this.look,n)
  const d=n.dot(cam.position)+shift
  const gain=q.strength*(1-ease(.58,1,d/q.range))*ease(.75,2.3,d)
  if(gain<=.004)return
  const delta=this.prev.distanceToSquared(cam.position)
  viewer.copy(cam.position)
  // Reproject the most recent view during slow movement. Sudden cuts or
  // changes in daylight must never display a different street's image.
  if(this.current===q&&abs(this.aspect-cam.aspect)<.009&&abs(this.fov-cam.fov)<2.62&&
    this.weather===env.weather&&this.season===env.season&&abs(env.hour-this.hour)<.11&&
    delta<(high?.245:min(.87,.21+d*.017))**2&&this.direction.dot(this.look)>.9976&&
    t-this.stamp<(delta<.0004?high?41:81:high?22:46)){
   light.x=gain;return
  }
  this.current=q;this.prev.copy(viewer);this.direction.copy(this.look);this.fov=cam.fov;this.aspect=cam.aspect
  this.hour=env.hour;this.stamp=t;this.season=env.season;this.weather=env.weather;this.frames++
  const width=high||wide?864:cam.aspect<.8?388:544
  target.setSize(width,min(982,round(width/clamp(cam.aspect,.52,2.77))))
  eye.position.copy(viewer).addScaledVector(n,-2*d)
  eye.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n)
  eye.lookAt(this.look.reflect(n).add(eye.position))
  eye.aspect=cam.aspect;eye.fov=min(121,cam.fov+3.8);eye.near=.096;eye.far=725
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
  const projection=eye.projectionMatrix,m=projection.elements
  this.matrix.multiplyMatrices(projection,eye.matrixWorldInverse)
  this.plane.set(n.x,0,n.z,shift)
  // Put the near plane immediately outside the facade. This keeps the
  // hall behind the glass and the exterior on the reflected side.
  this.clip.set(n,shift-(q.key==='国际皮革城'?.897:.655)).applyMatrix4(eye.matrixWorldInverse)
  const a=this.axis.set(this.clip.normal.x,this.clip.normal.y,this.clip.normal.z,this.clip.constant)
  const b=this.extreme.set((Math.sign(a.x)+m[8])/m[0],(Math.sign(a.y)+m[9])/m[5],-1,(1+m[10])/m[14])
  if(abs(a.dot(b))<.0001){this.current=null;return}
  a.multiplyScalar(2/a.dot(b))
  m[2]=a.x;m[6]=a.y;m[10]=a.z+.99987;m[14]=a.w
  const old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
  const hidden=[env.guide,env.cabin,env.rain,env.snow].filter(a=>a?.visible)
  for(const item of hidden)item.visible=false
  r.shadowMap.autoUpdate=false;this.image.value=null
  try{
   r.setRenderTarget(target)
   r.render(scene,eye)
  }finally{
   r.setRenderTarget(old);r.shadowMap.autoUpdate=auto
   this.image.value=target.texture
   for(const item of hidden)item.visible=true
  }
  light.set(gain,q.reach,env.geo.height(q.x,q.z),q.key==='国际皮革城'?129:64)
 }
}
