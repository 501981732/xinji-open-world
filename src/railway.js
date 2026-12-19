import * as T from 'three'
import {Kit,tint} from './mesh.js'
import {PI,ceil,cos,sin,floor,abs,min,max,sqrt,hypot,clamp,mix} from './math.js'
import {OLD,SOUTH} from './terminals.js'

const cold=0x293443,black=0x182029,grey=0x686f75,steel=0x979d9d
const blue=0x225690,green=0x2b513f,line=0xdcb751,white=0xdde1dc

// Join the ways at their original endpoints. Keep the two directions separate.
// Sidings beside the platforms are unlabelled in the source.
function trackLine(g,fast,reverse){
 const paths=new Map(),assigned=new Set(),key=q=>q.x+','+q.z
 const records=g.rails.filter(r=>r.name===(fast?'石济客专线':'石德线'))
 const vertex=(r,j)=>({x:r.p[j],z:r.p[j+1]})
 for(const r of records)for(let j of [0,r.p.length-2]){
  const a=vertex(r,j),k=key(a)
  if(!paths.has(k))paths.set(k,[])
  paths.get(k).push({r,j,...a})
 }
 const starts=[...paths.values()].filter(a=>a.length===1&&a[0].x<0).map(a=>a[0]).sort((a,b)=>a.z-b.z)
 let first=starts[+reverse],q=first
 const coords=[]
 if(!first)return []
 coords.push({x:q.x,z:q.z})
 while(q){
  const {r,j}=q
  assigned.add(r)
  for(let i=2;i<r.p.length;i+=2)coords.push(vertex(r,j===0?i:j-i))
  q=paths.get(key(coords.at(-1)))?.find(a=>!assigned.has(a.r))
 }
 if(!reverse){
  const station=fast?SOUTH:OLD
  const shared=fast?[-881.9,-57.7]:[-685.5,275]
  const i=coords.findIndex(q=>q.x===shared[0]),j=coords.findIndex(q=>q.x===shared[1])
  if(i>=0&&j>i){
   const branch=[],local=g.rails.filter(r=>!r.name)
   let left=coords[i]
   for(let n=0;n<5&&key(left)!==key(coords[j]);n++){
    const road=local.find(r=>key(vertex(r,0))===key(left)&&r.p.at(-2)>left.x&&r.p.at(-2)<=shared[1])
    if(!road)break
    for(let a=2;a<road.p.length;a+=2)branch.push(vertex(road,a))
    left=branch.at(-1)
   }
   if(key(left)===key(coords[j]))coords.splice(i+1,j-i,...branch)
  }
 }
 return reverse?coords.reverse():coords
}
export class Course{
 constructor(g,fast,reverse){
  this.g=g;this.fast=fast;this.reverse=reverse;this.level=fast?8.01:.429
  const coords=trackLine(g,fast,reverse)
  let total=0
  this.segments=[]
  for(let i=1;i<coords.length;i++){
   const a=coords[i-1],b=coords[i],len=hypot(b.x-a.x,b.z-a.z)
   if(!len)continue
   const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
   this.segments.push({a,b,dx,dz,len,s:total,h:Math.atan2(dx,-dz)})
   total+=len
  }
  this.len=total
  this.station=this.near(fast?SOUTH:OLD).s
 }
 near(p){
  let d=Infinity,s=0
  for(const a of this.segments){
   const u=clamp((p.x-a.a.x)*a.dx+(p.z-a.a.z)*a.dz,0,a.len)
   const D=(a.a.x+a.dx*u-p.x)**2+(a.a.z+a.dz*u-p.z)**2
   if(D<d){d=D;s=a.s+u}
  }
  return {d:sqrt(d),s}
 }
 at(s){
  const a=this.segments
  if(!a.length)return {x:0,z:0,y:0,h:0}
  let i=0,j=a.length
  while(i+1<j){let m=(i+j)>>1;if(a[m].s>s)j=m;else i=m}
  const q=a[i],d=s-q.s,x=q.a.x+q.dx*d,z=q.a.z+q.dz*d
  return {x,z,y:this.g.height(x,z)+this.level,h:q.h}
 }
}
// Cross sections are mirrored in x. Local -z is the leading end of each car.
function shell(b,rows,profile,color,accent){
 for(let j=0;j<rows.length-1;j++){
  const sample=(idx,i)=>{
   const [Z,w,y,h]=rows[idx],a=profile[i]
   return [a[0]*w,y+h*a[1],Z]
  }
  for(let i=0;i<profile.length;i++){
   const next=(i+1)%profile.length
   const shade=accent?.(j,i)??color
   b.quad(sample(j,i),sample(j,next),sample(j+1,next),sample(j+1,i),shade)
  }
 }
 for(let j of [0,rows.length-1]){
  const [z,w,y,h]=rows[j]
  const v=i=>[profile[i][0]*w,y+profile[i][1]*h,z]
  for(let i=2;i<profile.length;i++)b.tri(v(0),v(i-1),v(i),color)
 }
}
const halfBody=[[0,0],[.813,.025],[.968,.103],[1,.229],[1,.709],[.977,.82],[.922,.898],[.803,.96],[.651,.988],[.402,1],[0,1]]
const cross=halfBody.concat(halfBody.slice(1,-1).reverse().map(([x,y])=>[-x,y]))
function truck(m,z){
 m.box(0,.61,z,2.56,.59,3.02,black)
 for(let i of [-1,1]){
  let u=z+i*1.11
  m.tube(-1.12,.441,u,1.12,.441,u,.129,grey)
  for(const d of [-1,1]){
   m.tube(.68*d,.442,u,.91*d,.442,u,.444,0x3c4145,.443,13,true)
   m.tube(1.16*d,.44,u,1.37*d,.44,u,.194,grey,.191,8,true)
   m.box(1.205*d,.34,z, .22,.388,2.7,cold)
   m.pole(1.281*d,.56,u,.161,.34,0x494d4e,.16,7)
  }
 }
}
function connector(b,z){
 b.box(0,2.29,z,2.55,2.56,.87,0x151920)
 for(let i=-1;i<2;i++)b.box(0,2.37,z+i*.242,2.66,2.62,.11,0x30353a)
}
function collector(m,z){
 for(let s of [-1,1]){
  m.pole(s*.55,4.29,z,.127,.44,0x4b3632)
  m.tube(s*.55,4.67,z,s*.44,5.32,z+1.5,.075,grey)
  m.tube(s*.44,5.32,z+1.5,s*.64,6.31,z-.46,.053,cold)
 }
 for(let u of [-.31,.31])m.tube(-1.04,6.35,z-.44+u,1.04,6.35,z-.44+u,.042,cold)
}
export function buildCoach(env,fast,engine=false,tail=false,panto=false){
 const k=new Kit(env.mats),b=k.get('solid'),gl=k.get('glass'),lights=k.get('pane')
 const cab=engine||fast&&tail
 const w=fast?1.665:1.575,H=fast?4.1:4.32,lower=fast?.45:1
 const skin=fast?white:engine?0x344d68:green
 const length=fast?24.91:24.88,front=-length*.5,end=length*.5
 const ring=(z,w0=w,y=lower,h=H-lower)=>[z,w0,y,h]
 const rows=fast&&cab?[
  ring(front,.43,1.09,.64),ring(front+.38,1.024,.84,1.04),ring(front+1.21,1.377,.644,1.55),
  ring(front+2.67,1.539,.566,2.14),ring(front+3.35,1.58,.504,2.53),ring(front+4.64,1.612,.46,3.19),
  ring(front+5.72,1.637,.45,3.52),ring(front+7),ring(end)
 ]:engine?[ring(front,1.38,.81,2.79),ring(front+.73,w,.91,3.13),ring(front+2.08),ring(end)]:[ring(front),ring(end)]
 shell(b,rows,cross,skin,(j,i)=>{
  const top=i>=7&&i<13
  if(!fast&&top)return 0x70726f
  if(fast&&cab&&j>=4&&j<=5&&i>=6&&i<=13)return 0x173146
  if(fast&&cab&&j===6&&i>=7&&i<=12)return 0x23364b
  if(i===0||i===19)return fast?0x77818a:black
 })
 truck(b,-8.42);truck(b,8.42);b.box(0,.95,1.2,2.38,.48,13.36,black)
 if(!engine&&!tail)connector(b,end+.23)
 if(!cab)connector(b,front-.19)
 if(cab&&!tail)connector(b,end+.23)
 const stripe=fast?blue:engine?0xc9dce2:line
 const start=(fast&&cab)?front+6.988:engine?front+1.11:front+.03
 const wall=(z,h,d,c,side,x=w)=>b.box(side*(x+.018),h,z,.046,d[0],d[1],c)
 for(let s of [-1,1]){
  const z=(start+end)/2,L=end-start
  wall(z,fast?1.899:1.975,[fast?.179:.157,L],stripe,s)
  if(fast){
   wall(z,2.659,[1.04,L],0x1d313e,s)
   wall(z,1.74,[.054,L],0x2376bb,s)
   wall(z,.693,[.441,L],0xadb6bb,s,w*.93)
  }else wall(z,3.365,[.132,L],stripe,s)
  if(!engine||fast){
   const n=fast&&cab?7:10,first=start+(cab?1.41:2.8),span=end-2.81-first
   for(let i=0;i<n;i++){
    const u=first+span*i/(n-1)
    b.box(s*(w+.032),2.691,u,.045,1.072,1.63,fast?0x151e28:0x969986)
    const pane=(panto?i+1:i)%4===1?lights:gl
    pane.box(s*(w+.064),2.691,u,.053,.922,1.49,pane===lights?0x826c46:0x1d3440)
    if(!fast)b.box(s*(w+.093),2.82,u,.059,.057,1.51,0x8d907e)
   }
   for(let u of (cab?[end-1.13]:[front+1.19,end-1.13])){
    b.box(s*(w+.058),2.19,u,.062,2.59,1.22,black)
    b.box(s*(w+.096),2.19,u,.064,2.49,1.154,skin)
    gl.box(s*(w+.135),2.67,u,.061,.84,.787,0x1a3442)
    b.box(s*(w+.156),1.88,u+.394,.08,.073,.26,grey)
   }
  }else{
   for(let j=0;j<3;j++){
    const x=-5+j*5.13
    wall(x,2.76,[1.01,3.78],0x223443,s,w+.036)
    for(let u=0;u<8;u++)wall(x,2.38+u*.117,[.041,3.7],0x6c8090,s,w+.065)
   }
   wall(-9.67,2.83,[.91,1.52],0x202f38,s,w+.035)
  }
  if(cab&&fast){
   for(let j=0;j<rows.length-2;j++){
    const edge=(n,y)=>[s*(rows[n][1]+.011),1.353+sin(n*PI/14)*.55+y,rows[n][0]]
    b.quad(edge(j,0),edge(j+1,0),edge(j+1,.139),edge(j,.139),blue)
   }
   b.ellipsoid(s*.871,1.808,-11.95,.239,.141,.34,0x202a31,9,5)
   k.get('light').ellipsoid(s*.881,1.85,-12.052,.191,.088,.26,tail?0xd03020:0xfff9de,9,5)
  }
  if(engine&&!fast){
   gl.box(s*.646,2.96,front-.031,1.141,.969,.054,0x1a303d)
   b.box(s*.652,3.59,front,1.289,.117,.51,grey)
   k.get('light').ellipsoid(.95*s,1.71,front-.083,.196,.199,.12,0xffe6b1,8,5)
   b.box(0,1.27,front-.039,2.78,.199,.13,0xe3d68e)
  }
 }
 if(fast&&cab){
  b.box(0,1.2,front-.069,.69,.174,.123,0x8c9ca1)
  b.tube(-.516,3.98,front+5.68,.515,3.98,front+5.68,.032,black)
 }
 if(!fast||!cab)for(let j of [-1,1]){
  b.box(0,H+.143,j*6.68,1.957,.289,4.32,fast?0xa9b3bb:0x838783)
  b.box(0,H+.303,j*6.68,1.69,.076,2.71,0x666d71)
 }
 if(panto||engine&&!fast)collector(b,-.58)
 if(tail&&!fast){
  for(const s of [-1,1])k.get('light').box(s*1.17,2.23,end+.038,.24,.242,.103,0xe53523)
 }
 return k.make()
}

export class Train{
 constructor(env,g,fast,reverse=false){
  this.g=g;this.fast=fast;this.reverse=reverse;this.group=new T.Group()
  this.course=new Course(g,fast,reverse);this.coaches=[]
  this.cruise=fast?53:25.8;this.spacing=fast?25.35:25.38
  this.speed=this.cruise;this.timer=0;this.jump=true;this.hold=0
  this.last={x:Infinity,z:Infinity};this.gap=Infinity
  const coach=buildCoach(env,fast)
  for(let i=0;i<8;i++){
   const end=i===0||i===7
   const model=end||fast&&i===3?buildCoach(env,fast,i===0,i===7,i===3):coach.clone()
   this.group.add(model);this.coaches.push(model)
  }
  this.group.name=fast?'石济客专列车':'石德线旅客列车'
  this.stop=this.course.station+this.spacing*3.5
  env.scene.add(this.group)
 }
 position(s=this.distance){
  return this.course.at(s)
 }
 update(p,dt){
  const path=this.course
  if(!path.len)return
  const from=this.last
  if((this.timer-=dt)<=0||hypot(p.x-from.x,p.z-from.z)>435){
   const moved=hypot(p.x-from.x,p.z-from.z)>435
   const near=path.near(p)
   this.last={x:p.x,z:p.z}
   this.timer=.55;this.near=near
   if(moved||this.jump||abs(this.distance-near.s)>3350||this.distance>near.s+1650){
    this.speed=this.cruise;this.hold=0;this.docked=false
    if(!this.reverse&&abs(near.s-path.station)<265&&near.d<720){
     this.distance=this.stop;this.speed=0;this.hold=12.8
    }else{
     this.distance=near.s-(this.reverse?24:11)*this.speed
    }
    this.jump=false
   }
  }
  const closing=this.stop-this.distance
  if(this.hold>0){
   this.docked=true;this.hold-=dt;this.speed=0
  }else{
   const stopping=!this.reverse&&!this.docked&&closing>0
   const limit=stopping?min(this.cruise,max(.5,sqrt(1.8*closing))):this.cruise
   this.speed=clamp(limit,this.speed-dt*1.36,this.speed+dt*(this.fast?1.13:.87))
   this.distance+=dt*this.speed
   if(stopping&&this.distance>=this.stop){
    this.distance=this.stop;this.hold=13.62;this.docked=true;this.speed=0
   }
  }
  this.group.visible=this.near.d<1750&&abs(this.near.s-this.distance)<1900&&this.distance>=-200&&this.distance<path.len+231
  this.gap=Infinity
  if(!this.group.visible)return
  for(let j=0;j<8;j++){
   const o=this.coaches[j],s=this.distance-this.spacing*j
   o.visible=s>0&&s<path.len
   if(!o.visible)continue
   const a=path.at(s-9.18),b=path.at(s+9.18)
   const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=(a.y+b.y)*.5
   o.position.set(x,y,z)
   const h=Math.atan2(b.x-a.x,a.z-b.z),slope=Math.atan2(b.y-a.y,18.36)
   o.rotation.set(slope,-h,0,'YXZ')
   if(j===7&&this.fast)o.rotateY(PI)
   this.gap=min(this.gap,hypot(x-p.x,z-p.z))
  }
 }
}

