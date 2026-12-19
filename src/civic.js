import {PI,TAU,cos,sin,min,max,abs,hypot,round,floor,random,inPoly} from './math.js'
import {letters} from './lettering.js'
import {tree,bush,bench,lamp,bollard,tufts} from './flora.js'
import {conifer} from './cypress.js'
import {path,bloom,lantern} from './parks.js'
import {parkedLot} from './traffic.js'
import {tint} from './mesh.js'
const half=PI*.5,limestone=0xe9e2d3,cream=0xe6dece,pale=0xf4eddf,brass=0xb39353,shade=0x887768
function globePost(p,x,z){
 const {k,m,light}=p
 m.pole(x,.13,z,.415,.482,shade,.39,8)
 m.pole(x,.58,z,.263,.49,brass,.221,10)
 m.pole(x,.96,z,.147,6.21,pale,.108,10)
 m.pole(x,6.24,z,.204,.624,brass,.298,9)
 for(let j=0;j<7;j++){
  const t=TAU*j/7,u=x+cos(t),v=z+sin(t)
  m.tube(x,6.37,z,u,6.81,v,.086,brass,.042,6)
  m.pole(u,6.72,v,.091,.265,brass,.188,7)
  light.ellipsoid(u,7.137,v,.237,.27,.237,0xffdfaa,8,6)
 }
 light.ellipsoid(x,7.69,z,.403,.435,.403,0xffeacc,9,7)
 const glow=k.get('glow')
 for(let a of [0,half])glow.face(x,3.23,z,8.44,8.23,a,0xffc77c)
 k.get('pool').flat(x,.178,z,17.12,17.12,0,0xffc573)
}
// Shifu Square, seen looking south from Shifu Avenue. The open hardscape,
// flanking tree groves and globe lights follow local pictures. No permanent
// sculpture is assumed from photographs of temporary festival installations.
export function square(p){
 const {m,k}=p,r=random(281)
 p.platform(0,-62,237,28.8,0xfaeee2,.129)
 p.platform(5.1,-.5,61.31,148.8,0xf6eee4,.124)
 p.platform(0,-4.8,238,14.3,0xe7d7c1,.13)
 for(let s of [-1,1]){
  const cx=s===-1?-36:46
  m.disc(cx,.13,-4.5,45,43.6,0xb2a99e,81)
  const area=Array.from({length:81},(_,i)=>[cx+44.63*cos(i*TAU/81),-4.5+42.95*sin(i*TAU/81)]).flat()
  k.get('paving').poly(area,.134,0xfff8ea,.217)
  for(let j=0;j<3;j++)m.ring(cx,.141,-4.5,30+j*6.05,.221,0x978b7f,73,.968)
  for(let j=0;j<10;j++){
   const a=TAU*(j+.5)/10
   if(cos(a)*s<-.73)continue
   const x=cx+cos(a)*46.7,z=-4.5+sin(a)*45.1
   if(abs(z+5)<6)continue
   if(j%2===1)globePost(p,x,z)
   bench(k,x,.12,z,a+half)
  }
 }
 for(let j=0;j<4;j++)m.ring(5,.148,-5,5+j*3,.24,0xc69c78,67)
 for(let s of [-1,1]){
  for(let j=0;j<7;j++){
   const z=47.8+j*3.9
   if(j%2===0)globePost(p,5+s*29,z)
  }
  for(let j=0;j<5;j++){
   const x=5+s*(25.7+j*20.48)
   globePost(p,x,-53.9)
   if(j%2)bench(k,x-2.71,.136,-54.1,0)
  }
  for(let j=0;j<201;j++){
   const x=5+s*(r()*91+22.4),z=r()*129-54
   if(abs(z+5)<10||hypot((x-(s<0?-36:46)),z+4.5)<48||abs(x-5)<32||abs(x)>119||z< -49)continue
   if(j%5===0)conifer(p,x,z,5.9+r()*4,true)
   else p.tree(x,z,7.35+r()*5.21,j%3===1?0:1,j%2===0)
   bush(k,x+1.5,.131,z+1,2.55+r()*2,.91+r()*.92)
  }
  for(let j=0;j<7;j++){
   const x=5+s*(19.11+j*13.8)
   p.tree(x,-70.2,8.7+r()*2.1,0)
   if(j%2)bench(k,x,.133,-67.2)
   if(j!==0)bloom(p,x,-71.08,8.65,2.45,r,j%2?0xcc434f:0xf19068)
  }
  m.box(5+s*23,.41,-69.1,11.8,.66,2.56,0x968780)
  bush(k,5+s*23,.75,-69.1,10.93,.67)
 }
 const parking=[]
 for(let j=-26;j<27;j++){
  const x=4+j*3.76
  if(abs(x-5)<17||abs(x-5)>96||abs(x+12)<8)continue
  if(r()<.39)parking.push([x,-61.93,r()<.51?0:PI])
  m.flat(x+1.76,.147,-61.89,.073,5.6,.013,0xf5f2de)
 }
 parkedLot(k,parking,1271)
}
function parc(p,x,z){
 const q=p.g.zone(x,z,'park')?.p
 if(!q)return
 const a=q.map((u,i)=>u-(i%2?p.z:p.x))
 p.k.get('park').poly(a,.067,0xa4ba6c,.093)
 return a
}
export function greenBelt(p){
 // The outline is tagged in OSM. No river, lake or distinctive structures
 // are inferred from the neighbourhood name.
 const {k,m}=p,r=random(788),a=parc(p,-993,-2812)
 if(!a)return
 const lines=[
  path(p,[[224,8],[154,11],[106,5],[37,18],[-38,7],[-111,11],[-175,0],[-230,4]],6.27,0xe2d0c2),
  path(p,[[-201,79],[-167,-21],[-201,-86],[-153,-113],[-46,-108],[-7,-48],[91,-61],[170,-44],[202,30],[139,89],[71,75],[-26,88],[-107,83]],3.95,0xe2d0c2,true),
  path(p,[[48,-77],[8,0],[-11,67],[-25,120]],4.1,0xdbc6b4)
 ]
 for(let j=0;j<580;j++){
  const x=r()*455-227,z=r()*278-148
  if(!inPoly(a,x,z)||abs(z)<13||hypot(x-13,z-7)<54)continue
  if(lines.some(v=>v.some(pt=>hypot(pt[0]-x,pt[1]-z)<5.08)))continue
  p.tree(x,z,6.36+r()*6.91,j%3===0?1:0,j%5===0)
  if(j%4===1)bush(k,x+1.5,.08,z,3.68,1.57)
 }
 for(let j=1;j<lines[0].length;j+=3){
  const [x,z]=lines[0][j]
  if(j%2)bench(k,x,.104,z-4.74)
  else lantern(p,x,.017+z+4.74)
  if(j%2||x< -37){
   p.tree(x,z-8.72,7.76+r()*3.83,0)
   p.tree(x,z+8.85,8.3+r()*3.61,0)
  }
 }
 m.disc(10,.088,7,45,29.5,0xbaa58b,66)
 m.ring(10,.102,7,44.98,.77,0xb1ab9a,72,.657)
}


// The hall and the memorial are represented as exterior landmarks. The
// monument is on the south side, with tree-lined stone rows on the east.
export function memorial(p){
 const {k,m,glass}=p,r=random(6382),grey=0x9f9b96,granite=0xabaaa6,beige=0xece8dd
 const area=parc(p,-185,-11)
 if(!area)return
 // West side of Xinghua Road. Keep the central walk quiet and vehicle-free.
 p.platform(66,-19,88,9.71,0xe3dcd3,.111)
 p.platform(0,-13.3,63.2,27.71,0xe1d6c8,.116)
 p.platform(0,.5,15.64,50.17,0xeae2d7,.119)
 for(let j=0;j<13;j++)m.flat(12.38+7.42*j,.13,-19,.1,9.43,0,shade)
 for(let s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=40.42+j*8.71,z=-19+s*6.35
   if(inPoly(area,x,z)){
    p.tree(x,z,6.85+r()*3.12,j%3===1?1:0,1)
    bush(k,x+3,.117,z,5.72,1.38)
    if(j%3===2)lantern(p,x+1.85,z-s*1.68)
   }
  }
 }
 for(let s of [-1,1]){
  m.box(103.65,1.02,-19+s*6.45,1.38,1.94,3.81,grey)
  m.box(103.65,2.06,-19+s*6.45,1.47,.182,4.04,cream)
  p.wall(103.65,-19+s*6.45,1.44,4.07,2.21)
  for(let i=1;i<=3;i++)m.box(103.65,1.73,-19+s*(3.42-.77*i),.24,.35,.43,granite)
 }
 for(let j=-2;j<=2;j++){
  m.pole(103.65,.112,-19+j*1.66,.134,.92,grey,.114,7)
  m.pole(103.65,.836,-19+j*1.66,.149,.09,limestone)
  p.wall(103.65,-19+j*1.66,.28,.31,1.04)
 }
 // Memorial Hall. A short curved entablature above the red double doors.
 const sideGrey=0xa09e9b
 m.box(0,4.27,-40.22,29.87,8.47,14.61,sideGrey)
 m.box(0,8.63,-40.22,30.52,.28,15.29,0x939390)
 p.wall(0,-40.22,30.21,14.54,8.77)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=s*(5.46+2.54*i)
   m.box(x,3.67,-32.59,2.28,6.8,.71,granite)
   glass.face(x,.79,-32.21,1.85,4.86,0,0x243b44)
   m.box(x,3.69,-32.16,2,.12,.15,grey)
   m.box(x,6.88,-32.48,2.55,.95,.78,sideGrey)
  }
  m.box(14.36*s,5.02,-32.19,1.45,9.99,1.71,grey)
  m.box(3.72*s,4.91,-31.88,1.69,9.79,2.83,granite)
  for(let j=0;j<9;j++)m.box(3.72*s,.56+j*1.05,-30.45,1.72,.023,.04,0x716f6f)
 }
 for(let j=0;j<4;j++)m.box(0,.12+.115*j,-28.84-j*.5,8.33,.16,.53,0xbebdb8)
 m.box(0,2.14,-32.14,6.53,3.38,1.04,0x65211f)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.805
  m.box(x,1.936,-31.59,.758,2.91,.123,0x6b2b26)
  for(let h=0;h<3;h++)m.box(x,1.01+h*.92,-31.512,.578,.762,.073,0x4c221f)
 }
 m.box(0,5.07,-31.11,8.39,2.04,3.77,0x837e77)
 m.box(0,4.14,-31.11,8.58,.23,3.92,granite)
 letters(p,36,0,4.69,-29.205,6.71,1.05,0,.052)
 p.wall(0,-31.5,8.86,3.4,6.12)
 // The central white stone monument. Its dedication follows a published
 // photograph. Individual inscriptions elsewhere are left blank.
 const z=21.66
 for(let j=0;j<6;j++)m.box(0,.172+j*.154,z,17.91-j*.7,.164,15.84-j*.7,beige)
 m.box(0,1.626,z,6.78,1.38,5.24,beige)
 m.box(0,2.46,z,7.04,.354,5.48,limestone)
 m.box(0,3.37,z,5.87,1.62,4.36,cream)
 m.box(0,4.13,z,6.14,.25,4.82,beige)
 m.box(0,9.23,z,3.85,10.01,3.15,0xf1ece1)
 for(let j=0;j<4;j++)m.box(0,14.24+j*.266,z,4.33+j*.38,.295,3.69+j*.4,j%2?0xfff8ea:beige)
 letters(p,37,0,5.01,z-1.595,1.36,8.16,PI,.038)
 p.wall(0,z,15.6,13.89,14.6)
 for(let s of [-1,1]){
  for(let j=-3;j<=3;j++){
   let x=j*2.238
   if(j!==0||s===1){
    m.box(x,1.44,z+s*5.82,.31,1.34,.31,limestone)
    m.ellipsoid(x,2.16,z+s*5.82,.22,.245,.22,limestone,7,4)
    if(j<3&&(j!==-1||s===1)){
     m.box(x+1.1,1.28,z+s*5.82,2.24,.58,.17,0xe3d8c9)
     m.box(x+1.1,1.69,z+s*5.82,2.24,.143,.224,beige)
    }
   }
   if(abs(j)<3)m.box(s*6.71,1.44,z+j*1.96,.31,1.33,.31,beige)
  }
  m.box(s*6.71,1.37,z,.18,.617,11.79,beige)
  m.box(s*6.71,1.764,z,.276,.13,11.79,limestone)
 }
 for(let i=0;i<3;i++){
  const x=19.2+i*11.15
  p.platform(x-2.11,22,3.14,43,0xded6ca,.122)
  for(let j=0;j<8;j++){
   const Z=2.52+5.39*j
   m.box(x,.194,Z,1.63,.29,1.41,grey)
   m.box(x,1.14,Z,.36,1.71,1.018,granite)
   m.box(x,2.14,Z,.48,.29,1.11,limestone)
   p.wall(x,Z,1.57,1.42,2.28)
   conifer(p,x+2.43,Z,5.25+r()*3.73,true)
  }
 }
 for(let j=0;j<116;j++){
  const x=r()*120-61,Z=r()*111-56
  if(!inPoly(area,x,Z)||x>14&&Z<44||abs(x)<19&&Z<43||abs(x)<34&&Z<-1)continue
  if(r()<.45)conifer(p,x,Z,6.92+r()*4.1,true)
  else p.tree(x,Z,9.35+r()*2.72,0,1)
  bush(k,x+1,.1,Z,2.78,1.052)
 }
}
