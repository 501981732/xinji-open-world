import {PI,TAU,clamp,sin,cos,abs,mix,random,round} from './math.js'
import {tint} from './mesh.js'
import {lamp,bush,bench} from './flora.js'
import {parkedLot} from './traffic.js'

// Campus order from the public traffic drawing for the Hebei futsal finals.
// The court dimensions and finish below are game models.
export const GYM={x:518,z:-3565,a:.012}
export const FIELD={x:365,z:-3567,w:68,d:105,a:.012}
const snow=0xecebe6,pale=0xd0d0cb,navy=0x293847,steel=0x9ea9ad
const half=PI/2
export function athletics(p){
 const {m,k,glass,light}=p,metal=k.get('metal')
 p.platform(82,-5,362,207,0xecebea,.066)
 p.turf(-153,0,110,186,0xb5c489,.063)
 p.platform(3,102,122,58,0xfffefe,.071)
 p.platform(4,162,43,92,0xeee9db,.076)
 p.wall(0,-3,161,103,31)
 p.wall(0,51,114,6.7,24)
 m.box(0,4.43,-3,161,8.91,103,0xd5d7d4)
 // A bent roof of parallel white standing seams. A broad wave falls toward
 // the ends of each elevation. White ribbons overlap the glazed south arch.
 const top=(x,z)=>13.01+16.16*(1-(x/87)**2)+1.59*cos(z*.056+x*.014)
 for(let i=0;i<70;i++){
  let x=i*2.5-87.5,X=x+2.5
  for(let j=0;j<12;j++){
   const z=-64+j*10.25,Z=z+10.25
   const t=(x,z,h=0)=>[x,top(x,z)+h,z]
   m.quad(t(x,z),t(x,Z),t(X,Z),t(X,z),j%3?0xd9dedd:0xd5dbdc)
   if(j%2===0){
    m.quad(t(x,z),t(X,z),t(X,z,.23),t(x,z,.23),0x8a9298)
    m.quad(t(x,z,.23),t(X,z,.23),t(X,z+2),t(x,z+2),0xf1f4f5)
   }
   if(i%2===0)metal.quad(t(x,z),t(x+.05,z,.09),t(x+.05,Z,.09),t(x,Z),steel)
  }
  for(let s of [-1,1]){
   let z=s>0?54:-58.5,H=top(x,z),Y=top(X,z)
   glass.quad([x,3.94,z],[X,3.94,z],[X,Y,z],[x,H,z],0x1b3d53,undefined,0x567c92)
   m.tube(x,.125,z+s*.18,x,H,z+s*.18,.115,navy,.115,5)
   for(let u=4.31;u<H-2;u+=2.45)m.quad([x,u,z+s*.11],[X,u,z+s*.11],[X,u+.095,z+s*.11],[x,u+.095,z+s*.11],0x26343d)
   for(let r=0;r<5;r++){
    const a=H-r*1.57,b=Y-r*1.57,V=z+s*(1.03+r*.198)
    m.quad([x,a-1.45,V],[X,b-1.45,V],[X,b,V],[x,a,V],snow)
    m.quad([x,a-1.45,V],[x,a-1.69,V-s*1.2],[X,b-1.69,V-s*1.2],[X,b-1.45,V],0x949da0)
   }
   m.quad([x,H-.51,z+s*.76],[x,top(x,s>0?59:-64),s>0?59:-64],[X,top(X,s>0?59:-64),s>0?59:-64],[X,Y-.51,z+s*.76],snow)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<25;j++){
   const z=-56.1+j*4.5
   glass.face(s*81.2,.091,z,4.37,13.23,-s*half,0x1b3449,undefined,0x5e7d91)
   m.box(s*82.77,6.66,z,3.43,13.48,.36,0xc2cac8)
   m.box(s*82.31,9.62,z,2.55,.36,4.49,0xb5bfbd)
  }
  m.box(s*84.11,12.34,-1.7,5.67,2.06,117.82,snow)
 }
 // South staircase, handrails, stanchions and canopy. A matching sloped
 // collision surface lets the visitor walk right up to the doors.
 for(let step=0;step<32;step++){
  const y=(32-step)*.179
  m.box(0,y*.5,60.3+step*.47,42.24+step*.19,y,.518,step%4===1?0xc7c3bc:0xdad7d0)
 }
 m.box(0,3.03,56.65,99,5.43,5.92,0xd5d7d4)
 m.box(0,5.66,57.1,99.42,.29,6.62,0xe7e3db)
 for(const side of [-1,1]){
  for(let j=0;j<10;j++)m.pole((21.04+j*.308)*side,5.69-j*.609,60.4+1.61*j,.044,1.07,0x8e9291,.049,7)
  metal.tube(21.02*side,6.82,60.35,24.05*side,1.16,75.22,.072,0xb7b7b3)
  for(let j=0;j<11;j++){
   m.box(side*(25+j*2.34),2.71,57.11,.31,5.43,5.45,0xbab9b4)
   m.box(side*(25+j*2.34),3.22,59.59,1.64,3.65,.174,0x344652)
  }
  p.wall(side*36.42,57.66,25.7,5.63,6.9)
 }
 for(let j=-3;j<=3;j++){
  let x=j*4.44
  m.box(x,7.65,54.42,4.18,3.86,.44,0x364354)
  for(let s of [-1,1]){
   glass.box(x+s*.986,7.49,54.67,1.9,3.34,.12,0x263d46)
   metal.box(x+s*.18,7.21,54.81,.069,.996,.057,0xaab4b5)
  }
 }
 m.box(0,11.32,57.24,36.12,.34,7.6,0x748188)
 for(let j=-8;j<=8;j++){
  const x=j*2.16
  metal.tube(x,11.48,60.87,x,13.52,54.22,.058,0x373e45)
  light.box(x,11.12,57.44,.066,.046,5.61,0xffe7c4)
 }
 for(let j=-1;j<=1;j++){
  m.box(j*13,8.49,54.8,1.63,1.92,.212,0x1f4f90)
  m.box(j*13,8.48,54.93,.19,1.05,.048,0xf6f1dc)
 }
 p.sign(7,0,12.16,60.34,25.3,2.18)
 for(let v=1;v<7;v++)k.get('paving').flat(0,.101,79.12+v*5,82,.75,0,0x8f8e87,[0,0,9,1])
 for(let i=-1;i<=1;i+=2){
  for(let v=0;v<7;v++){
   const x=i*(29+8.52*v)
   p.tree(x,92,5.6+v%3,0,1)
   if(v%2)lamp(k,x,.077,87,half,8.5)
   bench(k,x,.122,89,PI)
  }
 }
 // Visitor car park east of the hall.
 const cars=[],pavement=k.get('paint'),r=random(881)
 for(let row=0;row<6;row++){
  const x=133+row*17.68
  for(let j=-8;j<9;j++){
   const z=-25+j*3.33
   pavement.flat(x,.124,z,5.4,.124,0,0xe5e6dd)
   if(r()<.455){
    cars.push([x,z+1.665,half*(row%2?1:-1),0])
    p.wall(x,z+1.665,4.44,1.84,1.7)
   }
  }
 }
 parkedLot(k,cars,896)
 for(let i=0;i<15;i++){
  let x=113+9.6*i
  p.turf(x,57,8.9,7.35,0x719953,.116)
  p.tree(x,57,5.78+r()*4,0)
 }
 // Green strip, main pedestrian axis and flower beds facing Aosen Ave.
 for(let i=-10;i<=10;i++){
  if(abs(i)<=1)continue
  const x=21*i+4
  if(i<-9)continue
  p.turf(x,137,19,43,0x86ac63,.091)
  for(let j=0;j<4;j++)p.tree(x-6.4+j*4.12,125+r()*13,4.81+r()*3.51,j%2)
  for(let j=0;j<4;j++)bush(k,x-6.1+j*4,.114,149+sin(i*.89)*3,4.3,.95)
  if(i%3===1)lamp(k,x,.08,169,PI/2,9.3)
 }
 for(let j=0;j<8;j++){
  for(let s of [-1,1]){
   p.tree(s*24,118+j*10.73,6+r()*3.2,0)
   if(j%2)lamp(k,s*19.7,.12,114+j*10.69,s>0?PI:0,8.71)
  }
 }
 football(p,-153,0)
}
export function football(p,x,z,stands=true){
 const {m,k}=p,turf=k.get('park'),paint=k.get('paint'),pitch=0x82b06c,track=0xbb5740,N=42
 const halfLen=42.2
 m.flat(x,.094,z,92.4,84.4,0,track)
 for(let s of [-1,1])m.disc(x,.094,z+s*halfLen,46.2,46.2,track,64)
 for(let j=0;j<=8;j++){
  const r=36.52+1.181*j
  for(let s of [-1,1]){
   paint.flat(x+s*r,.127,z,.104,84.42,0,snow)
   for(let i=0;i<N;i++){
    const bound=(i,d)=>[x+s*cos(i*PI/N)*d,.128,z+s*halfLen+s*sin(i*PI/N)*d]
    paint.quad(bound(i,r),bound(i+1,r),bound(i+1,r+.104),bound(i,r+.104),snow)
   }
  }
 }
 m.flat(x,.109,z,72.7,84.54,0,0x689855)
 for(let s of [-1,1])m.disc(x,.111,z+s*halfLen,36.35,36.35,0x689855,52)
 for(let j=-5;j<=5;j++){
  turf.flat(x,.123,z+j*9.61,69.2,9.65,0,j%2?[.76,2.68,.54]:[.72,2.17,.52],[0,0,6.67,1])
 }
 const line=(x1,z1,w,d,a=0)=>paint.flat(x+x1,.149,z+z1,w,d,a,snow)
 line(0,0,68,.17);m.ring(x,.145,z,9.15,.18,snow,52);m.disc(x,.148,z,.226,.226,snow)
 for(let s of [-1,1]){
  line(34*s,0,.156,105);line(0,52.5*s,68.13,.156)
  m.disc(x,.148,z+41.5*s,.223,.223,snow)
  for(let v of [-1,1]){
   line(20.16*v,s*44.25,.172,16.54);line(9.16*v,s*49.75,.172,5.5)
   m.pole(x+3.66*v,.145,z+52.5*s,.073,2.44,snow,.074,8)
   m.tube(x+3.66*v,2.58,z+s*52.5,x+3.66*v,2.58,z+s*53.43,.052,snow)
   m.tube(x+3.66*v,2.58,z+s*53.43,x+3.66*v,.14,z+s*54.7,.05,snow)
   m.pole(x+34*v,.14,z+s*52.42,.037,1.54,0xeeeecc)
   m.tri([x+34*v,1.68,z+s*52.42],[x+34*v,1.3,z+s*52.42],[x+34*v+.45,1.41,z+s*52.49],0xffc537)
  }
  line(0,s*36,40.42,.17);line(0,s*47,18.32,.17)
  m.tube(x-3.66,2.58,z+s*52.5,x+3.66,2.58,z+s*52.5,.074,snow,.074,8)
  for(let i=-15;i<=15;i++)m.tube(x+i*.245,2.58,z+s*52.5,x+i*.245,.14,z+s*54.7,.009,0xd3d7cd,.008,3)
  for(let i=1;i<=11;i++){
   const Y=.144+i*.199,Z=z+s*(54.7-2.19*(i/12))
   m.tube(x-3.68,Y,Z,x+3.68,Y,Z,.009,0xd3d7cd,.009,3)
  }
 }
 if(!stands)return
 for(const side of [-1,1]){
  for(let j=-1;j<=1;j++){
   const X=x+side*50.6,Z=z+65*j
   m.pole(X,.07,Z,.33,22,0xa7ada8,.17,8)
   m.box(X,21.46,Z,.38,2.2,4.46,navy)
   for(let t=0;t<2;t++)for(let u=-2;u<=2;u++)k.get('light').box(X-side*.266,21.03+t*.89,Z+u*.842,.18,.68,.72,0xffedc8)
  }
 }
 for(let j=0;j<=7;j++){
  const X=x-47.76-j*1.34
  m.box(X,.17+j*.226,z,1.48,.59+j*.45,99,0xb0ada2)
  for(let t=0;t<4;t++)m.box(X,.59+j*.451,z-37+t*24,.61,.45,21.9,j%2?0x487590:0x336077)
 }
 m.box(x-53.39,8.3,z,14.23,.49,103,0xeae9e1)
 for(let i=-3;i<=3;i++)m.pole(x-58.6,.13,z+i*15.8,.18,8.24,0xe1e1e0)
 p.wall(x-52.61,z,11.41,100,8.51)
}

