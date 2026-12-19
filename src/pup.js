import * as T from 'three'
import {clamp,sin,cos,smooth,atan2,TAU,PI,damp,mix,hypot,abs,max,min,random} from './math.js'
import {joints,Skin} from './body.js'
import {tint,blend} from './mesh.js'

// 乖乖 · a small poodle with a teddy trim. Local -Z is forward, in metres.
const sides=[-1,1],keys=['fl','fr','bl','br']
const apricot=0xa15e38,honey=0xcb8348,russet=0x77391f,wheat=0xd79558
const ink=0x321d17
const frac=t=>t-Math.floor(t)
const phaseOf=(s,i,run)=>s+(i<2?0:mix(.50,.62,run))+(i%2)*mix(.50,.146,run)
const thigh=[.131,.131,.144,.144],shin=[.13,.13,.131,.131]
function skeleton(d){
 const r=joints(d),bone=r.bone
 bone('chest',null,0,.275,0)
 bone('scruff','chest',0,.037,-.123)
 bone('head','scruff',0,.131,-.081)
 bone('jaw','head',0,-.037,-.053)
 bone('eyes','head',0,.009,0)
 bone('tongue','jaw',0,-.025,-.057)
 for(const s of sides)bone(s<0?'earL':'earR','head',s*.079,.049,.006)
 bone('wag','chest',0,.053,.162)
 bone('tail','wag',0,.034,.043)
 bone('tip','tail',0,.041,.017)
 for(let i=0;i<4;i++){
  const f=i<2,k=keys[i]
  bone(k+'Up','chest',sides[i%2]*(f?.054:.061),f?.007:.004,f?-.125:.122)
  bone(k+'Low',k+'Up',0,-thigh[i],0)
  bone(k+'Toe',k+'Low',0,-shin[i],0)
 }
 return r
}

// Waves follow rest-space coordinates, including across the poles of each
// patch. Only the pelt is displaced, so eyelids, tongue and collar stay smooth.
function curls(m,start,amount){
 const {p,n,c}=m
 for(let i=start;i<p.length;i+=3){
  const x=p[i]*103,y=p[i+1]*109,z=p[i+2]*106
  const a=sin(x+y*.52+1.34*cos(z*.91-y*.37)),b=cos(y+z*.69+sin(x+z*.27))
  const wave=.39*a*b+.31*sin(z-x*.67+.93*b)+.19*cos(x*.79-y*.68+z*.32+a)+
   .28*sin(1.67*x+1.13*z+b)*sin(1.89*y-.89*z+a)
  for(let j=i;j<i+3;j++){
   p[j]+=n[j]*wave*amount
   c[j]*=.965+.189*wave+.041*b
  }
 }
}
function fluff(m,x,y,z,w,h,d,c,n=22,r=14,a=.005,yaw=0){
 const start=m.p.length
 m.kind=1
 m.ellipsoid(x,y,z,w,h,d,c,n,r,yaw)
 curls(m,start,a)
 m.kind=0
}
// Densify the groomer's profile before adding irregular edges to the curls.
function trim(m,rows,c,n,steps,amount=.005){
 const start=m.p.length,points=[]
 for(let i=0;i<rows.length-1;i++){
  const a=rows[max(i-1,0)],b=rows[i],d=rows[i+1],e=rows[min(i+2,rows.length-1)]
  for(let j=0;j<steps;j++){
   const t=j/steps
   points.push(b.map((v,k)=>mix(v,d[k],smooth(t))+
    .5*t*(1-t)*((d[k]-a[k])*(1-t)-(e[k]-v)*t)))
  }
 }
 points.push(rows[rows.length-1])
 m.kind=1
 m.cloth(points,(i,j,x,z)=>c(i/(points.length-1),x,z),n)
 curls(m,start,amount)
 m.kind=0
}

function torso(m){
 m.on('chest')
 // Turn a loft onto its side for the tucked waist and deeper forechest.
 const start=m.p.length
 trim(m,[[-.203,.009,.016,.008],[-.178,.064,.077,.003],[-.134,.086,.103,.006],
  [-.073,.093,.102,.005],[.002,.085,.086,-.004],[.064,.078,.077,-.016],
  [.116,.082,.085,-.009],[.162,.075,.074,-.001],[.19,.043,.046,0],[.198,.005,.008,0]],
  (f,x,z)=>blend(apricot,honey,clamp(z*.40+.18)),48,5,0)
 for(let i=start;i<m.p.length;i+=3){
  const z=m.p[i+1]-.275
  m.p[i+1]=.275-m.p[i+2];m.p[i+2]=z
  const ny=m.n[i+1]
  m.n[i+1]=-m.n[i+2];m.n[i+2]=ny
 }
 curls(m,start,.0067)
 m.on('scruff','chest',(x,y)=>smooth((.05-y)*10))
 trim(m,[[-.127,.016,.016,.014],[-.081,.065,.063,.005],[-.023,.085,.083,-.013],
  [.039,.079,.083,-.046],[.095,.065,.067,-.073],[.13,.042,.045,-.081]],
  (f,x,z)=>blend(russet,apricot,clamp(-z*.25+.44)),42,6,.0072)
 // A thick ruff sits outside the V of the jumper.
 m.on('scruff','chest',(x,y)=>smooth((.06-y)*11))
 trim(m,[[-.105,.026,.026,-.047],[-.088,.071,.055,-.047],[-.063,.094,.063,-.046],
  [-.002,.087,.068,-.048],[.05,.076,.064,-.055],[.083,.056,.05,-.065]],
  (f,x,z)=>blend(0x68301b,0x9f5834,.8-.44*f-.16*z),42,5,.0093)
}

// A separate knitted shell shares the body and upper foreleg bones. The
// ribbed lime neckline dips over a cream bib between two rose-pink cuffs.
let jumper
function knit(r){
 if(jumper)return jumper
 const m=new Skin(r,{},true)
 const ivory=0xf3e7d0,pink=0xda3865,green=0x70d448,red=0x9e3e2c
 m.kind=3;m.on('chest')
 const start=m.p.length
 // z of section, width, centre height, half-height, slant and yarn colour.
 // Rotate the neckline into the back of the sweater and dip the front of
 // the V lower, keeping a wide patch of curls under the chin.
 const rows=[
  [-.131,.089,.018,.091,.074,green],[-.135,.1,.015,.092,.076,0x8bd553],
  [-.134,.102,.014,.094,.08,green],[-.132,.104,.012,.102,.08,0x73c942],
  [-.13,.106,.011,.105,.079,red],[-.128,.107,.009,.107,.077,0xbe4536],
  [-.126,.108,.008,.108,.076,ivory],[-.111,.109,.003,.118,.065,ivory],
  [-.092,.109,0,.12,.043,ivory],[-.067,.104,-.002,.117,.024,ivory],
  [-.036,.101,-.002,.109,.008,ivory],[.004,.097,.004,.096,.002,ivory],
  [.03,.094,.007,.092,0,ivory],[.056,.092,.013,.09,0,ivory],
  [.062,.094,.013,.091,0,0xe5688e],[.077,.096,.013,.093,0,pink],[.082,.092,.013,.088,0,pink]]
 const count=64
 m.cloth(rows.map(([z,w,c,h])=>[z,w,h]),i=>rows[i][5],count,1,(p,c,i,x,b)=>{
  const [z,,y,h,tilt]=rows[i]
  const hole=1-smooth(i/8)
  p[1]=z-b*tilt
  p[2]=-(y-b*h+.011*x*x*hole)
  if(i<6)p[0]+=x*.0012*sin(x*118+b*38)
 })
 // Leave the neck open instead of putting a fabric disk inside the collar.
 m.index.splice(0,3*(count-2))
 for(let i=start;i<m.p.length;i+=3){
  const z=m.p[i+1]-.275
  m.p[i+1]=.275-m.p[i+2];m.p[i+2]=z
 }
 for(const s of sides){
  m.on(s<0?'flUp':'frUp','chest',(x,y)=>.51*smooth((y+.092)*11))
  m.cloth([[-.108,.036,.044,-.004],[-.106,.046,.053,-.004],[-.101,.047,.055,-.004],
   [-.081,.051,.061,-.004],[-.076,.051,.062,-.004],[-.073,.05,.061,-.004],
   [-.058,.052,.063,-.004],[-.023,.055,.067,-.003],[.006,.053,.064,0],[.034,.045,.058,0],[.057,.024,.031,0]],
   i=>[0x8d1d41,0xb72850,pink,0xee577f,pink,ivory,ivory,0xffefd7,ivory,ivory,ivory][i],32)
 }
 return jumper=m.finish()
}

function face(m){
 m.on('head')
 const start=m.p.length
 // A single soft crown. Lower it just over the outer corners of the eyes.
 trim(m,[[-.097,.015,.017,-.026],[-.081,.06,.071,-.021],[-.051,.088,.092,-.016],
  [-.012,.098,.096,-.002],[.013,.1,.096,.003],[.031,.105,.104,0],
  [.053,.113,.113,-.002],[.084,.104,.107,.002],[.111,.083,.089,.006],
  [.13,.048,.056,.009],[.137,.004,.004,.009]],
  ()=>honey,76,5,.008)
 for(let i=start;i<m.p.length;i+=3){
  const x=m.p[i]-m.v.x,y=m.p[i+1]-m.v.y,z=m.p[i+2]-m.v.z
  const rim=smooth((.052-y)*42)*smooth((y+.029)*26)*smooth(-z*15)
  const dip=hypot((abs(x)-.04)/.048,(y-.01)/.046)
  const eye=smooth(1-dip)*smooth(-z*17)
  const cap=smooth((y-.009+.009*sin(x*75+z*66)+.06*x)/.086)
  const side=smooth((abs(x)-.055)*28)*(1-cap)
  const color=blend(blend(apricot,russet,.64*side),wheat,cap*.945)
  const base=blend(color,0x492413,clamp(eye*1.151+rim*.143))
  m.p[i+2]+=.014*eye
  m.p[i+1]-=smooth((y-.018)*50)*smooth((.094-y)*24)*smooth(-z*14)*(.001+.052*abs(x)+.003*cos(82*x))
  for(let j=0;j<3;j++)m.c[i+j]=base[j]*(.94+.08*sin(187*x+78*y)+.057*sin(256*z+154*y))
 }
 for(const s of sides){
  m.on('eyes')
  m.ellipsoid(s*.04,0,-.08,.0195,.016,.013,0x55301c,24,14,-s*.39)
  m.ellipsoid(s*.04,-.0014,-.082,.0165,.0128,.0101,0x79574a,24,14,-s*.34)
  m.kind=2
  m.ellipsoid(s*.04,.0004,-.084,.0156,.0136,.0123,0x211412,26,15,-s*.33)
  m.ellipsoid(s*.04,-.0012,-.087,.0135,.0123,.0104,0x301e19,24,14,-s*.3)
  m.ellipsoid(s*.04,.0002,-.089,.0114,.0112,.0094,0x150f12,22,14,-s*.24)
  m.kind=0
  m.ellipsoid(s*.04-.002,.005,-.0976,.0025,.0016,.0011,0xb9c5c7,10,6)
  m.ellipsoid(s*.04-.0047,.0031,-.0974,.0013,.0021,.0011,0x8e9ba4,8,5)
  m.tube(s*.023,.007,-.092,s*.04,.013,-.09,.0016,ink,.0023,8)
  m.tube(s*.04,.013,-.09,s*.056,.006,-.084,.0023,ink,.0016,8)
 }
 m.on('head')
 // The short bridge blends into the curls around the mouth.
 const cheeks=m.p.length
 trim(m,[[-.081,.018,.015,-.102],[-.071,.05,.027,-.107],[-.055,.069,.044,-.106],
  [-.027,.067,.041,-.102],[-.014,.055,.036,-.096],[.002,.023,.023,-.093],
  [.021,.012,.014,-.087],[.028,.005,.004,-.085]],()=>apricot,54,5,.005)
 for(let i=cheeks;i<m.p.length;i+=3){
  const x=m.p[i]-m.v.x,y=m.p[i+1]-m.v.y,z=m.p[i+2]-m.v.z
  const lip=smooth((-.046-y)*30)
  const light=smooth((abs(x)-.008)*39)*smooth((.008-y)*29)*(1-lip)
  const base=blend(0x974d2c,0xb06b40,light)
  const shade=1-.46*lip-.26*smooth((.022-abs(x))/.021)*smooth((-y-.019)*26)
  m.p[i+2]-=.005*smooth((-z-.097)*18)*smooth(abs(x)*50)
  for(let j=0;j<3;j++)m.c[i+j]=base[j]*shade*(.93+.12*sin(x*332+y*126)+.073*cos(y*176-z*154))
 }
 m.ellipsoid(0,-.073,-.107,.041,.0058,.025,0x47241a,22,10)
 m.kind=2
 m.cloth([[-.056,.006,.004,-.15],[-.052,.013,.013,-.151],[-.043,.017,.016,-.151],
  [-.036,.018,.015,-.151],[-.031,.015,.012,-.15],[-.028,.009,.009,-.15]],
  i=>[0x311914,0x42271f,0x5e392e,0x774e40,0x87594c,0x865449][i],28,.91)
 for(const s of sides){
  m.ellipsoid(s*.0088,-.042,-.164,.0046,.005,.0022,0x1a1111,14,9)
  m.tube(s*.0065,-.045,-.166,s*.005,-.05,-.163,.0016,ink,.0009,8)
 }
 m.kind=0
 m.tube(0,-.053,-.155,0,-.069,-.14,.0016,0x542a1c,.0012,8)
 for(const s of sides){
  m.tube(0,-.067,-.142,s*.023,-.067,-.142,.0015,0x4b2118,.0022,8)
  m.tube(s*.023,-.067,-.142,s*.039,-.066,-.132,.0023,0x442018,.0011,8)
 }
 m.on('jaw')
 fluff(m,0,-.046,-.053,.056,.021,.034,0x8e4e2c,30,15,.0048)
 m.ellipsoid(0,-.035,-.053,.037,.006,.032,0x3e201f,20,10)
 m.on('tongue')
 m.ellipsoid(0,-.002,-.008,.017,.006,.027,0xd87973,19,10)
 m.ellipsoid(0,-.005,-.028,.015,.006,.013,0xe39188,18,9)
 m.tube(0,.004,-.003,0,.002,-.027,.0012,0xa44b4e,.0006,6)
 for(const s of sides){
  m.on(s<0?'earL':'earR','head',(x,y)=>.60*smooth((y+.039)*15))
  trim(m,[[-.17,.006,.01,.002,.88,s*.036],[-.157,.03,.039,.004,.94,s*.038],
   [-.124,.043,.058,.008,1,s*.036],[-.068,.04,.062,.002,1,s*.034],
   [-.029,.039,.061,-.002,1,s*.025],[.008,.035,.05,.002,1,s*.011],
   [.024,.006,.009,.004,1,0]],(t,x,z)=>blend(russet,honey,clamp(.053+.481*t+.092*x*s-.064*z)),42,6,.011)
 }
}

function paws(m){
 for(let i=0;i<4;i++){
  const k=keys[i],front=i<2,A=thigh[i],B=shin[i]
  const w=front?.041:.049,z=front?-.003:.006
  m.on(k+'Up','chest',(x,y)=>.51*smooth((y+.092)*11))
  trim(m,[[-A-.023,.014,.017,0],[-A,.028,.034,0],[-A*.62,w*.93,w*1.19,z],
   [-A*.18,w,w*1.26,z],[.026,w*.86,w,z],[.049,.012,.013,z]],
   (t,x,z)=>blend(apricot,honey,clamp(.43-.37*t-z*.13)),24,4)
  m.on(k+'Low',k+'Up',(x,y)=>.55*smooth((y+.048)*16))
  trim(m,[[-B-.007,.015,.018,-.003],[-B+.021,.035,.039,-.002],[-B*.49,.032,.035,front?.001:.011],
    [-.017,.03,.036,.002],[.013,.029,.033,0],[.036,.011,.012,0]],
    (t,x,z)=>blend(0xb36d40,apricot,.22+t*.54),22,4,.004)
  m.on(k+'Toe')
  fluff(m,0,-.002,-.011,.033,.03,.044,0xaa6438,18,12,.0035)
  for(let j=-1;j<=1;j++)fluff(m,j*.017,-.011,-.035+.006*abs(j),.014,.019,.025,0xb16c3b,12,9,.002)
 }
 m.on('wag')
 m.tube(0,0,-.012,0,.037,.046,.023,apricot,.019,12)
 m.on('tail','wag',(x,y)=>.65*smooth((.016-y)*27))
 m.tube(0,-.007,-.007,0,.04,.019,.016,apricot,.019,12)
 m.on('tip')
 fluff(m,0,.006,.004,.05,.055,.05,honey,32,20,.008)
}
// Model small curved locks as tapered strips, growing down the ears, out
// along the muzzle and away from the eyes. Their roots copy the underlying
// skin weights, which also keeps the curls from swimming during a turn.
function locks(m){
 const pick=random(34718),v=new T.Vector3(),n=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3()
 const count=m.p.length/3,j=m.joints.lookup
 for(let i=0;i<count;i++){
  if(m.uv[i*2]!==-1)continue
  const bone=m.ids[i*4],ear=bone===j.earL||bone===j.earR,face=bone===j.head||bone===j.jaw
  if(pick()>(ear?.351:face?.273:.104))continue
  v.fromArray(m.p,i*3);n.fromArray(m.n,i*3).normalize()
  const {x,y,z}=v,side=x<0?-1:1
  if(y<.049)continue
  const brow=face&&z<-.251&&y>.456,muzzle=face&&z<-.271&&y<.446
  const curl=ear?.028:brow?.016:muzzle?.011:face?.015:.009
  const angle=TAU*pick()
  u.set(cos(angle)*.59,-.87,sin(angle)*.58)
  if(ear){u.x*=.26;u.z*=.45}
  if(brow){u.x+=.63*side;u.z-=.45}
  if(muzzle)u.x+=.51*side
  u.addScaledVector(n,-u.dot(n)).normalize();w.crossVectors(n,u)
  const first=m.p.length/3,size=curl*(.69+pick()*.66),steps=ear?7:face?4:3
  const shade=.896+.205*pick(),offset=TAU*pick(),width=.058+pick()*.089
  const row=(p,s)=>{
   const a=offset+p*(ear?5.34:4.2),along=(p-.15)*size,across=(sin(a)*.12+s*width*(1-p*p))*size
   const lift=(.214-.32*(1-smooth(p*3))+.112*sin(p*6.4))*size
   const brightness=shade*(.861+.248*p+.089*cos(a)+.058*s)
   for(let t=0;t<3;t++){
    m.p.push(m.p[i*3+t]+u.getComponent(t)*along+w.getComponent(t)*across+n.getComponent(t)*lift)
    m.n.push(n.getComponent(t)*.96+w.getComponent(t)*s*.23)
    m.c.push(m.c[i*3+t]*brightness)
   }
   m.uv.push(-4-p,s)
   for(let t=i*4;t<i*4+4;t++){m.ids.push(m.ids[t]);m.weights.push(m.weights[t])}
  }
  for(let h=0;h<steps;h++){
   row(h/steps,-1);row(h/steps,1)
   const k=first+h*2
   if(h)m.index.push(k-2,k,k-1,k-1,k,k+1)
  }
  const end=first+2*steps
  row(1,0);m.index.push(end-2,end,end-1)
 }
 return count
}

let shared
function geometry(r){
 if(shared)return shared
 const m=new Skin(r,{},true)
 torso(m);face(m);paws(m)
 const count=locks(m),g=m.finish()
 g.attributes.normal.array.set(m.n.slice(count*3),count*3)
 return shared=g
}

// Analytic two-bone reach in the sagittal plane. The forelegs bend in
// the opposite direction from the hindlegs. The toe pad stays level.
function solve(a,b,u,v,sign){
 const y=clamp(hypot(u,v),abs(a-b)+.001,a+b-.00007)
 const angle=Math.acos(clamp((y*y-a*a-b*b)/(2*a*b),-1,1))*sign
 const thrust=atan2(u,v)-atan2(b*sin(angle),a+b*cos(angle))
 return [thrust,angle]
}

export class Pup{
 constructor(fiber){
  const r=skeleton(this)
  this.mesh=new T.SkinnedMesh(geometry(r),fiber)
  this.mesh.add(this.chest)
  this.mesh.bind(new T.Skeleton(r.bones))
  this.mesh.castShadow=this.mesh.receiveShadow=true
  this.sweater=new T.SkinnedMesh(knit(r),fiber)
  this.sweater.bind(this.mesh.skeleton,this.mesh.bindMatrix)
  this.sweater.castShadow=this.sweater.receiveShadow=true
  this.mesh.add(this.sweater)
  this.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.278,0),.66)
  this.sweater.boundingSphere=this.mesh.boundingSphere
  this.muzzle=new T.Object3D()
  this.muzzle.position.set(0,-.095,-.156)
  this.head.add(this.muzzle)
  this.phase=0;this.gait=0;this.seat=0;this.clock=0;this.sniff=0;this.run=0
  this.yaw=0;this.look=0;this.low=0;this.wagTime=0;this.lean=0;this.pant=0
  this.pose(0,{speed:0})
 }
 pose(dt,d){
  const t=this.clock+=dt,v=abs(d.speed)
  const a=this.gait=damp(this.gait,clamp(v*1.71),14,dt)
  const r=this.run=damp(this.run,smooth(clamp((v-2.35)/2.48)),10,dt)
  const wait=this.seat=damp(this.seat,(1-a)*(d.sit?1:0),6.5,dt)
  const sniff=this.sniff=damp(this.sniff,d.sniff?1:0,9,dt)
  this.low=damp(this.low,d.low?1:0,15,dt)
  this.yaw=damp(this.yaw,clamp(d.look||0,-1.04,1.04),10,dt)
  this.look=damp(this.look,d.uplift||0,8,dt)
  const length=mix(.446+min(v,3)*.151,1.062+min(v,9)*.124,r)
  const contact=min(mix(.66,.28,r),.254/length)
  const s=this.phase=frac(this.phase+dt*v/length)
  const bob=mix(cos(s*TAU*2),cos(s*TAU+.31)*2,r)*a
  const breeze=.0025*sin(t*3.8)
  const low=max(sniff,this.low)
  const lean=this.lean=damp(this.lean,d.pat?1:0,6.4,dt)
  const angle=wait*.66+.075*a*r*sin(s*TAU)-low*.32
  const height=.275+.009*bob+breeze-.093*wait-.02*low
  this.chest.position.set(.006*a*sin(s*TAU),height,.006*a*r*sin(s*TAU))
  this.chest.rotation.set(angle,.055*sin(s*TAU)*a,-.022*sin(s*TAU)*a,'YXZ')
  this.scruff.rotation.set(-.46*wait+.04*bob-1.066*low,-this.yaw*.38+.07*sniff*sin(t*8),0,'YXZ')
  const tilt=(.045+.081*wait)*sin(t*2.01)+.128*lean+(d.greet||0)*.094
  this.head.rotation.set(-.113*wait+.098*lean+.036*sin(t*3.58)+this.look*.83+.177*low+.049*bob,
   -.62*this.yaw,tilt,'YXZ')
  this.pant=damp(this.pant,d.carry?0:clamp((v-1.66)*.52),d.carry?28:a?6:1.2,dt)
  this.jaw.rotation.x=d.carry?-.694:-.007-this.pant*(.365+.09*sin(t*8.6))
  this.tongue.position.z=-.049-.051*this.pant
  this.tongue.scale.setScalar(d.carry?.02:.18+.82*this.pant)
  const blink=smooth((.04-abs(frac(t*.237)-.37))*38)
  this.eyes.scale.y=.863-.813*max(blink,lean*smooth((d.stroke||0)*2.6)*smooth((1.48-(d.stroke||0))*2.1)*.88)
  // The soft ears lift on the flight phase and trail behind on landing.
  for(const s of sides){
   const ear=s<0?this.earL:this.earR
   const lift=.076*sin(t*4+s*.35)+.098*bob+.244*r+.131*lean
   ear.rotation.set(-.066-.294*r+.135*a*sin(s*TAU*.1+this.phase*TAU)-.075*lean,0,
    s*(.047+lift)-.29*tilt)
  }
  const happy=d.happy||d.pat
  this.wagTime+=dt*(happy?18:8+a*4)
  this.wag.rotation.set(-.16+.69*r+.131*bob-.32*wait,(happy?.94:.46)*sin(this.wagTime),0,'YXZ')
  this.tail.rotation.x=.123+.27*r+.14*cos(this.wagTime*.52)
  this.tail.rotation.y=.26*sin(this.wagTime-.57)
  this.tip.rotation.x=.19*r+.136*bob
  for(let i=0;i<4;i++){
   const f=i<2,k=keys[i],upper=this[k+'Up']
   const {z,y}=upper.position
   const zJoint=cos(angle)*z+sin(angle)*y
   const yJoint=height+cos(angle)*y-sin(angle)*z
   const t=frac(phaseOf(s,i,r))
   const flight=t>contact?(t-contact)/(1-contact):0
   const roll=t<=contact?t/contact:1-smooth(flight)
   const arc=sin(flight*PI)
   const plant=mix(f?-.142:.11,zJoint,clamp(a+low))
   const zToe=plant+clamp(length*contact,.18,.294)*(roll-.5)*a-(f?.04:.056)*wait
   const grip=yJoint-(.032+.061*a*arc+.041*r*arc+(d.feet?.[i]||0))
   const [hip,knee]=solve(thigh[i],shin[i],zJoint-zToe,grip,f?1:-1)
   upper.rotation.x=hip-angle
   this[k+'Low'].rotation.x=knee
   this[k+'Toe'].rotation.x=-hip-knee-.49*arc*a
  }
 }
}
