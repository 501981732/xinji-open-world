import * as T from 'three'
import {PI,abs} from './math.js'

// Project the actual lamp footprints in the loaded city into a small local
// irradiance map. A moving car, person and pavement sample the same light
// instead of adding white circles on top of each other on the road.
export const streetCode=`
 uniform vec4 xjDistrict;
 uniform sampler2D xjIllumination;
 vec3 xjLightField(vec3 p){
  if(xjDistrict.w<.001)return vec3(0.);
  vec2 dv=(p.xz-xjDistrict.xy)*vec2(.0025,-.0025);
  float edge=max(abs(dv.x),abs(dv.y));
  if(edge>.5)return vec3(0.);
  float fade=(1.-smoothstep(.372,.5,edge))*(1.-smoothstep(3.54,11.,abs(p.y-xjDistrict.z)));
  vec3 c=texture2D(xjIllumination,dv+.5).rgb;
  return c/(.37+c*.96)*fade*xjDistrict.w;
 }
 vec3 xjStreetLight(vec3 p,vec3 pigment){
  return xjLightField(p)*(pigment*.71+vec3(.026));
 }
`
export class StreetLights{
 constructor(env){
  this.env=env
  this.origin=new T.Vector4()
  this.scene=new T.Scene()
  this.cache=new WeakMap()
  this.target=new T.WebGLRenderTarget(448,448,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  this.eye=new T.OrthographicCamera(-200,200,200,-200,.1,380)
  this.eye.rotation.x=-PI/2
  this.mat=new T.MeshBasicMaterial({map:env.mats.pool.map,side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.46,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,toneMapped:false})
  this.mat.forceSinglePass=true
  Object.assign(env.U,{xjDistrict:{value:this.origin},xjIllumination:{value:this.target.texture}})
  this.time=-1e8
  this.color=new T.Color()
 }
 draw(){
  const {env,scene,target,eye,origin,cache,mat}=this
  const {p,renderer:r}=env
  if(!p||env.night<.013||env.survey||env.inHall||env.quality==='low'||env.camera.position.y-p.y>88){
   origin.w=0;return
  }
  const now=performance.now()
  if(origin.w>0&&now-this.time<460&&abs(p.x-origin.x)<64&&abs(p.z-origin.y)<64&&abs(p.y-origin.z)<2.3){
   origin.w=env.night;return
  }
  this.time=now
  origin.set(p.x,p.z,p.y,env.night)
  eye.position.set(p.x,p.y+180,p.z)
  scene.clear()
  env.scene.traverseVisible(o=>{
   if(o.material!==env.mats.pool)return
   let copy=cache.get(o)
   if(!copy){
    copy=new T.Mesh(o.geometry,mat);copy.matrixAutoUpdate=false
    cache.set(o,copy)
   }
   o.updateWorldMatrix(true,false);copy.matrix.copy(o.matrixWorld);copy.matrixWorldNeedsUpdate=true
   scene.add(copy)
  })
  const old=r.getRenderTarget(),alpha=r.getClearAlpha()
  r.getClearColor(this.color)
  try{
   r.setRenderTarget(target);r.setClearColor(0,0)
   r.clear();r.render(scene,eye)
  }finally{
   r.setRenderTarget(old);r.setClearColor(this.color,alpha)
  }
 }
}
