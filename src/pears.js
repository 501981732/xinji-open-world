import * as T from 'three'
import {Kit,arc,tint,lineShape,col} from './mesh.js'
import {PEARS,hasPear} from './grabber.js'
import {PI,TAU,cos,sin,abs,max,clamp} from './math.js'

const ink=0x3a2440,rose=0xfa6d68,cream=0xfff4cd,white=0xfff9ed,stem=0x80502c
const cache=new WeakMap()
const ball=(m,x,y,z,r,c,rx=1,ry=1,rz=1,n=12)=>m.ellipsoid(x,y,z,rx*r,ry*r,rz*r,c,n,Math.ceil(n*.65))
function sprig(m,detail,x,y,z,a,r,c){
 const pt=(t,s,v=0)=>[x+r*(cos(a)*t-sin(a)*s),y+r*(sin(a)*t+cos(a)*s),z+r*(v+.29*sin(t*PI))]
 for(let j=0;j<8;j++){
  const a=j/8,b=(j+1)/8
  for(let s of [-1,1])m.quad(pt(a,0,.08),pt(b,0,.08),pt(b,s*.286*sin(b*PI)),pt(a,s*.286*sin(a*PI)),s<0?tint(c,.766):c)
  detail.tube(...pt(a,0,.086),...pt(b,0,.086),.0014,0xc0dc77,.00125,5)
 }
}
function star(m,x,y,z,r,c){
 const pt=i=>[x+r*(i%2?.48:1)*cos(PI*.5+i*PI/5),y+r*(i%2?.48:1)*sin(PI*.5+i*PI/5),z]
 for(let i=0;i<10;i++){
  m.tri(pt(i),pt(i+1),[x,y,z+.007],tint(c,i%2?.97:1.12))
  m.tube(...pt(i),...pt(i+1),.00193,c)
 }
}
function toy(mats,i){
 const {color:c,trim:t,style}=PEARS[i]
 const k=new Kit(mats),m=k.get('plush'),d=k.get('plushEye')
 // A rounded, tapered body with two-tone stitched feet, seed-like eyes and
 // a profile continuous through the shoulders. Sole rests at local y = 0.
 const ripple=(a,b,h)=>1+.011*sin(a*6+.056)*cos(b)*h
 const at=(a,b)=>{
  const s=sin(b),radius=.1014*cos(b)*(1-.275*s+.057*cos(3.62*b+.7))*ripple(a,b,1)
  return [radius*sin(a),.134+.116*s,radius*.877*cos(a)]
 }
 const surface=col(c),n=28,r=18
 for(let j=0;j<=r;j++){
  const b=(j/r-.5)*PI
  for(let t=0;t<n;t++){
   const a=t*TAU/n
   const [x,y,z]=at(a,b),dy=sin(b)+.223*cos(b)
   const illum=.747+.167*sin(b)+.102*cos(a+.52)*cos(b)+.075*sin(PI*j/r)
   m.vertex([x,y,z],[sin(a)*cos(b),dy,cos(a)*cos(b)],tint(surface,illum),t/n,j/r)
   if(j){const v=(j-1)*n+t,u=(j-1)*n+(t+1)%n;m.index.push(v,u,u+n,v,u+n,v+n)}
  }
 }
 for(const s of [-1,1]){
  const x=s*.039
  ball(m,s*.051,.027,.046,.029,style==='pilot'?t:cream,1.076,.887,1.32)
  ball(m,s*.052,.026,.073,.018,tint(t,1.09),1.071,.893,.61,10)
  m.ellipsoid(s*.099,.093,.037,.023,.037,.026,tint(c,1.012),12,8,-s*.44)
  ball(m,s*.105,.075,.049,.014,cream,1,1,.9)
  // Face appliqué and embroidery.
  const z=.087
  ball(m,x,.135,z,.0123,ink,.916,1.236,.629,14)
  ball(d,x-.0025,.141,z+.0068,.00373,white,.848,.986,.563,9)
  ball(d,x+.0039,.13,z+.0063,.00168,white)
  ball(m,s*.059,.112,.083,.0119,rose,1.27,.588,.543)
  lineShape(m,[[s*.023,.166,.0805],[s*.03,.17,.077],[s*.038,.171,.074]],.00192,ink,6)
 }
 for(const s of [-1,1]){
  const pt=j=>[s*.013*j,.1174-.0068*sin(j*PI),.0984-.00146*j*j]
  for(let a=0;a<7;a++)m.tube(...pt(a/7),...pt((a+1)/7),.00242,ink,.00254,6)
 }
 if(i===1||i===4){
  for(let j=0;j<24;j++){
   const pt=t=>[.089*cos(t),.078+.0047*cos(t*2),.09*sin(t)]
   m.tube(...pt(TAU*j/24),...pt(TAU*(j+1)/24),.009,t,.009,8)
  }
  m.ellipsoid(.036,.058,.091,.014,.029,.009,t)
  ball(m,.041,.034,.091,.012,cream)
 }
 m.tube(0,.238,0,.013,.278,-.005,.0089,stem,.0062,9,true)
 sprig(m,d,.007,.265,0,2.769,.079,0x51a35a)
 if(style==='sprout')sprig(m,d,.01,.26,-.005,.792,.066,0x82ac38)
 if(style==='leaf')sprig(m,d,.006,.262,-.001,.177,.048,0x7bba53)
 if(style==='flower'||style==='scarf'){
  const x=-.063,y=.204
  for(let r=0;r<5;r++){
   const a=TAU*r/5
   ball(m,x+.0165*cos(a),y+.0165*sin(a),.045,.0126,white)
  }
  ball(m,x,y,.058,.0124,0xffbb21)
 }
 if(style==='star'){
  star(m,.059,.203,.047,.033,t)
  star(d,-.05,.192,.057,.013,0xfff6be)
 }
 if(style==='pilot'){
  for(const s of [-1,1]){
   const x=s*.034
   ball(m,x,.199,.049,.025,0x24314a,1.16,.928,.552)
   ball(m,x,.199,.055,.022,0x396886,1.13,.866,.579)
   arc(d,x,.199,.065,.026,.021,.0029,0xffde83,0,TAU,16)
   d.tube(x-.01,.202,.069,x,.212,.069,.0022,white)
   m.tube(x,.199,.039,s*.071,.194,-.014,.0064,t)
  }
  m.tube(-.008,.197,.064,.008,.197,.064,.0045,t)
 }
 const obj=k.make(null,false,false)
 obj.name=PEARS[i].name+' · 梨宝'
 obj.traverse(o=>o.userData.shared=true)
 return obj
}
export function pearModel(mats,i){
 if(!cache.has(mats))cache.set(mats,[])
 const prototypes=cache.get(mats)
 const original=prototypes[i]??(prototypes[i]=toy(mats,i))
 return original.clone()
}
export function pearMaterials(m,paint,basic,diffuse,U){
 m.plush=paint(diffuse(),'plush-thread',U,{varying:'varying vec3 xjPlush;',move:'xjPlush=position;',light:`
    vec2 grain=vec2(xjPlush.x+xjPlush.z*.87,xjPlush.y+xjPlush.z*.63)*3301.;
    float weave=xjHash(floor(grain))-.5;
    float hairs=xjHash(floor(gl_FragCoord.xy))-.5;
    float top=dot(normal,normalize(vec3(-.43,.81,.54)));
    float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.69);
    float fill=.543+max(-.32,top)*.37;
    outgoingLight=outgoingLight*.297+diffuseColor.rgb*fill*(1.+.093*weave+.069*hairs)+rim*.076;
  `})
 m.plushEye=basic({toneMapped:false})
}
export class Charm{
 constructor(parent,mats,x,y,z){
  this.root=new T.Group()
  this.root.position.set(x,y,z);this.root.visible=false
  this.mats=mats;this.last=-1
  const k=new Kit(mats),s=k.get('alloy')
  s.tube(0,.002,0,0,-.069,0,.00089,0x746450,.00115,6)
  for(let j=0;j<4;j++)ball(s,0,-.037-.006*j,0,.00263,j%2?0xf2d598:0xae7e35)
  arc(s,0,-.067,0,.0068,.0069,.00095,0xe8c181,0,TAU,12)
  this.root.add(k.make(null,false,false))
  this.yaw=0;this.lean=0;this.v=0;this.vz=0;this.clock=0;this.speed=0
  parent.add(this.root)
 }
 update(data,p,time){
  const id=data?.item
  this.root.visible=!!(data&&hasPear(data,id))
  if(!this.root.visible)return
  if(this.last!==id){
   this.last=id
   this.toy?.removeFromParent()
   const t=this.toy=pearModel(this.mats,id)
   this.root.add(t)
   t.scale.setScalar(.242);t.position.set(0,-.1346,0)
   t.traverse(o=>{o.renderOrder=14;o.frustumCulled=false})
  }
  const dt=clamp(time-this.clock,0,.061)
  const acceleration=time-this.clock<.098?clamp((p.speed-this.speed)/max(.002,dt),-22,18):0
  this.clock=time;this.speed=p.speed
  const side=clamp(-p.steer*abs(p.speed)*.031,-.49,.49)
  const pitch=clamp(acceleration*.0127,-.32,.32)
  const a=34*dt
  this.v+=a*(side-this.yaw)-dt*4.21*this.v
  this.vz+=a*(pitch-this.lean)-dt*4.997*this.vz
  this.yaw=clamp(this.yaw+dt*this.v,-.53,.53)
  this.lean=clamp(this.lean+dt*this.vz,-.38,.38)
  this.root.rotation.set(this.lean,-.247+.13*this.v+.037*sin(time*1.2),this.yaw+.007*sin(time*1.9),'ZXY')
 }
}
