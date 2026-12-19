import * as T from 'three'
import {clamp,sin,cos,smooth,atan2,TAU,PI,damp,mix,hypot,abs,max,min} from './math.js'
import {joints,Skin} from './body.js'
import {tint,blend} from './mesh.js'

// Xiaomai. Local -Z points towards the nose. Lengths are in metres.
const sides=[-1,1],keys=['fl','fr','bl','br']
const red=0xd78039,dark=0x9a4822,cream=0xffebce,white=0xfff8e9,peach=0xdb8365,black=0x201b19
const coat=(a,b,t,l=1)=>tint(blend(a,b,clamp(t)),l)
const frac=t=>t-Math.floor(t)
const phaseOf=(s,i,run)=>s+(i<2?0:mix(.50,.62,run))+(i%2)*mix(.50,.146,run)
function skeleton(d){
 const r=joints(d),bone=r.bone
 bone('chest',null,0,.431,0)
 bone('scruff','chest',0,.052,-.205)
 bone('head','scruff',0,.146,-.139)
 bone('jaw','head',0,-.033,-.047)
 bone('eyes','head',0,.01,0)
 for(let s of sides)bone(s<0?'earL':'earR','head',s*.061,.063,.008)
 bone('wag','chest',0,.058,.239)
 bone('tail','wag',0,.099,.145)
 bone('tip','tail',0,.153,.024)
 for(let i=0;i<4;i++){
  const f=i<2,k=keys[i]
  bone(k+'Up','chest',sides[i%2]*(f?.084:.086),f?.012:.004,f?-.197:.199)
  bone(k+'Low',k+'Up',0,f?-.203:-.222,0)
  bone(k+'Toe',k+'Low',0,f?-.201:-.203,0)
 }
 return r
}

// Vary the rib cage, waist and haunches independently along the spine.
function torso(m){
 const rows=[[-.306,.039,.023,.038],[-.289,.025,.086,.103],[-.232,.004,.123,.151],
  [-.153,-.009,.137,.168],[-.08,-.008,.137,.165],[.01,.001,.127,.138],
  [.084,.014,.118,.124],[.139,.011,.121,.123],[.204,-.002,.133,.136],
  [.256,-.005,.127,.119],[.293,.005,.084,.079],[.304,.021,.018,.028]]
 m.on('chest')
 const n=24,base=m.p.length/3
 for(let i=0;i<rows.length;i++){
  const [z,y,w,h]=rows[i]
  for(let j=0;j<n;j++){
   const a=j*TAU/n,dx=sin(a),dy=cos(a)
   const tan=coat(red,0xb35f2d,(dy-.4)*1.41,.943+.089*dy)
   const c=coat(tan,cream,(-dy-.39)*2.8-(z+.01)*1.12+.06*sin(13*a))
   const k=base+i*n+j,next=base+i*n+(j+1)%n
   m.vertex([w*dx,y+h*dy,z],[dx,dy,0],c)
   if(i)m.index.push(k-n,k,next,k-n,next,next-n)
   if(!i&&j>1)m.index.push(base,k-1,k)
   if(i===rows.length-1&&j>1)m.index.push(k-j,k,k-1)
  }
 }
 // Back and bib blend into the neck rather than using a separate ball.
 m.on('scruff','chest',(x,y)=>smooth(clamp((.06-y)*10)))
 m.cloth([[-.186,.038,.034,.005,.86],[-.129,.088,.072,.002,.93],
  [-.053,.126,.123,-.007],[.015,.128,.134,-.024],[.07,.12,.122,-.055],
  [.103,.107,.113,-.09],[.155,.091,.094,-.113],[.19,.064,.052,-.13]],
  (i,j,x,z)=>coat(0xcb6d31,cream,(-z-.18)*2.7+(3-i)*.15),22)
 // Short teal collar with a leather tag and brass rivet.
 m.on('scruff')
 m.cloth([[.060,.119,.122,-.058],[.066,.123,.127,-.063],[.091,.117,.125,-.082],[.096,.111,.121,-.086]],
  i=>i===0||i===3?0x174341:0x097572,24,1,(p,c,i,x,z)=>{p[1]+=.038*z})
 m.ellipsoid(.016,.029,-.19,.011,.012,.006,0xeabc61)
 m.ellipsoid(.018,.006,-.189,.021,.024,.006,0xd39842)
 m.ellipsoid(.018,.007,-.193,.016,.019,.003,0xf4c163)
 for(const s of sides)m.tube(s*.088,.096,.022,s*.089,.097,.002,.007,0xe3bc70,.007,9)
}

function face(m){
 m.on('head')
 m.cloth([[-.106,.045,.047,-.018],[-.083,.084,.083,-.024],[-.049,.12,.107,-.009],
  [-.01,.127,.113,-.004],[.036,.114,.112,.001],[.074,.101,.097,.009],
  [.098,.075,.079,.009],[.112,.038,.041,.007],[.116,.002,.002,.007]],
  (i,j,x,z)=>coat(red,cream,(3-i)*.66+(.23-z)*.22+.12*cos(j*1.8)),24,.94)
 for(const s of sides){
  // Cheek whiskers, lower eyelid, eyebrow, iris, dark pupil and catchlight.
  m.on('head')
  m.ellipsoid(s*.064,-.034,-.041,.057,.053,.070,0xffdeb3,18,12)
  for(let i=0;i<3;i++)m.tube(s*.086,-.016-i*.013,-.038,s*(.137-i*.003),-.030-i*.017,-.005,.024,tint(cream,1-.03*i),.001,7)
  m.ellipsoid(s*.057,.041,-.084,.021,.009,.008,0xf6b874,14,7,-s*.44)
  m.on('eyes')
  m.ellipsoid(s*.057,-.001,-.093,.0235,.0198,.016,0x65331d,14,9)
  m.ellipsoid(s*.057,-.001,-.097,.0195,.0179,.0164,0x24170f,14,10)
  m.ellipsoid(s*.056,-.003,-.103,.0157,.0165,.0116,0x492813,14,10)
  m.ellipsoid(s*.054,0,-.108,.0125,.0143,.0083,0x100e10,12,9)
  m.ellipsoid(s*.049,.007,-.115,.005,.005,.0036,white,9,6)
 }
 m.on('head')
 // Tapering bridge of the snout and a soft cream blaze.
 m.cloth([[-.067,.035,.046,-.135],[-.049,.062,.073,-.122],[-.017,.058,.062,-.124],
   [.017,.034,.032,-.097],[.062,.009,.018,-.082]],(i,j,x,z)=>coat(0xe39952,cream,1.2-i*.21-z*.39),16)
 m.ellipsoid(0,-.059,-.145,.060,.018,.051,black,14,8)
 for(const s of sides){
  m.ellipsoid(s*.029,-.036,-.157,.037,.031,.047,0xffecd3,15,9)
  for(let i=0;i<3;i++)m.ellipsoid(s*(.035+.009*i),-.036-.008*(i%2),-.199+i*.004,.0019,.002,.0017,0x835c45,6,4)
 }
 m.ellipsoid(0,-.015,-.196,.036,.023,.024,0x242020,16,9)
 m.ellipsoid(0,-.003,-.205,.024,.009,.014,0x39312f,14,6)
 for(const s of sides)m.ellipsoid(s*.018,-.018,-.214,.008,.005,.006,0x090809,8,5)
 m.on('jaw')
 m.ellipsoid(0,-.046,-.078,.05,.022,.067,cream,14,8)
 m.ellipsoid(0,-.033,-.082,.049,.014,.066,0x461c17,14,7)
 m.ellipsoid(0,-.025,-.115,.031,.013,.046,0xde6968,14,8)
 m.ellipsoid(0,-.033,-.146,.027,.011,.021,0xe87a78,14,7)
 for(const s of sides){
  m.on(s<0?'earL':'earR')
  m.cloth([[-.029,.048,.042,0,1,0],[.025,.05,.035,.003,1,s*.008],
    [.064,.036,.026,.001,1,s*.022],[.10,.021,.016,-.004,1,s*.027],
    [.125,.006,.005,-.008,.95,s*.035],[.126,.002,.003,-.008,.95,s*.035]],
    (i,j,x,z)=>coat(i<2?red:dark,i<2?peach:0x8d4130,(-z-.52)*4),16,.9)
  // Fur along the inner edge.
  m.tube(-s*.033,.014,-.023,s*.03,.119,-.012,.012,0xe49b58,.005,9)
  m.tube(s*.054,.006,-.021,s*.038,.119,-.012,.009,0xc16d38,.004,8)
 }
}

function paws(m){
 for(let i=0;i<4;i++){
  const k=keys[i],front=i<2,A=front?.203:.222,B=front?.201:.203
  m.on(k+'Up','chest',(x,y)=>.56*smooth(clamp((y+.12)*7)))
  const q=front?.062:.078,back=front?-.004:.008
  m.cloth([[-A-.038,q*.32,.028,0,.94],[-A,q*.55,.042,0,.96],
   [-A*.72,q*.74,q*.91,back],[-A*.45,q*.966,q*1.23,back],
   [-A*.08,q,q*1.26,back],[.052,q*.79,q,back],[.081,.025,.026,back]],
   (j,u,x,z)=>coat(red,cream,front?(-z*.73+(3-j)*.243):z*.39-.06+(3-j)*.19),14)
  m.on(k+'Low',k+'Up',(x,y)=>.56*smooth(clamp((y+.04)*15)))
  m.cloth([[-B-.007,.023,.025],[-B+.025,.024,.026],
    [-.137,.023,.025,front?.001:.016],[-.105,.026,.027,front?.001:.016],
    [-.066,.029,.036,.004],[-.021,.036,.042,0],[.022,.027,.024,0]],
    j=>coat(cream,red,(j-1)*.188),13)
  m.on(k+'Toe')
  m.ellipsoid(0,-.008,-.011,.036,.041,.047,cream,12,8)
  for(let j=-1;j<=1;j++){
   m.ellipsoid(j*.022,-.03,-.041+.006*abs(j),.018,.02,.034,0xffefd6,11,6)
   m.ellipsoid(j*.022,-.038,-.069+.005*abs(j),.006,.006,.009,0x715448,7,4)
  }
 }
 plume(m)
}

function plume(m){
 const curve=[
  [-.011,-.009,.033],[.008,.029,.037],[.026,.069,.04],[.054,.105,.044],
  [.084,.137,.048],[.117,.16,.052],[.149,.17,.054],[.188,.176,.056],
  [.221,.174,.055],[.248,.167,.051],[.274,.152,.05],[.293,.13,.047],
  [.307,.103,.042],[.317,.069,.032],[.322,.036,.018],[.325,.019,.003]]
 const n=18,base=m.p.length/3
 for(let i=0;i<curve.length;i++){
  const [y,z,r]=curve[i],next=curve[min(i+1,curve.length-1)],last=curve[max(i-1,0)]
  const dy=next[0]-last[0],dz=next[1]-last[1],len=hypot(dy,dz)
  if(i<7)m.on('wag','tail',()=>smooth((i-2)/4))
  else m.on('tail','tip',()=>smooth((i-7)/5))
  for(let j=0;j<n;j++){
   const u=j*TAU/n,a=sin(u),b=cos(u)
   const c=coat(red,cream,(i-8)*.39-.27*b,smooth(1-.16*b))
   m.vertex([a*r,y+b*r*dz/len-(i<7?0:.099),z-b*r*dy/len-(i<7?0:.145)],[a,b*dz/len,-b*dy/len],c)
   const k=base+i*n+j,v=base+i*n+(j+1)%n
   if(i)m.index.push(k-n,k,v,k-n,v,v-n)
  }
 }
}

let shared
function geometry(r){
 if(shared)return shared
 const m=new Skin(r,{},true)
 torso(m);face(m);paws(m)
 return shared=m.finish()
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
  this.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.43,0),.92)
  this.muzzle=new T.Object3D()
  this.muzzle.position.set(0,-.081,-.193)
  this.head.add(this.muzzle)
  this.phase=0;this.gait=0;this.seat=0;this.clock=0;this.sniff=0;this.run=0
  this.yaw=0;this.look=0;this.low=0;this.wagTime=0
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
  const length=mix(.71+min(v,3)*.198,1.46+min(v,9)*.142,r)
  const contact=min(mix(.66,.28,r),.397/length)
  const s=this.phase=frac(this.phase+dt*v/length)
  const bob=mix(cos(s*TAU*2),cos(s*TAU+.31)*2,r)*a
  const breeze=.003*sin(t*3.8)
  const low=max(sniff,this.low)
  const angle=wait*.645+.068*a*r*sin(s*TAU)-low*.30
  const height=.429+.012*bob+breeze-.137*wait-.049*low
  this.chest.position.set(.009*a*sin(s*TAU),height,.009*a*r*sin(s*TAU))
  this.chest.rotation.set(angle,.055*sin(s*TAU)*a,-.02*sin(s*TAU)*a,'YXZ')
  this.scruff.rotation.set(-.43*wait+.03*bob-1.087*low,-this.yaw*.38+.04*sniff*sin(t*8),0,'YXZ')
  this.head.rotation.set(-.124*wait+.037*sin(t*3.58)+this.look*.69+.202*low+.054*bob,
   -.62*this.yaw,.075*sin(t*2.31)+.119*wait*sin(2*t),'YXZ')
  this.jaw.rotation.x=d.carry?-.49:-.218-.084*a-.063*sin(t*7.3)
  this.eyes.scale.y=1-.91*max(smooth((.062-abs(frac(t*.237)-.37))*23),d.pat?.84:0)
  this.earL.rotation.z=.035+.068*sin(t*4)+.111*bob+(d.pat?.72:0)
  this.earR.rotation.z=-.036+.068*sin(t*4+.53)-.093*bob-(d.pat?.72:0)
  this.earL.rotation.x=this.earR.rotation.x=bob*.163+.06*sin(t*7.5)+(d.pat?.53:0)
  const happy=d.happy||d.pat
  this.wagTime+=dt*(happy?20:9+a*5)
  this.wag.rotation.set(-.12+.84*r+.08*bob-.2*wait,(happy?.89:.36)*sin(this.wagTime),0,'YXZ')
  this.tail.rotation.x=.14+.36*r+.17*cos(this.wagTime*.52)
  this.tail.rotation.y=.161*sin(this.wagTime-.55)
  this.tip.rotation.x=.184*r+.114*bob
  for(let i=0;i<4;i++){
   const f=i<2,k=keys[i],upper=this[k+'Up']
   const {z,y}=upper.position
   const zJoint=cos(angle)*z+sin(angle)*y
   const yJoint=height+cos(angle)*y-sin(angle)*z
   const t=frac(phaseOf(s,i,r))
   const flight=t>contact?(t-contact)/(1-contact):0
   const roll=t<=contact?t/contact:1-smooth(flight)
   const arc=sin(flight*PI)
   const plant=mix(f?-.22:.181,zJoint,clamp(a+low))
   const zToe=plant+clamp(length*contact,.28,.459)*(roll-.5)*a-(f?.059:.081)*wait
   const grip=yJoint-(.049+.096*a*arc+.062*r*arc+(d.feet?.[i]||0))
   const [hip,knee]=solve(f?.203:.222,f?.201:.203,zJoint-zToe,grip,f?1:-1)
   upper.rotation.x=hip-angle
   this[k+'Low'].rotation.x=knee
   this[k+'Toe'].rotation.x=-hip-knee-.49*arc*a
  }
 }
}
