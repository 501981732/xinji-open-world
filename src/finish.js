import * as T from 'three'
import {clamp,max,min} from './math.js'

// Final camera pass. The world geometry, sun shadows and mirrors are drawn
// once in linear light. Reflections and the car's monitor never feed themselves.
const screen=`
 varying vec2 p;
 void main(){p=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
const surfaces=`
 varying vec2 p;
 uniform sampler2D zMap;
 uniform vec2 wh;
 uniform vec2 nearFar;
 uniform vec2 tangent;
 float metres(vec2 uv){
  float depth=texture2D(zMap,uv).x;
  float n=nearFar.x,f=nearFar.y;
  return n*f/max(.001,n+(1.-depth)*(f-n));
 }
 vec3 positionAt(vec2 uv,float z){
  return vec3((2.*uv-1.)*tangent,-1.)*z;
 }
 vec3 positionAt(vec2 uv){return positionAt(uv,metres(uv));}
 vec3 slope(vec2 p0,vec2 h,vec3 P){
  vec3 f=positionAt(p0+h)-P;
  vec3 b=P-positionAt(p0-h);
  return abs(f.z)<abs(b.z)?f:b;
 }
 float noisep(vec2 px){
  return fract(52.982*fract(dot(px,vec2(.06711056,.00583715))));
 }
`
const horizon=surfaces+`
 void main(){
  // Align depths to the centres of full resolution pixels. Pick the most
  // continuous tangent on each side so foreground edges stay clean.
  vec2 uv=(floor(p*wh)+.5)/wh;
  float z=metres(uv);
  if(z>125.){gl_FragColor=vec4(0.,min(z,256.),0.,1.);return;}
  vec3 P=positionAt(uv,z);
  vec3 dx=slope(uv,vec2(1./wh.x,0.),P),dy=slope(uv,vec2(0.,1./wh.y),P);
  vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,.000000001));
  float rng=noisep(gl_FragCoord.xy),phase=rng*6.2831853;
  vec2 dir=vec2(cos(phase),sin(phase));
  float R=min(4.75,.578+z*.048);
  float limit=clamp(R*wh.y*.5/(z*tangent.y),4.,64.);
  float radius=min(R,max(.18,limit*2.*z*tangent.y/wh.y));
  float occlusion=0.;
  // A golden-angle spiral in view space, with extra samples close to
  // the contact point. Neighbours are attenuated by metric separation.
  for(int i=0;i<14;i++){
   float w=(float(i)+.42+.51*rng)/14.;
   vec2 at=uv+(dir/wh)*(1.77+(limit-1.77)*w*w);
   at=(floor(at*wh)+.5)/wh;
   vec3 d=positionAt(at)-P;
   float d2=dot(d,d)+.0000004;
   float facing=dot(d,n)*inversesqrt(d2);
   float ao=max(0.,facing-.083)*max(0.,1.-d2/(radius*radius));
   occlusion+=ao;
   dir=mat2(-.73736887,.67549029,-.67549029,-.73736887)*dir;
  }
  float amount=clamp(occlusion*(2.21/14.),0.,.77)*(1.-smoothstep(59.,124.,z));
  gl_FragColor=vec4(amount,z,0.,1.);
 }
`
const lights=`
 varying vec2 p;
 uniform sampler2D radiance;
 uniform vec2 sourceStep;
 uniform float xjNight;
 vec3 spot(vec2 uv){
  vec3 c=max(texture2D(radiance,uv).rgb,vec3(0.));
  float peak=max(max(c.r,c.g),c.b);
  float k=mix(1.04,.51,xjNight);
  float gain=max(peak-k,0.)+.185*smoothstep(k*.56,k,peak);
  return c*(min(4.57,gain)/max(.04,peak));
 }
 void main(){
  vec2 d=sourceStep;
  gl_FragColor=vec4((spot(p+d)+spot(p-d)+spot(p+vec2(d.x,-d.y))+spot(p+vec2(-d.x,d.y)))*.25,1.);
 }
`
const lowpass=`
 varying vec2 p;
 uniform sampler2D previous;
 uniform vec2 sourceStep;
 void main(){
  vec2 d=sourceStep*1.14;
  vec3 c=texture2D(previous,p).rgb*.25;
  c+=(texture2D(previous,p+d).rgb+texture2D(previous,p-d).rgb+
      texture2D(previous,p+vec2(d.x,-d.y)).rgb+texture2D(previous,p+vec2(-d.x,d.y)).rgb)*.0625;
  c+=(texture2D(previous,p+vec2(d.x,0.)).rgb+texture2D(previous,p-vec2(d.x,0.)).rgb+
      texture2D(previous,p+vec2(0.,d.y)).rgb+texture2D(previous,p-vec2(0.,d.y)).rgb)*.125;
  gl_FragColor=vec4(c,1.);
 }
`
const compose=surfaces+`
 uniform sampler2D radiance;
 uniform sampler2D shadowField;
 uniform sampler2D bloom1;
 uniform sampler2D bloom2;
 uniform sampler2D bloom3;
 uniform sampler2D bloom4;
 uniform float xjNight;
 uniform float xjCloud;
 uniform float xjGold;
 uniform float xjWet;
 uniform vec4 controls;
 
 uniform vec3 sunPoint;
 vec2 visibility(vec2 q,float z,float weight){
  vec2 a=texture2D(shadowField,q).rg;
  float dz=(z-a.g)/max(.048,z*.029);
  float w=weight/(1.+dz*dz);
  return vec2(a.r*w,w);
 }
 float occlusion(float z){
  if(z>=125.)return 0.;
  vec2 dim=vec2(textureSize(shadowField,0)),d=1./dim;
  vec2 tc=p*dim-.5,cell=floor(tc),t=fract(tc),uv=(cell+.5)*d;
  vec2 sum=visibility(uv,z,(1.-t.x)*(1.-t.y)+.19);
  sum+=visibility(uv+vec2(d.x,0),z,t.x*(1.-t.y)+.19);
  sum+=visibility(uv+vec2(0,d.y),z,(1.-t.x)*t.y+.19);
  sum+=visibility(uv+d,z,t.x*t.y+.19);
  sum+=visibility(uv+vec2(2.*d.x,d.y),z,.33);
  sum+=visibility(uv+vec2(-d.x,0.),z,.33);
  sum+=visibility(uv+vec2(d.x,-d.y),z,.33);
  sum+=visibility(uv+vec2(0.,2.*d.y),z,.33);
  return sum.x/(.026+sum.y);
 }
 vec3 lightAt(sampler2D channel){
  vec2 s=.738/vec2(textureSize(channel,0));
  vec3 v=texture2D(channel,p+s).rgb+texture2D(channel,p-s).rgb;
  v+=texture2D(channel,p+vec2(s.x,-s.y)).rgb+texture2D(channel,p+vec2(-s.x,s.y)).rgb;
  return v*.25;
 }
 vec3 sunWash(vec2 uv){
  if(sunPoint.z<=0.)return vec3(0.);
  vec2 d=sunPoint.xy-uv;
  float r=length(d*tangent);
  if(r>.52)return vec3(0.);
  float ray=0.,j=noisep(gl_FragCoord.xy);
  for(int i=0;i<12;i++){
   float t=(float(i)+j)/12.;
   vec2 at=uv+d*(t*.963);
   float sky=smoothstep(.999988,1.,texture2D(zMap,at).x);
   ray+=sky*(1.-.58*t);
  }
  return vec3(1.,.726,.397)*ray*(.012+ xjGold*.018)*sunPoint.z*exp(-r*6.)*(1.-smoothstep(.295,.52,r));
 }
 void main(){
  float z=metres(p);
  vec3 scene=max(vec3(0.),texture2D(radiance,p).rgb);
  float occ=occlusion(z);
  vec3 base=scene*(1.-occ*vec3(1.038,.994,.921)*controls.x);
  vec3 bloom=lightAt(bloom1)*.343+lightAt(bloom2)*.263+lightAt(bloom3)*.219+lightAt(bloom4)*.175;
  base+=bloom*(.123+.158*xjNight+.071*xjWet)*controls.y;
  base+=sunWash(p)*controls.y;
  // Subtle split toning, kept in linear light. Preserve dark blue evenings,
  // white lettering and skin tones near the passenger window.
  float luma=dot(base,vec3(.218,.712,.07));
  float shade=1.-smoothstep(.042,.412,luma);
  float warm=xjGold*(1.-xjCloud)*(1.-xjNight);
  vec3 grade=mix(vec3(1.016,1.007,.997),vec3(.916,.99,1.071),shade);
  base*=mix(vec3(1.),grade,controls.z);
  base=mix(vec3(luma),base,mix(1.,.987-xjNight*.028,controls.z));
  base+=vec3(1.,.377,.163)*warm*smoothstep(.39,2.8,luma)*.024*controls.z;
  vec2 r=2.*p-1.;
  float vignette=smoothstep(.16,1.96,dot(r,r));
  base*=1.-(.221+.083*xjNight)*vignette*controls.z;
  gl_FragColor=vec4(max(vec3(0.),base),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float detail=controls.z*mix(.059,.029,xjNight);
  gl_FragColor.rgb=clamp(gl_FragColor.rgb*(1.+detail)-vec3(.303,.313,.313)*detail,0.,1.);
  gl_FragColor.rgb+=(noisep(gl_FragCoord.xy)-.5)/373.;
 }
`
const uniform=value=>({value})
function filter(code,uniforms,toneMapped=false){
 return new T.ShaderMaterial({vertexShader:screen,fragmentShader:code,uniforms,toneMapped,depthWrite:false,depthTest:false})
}
const rt=(options={})=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,...options})
function supportedSamples(r){
 const gl=r.getContext()
 if(!r.extensions.has('EXT_color_buffer_float'))return -1
 const color=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const depth=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)
 return [4,2].find(n=>color?.includes(n)&&depth?.includes(n))||0
}
export class Finish{
 constructor(env){
  this.env=env
  const r=env.renderer
  this.samples=supportedSamples(r)
  this.enabled=this.samples>=0
  this.size=new T.Vector2()
  this.controls=new T.Vector4(.949,1,1,0)
  this.sunPoint=new T.Vector3()
  this.failed=false
 }
 create(){
  const {env}=this,U=env.U
  this.eye=new T.OrthographicCamera(-1,1,1,-1,.1,3)
  this.eye.position.z=1
  this.world=rt({depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),depthBuffer:true,samples:this.samples})
  this.ao=rt({minFilter:T.NearestFilter,magFilter:T.NearestFilter,format:T.RGFormat})
  this.levels=[rt(),rt(),rt(),rt()]
  this.params={zMap:uniform(this.world.depthTexture),wh:uniform(this.size),nearFar:uniform(new T.Vector2()),tangent:uniform(new T.Vector2())}
  this.horizon=filter(horizon,this.params)
  const radiance=uniform(this.world.texture)
  this.light=filter(lights,{radiance,sourceStep:uniform(new T.Vector2()),xjNight:U.xjNight})
  this.down=this.levels.slice(0,-1).map(prev=>filter(lowpass,{previous:uniform(prev.texture),sourceStep:uniform(new T.Vector2())}))
  this.print=filter(compose,{...this.params,radiance,xjNight:U.xjNight,xjCloud:U.xjCloud,xjWet:U.xjWet,xjGold:U.xjGold,
   shadowField:uniform(this.ao.texture),controls:uniform(this.controls),sunPoint:uniform(this.sunPoint),
   ...Object.fromEntries(this.levels.map((q,i)=>['bloom'+(i+1),uniform(q.texture)]))},true)
  const triangle=new T.BufferGeometry()
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  this.surface=new T.Mesh(triangle,this.print)
  this.surface.frustumCulled=false
 }
 setup(width,height){
  const r=this.env.renderer,gl=r.getContext()
  this.world.setSize(width,height)
  this.ao.setSize(max(1,width>>1),max(1,height>>1))
  for(let i=0;i<this.levels.length;i++){
   const q=this.levels[i]
   q.setSize(max(1,width>>(2+i)),max(1,height>>(2+i)))
   const step=(i?this.down[i-1]:this.light).uniforms.sourceStep.value,prev=i?this.levels[i-1]:this.world
   step.set(1/prev.width,1/prev.height)
  }
  for(const q of [this.ao,...this.levels,this.world]){
   r.setRenderTarget(q)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){this.failed=true;break}
  }
  r.setRenderTarget(null)
 }
 trim(){
  if(!this.world)return
  // Release large attachments when switching to the direct, low-cost path.
  for(const target of [this.world,this.ao,...this.levels])target.setSize(1,1)
 }
 render(){
  const {env}=this,{renderer:r,camera:cam,scene}=env
  this.last=null
  if(!this.enabled||this.failed||env.quality==='low'){
   r.render(scene,cam);return
  }
  if(!this.world)this.create()
  const {world,params,eye,surface}=this
  const {x:w,y:h}=r.getDrawingBufferSize(this.size)
  if(world.width!==w||world.height!==h)this.setup(w,h)
  if(this.failed){r.render(scene,cam);return}
  const tan=1/cam.projectionMatrix.elements[5]
  params.nearFar.value.set(cam.near,cam.far)
  params.tangent.value.set(cam.aspect*tan,tan)
  const s=env.U.xjSun.value
  this.sunPoint.copy(s).transformDirection(cam.matrixWorldInverse)
  const depth=-this.sunPoint.z,sp=this.sunPoint
  sp.set(.5+.5*sp.x/(tan*cam.aspect*max(.01,depth)),.5+.5*sp.y/(tan*max(.01,depth)),0)
  const visible=min(sp.x,sp.y,1-sp.x,1-sp.y)
  if(depth>.21&&visible>0&&s.y>.034&&!env.inHall)sp.z=clamp(visible*11)*clamp(s.y*12)*(1-env.cloud)**2
  const pass=(target,mat)=>{
   surface.material=mat;r.setRenderTarget(target);r.render(surface,eye)
  }
  r.setRenderTarget(world)
  r.render(scene,cam)
  const info=r.info.render
  this.last={calls:info.calls,triangles:info.triangles}
  pass(this.ao,this.horizon)
  pass(this.levels[0],this.light)
  for(let i=1;i<4;i++)pass(this.levels[i],this.down[i-1])
  pass(null,this.print)
 }
}

