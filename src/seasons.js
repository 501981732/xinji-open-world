import * as T from 'three'
import {random} from './math.js'
import {canvas,tex} from './mesh.js'

// Keep each tree rooted in the same place. Levels of detail use the same
// palette keyed to the instance translation, including in the mirrors.
export const canopyColour=`
 if(!timber){
  vec3 leaf=vColor.rgb;
  if(xjAutumn>.5){
   float tone=smoothstep(.06,.87,xjTree);
   float tip=clamp(vColor.g*1.95,0.,1.);
   vec3 amber=mix(vec3(.194,.204,.064),vec3(.583,.325,.056),smoothstep(.0,.68,tone));
   amber=mix(amber,vec3(.429,.137,.042),smoothstep(.76,1.,tone)*.79);
   leaf=mix(leaf,amber,clamp(.48+tone*1.6+tip*.26,0.,1.))*(.393+tip*.74);
  }
  if(xjWinter>.5)leaf=mix(vec3(.116,.085,.069),vec3(.237,.193,.148),xjTree)*(.83+vColor.g);
  diffuseColor.rgb*=leaf;
 }else diffuseColor.rgb*=vColor.rgb;
`

// Each crown card has a bare twig arrangement in winter. Alpha-tested
// twigs are also used in the depth pass so they cast the right shadows.
export function twigs(){
 const r=random(1491741)
 return tex(canvas(2048,1024,c=>{
  c.lineCap='round'
  const tip=(x,y,a,length,w,depth,droop)=>{
   const X=x+Math.sin(a)*length,Y=y-Math.cos(a)*length
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo((x+X)*.5+length*(r()-.5)*.21,(y+Y)*.5+length*.06,X,Y)
   c.strokeStyle=r()<.3?'#beb39e':'#d5cdc2';c.lineWidth=w;c.stroke()
   if(!depth)return
   for(let j=0;j<3;j++){
    const t=j===0?1:.44+.46*r()
    const bend=j===0?(r()-.46)*.48:(j===1?1:-1)*(.32+.57*r())
    tip(x+t*(X-x),y+t*(Y-y),a*(droop?.95:.81)+bend,length*(j?.45+.23*r():.64+.19*r()),w*(j?.53:.74),depth-1,droop)
   }
  }
  for(let n=0;n<8;n++){
   c.save();c.translate((n%4)*512,(n>>2)*512)
   c.beginPath();c.rect(9,9,494,494);c.clip()
   const wide=n>=4,willow=n===2,k=willow?13:wide?9:6
   for(let j=0;j<k;j++){
    const a=(j/(k-1)-.5)
    if(willow)tip(254+a*157,34+r()*102,Math.PI+a*.86,89+54*r(),4.7,3,true)
    else tip(255+a*41,432+r()*40,a*2.47+(r()-.5)*.22,108+42*r(),wide?9.3:7.4,4,false)
   }
   c.restore()
  }
  c.fillStyle='#fff';c.fillRect(0,1016,8,8)
 }))
}

// A small repeatable flurry, evaluated in world coordinates. A moving
// camera flies through it. Nothing is attached to the windscreen.
export function flurry(U){
 const geo=new T.BufferGeometry(),r=random(520358),vertices=[]
 for(let i=0;i<11700;i++)vertices.push(r()*46,r()*26,r()*46,r())
 geo.setAttribute('flake',new T.Float32BufferAttribute(vertices,4))
 geo.setDrawRange(0,vertices.length/4)
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 flake;uniform float xjTime;varying float vis;
  void main(){
   float bias=flake.w,t=xjTime;
   vec3 q=flake.xyz+vec3(t*.57,-t*(1.34+bias*1.52),-.11*t);
   q.x+=sin(flake.z+t*(1.8+bias))*.28;
   q.z+=sin(flake.x+t*1.54)*.42+sin(flake.y+t*2.7)*.054;
   vec3 area=vec3(46.,26.,46.);
   vec3 p=mod(q-cameraPosition+.5*area,area)-.5*area;
   vec4 view=vec4(mat3(viewMatrix)*p,1.);
   float d=length(p);
   vis=(1.-smoothstep(13.,22.94,d))*smoothstep(.61,2.3,d)*(.53+.47*bias)*(1.-smoothstep(10.,13.,abs(p.y)));
   gl_Position=projectionMatrix*view;
   gl_PointSize=clamp((11.+bias*13.)*projectionMatrix[1][1]/max(1.,-view.z),1.1,16.);
  }`,
  fragmentShader:`uniform float xjSnow;uniform float xjNight;varying float vis;
  void main(){
   float r=length((gl_PointCoord-.5)*vec2(1.2,.97));
   float a=vis*(1.-smoothstep(.17,.49,r))*xjSnow;
   if(a<.04)discard;
   gl_FragColor=vec4(vec3(.94,.966,.997)*(1.-xjNight*.61),a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const obj=new T.Points(geo,m)
 obj.visible=false;obj.frustumCulled=false;obj.renderOrder=12
 return obj
}
export function falling(U){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
  vertexShader:`uniform float xjTime;
   varying vec3 hue;
   void main(){
    float seed=instanceMatrix[0].x*42.11+instanceMatrix[1].y*19.+instanceMatrix[3].x*.331;
    float phase=uv.x*31.+seed;
    float t=fract(xjTime*(.103+.044*uv.x)+phase);
    float a=t*6.28318;
    float s=smoothstep(.0,.955,t)*uv.y;
    float gust=sin(phase+1.92*xjTime);
    vec3 p=position;
    p.x+=s*.393+(.052*sin(phase+1.9*a)+gust*.086)*uv.y;
    p.z+=uv.y*(.08*sin(phase+4.*a)+.046*gust);
    p.y+=uv.y*max(.0,(1.-s)*.54+.025*sin(phase+3.*a)*sin(a));
    float spin=phase+uv.y*2.1*a,roll=uv.y*5.*a*smoothstep(0.,.2,1.-t);
    vec2 q=normal.xy;
    float cy=q.y*cos(roll);
    p.xz+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*vec2(q.x,cy);
    p.y+=q.y*sin(roll)+normal.z;
    hue=mix(vec3(.48,.097,.011),vec3(.957,.59,.083),fract(uv.x*29.42+seed))*(.65+abs(cos(roll))*.36+normal.z*398.);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform float xjNight;varying vec3 hue;
   void main(){
    gl_FragColor=vec4(hue*(1.-xjNight*.81),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 m.visible=false;m.userData.noCast=true
 return m
}


let flutterShape
function sheet(){
 if(flutterShape)return flutterShape
 const r=random(46309),pos=[],phase=[],verts=[],idx=[]
 const contour=[[-1.23,.013],[-.57,.067],[-.39,.48],[.106,.65],[1.19,-.01],[.13,-.46],[-.42,-.56],[-.61,-.011],[-1.23,-.04],[0,0]]
 for(let i=0;i<38;i++){
  const size=(.0041+r()*.0052),a=r()*6.283,air=i<7?1:0
  const d=.142+r()*.433,x=Math.cos(a)*d,z=Math.sin(a)*d,y=.009+r()*.006
  const t=r(),offset=pos.length/3
  for(let j=0;j<contour.length;j++){
   const [u,v]=contour[j]
   pos.push(x,y,z);phase.push(t,air)
   verts.push(size*u,size*v,j===9?.0011:.00002)
   if(j<9)idx.push(offset+9,offset+j,offset+(j+1)%9)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data,n] of [['position',pos,3],['uv',phase,2],['normal',verts,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
 g.setIndex(idx);g.boundingSphere=new T.Sphere(new T.Vector3(0,.3,0),1.19)
 flutterShape=g
 return g
}
const transform=new T.Object3D()
export function litter(k,group){
 const trees=[]
 for(const list of k.treeBatch.values())for(const t of list)if(t.level)trees.push(t)
 if(!trees.length)return
 const obj=new T.InstancedMesh(sheet(),k.mats.fall,trees.length)
 obj.name='晚秋 · 落叶';obj.matrixAutoUpdate=false
 let i=0
 for(const p of trees){
  transform.position.set(p.x,p.y,p.z);transform.rotation.y=p.a
  transform.scale.setScalar(Math.min(10,p.h));transform.updateMatrix()
  obj.setMatrixAt(i++,transform.matrix)
 }
 obj.computeBoundingSphere()
 const lod=new T.LOD(),ball=obj.boundingSphere
 lod.position.copy(ball.center);obj.position.copy(ball.center).negate();obj.updateMatrix()
 lod.addLevel(obj,0)
 lod.addLevel(new T.Group(),ball.radius+59,.05)
 group.add(lod)
}

