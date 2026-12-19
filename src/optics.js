import {inMall,plaza,mallLevel,mallLanding} from './mallWalk.js'
import {streetCode} from './streetlights.js'
import {nearbyBasin} from './basins.js'
import {BAY,waterY} from './pondSite.js'
import {inRetail,atLevel,retailFloor} from './concourse.js'
import * as T from 'three'
import {min,abs,clamp,round} from './math.js'

// Local reflections for the player's vehicle. Distribute the six faces over several
// frames while moving. No sky baking, network tiles or GPU readback is involved.
export class VehicleProbe{
 constructor(env,root,mats){
  this.env=env;this.root=root
  const target=this.target=new T.WebGLCubeRenderTarget(144,{generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  this.camera=new T.CubeCamera(.32,485,target)
  this.camera.coordinateSystem=env.renderer.coordinateSystem
  this.camera.updateCoordinateSystem()
  this.clock=-100;this.face=0;this.center=new T.Vector3(1e7,1,1e7)
  this.mode={value:0};this.texture={value:target.texture}
  const reflect=(m,type)=>{
   m.customProgramCacheKey=()=>type
   m.onBeforeCompile=s=>{
    s.uniforms.xjLiveReflections=this.mode
    s.uniforms.xjBodyEnv=this.texture
    s.uniforms.xjNight=env.U.xjNight
    s.uniforms.xjIllumination=env.U.xjIllumination
    s.uniforms.xjDistrict=env.U.xjDistrict
    s.vertexShader='varying vec3 xjSkin;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nxjSkin=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=streetCode+`
     varying vec3 xjSkin;
     uniform samplerCube xjBodyEnv;
     uniform float xjLiveReflections;
     uniform float xjNight;
    `+s.fragmentShader
    const glass=type==='smoked-window'
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 Vx=normalize(vViewPosition);
      vec3 worldRef=inverseTransformDirection(reflect(-Vx,normal),viewMatrix);
      float edge=pow(1.-clamp(dot(normal,Vx),0.,1.),4.);
      vec3 local=textureCube(xjBodyEnv,worldRef).rgb;
      local=smoothstep(vec3(.0),vec3(.94),local)*.49+local*.68;
      ${glass?`
       vec3 smoke=mix(vec3(.009,.021,.03),vec3(.002,.004,.007),xjNight);
       vec3 glassColor=smoke+local*vec3(.31,.38,.47)*(.63+edge*1.24);
       outgoingLight=mix(outgoingLight*.42,glassColor+outgoingLight*.071,xjLiveReflections);
      `:`
       vec3 flake=vec3(.115,.115,.105)+diffuseColor.rgb*.38;
       vec3 clear=local*(flake+vec3(.53)*edge);
       float lum=dot(diffuseColor.rgb,vec3(.32,.56,.12));
       vec3 coat=outgoingLight*mix(vec3(.71),vec3(.94),diffuseColor.rgb)+clear;
       coat+=diffuseColor.rgb*.017*(1.-xjNight);
       outgoingLight=mix(outgoingLight,coat,xjLiveReflections);
      `}
      vec3 overhead=xjLightField(xjSkin);
      outgoingLight+=overhead*(diffuseColor.rgb*.49+vec3(.012));
      if(worldRef.y>.28){
       vec3 bulb=xjLightField(xjSkin+worldRef*(6.3/max(.31,worldRef.y))-vec3(0.,6.3,0.));
       outgoingLight+=bulb*pow(max(.0,worldRef.y),2.)*(.043+edge*.53);
      }
      #include <opaque_fragment>
    `)
   }
  }
  reflect(mats.body,'hand-polished');reflect(mats.autoGlass,'smoked-window')
  env.paintPass=()=>this.capture()
 }
 capture(){
  const {env,root,camera,target}=this,r=env.renderer
  const active=env.quality!=='low'&&root.visible&&root.position.distanceToSquared(env.camera.position)<1600
  env.streetShine.value=active?.94:0
  this.mode.value=active?1:0
  if(!active)return
  const d=this.center.distanceToSquared(root.position)
  const reset=d>63**2||this.prevSeason!==env.season||this.previousWeather!==env.weather||abs(this.hour-env.hour)>1.5
  let now=performance.now()
  const wait=d<.04?184:env.quality==='high'?6:22
  if(!reset&&now-this.clock<wait)return
  this.clock=now;this.center.copy(root.position)
  this.hour=env.hour;this.prevSeason=env.season;this.previousWeather=env.weather
  camera.position.copy(root.position);camera.position.y+=1.16
  camera.updateMatrixWorld()
  const old=r.getRenderTarget(),shadows=r.shadowMap.autoUpdate,guide=env.guide?.visible
  root.visible=false;r.shadowMap.autoUpdate=false
  if(env.guide)env.guide.visible=false
  env.streetCube.value=null;env.streetShine.value=0
  const count=reset?6:1
  for(let i=0;i<count;i++){
   const index=reset?i:[0,1,4,5,0,1,4,5,2,3][this.face++%10]
   r.setRenderTarget(target,index)
   r.render(env.scene,camera.children[index])
  }
  r.setRenderTarget(old);r.shadowMap.autoUpdate=shadows
  env.streetCube.value=target.texture;env.streetShine.value=.94
  if(env.guide)env.guide.visible=guide
  root.visible=true
 }
}

export const reflectedSurface=`
 uniform sampler2D xjReflection;
 uniform mat4 xjProjection;
 uniform vec2 xjPlane;
 vec4 reflectedAt(vec3 world,vec2 ripple){
  if(xjPlane.y<.001)return vec4(0.);
  vec4 pr=xjProjection*vec4(world.x,xjPlane.x,world.z,1.);
  vec2 uv=pr.xy/pr.w*.5+.5;
  vec2 edge=smoothstep(vec2(.0),vec2(.085),min(uv,1.-uv));
  float valid=xjPlane.y*edge.x*edge.y*step(.0,pr.w);
  vec3 c=texture2D(xjReflection,clamp(uv+ripple,vec2(.001),vec2(.999))).rgb;
  return vec4(c,valid);
 }
`
export class PlanarReflection{
 constructor(env,geo){
  this.env=env;this.geo=geo
  this.target=new T.WebGLRenderTarget(640,368,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  this.eye=new T.PerspectiveCamera()
  this.vp=new T.Matrix4()
  this.vertical=new T.Vector3();this.dist=new T.Vector2();this.clip=new T.Plane()
  this.plane=new T.Vector4();this.corner=new T.Vector4();this.dir=new T.Vector3()
  this.previous=new T.Vector3(1e6,0,0);this.time=-100
  this.info=new T.Vector2(0,0)
  this.U={xjReflection:{value:this.target.texture},xjProjection:{value:this.vp},xjPlane:{value:this.info}}
  Object.assign(env.U,this.U)
 }
 draw(){
  const {env,geo,target,eye,info}=this,{camera:cam,renderer:r,scene,mats,p}=env
  const wet=env.U.xjWet.value
  if(env.quality==='low'||!p){info.y=0;return}
  // For the observation cameras the player can be half a kilometre
  // from the focus. Mirror the water under the *eye* as well as the focus.
  const aerial=p.mode==='fly'||cam.position.y>p.y+14||!!env.survey
  const near=(x,z,w,d)=>abs(p.x-x)<w&&abs(p.z-z)<d||
    aerial&&abs(cam.position.x-x)<w+51&&abs(cam.position.z-z)<d+51
  const lake=near(-1006,-1104,375,375)
  const marsh=near(4670,-1563,635,340)
  const garden=near(2192,1610,161,191)
  const pool=near(BAY.x,BAY.z,109,83),lotus=near(3678.6,-1086.2,106,86)
  const creek=!aerial&&!lake&&!marsh&&!garden&&!pool&&!lotus&&(geo.nearStream(p.x,p.z,23)||geo.zone(p.x,p.z,'water'))
  const basin=nearbyBasin(geo,cam.position.x,cam.position.z,aerial?210:78)
  const nearLake=lake||marsh||garden||pool||lotus||creek||basin
  if(aerial&&!nearLake){info.y=0;return}
  const plazaView=!aerial&&inMall(p),store=plazaView||!aerial&&inRetail(p)
  if(!nearLake&&!store&&wet<.16){info.y=0;return}
  const floor=store?geo.height(p.x,p.z):0
  const base=plazaView?plaza.ground+mallLevel(mallLanding(p).level):store?floor+atLevel(retailFloor(p.y-floor-(p.zJump||0))):pool?geo.height(BAY.x,BAY.z)+waterY:basin?basin.y:
   lotus?geo.height(3678.6,-1086.2)+.083:creek?geo.height(p.x,p.z)+.037:nearLake?lake?geo.height(-1006,-1104)+.086:marsh?geo.height(4670,-1563)+.083:geo.height(2192,1610)+.082:p.y-.006
  const above=cam.position.y-base
  if(above<.127||above>(nearLake?166:31)){info.y=0;return}
  const moved2=this.previous.distanceToSquared(cam.position)
  const t=performance.now()
  // The last mirror is sampled with its original projection, in world space.
  // Reuse it while it still covers the view, especially on a wet street.
  const adaptive=env.quality==='auto',road=!nearLake&&!store
  const windowMs=adaptive?(road?59:40):24
  const compatible=info.y>0&&abs(base-info.x)<.08&&abs(cam.fov-this.lastFov)<1.8&&abs(env.hour-this.lastHour)<.16&&abs(cam.aspect-this.lastAspect)<.006&&this.quality===env.quality
  if(compatible&&t-this.time<windowMs&&moved2<(road&&adaptive?.84:.235)**2&&
    abs(cam.rotation.y-this.lastYaw)<(road&&adaptive?.114:.052)&&abs(cam.rotation.x-this.lastPitch)<.052)return
  this.quality=env.quality;this.lastAspect=cam.aspect;this.lastHour=env.hour
  this.lastFov=cam.fov;this.lastPitch=cam.rotation.x
  this.time=t;this.lastYaw=cam.rotation.y;this.previous.copy(cam.position)
  const goal=env.quality==='high'||env.survey&&nearLake?896:road?512:576
  const h=min(962,round(goal/clamp(cam.aspect,.59,2.31)))
  target.setSize(goal,h)
  eye.position.copy(cam.position);eye.position.y=base-above
  cam.getWorldDirection(this.dir);this.dir.y*=-1;this.dir.add(eye.position)
  eye.up.set(0,1,0).applyQuaternion(cam.quaternion);eye.up.y*=-1;eye.lookAt(this.dir)
  eye.fov=cam.fov;eye.aspect=cam.aspect;eye.near=.13;eye.far=aerial?1700:730
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
  const pr=eye.projectionMatrix
  this.vp.multiplyMatrices(pr,eye.matrixWorldInverse)
  this.clip.normal.set(0,1,0);this.clip.constant=-base+(store?-.041:.02);this.clip.applyMatrix4(eye.matrixWorldInverse)
  const m=pr.elements,v=this.plane,q=this.corner
  v.set(this.clip.normal.x,this.clip.normal.y,this.clip.normal.z,this.clip.constant)
  q.set((Math.sign(v.x)+m[8])/m[0],(Math.sign(v.y)+m[9])/m[5],-1,(1+m[10])/m[14])
  v.multiplyScalar(2/v.dot(q))
  m[2]=v.x;m[6]=v.y;m[10]=v.z+1-(aerial?.000017:.00041);m[14]=v.w
  const old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
  r.shadowMap.autoUpdate=false
  const blocked=[mats.sport,mats.plazaFloor,mats.terrazzo,mats.water,mats.road,mats.paving,mats.park,mats.shadow,mats.pool,mats.ground,mats.paint,mats.grass,mats.path,env.rain,env.snow]
  if(env.guide)blocked.push(env.guide)
  if(env.cabin)blocked.push(env.cabin)
  const states=blocked.map(m=>m.visible)
  for(const m of blocked)m.visible=false
  // A reflected surface may have additional material variants. Never
  // bind the colour attachment as an input to its own reflection pass.
  this.U.xjReflection.value=null
  info.y=0
  try{
   r.setRenderTarget(target)
   r.render(scene,eye)
  }finally{
   r.setRenderTarget(old);r.shadowMap.autoUpdate=auto
   this.U.xjReflection.value=target.texture
   blocked.forEach((a,i)=>a.visible=states[i])
  }
  info.set(base,1)
 }
}
