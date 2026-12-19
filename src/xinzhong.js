import {PI,TAU,cos,sin,abs,hypot,random,mix,min,max,clamp,choice} from './math.js'
import {XZ,parkWorld,parkLocal,recreation,courtFloor} from './parkSport.js'
import {letters,flatType} from './lettering.js'
import {bush,bench,tufts} from './flora.js'
import {tint} from './mesh.js'

const half=PI/2
const gray=0x928d84,pale=0xe5ded1,sand=0xe6e0c9
const paving=.133
export function xzFloor(x,z){
 if(x<1466||x>1767||z<2365||z>2567)return
 const c=courtFloor(x,z)
 if(c)return c
 const v=parkLocal(x,z),a=abs(v.z)
 if(a<23.1&&v.x< -81.8||a<8.4&&v.x<0||hypot(v.x,v.z)<21.9)return paving
 if(v.x>77&&a<9.1)return .129
 if(a<3.92&&v.x>0&&v.x<78)return .119
}

// Keep the playing surfaces, path furniture and roots on the same gentle
// slope as the surrounding town. Grass shadows are in a separate batch.
export function conform(p){
 const lift=(x,z)=>p.g.height(p.x+x*p.co-z*p.si,p.z+z*p.co+x*p.si)-p.y
 for(const b of Object.values(p.k.data)){
  for(let j=0;j<b.p.length;j+=3)b.p[j+1]+=lift(b.p[j],b.p[j+2])
 }
 for(const group of p.k.treeBatch?.values()||[])for(const u of group)u.y+=lift(u.x,u.z)
}

// Planar paths with soft bends. The main loop is the imported OSM way.
// Basket and football positions follow the park survey on the west side.
function path(p,pts,width,color,off=.097){
 const m=p.k.get('paving')
 for(let i=0;i<pts.length-1;i++){
  const [x,z]=pts[i],[u,v]=pts[i+1]
  const w=hypot(u-x,v-z)
  m.flat((x+u)/2,off,(z+v)/2,w+.08,width,Math.atan2(v-z,u-x),color,[0,0,w*.2,width*.2])
  if(i)m.disc(x,off,z,width*.51,width*.51,color,14)
 }
}
function routes(p){
 const {m,k}=p,stone=k.get('paving'),chalk=k.get('paint')
 p.platform(-96.75,0,29.5,46.7,[1.44,1.45,1.49],paving)
 p.platform(-49,0,70.5,16.19,[1.45,1.51,1.56],paving)
 p.platform(49,0,65,7.8,0xdad0be,.119)
 p.platform(130,5.6,106,12.48,0xece5d6,.129)
 const linear=(x,z,w,d,c=0x929590)=>chalk.flat(x,paving+.007,z,w,d,0,c)
 for(let s of [-1,1]){
  linear(-96.6,s*21.33,29.4,.2)
  linear(-51.6,s*7.63,62.9,.28)
  linear(-51.6,s*2.13,62.9,.18,0xc4bca7)
  linear(-95.3,s*19.8,25,.11,0x8d8c80)
  linear(-101.7,s*9,.237,22.4,0xb4b5aa)
 }
 // Radial stone plaza and three curved relief walls facing the west axis.
 stone.disc(0,paving+.002,0,21.46,21.46,[1.45,1.392,1.254],72)
 for(let [r,w,c] of [[4.71,.33,0xf2e7d4],[15.52,.43,0xaca894],[16.34,.089,0xa7a797],[20.86,.57,0xa8a091]])chalk.ring(0,paving+.009,0,r,w,c,88)
 for(let i=0;i<48;i++)chalk.flat(cos(i*TAU/48)*10.311,.14,sin(i*TAU/48)*10.311,10.3,.035,i*TAU/48,0xd5cdbc)
 path(p,[[-35,-15],[-27,-24],[-14,-30],[0,-31],[17,-29],[33,-25],[49,-16],[62,-6],[74,4]],3,0xc68867)
 path(p,[[7,-15],[11,-44]],2.093,0xd57e51)
 path(p,[[2,17],[4,35],[6,42]],2.1,0xc6a58f)
 path(p,[[-32,54],[-5,43],[19,33],[38,24],[55,21],[68,20],[79,21],[97,26]],2.084,0xd78158)
 path(p,[[46,-17],[46,7],[40,24],[51,36],[58,39],[64,40]],2.21,0xd3b49e)
 path(p,[[19,33],[29,20],[45,18],[53,13],[64,10],[75,6]],1.461,0xf3e3be)
 path(p,[[45,-18],[74,-46],[92,-32],[107,-28],[117,-21],[120,0]],4.201,0xf1eace)
 path(p,[[86,65],[98,54],[95,34],[101,26],[110,24],[152,24]],2.547,0xf6f0dd)
 path(p,[[129,22],[129,12]],1.534,0xf7ecd1)
 path(p,[[75,16.8],[75,12]],1.366,0xf0ebe2)
 path(p,[[75,34],[75,43]],1.21,0xeee2de)
 path(p,[[134,-42],[134,-29],[145,-19],[166,-10],[181,-8]],3,0xe0dfcf)
 for(let s of [-1,1])path(p,[[138+14*s,68],[138+14*s,73.6]],1.537,0xf4eadf)
 // A small parking apron set back from Nongmao Street.
 p.platform(38,95.2,59,11.83,0x929797,.115)
 for(let i=0;i<=20;i++)chalk.flat(10.3+i*2.736,.128,92.6,.086,5.15,0,0xffffff)
 for(let s of [-1,1])p.platform(38+s*26.7,110.2,6.55,19.1,0xb3b3a6,.109)
}
function flowerBed(p,x,z,w,d,r,exuberant=false){
 const {m,k}=p
 m.box(x,.167,z,w,.317,d,0xa9a798,0,0xd5cfc2)
 m.box(x,.335,z,w-.39,.12,d-.39,0x6a6041)
 for(let n=0;n<(exuberant?2.35:1.24)*w*d;n++){
  const u=x+(r()-.5)*(w-.9),v=z+(r()-.5)*(d-.84)
  if(n%2===0)bush(k,u,.39,v,.72+r()*.38,.21+r()*.257)
  const h=.541+r()*.27
  if(exuberant){
   const color=choice([0xbc3963,0xffca4d,0xc62a55,0xe77563,0xede6cb],r)
   k.get('detail').ellipsoid(u,h,v,.098,.069,.094,color,5,3)
   tufts(k,u,.4,v,.36,.33,0x91a33d,r()*PI)
  }
 }
}
function gateway(p,r){
 const {m,k,light}=p,stone=k.get('granite')
 // Beige, uneven garden stone, on a flower-covered island.
 const x=-92.7
 flowerBed(p,x,0,7.62,15.27,r,true)
 const shape=[[-5.94,.34],[-5.93,1.07],[-5.61,1.683],[-5.11,1.91],[-4.65,2.27],[-3.1,2.32],[-1.44,2.57],[-1.15,2.76],[-.79,2.67],[.3,2.85],[2.91,2.8],[3.59,2.65],[4.07,2.73],[4.39,2.28],[4.96,2.18],[5.15,1.91],[5.53,1.56],[6.02,.34]]
 const c=0xd9caac
 for(let j=0;j<shape.length-1;j++){
  const [a,y]=shape[j],[b,Y]=shape[j+1]
  for(const s of [-1,1]){
   const X=x+s*.88,kx=x+s*.758
   stone.quad([X,.28,a],[X,.28,b],[X,Y-.23,b],[X,y-.23,a],tint(c,.84),undefined,tint(c,1.12))
   stone.quad([X,y-.23,a],[X,Y-.23,b],[kx,Y,b],[kx,y,a],tint(c,.924+r()*.178))
   stone.quad([kx,y,a],[kx,Y,b],[x,Y-.083,b],[x,y-.083,a],c)
  }
 }
 for(let j=0;j<71;j++){
  const u=(r()-.5)*11.72
  const y=.562+r()*(abs(u)>4.5?.91:1.44)
  if(abs(u)<3.63&&y>.879)continue
  stone.ellipsoid(x-.804,y,u,.091+r()*.079,.092+r()*.272,.081+r()*.252,tint(c,.78+r()*.24),5,3,.172*r())
 }
 letters(p,56,x-.904,1.04,0,6.91,1.11,half,.043)
 p.wall(x,0,7.45,14.94,2.89)
 // The inscription sits in a shallow white-stone water table.
 m.box(-50.7,.22,0,32.6,.282,4.03,0x61675f)
 m.box(-50.7,.343,0,32.11,.183,3.615,0xf4efdf)
 stone.flat(-50.7,.438,0,31.7,3.248,0,0xf4f1e8)
 flatType(p,57,-50.7,.468,0,23.7,3.078,0)
 p.wall(-50.7,0,32.5,3.96,.49)
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   const u=-73.45+i*9.02,v=s*10.65
   stone.box(u,.116,v,1.82,.233,1.35,gray)
   const H=1.64+r()*.48
   stone.pole(u,.23,v,.727,H,tint(sand,.8+r()*.216),.47,7,true,r()*PI)
   stone.ellipsoid(u,H+.202,v,.481,.175,.478,sand,7,3)
   if(i<4)letters(p,(s>0?62:58)+i,u,.886,v-s*.678,.783,.29,s>0?PI:0)
   p.wall(u,v,1.34,1.19,H)
  }
  for(let i=0;i<12;i++){
   const u=-79+i*5.15,v=8.44*s
   m.box(u,.137,v,1.37,.151,1.1,0xa3a198)
   m.flat(u,.223,v,1.18,.899,0,0x5d623a)
   p.tree(u,v,6.3+r()*2.165,1)
  }
 }
 // Weathered, openwork brown lamp posts visible at the entrance.
 for(const x of [-100.8,-84.8,-51.36,-22.7]){
  const v=x<-82.2?17.01:7.21
  for(let s of [-1,1]){
   m.pole(x,.042,s*v,.181,4.31,0x8c4930,.15,8)
   m.pole(x,4.386,s*v,.118,1.898,0x503d2e,.114,8)
   light.pole(x,4.39,s*v,.114,1.456,0xffe4a1,.108,8)
   m.pole(x,5.875,s*v,.15,.213,0x5b432f)
   k.get('glow').face(x,3.031,s*v,3.66,3.66,half,0xffbb68)
   k.get('pool').flat(x,.218,s*v,11,14,half,0xffd29d)
  }
 }
 for(let d of [-1,1])for(let i=0;i<3;i++)bench(k,-32.37-i*14.48,.142,d*6.967,d<0?0:PI)
}


function plaza(p,r){
 const {m,k}=p,stone=k.get('granite')
 // The monument is simplified to an anonymous stone silhouette.
 const marble=0xf1efdf
 stone.pole(0,.141,0,4.67,.278,0xb3a492,4.67,46)
 stone.pole(0,.42,0,4.37,.107,0x687840,4.37,46)
 for(let i=0;i<49;i++){
  const t=i*2.399,h=.35+r()*.55
  bush(k,cos(t)*3.5,.506,sin(t)*3.5,1.59,h)
 }
 for(let [d,y,h,c] of [[4.6,.51,.2,0xb3a997],[4.16,.71,.21,sand],[3.89,.92,.114,marble],[3.3,1.02,1.38,0xd9d5c6],[3.49,2.39,.19,marble],[3.62,2.58,.22,sand]])stone.box(0,y+h/2,0,d,h,d,c)
 stone.box(-1.657,1.72,0,.029,.804,2.04,0x4a4137)
 letters(p,66,-1.681,1.457,0,1.74,.463,half)
 for(let s of [-1,1]){
  stone.tube(-.025,4.632,s*.399,-s*.118,2.846,s*.493,.374,marble,.284,7)
  stone.ellipsoid(-.113-s*.118,2.865,s*.493,.481,.151,.294,marble,8,4)
 }
 stone.pole(0,3.89,0,.945,1.913,marble,.757,8)
 stone.pole(-.042,5.8,0,.708,.398,marble,.395,8)
 stone.ellipsoid(-.126,6.563,0,.422,.547,.398,marble,10,7)
 for(let s of [-1,1]){
  stone.tube(0,5.755,s*.686,-.267,4.888,s*.91,.271,marble,.259,8)
  stone.tube(-.267,4.888,s*.91,-.717,4.993,s*.66,.26,marble,.208,7)
 }
 stone.box(-.8,5.018,0,.205,.593,1.184,marble)
 p.wall(0,0,7.14,7.14,7.22)
 for(const [a,b] of [[-.98,-.42],[-.35,.35],[.42,.98]]){
  const n=10
  for(let j=0;j<n;j++){
   const t=mix(a,b,(j+.5)/n),x=cos(t)*21.611,z=sin(t)*21.611
   const w=21.69*(b-a)/n+.08,A=t+half,h=3.16+cos((j/n-.5)*PI)*.34
   stone.box(x,1.64,z,w,h,.55,0xbab6a4,A)
   stone.box(x,.347,z,w,.45,.773,0x958872,A)
   stone.box(x,1.66+h*.5,z,w,.14,.662,0xe2dccc,A)
   // Abstract relief of houses and trees, broken rhythm instead of flat cards.
   const q=20.98,u=q*cos(t),v=q*sin(t),g=.79+r()*1.19
   stone.box(u,.53+g*.5,v,w*.91,g,.24,0xa69b84,A)
   stone.box(u,g+.57,v,w,.223,.33,0xcabda5,A)
   if(j%3===2)stone.ellipsoid(u,g+.946,v,.33,.49,.33,0xaaa28b,6,4)
   p.wall(x,z,w,.77,3.77,A)
  }
 }
 // Keep a path beside the reliefs instead of routing walkers through the stone.
 for(let d of [-1,1]){
  for(let i=0;i<4;i++){
   const a=d*(1.23+i*.308)
   bench(k,cos(a)*19.45,.147,sin(a)*19.45,a+half)
  }
 }
}
function easternWalk(p,r){
 const {m,k}=p
 // Strips of old brick around a small planted centre and shaded resting area.
 const stone=k.get('granite')
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
  const x=91.3+i*6.44+j*6.11,z=1.98+j*6.75
  stone.box(x,.161,z,2.65,.278,2.65,gray)
  m.flat(x,.31,z,2.32,2.32,0,0x64623c)
  p.tree(x,z,5.3+r()*2.86,0)
  for(let s of [-1,1])m.box(x,.39,z+s*1.244,2.65,.118,.224,0x98815e)
 }
 flowerBed(p,160.4,5.3,19.97,4.82,r)
 p.wall(160.4,5.3,19.9,4.66,.81)
 stone.box(182.3,1.47,6,.68,2.94,18.44,0x514d46)
 for(let j=0;j<14;j++)for(let i=0;i<16;i++)stone.box(181.93,.52+j*.129,3.15+i*.376+(j%2)*.188,.089,.118,.366,choice([0x7b5546,0x8a6654,0x987360,0x82513e],r))
 letters(p,67,181.947,1.246,11.91,3.24,.86,half)
 p.wall(182.3,6,.72,18.44,3)
 const a=149,b=-21
 k.get('sport').flat(a,.134,b,25,24,0,0x4fb493)
 for(let d of [-1,1])for(let s of [-1,1])k.get('sport').disc(a+d*11,.134,b+s*10,3.83,3.91,0x4fb493,16)
 // A strip of roofed public exercise machines. Spacing and colours are estimates.
 for(let i=0;i<5;i++){
  const x=137.8+i*5.51,z=-30.14
  m.pole(x,.059,z,.139,2.715,0x94462a)
  m.pole(x,.059,z+.319,.082,2.74,0x334555)
  m.box(x,2.854,z+1.17,2.617,.092,3.227,0x35565c)
  m.box(x,2.817,z+1.18,2.464,.069,3.152,0xf1ece0)
  for(let d of [-1,1]){
   const u=x+.62*d
   m.tube(x,.96,z,u,.42,z+.49,.073,0x95a5a1,.071,6)
   m.pole(u,.15,z+.48,.077,1.08,0x677c7e)
   m.box(u,1.228,z+.57,.11,.075,.48,0x1a494a)
   m.box(u,.355,z+1.022,.42,.094,.836,0xc18135)
  }
  p.wall(x,z+.44,1.81,.997,2.9)
 }
}
function landscape(p,r){
 // Loose stands of trees on the grass between the paths. These are an
 // interpretation of planted areas, not a survey of individual trees.
 const stands=[[-72,-30,13,20],[-52,-44,15,10],[-64,41,14,21],[-76,60,15,21],[-41,76,22,14],[-30,30,9,9],[-60,6,0,0],[28,77,17,8],[40,-36,17,9],[62,-33,13,9],[36,50,17,11],[90,42,3,15],[114,86,3,11],[163,81,3,13],[76,-14,12,10],[98,-10,17,8],[111,-35,15,11],[-92,-59,17,12],[155,-57,17,10],[-85,86,20,19],[100,92,12,10],[38,-51,15,8],[108,-56,26,11],[149,-62,26,10],[161,51,4,18],[66,-26,9,9],[45,8,5,5],[138,-3,16,6],[98,6,9,4],[133,18,11,4],[70,73,22,11]]
 for(const [x,z,w,h] of stands){
  for(let i=0;i<Math.min(31,w*h*.126+4);i++){
   const X=x+(r()-.5)*2*w,Z=z+(r()-.5)*2*h
   const [u,v]=p.pt(X,Z)
   if(p.g.nearRoad(u,v,2.75)||X>106&&X<150&&Z>25&&Z<68||X>114&&X<162&&Z>70&&Z<98||abs(Z)<11.2||hypot(X,Z)<24||X>6&&X<68&&Z>=88)continue
   const height=4.63+r()*7.67
   p.tree(X,Z,height,r()>.32?0:1,i%4===0?2:1)
   if(i%2===1)bush(p.k,X,.066,Z,2+r()*2,.55+r()*.83)
  }
 }
 for(const [x,z,n,m] of [[-75,21,3,6],[-22,22,5,3]]){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)p.tree(x+i*4.131,z+j*4.09,4.32+r(),3)
 }
}
export function xinzhongPark(p){
 const r=random(512365)
 routes(p)
 gateway(p,r)
 plaza(p,r)
 easternWalk(p,r)
 recreation(p)
 landscape(p,r)
 conform(p)
}

