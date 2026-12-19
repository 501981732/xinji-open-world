import * as T from 'three'
import {abs,sin,cos,max} from './math.js'

// Twin dipped beams. Positions and profiles are in metres, with right-hand
// asymmetry, a soft cutoff, a warm verge and a separate pool from the brakes.
// The occlusion texture is shared by road, frontage, clothes and passing cars.
export const headlampCode=`
 uniform vec4 xjAxle;
 uniform mat4 xjLampProjection;
 uniform sampler2D xjLampShadow;
 uniform float xjLampActive;
 float xjShade(vec3 position){
  if(xjLampActive<.5)return 1.;
  vec4 clip=xjLampProjection*vec4(position,1.);
  if(clip.w<.3)return 1.;
  vec3 p=clip.xyz*(.5/clip.w)+.5;
  vec2 border=min(p.xy,1.-p.xy);
  float f=smoothstep(.0,.039,min(border.x,border.y));
  if(f<=.001)return 1.;
  float bias=.000028+.011/(clip.w*clip.w);
  vec2 tap=vec2(.00144,.0031);
  vec4 z=vec4(texture2D(xjLampShadow,p.xy+tap).r,texture2D(xjLampShadow,p.xy-tap).r,
              texture2D(xjLampShadow,p.xy+tap*vec2(-1.,1.)).r,texture2D(xjLampShadow,p.xy+tap*vec2(1.,-1.)).r);
  vec4 hit=smoothstep(vec4(.0),vec4(bias*2.4),p.z-bias-z);
  return 1.-.21*f*dot(hit,vec4(1.));
 }
 vec3 xjLamp(vec3 position,vec3 pigment){
  if(xjLight+xjAxle.w<.0001)return vec3(0.);
  vec2 d=position.xz-xjCar.xy;
  float along=dot(d,xjCar.zw);
  float u=dot(d,vec2(-xjCar.w,xjCar.z));
  float y=position.y-xjAxle.x-xjAxle.y*along;
  float range=along-xjAxle.z;
  vec3 light=vec3(0.);
  if(xjAxle.w>.0&&along< -1.7&&along> -7.5&&abs(u)<4.&&abs(y)<1.5){
   float gap=abs(abs(u)-.62);
   float red=exp(-gap*gap*1.45-pow(abs(along+2.93)*.74,2.)-y*y*2.5);
   light=xjAxle.w*red*vec3(1.,.018,.004)*(pigment*.63+vec3(.039));
  }
  if(xjLight<.001||range<-.38||range>58.||abs(u)>3.+range*.67||y>3.8||y< -3.)return light;
  float l=max(0.,range);
  float spread=.61+.241*l;
  float nearBeam=abs(abs(u)-.59-.034*l)/spread;
  float edge=abs(u)/(.82+.49*l);
  float right=smoothstep(-.41,1.27,u);
  float gradient=1.-smoothstep(.76+.198*right+.003*l,1.238+.217*right+.043*l,y);
  float below=smoothstep(-1.23-.203*l,.36-.183*l,y);
  float spot=exp(-1.375*nearBeam*nearBeam)*(.79+right*.067);
  float wide=exp(-1.13*edge*edge)*.359;
  float focus=gradient*below*smoothstep(-.39,1.46,range)*(1.-smoothstep(28.,58.,l));
  focus*=1./(1.+.0022*l*l);
  if(focus>.0005){
   vec3 hue=spot*vec3(.886,.948,1.)+wide*vec3(1.,.868,.703);
   float direct=xjLight*focus*xjShade(position);
   light+=hue*(pigment*1.29+vec3(.018))*direct;
  }
  return light;
 }
`

// One small headlamp depth frustum. Only surfaces able to occlude a lamp
// are drawn. The old projection is valid until either the car or traffic moves.
export class LampOcclusion{
 constructor(env){
  this.env=env
  const w=512,h=240
  this.target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  this.depth=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
  this.eye=new T.PerspectiveCamera(42,w/h,.26,61)
  this.vp=new T.Matrix4();this.hidden=[]
  this.axis=new T.Vector4()
  Object.assign(env.U,{xjLampProjection:{value:this.vp},xjLampShadow:{value:this.target.depthTexture},xjLampActive:{value:0},xjAxle:{value:this.axis}})
  this.time=-1e8;this.prev=new T.Vector3(1e7,0,0)
 }
 align(p,wet){
  const {env}=this,car=p.mode==='car'
  const h=p.h+(p.steer||0)*.19
  env.U.xjCar.value.set(p.x,p.z,sin(h),-cos(h))
  env.U.xjLight.value=p.beam&&car?max(env.night,wet*.289):0
  this.axis.set(p.y||0,p.pitch||0,p.transit?5.13:2.349,car&&!p.transit?env.night*(p.braking?.97:.104):0)
 }
 draw(){
  const {env,eye,vp,target,axis,hidden}=this,{scene,renderer:r,p,U}=env
  if(!p||env.quality==='low'||U.xjLight.value<.408||env.inHall||env.survey){
   U.xjLampActive.value=0
   return
  }
  const h=p.h+(p.steer||0)*.19
  eye.position.set(p.x+sin(h)*(axis.z-.586),axis.x+.649+axis.y*axis.z,p.z-cos(h)*(axis.z-.586))
  const now=performance.now()
  if(U.xjLampActive.value&&now-this.time<(env.quality==='high'?35:abs(p.speed)<1.4?101:69)&&
     this.prev.distanceToSquared(eye.position)<.78&&abs(this.yaw-h)<.068)return
  eye.rotation.set(axis.y-.064,-h,0,'YXZ');eye.updateMatrixWorld()
  vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  this.yaw=h;this.prev.copy(eye.position);this.time=now
  const old=r.getRenderTarget(),sm=r.shadowMap.autoUpdate,material=scene.overrideMaterial
  U.xjLampActive.value=0;U.xjLampShadow.value=null
  // Leave decals, tree cards, weather, UI and the player's own dashboard out.
  scene.traverseVisible(o=>{
   if(o===env.playerCar||o===env.cabin||o===env.camera||o===env.guide||
     o.isLine||o.isPoints||o.isSprite||(o.isMesh&&(!o.castShadow||o.material?.transparent||o.material?.alphaTest>0||o.material===env.mats.road))){
    o.visible=false;hidden.push(o)
   }
  })
  try{
   r.shadowMap.autoUpdate=false;scene.overrideMaterial=this.depth
   r.setRenderTarget(target);r.clear();r.render(scene,eye)
   U.xjLampActive.value=1
  }finally{
   scene.overrideMaterial=material
   r.setRenderTarget(old);r.shadowMap.autoUpdate=sm
   U.xjLampShadow.value=target.depthTexture
   for(const o of hidden)o.visible=true
   hidden.length=0
  }
 }
}
