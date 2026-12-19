import {fountain} from './fountains.js'
import * as T from 'three'
import {Kit,white,tint} from './mesh.js'
import {letters} from './lettering.js'
import {PI,TAU,cos,sin,abs,mix,ceil,max,min,hypot,sqrt,floor,round,random,clamp,inPoly} from './math.js'
import {lamp,bench,bush,bollard} from './flora.js'
import {path,roof,bloom,lantern} from './parks.js'
import {signUV} from './paint.js'
const half=PI/2,ivory=0xe2dfd2,stone=0xb7b3a1,steel=0x6a757c,black=0x243337,wood=0x663027
// White frame, golden-yellow guard house and a stone on the central axis.
export function school(p){
 const {m,glass,k}=p
 const yellow=0xd9ab50,cream=0xf1e8d1
 p.platform(0,14,55.1,39.34,0xc2b4a6,.088)
 p.platform(0,-55,16.65,110.4,0xe5dfd9,.087)
 for(let s of [-1,1]){
  const u=s*13.45
  p.turf(u,-43,7.9,75.16,0x8cb965,.059)
  for(let j=1;j<12;j++){
   const z=-7.41*j
   p.tree(s*(10.85+.94*sin(j)),z,7.24+1.21*cos(j+s),0,1)
   bush(k,u,z<0?.087:.09,z+.3,5.62,1.31)
   if(j%3===1)lamp(k,s*8.79,.081,z,s>0?PI:0,7.51)
  }
  m.box(u,-.007,-43,.19,.21,75.11,0xafa99c)
  m.box(s*8.5,.127,-43,.23,.15,75.14,0x939495)
  m.box(s*44.27,.355,0,63.55,.633,.76,0xa4a193)
  p.wall(s*44.27,0,63.55,.77,2.78)
  for(let i=0;i<26;i++)m.box(s*(13.14+i*2.43),1.58,0,.41,3.16,.62,cream)
  for(let i=0;i<147;i++)m.pole(s*(12.96+i*.42),.551,0,.031,1.93,0x737678,.047,5)
  m.box(s*44.27,2.39,0,63.37,.111,.112,steel)
 }
 m.box(-10.73,1.84,-2.17,7.47,3.61,5.41,cream)
 glass.box(-10.68,1.91,.56,6.98,1.66,.37,0x293846)
 for(let j=0;j<6;j++)m.box(-13.98+j*1.31,1.91,.75,.084,1.64,.121,steel)
 m.box(-10.71,3.984,-.4,13.38,.92,5.91,yellow)
 m.box(-10.67,4.47,-.4,13.3,.09,5.95,cream)
 m.box(-10.45,9.53,-.64,5.86,10.1,3.53,0xdbb45b)
 m.box(-10.47,14.72,-.61,6.12,.35,3.96,cream)
 for(let s of [-1,1]){
  m.box(-10.45+s*2.88,9.61,.128,.21,10.39,2.44,cream)
  m.box(-10.53+4.29*s,1.82,1.31,.83,3.45,.84,white)
 }
 // A stylised crest and the vertical nameplate, drawn independently.
 m.tube(-10.41,10.85,1.12,-10.41,10.85,1.43,1.17,0xbb2722,1.17,32,true)
 m.tube(-10.41,10.85,1.43,-10.41,10.85,1.51,.992,0xefe2bb,.992,32,true)
 m.tube(-10.41,10.85,1.51,-10.41,10.85,1.57,.871,0xb52723,.871,32,true)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)m.box(-10.41+s*(.109+i*.131),10.781+i*.049,1.619,.134,.721,.112,white)
 }
 m.box(-10.42,3.21,1.4,4.69,.731,.168,0x212d3a)
 letters(p,28,-10.42,2.941,1.496,4.12,.529)
 m.box(13.4,4.01,.04,15.09,.923,3.21,yellow)
 m.box(13.41,4.51,.04,15.13,.122,3.25,cream)
 m.box(9.25,3.03,.31,1.77,5.88,2.53,cream)
 m.box(18.93,1.86,.09,.9,3.65,.96,cream)
 m.box(9.26,1.95,1.61,1.44,2.989,.16,0xf6ecd8)
 letters(p,8,9.26,.598,1.713,.579,2.73)
 for(let j=0;j<=28;j++)m.pole(10.17+j*.292,.278,.31,.05,3.28,steel)
 m.box(14.31,.27,.43,8.65,.42,.73,pale)
 for(let v of [0,1,2,3,4])m.ellipsoid(-15.61+v*2.63,3.93,2.56,.139,.115,.093,0x676b69,8,4)
 p.wall(-10.45,-1.45,9.56,6.14,14.8)
 p.wall(14.14,0,11.87,1.58,4.53)
 m.box(-5.48,1.432,1.44,.173,2.81,.174,0xbd322c)
 m.box(-5.48,3.12,1.44,.111,2.14,.12,0xe2e0de)
 for(let i=0;i<4;i++)m.box(-5.48,1.1+i*.5,1.44,.172,.21,.174,white)
 // Retractable metal gate. The opening to the left stays accessible.
 for(let x=.66;x<8.41;x+=.32){
  m.box(x,.918,1.27,.061,1.42,.182,steel)
  for(let h of [.28,1.53])m.box(x,h,1.26,.336,.082,.15,black)
 }
 m.box(.56,.912,1.275,.29,1.72,.47,black)
 p.wall(4.52,1.27,8.17,.26,1.59)
 const X=0,Z=-19
 m.ellipsoid(X,.71,Z,3.31,1.891,1.41,0xb9b4a7,12,5)
 m.ellipsoid(X-.91,1.13,Z,2.13,1.69,1.54,0xbab7a3,10,5)
 // A roughly hewn pale stone with a cut face for the two inscriptions.
 const outline=[[-3.33,.22],[-3.03,1.47],[-2.19,2.53],[-.79,2.7],[1.3,2.68],[2.35,2.33],[2.97,1.47],[3.14,.38],[2.53,.079],[-2.84,.09]]
 for(let i=0;i<outline.length;i++){
  const [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
  const a=[x,y,Z+1.55],b=[u,v,Z+1.55]
  m.tri(a,b,[0,1.38,Z+1.57],i%3===0?0xccc6b4:0xddd6c4)
  m.quad(a,b,[u*1.08,v*1.04,Z+.57],[x*1.08,y*1.04,Z+.57],i%2?0xbab4a2:0xb9af98)
 }
 for(let i=0;i<2;i++)letters(p,i?31:9,0,1.36-i*.733,Z+1.621,3.84,.732)
 p.wall(X,Z,6.28,2.65,2.81)
 for(let i=-5;i<=5;i++)m.ellipsoid(i*.644,.144,Z+.998,.59,.24,.38,0x999687,7,3)
 for(let j=0;j<14;j++)m.flat(0,.113,-9-j*6.67,16.39,.046,0,0x948d84)
}
const pale=0xc3beb4

function drawClock(p,y){
 const {m,k}=p,r=1.75
 const faces=[]
 for(let i=0;i<4;i++){
  const a=i*half
  const v=(u,h,d)=>[u*cos(a)-sin(a)*d,y+h,u*sin(a)+cos(a)*d]
  m.tube(...v(0,0,3.18),...v(0,0,3.34),1.91,0x272b2c,1.92,44,true)
  k.get('pane').tube(...v(0,0,3.36),...v(0,0,3.4),r,ivory,r,56,true)
  for(let q=0;q<60;q++){
   const b=TAU*q/60,L=q%5?1.521:1.333,V=q%5?.016:.058
   m.tube(...v(sin(b)*L,cos(b)*L,3.437),...v(sin(b)*1.642,cos(b)*1.642,3.437),V,black,V,4)
  }
  m.tube(...v(0,0,3.41),...v(0,0,3.63),.139,0xb73222,.135,10,true)
  faces.push({center:v(0,0,3.514),a})
 }
 p.effects.push(group=>{
  const hands=[]
  for(const face of faces){
   const base=new T.Group()
   base.position.set(...face.center);base.rotation.y=-face.a
   for(const [len,w,offset] of [[1.04,.166,.012],[1.47,.094,.066]]){
    const kit=new Kit(p.k.mats)
    kit.get('solid').box(0,len*.371,offset,w,len*1.18,.061,0x391815)
    const o=kit.make();base.add(o);hands.push(o)
   }
   group.add(base)
  }
  return (t,h)=>{
   for(let i=0;i<hands.length;i+=2){
    hands[i].rotation.z=-TAU*h/12;hands[i+1].rotation.z=-TAU*h
   }
  }
 })
}

function sideGate(p,x,dir){
 const {k,m}=p
 const red=0x91261e,slate=0x7a6b5b,w=7.43
 for(let s of [-1,1]){
  m.box(x+s*5.25,4.39,0,4.42,8.8,12.31,red)
  m.box(x+s*5.25,.493,.18,4.54,.94,12.53,0x6f7275)
  p.wall(x+s*5.25,0,4.42,12.31,14.43)
 }
 m.box(x,9.69,0,14.87,3.55,12.31,red)
 for(let i=0;i<24;i++){
  const f=(j,z)=>[x+3.04*cos(j*PI/24),4.98+3.04*sin(j*PI/24),z]
  const A=f(i,6.15),B=f(i+1,6.15)
  m.quad(A,B,f(i+1,-6.15),f(i,-6.15),0xbba694)
  for(const s of [-1,1]){
   const a=f(i,6.15*s),b=f(i+1,6.15*s)
   m.quad(a,b,[b[0],8.02,b[2]],[a[0],8.02,a[2]],red)
  }
 }
 m.box(x,11.41,0,15.14,.29,12.9,ivory)
 m.box(x,13.81,0,13.99,4.63,10.23,0x5b241c)
 for(let v=-3;v<=3;v++){
  const u=x+v*1.96
  m.pole(u,11.54,5.23,.173,4.78,0xc3482c,.143,9)
  if(v<3)k.get('glass').face(u+.98,12.16,5.18,1.61,3.71,0,0x292832)
 }
 m.box(x,9.59,6.24,5.38,1.45,.23,0xf4e9ce)
 letters(p,dir===1?11:12,x,9.07,6.383,3.76,1.06,0,0,0xab4d19)
 roof(p,x,0,17.8,13.29,2.72,16.19,42)
 roof(p,x,0,16.4,12.46,2.05,17.61,38)
 // Warm clay-colour ridge tiles.
 for(let s of [-1,1]){
  m.tube(x-7.83,17.61,s*6.22,x+7.83,17.61,s*6.22,.112,0x9e6537,.115,8)
  k.get('pane').ellipsoid(x+6.74*s,15.43,5.96,.4,.58,.41,0xe34021,9,6)
 }
}
function shopWing(p,A,B,seed){
 const {k,m,glass}=p,w=B-A,x=(A+B)*.5,facade=0xc79648
 p.wall(x,0,w,12.68,12.08)
 m.box(x,5.83,0,w,11.75,12.58,facade)
 m.box(x,11.97,0,w+.21,.43,13.18,0x3b443e)
 m.box(x,12.32,0,w+.17,.41,13.44,0x4b5a4a)
 m.box(x,4.26,6.48,w+.014,.48,1.02,0xefe7d2)
 const n=round(w/4.04),W=w/n
 for(let j=0;j<n;j++){
  const X=A+(j+.5)*W
  for(let i=0;i<2;i++){
   for(let s of [-1,1]){
    const y=5.78+3.04*i
    m.box(X,y+1,6.32*s,2.23,1.97,.23,0xc9bfa9)
    glass.box(X,y+1,6.45*s,2.012,1.76,.156,0x1e3843)
    m.box(X,y+1,6.56*s,.077,1.79,.11,steel)
    m.box(X,y+1.46,6.56*s,1.98,.084,.125,steel)
   }
  }
  k.get('sign').face(X,.24,6.37,W-.122,2.76,0,white,signUV(96+(j*7+seed)%32))
  k.get('sign').face(X,3.19,6.86,W-.092,.989,0,white,signUV(64+(j*7+seed)%32))
  m.box(X,2.96,6.932,W-.067,.14,1.22,j%2?0x81382a:0x37413d)
  m.box(X-W*.491,1.69,6.33,.22,3.25,.33,stone)
 }
}
export function yiji(p){
 const {k,m,glass}=p,r=random(992)
 const jade=0x235951,darkGreen=0x1d433f,tower=0xd3dbd7
 p.platform(22,16.37,239,20.92,0xefe2cf,.058)
 const west=-73.22,east=73.04
 sideGate(p,east,1);sideGate(p,west,-1)
 shopWing(p,-86.7,west-7.42,7);shopWing(p,west+7.42,-11.33,20)
 shopWing(p,11.33,east-7.42,22);shopWing(p,east+7.42,135.21,1)
 for(let s of [-1,1]){
  m.box(s*7.92,2.85,.25,6.82,5.7,14.75,jade)
  m.box(s*7.92,.44,.33,6.87,.77,14.91,0x6b7070)
  p.wall(s*7.92,.23,6.82,14.75,20)
  m.box(s*4.46,2.818,.57,.26,5.66,14.49,ivory)
  for(const x of [s*6.25,s*9.13])glass.face(x,1.51,7.67,2.09,2.25,0,0x263d42)
 }
 m.box(0,12.12,0,22.69,13.2,15.07,jade)
 m.box(0,18.85,0,23.81,.58,15.89,ivory)
 m.box(0,19.21,0,24.31,.23,16.53,0x636866)
 for(let i=0;i<4;i++){
  for(let j=-2;j<=2;j++){
   const x=j*3.64,y=7.31+2.78*i
   m.box(x,y+.88,7.61,2.49,1.97,.22,ivory)
   glass.box(x,y+.88,7.76,2.29,1.82,.17,0x2f4348)
   m.box(x,y+.89,7.91,2.27,.078,.12,0x9ea7a0)
   for(let s of [-1,1])m.box(x+s*.42,y+.84,7.92,.072,1.86,.11,0xb3b7b1)
   if((i+j)%4===1)m.box(x-.92,y-.23,8.01,1.17,.66,.62,0xb7b0a4)
  }
 }
 m.box(0,6.36,7.73,9.72,1.28,.34,0xe1d5bc)
 letters(p,10,0,5.88,7.94,8.34,.95)
 m.box(0,20.97,0,15.16,3.49,9.34,darkGreen)
 for(let i=-6;i<=6;i++)m.box(i*1.13,20.97,4.85,.139,3.37,.249,ivory)
 for(let i=0;i<3;i++)m.box(0,19.37+i*1.51,4.81,15.55,.11,.21,ivory)
 m.box(0,22.88,0,17.53,.42,10.49,tower)
 letters(p,10,0,19.9,5.48,14.07,2.177,0,.16)
 m.box(0,27.49,0,6.42,9.41,6.42,darkGreen)
 for(let a=0;a<4;a++){
  const A=half*a,c=cos(A),s=sin(A)
  m.box(c*3.31-s*3.31,27.52,s*3.31+c*3.31,.422,9.37,.422,ivory,A)
  for(let j=-2;j<=2;j++){
   const t=j*1.076
   m.box(c*t-s*3.24,25.21,s*t+c*3.24,.128,4.63,.18,ivory,A)
   m.box(c*t-s*3.24,30.25,s*t+c*3.24,.128,3.82,.18,ivory,A)
  }
  for(let j=0;j<4;j++)m.box(-s*3.301,23.36+j*1.16,c*3.301,6.45,.157,.21,0xacc8c5,A)
 }
 drawClock(p,29.34)
 m.box(0,32.094,0,7.25,.28,7.25,ivory)
 m.box(0,32.34,0,7.92,.29,7.92,0x515d5c)
 m.box(0,33.08,0,4.67,1.44,4.67,0x345354)
 m.box(0,33.85,0,4.97,.31,4.95,ivory)
 m.pole(0,33.9,0,.057,4.02,steel)
 for(let x of [west,0,east])p.platform(x,-.72,6.65,30,0xd1cabd,.096)
 for(let j=-8;j<14;j++){
  const x=j*9.86
  if([west,0,east].some(a=>abs(x-a)<8.1))continue
  p.tree(x,18+r()*.71,6.36+r()*3.88,0,1)
  m.box(x,.208,18,3.17,.265,2.21,0x967965)
  if(j%3===1)lamp(k,x-2.52,.102,20.01,half,8.11)
  for(let h=0;h<6;h++)m.ellipsoid(x+r()*2.5-1.21,.57,17.5+r(),.547,.42,.501,0x628137,6,4)
 }
}


export function jinlu(p){
 const {m,k}=p,r=random(4714)
 const poly=p.g.zone(-319,1518,'park')?.p.map((n,i)=>n-(i%2?p.z:p.x))
 if(poly)k.get('park').poly(poly,.066,0xacc472,.096)
 const walks=[path(p,[[4,-92],[5,-60],[5,-28],[24,-14],[26,13],[27,65]],6.27),path(p,[[8,-44],[60,-39],[78,-11],[71,38],[41,62],[6,67],[-28,61],[-73,31],[-83,-2],[-77,-33],[-28,-46]],4.5,0xd4c9af,true),path(p,[[8,-45],[-23,-15],[-17,21],[8,33],[50,41],[76,22]],3.26)]
 p.platform(5,-74.8,31,26.2,0xe5dacc,.094)
 const z=-40,X=5
 m.disc(X,.108,z,18.98,18.98,0xd5cdbc,74)
 for(let i=0;i<4;i++)m.ring(X,.122,z,7.2+i*3.62,.32,0x6b6358,72)
 m.disc(X,.143,z,7.12,7.12,0x314443,58)
 m.ring(X,.163,z,7.12,.34,0x8a8374,66)
 for(let j=0;j<72;j++){
  const a=TAU*j/72,u=X+cos(a)*6.89,v=z+sin(a)*6.89
  m.flat(u,.176,v,.43,.067,a,0x727778)
  if(j%9===0)m.flat(X+cos(a)*5.2,.164,z+sin(a)*5.2,2.66,.23,a,0x9d3d2b)
 }
 m.box(X,.886,z,3.71,1.46,2.83,0x24433f)
 m.box(X,1.64,z,3.91,.166,3.04,0xd3cbbc)
 letters(p,32,X,.799,z-1.446,3.31,.689,PI)
 p.wall(X,z,4,3.1,3.12)
 // Small stone deer group on the fountain plinth.
 for(let a of [-1,1]){
  const x=X+.72*a,h=a===1?2.64:2.27,col=0xe4e1c4
  m.ellipsoid(x,h,z,.55,.225,.194,col,9,5)
  m.tube(x+a*.376,h+.06,z,x+a*.51,h+.59,z,.175,col,.097,8)
  m.ellipsoid(x+.54*a,h+.61,z,.194,.109,.1,col,9,5)
  for(let s of [-1,1])for(let b of [-1,1]){
   const u=x+s*.346,v=z+b*.105
   m.tube(u,h,v,u-.014*s,h-.364,v,.078,col,.046,6)
   m.tube(u-.014*s,h-.364,v,u+.029*s,1.64,v,.047,col,.043,6)
  }
 }
 fountain(p,X,z,5.28,18,6.21,.185)
 for(let i=0;i<9;i++){
  const a=-.386+(.983*PI+.81)*i/8
  const x=X+cos(a)*13.7,v=z+sin(a)*13.7
  const w=i%2?4.11:3.01,h=i%2?6.25:4.75
  for(let s of [-1,1])m.box(x-sin(a)*w*s*.5,h*.5,v+cos(a)*w*s*.5,.47,h,.46,ivory,a)
  m.box(x,h,v,.47,.46,w+.41,ivory,a)
  if(i%2)bench(k,x,.164,v,a+half)
 }
 for(let j=0;j<206;j++){
  const x=r()*204-102,v=r()*170-85
  if(poly&&!inPoly(poly,x,v)||hypot(x-X,v-z)<20.21||abs(x-X)<16&&v< -51||walks.some(q=>q.some(([u,z])=>(x-u)**2+(v-z)**2<23.2)))continue
  p.tree(x,v,5.21+7.16*r(),j%4===1?2:j%3?0:1,j%3!==0)
  if(j%3===0)bush(k,x+.57,.091,v+1.24,2.79+r(),.76+r()*.87)
 }
 for(let i=0;i<13;i++){
  const [x,v]=walks[1][i*6]
  lantern(p,x+2.79,v+1.64)
 }
 for(let s of [-1,1]){
  bloom(p,X+s*16,-77,6,12,r,0xda6e64)
  for(let j=0;j<3;j++)p.tree(X+s*11.6,-82+8.4*j,7+j,.0,1)
 }
}

