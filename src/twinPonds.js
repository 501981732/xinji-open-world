import {PI,TAU,abs,atan2,hypot,cos,sin,max,mix,round,random} from './math.js'
import {tint} from './mesh.js'
import {bench,bush} from './flora.js'
import {conform} from './xinzhong.js'
import {fountain} from './fountains.js'
import {eave} from './temple.js'
import {bayWidth,baySpan,bayRise,pathY,waterY,rim,pavingRing,pondRing} from './pondSite.js'

const shore=0xbdbab2,white=0xe8e5db,sides=[-1,1],gray=0x807f74,red=0xa23723
const wh=bayWidth/2
const point=(x,z,h=pathY)=>[x,h,z]

function post(m,x,z,y,a){
 m.box(x,y+.54,z,.151,1.08,.151,white,a)
 m.box(x,y+.162,z,.204,.278,.204,0xcccbbf,a)
 m.box(x,y+1.023,z,.193,.052,.193,white,a)
 m.pole(x,y+1.076,z,.079,.102,white,.041,6)
}
function fence(p,x,z,u,v,base,top,end=false){
 const {m}=p,a=atan2(v-z,u-x),l=hypot(u-x,v-z),n=max(1,round(l/2.19))
 const pt=(t,y)=>point(mix(x,u,t),mix(z,v,t),mix(base,top,t)+y)
 p.wall((x+u)*.5,(z+v)*.5,l+.05,.18,max(base,top)+1.18,a)
 for(let i=0;i<n;i++){
  const t=i/n,T=(i+1)/n
  post(m,mix(x,u,t),mix(z,v,t),mix(base,top,t),a)
  for(const h of [.246,.802]){
   m.tube(...pt(t,h),...pt(T,h),.063,white,.064,6)
  }
  for(let j=1;j<5;j++){
   const s=(i+j/5)/n
   m.box(mix(x,u,s),mix(base,top,s)+.48,mix(z,v,s),.071,.57,.088,white,a)
  }
 }
 if(end)post(m,u,v,top,a)
}
function pool(p){
 const {k,m}=p,randomize=random(1471)
 const pavement={rings:[pavingRing,pondRing],x:0,z:0,co:1,si:0}
 k.get('paving').footprint(pavement,pathY,0xffc7b8,.263)
 k.get('water').poly(pondRing,waterY,0xcad087,.127)
 const toe=(a,j,y=-2.386)=>[a[2]+(a[0]-a[2])*j,y,a[3]+(a[1]-a[3])*j]
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length],[x,z]=a,[u,v]=b
  const len=hypot(x-u,z-v),dir=atan2(v-z,u-x)
  // Cast concrete slope, submerged apron and expansion joints.
  const bank=0xd0ccc2,c=tint(bank,.88+randomize()*.172)
  m.quad(toe(a,0),toe(b,0),toe(b,.233,-1.803),toe(a,.233,-1.803),0x746c4e,undefined,0xb3ad99)
  m.quad(toe(a,.233,-1.803),toe(b,.233,-1.803),point(u,v),point(x,z),0xb9b6a8,undefined,c)
  const count=max(1,round(len/1.55))
  for(let j=0;j<count;j++){
   const t=j/count,q=[0,1,2,3].map(e=>mix(a[e],b[e],t))
   m.tube(...toe(q,0),...toe(q,1,pathY+.004),.0198,gray,.0147,4)
  }
  m.box((x+u)*.5,.173,(z+v)*.5,len+.032,.197,.3,0xd1cbbd,dir)
  if(x*u<0&&abs(x)===wh)continue
  fence(p,x,z,u,v,pathY+.074,pathY+.074,abs(u)===wh)
  if([6,10,19,32,44,49].includes(i)){
   const mid=a.map((q,j)=>mix(q,b[j],.417))
   m.tube(...toe(mid,.954,.09),...toe(mid,.619,-.332),.192,gray,.192,14,true)
   m.tube(...toe(mid,.613,-.332),...toe(mid,.608,-.333),.14,0x302d2b,.144,14,true)
  }
 }
 // A small, low plume above a single head in each pool.
 for(const x of [-18.9,17.3]){
  m.pole(x,waterY-.031,0,.274,.217,0x474f4e,.1,9)
  fountain(p,x,0,.103,11,1.53,waterY+.018,2.35)
  for(let j=0;j<2;j++){
   const w=2.274+.132*j
   for(let i=0;i<31;i++){
    const a=TAU*i/31
    m.tube(x+cos(a)*w,waterY+.027,sin(a)*w,x+cos(a+.138)*w,waterY+.023,sin(a+.138)*w,.015,0xa2b9ae,.008,3)
   }
  }
 }
}
function bridge(p){
 const {k,m}=p,n=32
 const under=v=>.118-2.507*(v/5.71)**2
 for(let j=0;j<n;j++){
  const v=(j/n-.5)*baySpan,b=((j+1)/n-.5)*baySpan
  const l=bayRise(v),h=bayRise(b)
  k.get('paving').quad([-wh,h,b],[wh,h,b],[wh,l,v],[-wh,l,v],0xeadfc8,[0,0,.93,.091])
  m.quad([-wh,under(v),v],[wh,under(v),v],[wh,under(b),b],[-wh,under(b),b],gray)
  for(const s of sides){
   const x=s*wh,U=s>0?b:v,V=s>0?v:b
   m.quad([x,under(U),U],[x,under(V),V],[x,bayRise(V),V],[x,bayRise(U),U],shore,undefined,0xe2e0d5)
   m.tube(x,under(v),v,x,under(b),b,.098,0xd3d0c3,.098,7)
   m.tube(x,l-.03,v,x,h-.03,b,.092,white,.092,7)
   if(j%4===0){
    const u=v+baySpan/8
    fence(p,x,v,x,u,l+.027,bayRise(u)+.027,j===n-4)
   }
  }
  m.tube(-wh+.082,l+.002,v,wh-.082,l+.002,v,.008,0xa09b86,.008,3)
 }
}
function pavilion(p,s){
 const {m,k,light}=p,z=9.58*s
 // Open centre passage to the bridge; seating faces the ponds.
 for(const j of sides){
  for(const u of [-3.58,-2.33,2.33,3.58]){
   const v=z+1.49*j
   m.pole(u,.13,v,.175,.32,shore,.168,7)
   m.pole(u,.45,v,.126,2.68,red,.125,12)
   m.pole(u,2.873,v,.178,.125,0x713728,.185,7)
   for(const y of [.492,2.75])m.pole(u,y,v,.133,.05,0xf2bf65,.134,9)
   p.wall(u,v,.271,.273,3.33)
   m.box(u,3.11,v,.484,.23,.493,0x7a3d2e)
  }
  m.box(0,3.192,z+j*1.49,7.9,.27,.256,red)
  m.box(0,3.06,z+j*1.49,7.88,.028,.269,0xedbb65)
  m.box(3.58*j,3.21,z,.251,.33,3.75,red)
  bench(k,2.914*j,.152,z,PI*.5*j)
  p.wall(2.914*j,z,.519,1.851,1.1)
  for(const i of sides){
   const x=3.98*j,v=z+i*1.72
   m.pole(x,2.721,v,.028,.614,0x633b26)
   m.ellipsoid(x,2.561,v,.164,.233,.159,0xc53323,9,7)
   m.pole(x,2.277,v,.04,.087,0xf7ac4b,.116)
  }
 }
 m.box(0,3.319,z,7.86,.123,3.78,0x663123)
 for(let i=-8;i<=8;i++)m.box(.471*i,3.237,z,.117,.128,3.62,0x743823)
 light.box(0,3.082,z,1.268,.063,.141,0xffd89c)
 k.get('glow').face(0,2.113,z,2.48,2.38,0,0xff8833)
 eave(p,0,z,8.98,4.52,3.61,1.013,2.57,0,false,true)
}


function paintedWall(p){
 const {m}=p,x=-13.6,z=-12.61,w=17.9
 m.box(x,1.543,z,w,3.08,.18,0xb9afa0)
 m.box(x,3.095,z,w+.27,.138,.31,0x57616a)
 m.face(x,.116,z+.11,w-.14,2.908,0,0xe4dfbe,undefined,0x39a2d9)
 m.face(x,.116,z+.113,w-.14,.829,0,0x2795a4,undefined,0x7acecc)
 p.wall(x,z,w,.18,3.14)
 const r=random(45678)
 for(let j=0;j<3;j++){
  const y=u=>1.79-.28*j+.32*cos(u+j)+.188*sin(u*2.34+j*2)
  for(let i=0;i<144;i++){
   const a=x-8.87+i*17.74/144,b=x-8.87+(i+1)*17.74/144,Z=z+.12+.007*j
   m.quad([a,.937,Z],[b,.937,Z],[b,y(b),Z],[a,y(a),Z],[0xb6d5bd,0x75a99b,0x54985b][j])
  }
 }
 for(let i=0;i<33;i++){
  const u=x-7.51+15.06*r(),y=.28+.551*r()
  m.face(u,y,z+.145,.099+.87*r(),.017,0,0xdaf1dd)
 }
 for(const u of [x-7.43,x+3.91,x+7.05]){
  const Z=z+.18
  m.tube(u,.62,Z,u+.34,2.143,Z,.093,0x433e31,.041)
  for(let i=-8;i<=8;i++){
   const a=u+.31+i*.114,h=2.627-abs(i)*.089
   m.tube(u+.34,2.143,Z,a,h,Z,.035,0x453d2f,.019,3)
   m.tube(a,h,Z,a-.087,h-.37-.622*r(),Z,.091,0x527729,.013,4)
  }
 }
 for(let i=0;i<8;i++){
  const u=x-5.28+7*r(),y=2.148+.616*r()
  for(const s of sides)m.tube(u,y,z+.139,u+.141*s,y+.077,z+.139,.015,0x233c44,.003,3)
 }
}
function planting(p){
 const {m,k,light}=p,r=random(2138)
 const bed=(u,v,w,d)=>{
  m.box(u,.129,v,w,.132,d,0xad9078)
  k.get('park').flat(u,.204,v,w-.175,d-.165,0,0xaebb71,[0,0,.14*w,.13*d])
 }
 for(const s of sides){
  bed(19.79*s,14.866,30.38,2.32)
  for(let i=0;i<33;i++){
   const u=(5.14+i*.916)*s
   bush(k,u,.153,15.55+.11*r(),.863,.389+.325*r())
   if(i%3===0)bush(k,u,.153,14.24,.837,.641)
   if(i%8===6){
    p.tree(u,14.597,3.1+1.37*r(),i%2,2)
    p.wall(u,14.597,.194,.228,1.76)
   }
  }
  for(const u of [6.41,19.2,32.6]){
   const x=u*s,z=13.9
   m.pole(x,.186,z,.22,.48,gray,.137)
   m.pole(x,.336,z,.065,3.347,0x524d41,.047)
   light.box(x,3.878,z,.246,.634,.249,0xffce71)
   for(const j of sides)for(const a of sides)m.box(x+.124*j,3.878,z+.124*a,.024,.74,.024,0x473525)
   m.box(x,4.241,z,.468,.09,.468,0xc5984c)
   m.pole(x,4.28,z,.349,.159,0x9d6839,.062,4,true,PI/4)
   p.wall(x,z,.244,.244,3.47)
  }
 }
 bed(36.442,1.775,1.784,26.84)
 bed(-37.49,1.775,1.67,26.84)
 for(const x of [36.38,-37.5]){
  for(let j=0;j<18;j++){
   const z=-10.69+j*1.42
   bush(k,x,.161,z,.934+r()*.258,.52+.395*r())
   if(j%7===1){
    p.tree(x,z,4.118+r()*1.56,j===1?2:0,2)
    p.wall(x,z,.238,.237,2.55)
   }
  }
 }
 for(const u of [-29,-8.55,9.28,27.2]){
  bench(k,u,pathY,13.14,PI);p.wall(u,13.14,1.87,.521,1.07)
 }
 for(const x of [-30,-29.1,-27.6,-24.5,-19,-18,-17,-16,-15,-12,-11,8.3,9.8,13.51,14.63,15.52,22.5,25.2,26.27]){
  bush(k,x,.123,-11.978,.629,.636)
 }
 for(const x of [-33.1,-6.58,16.52,29.45]){
  p.tree(x,-11.389,r()*2.618+3.316,1,2)
  p.wall(x,-11.389,.227,.205,1.97)
 }
}
export function twinPonds(p){
 pool(p)
 bridge(p)
 for(const s of sides)pavilion(p,s)
 paintedWall(p)
 planting(p)
 conform(p)
}

