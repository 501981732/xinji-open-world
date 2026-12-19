import {abs,sin,cos,PI,random} from './math.js'
import {letters} from './lettering.js'
import {exhibition} from './exhibition.js'
import {bench,bush,lamp,bollard} from './flora.js'
import {parkedLot} from './fleet.js'
import {bloom} from './parks.js'

// Centre of the large northern roof. The two lower wings are staggered
// relative to the east-west axis. Roofs and walls have different extents.
export const ART={x:5099.9,z:-1967.4,a:-.114}
const c=cos(ART.a),s=sin(ART.a),half=PI*.5
export const frame=(x,z)=>({x:ART.x+x*c-z*s,z:ART.z+x*s+z*c,h:ART.a})
export const doorway={...frame(-6.71,10.68),h:ART.a-.568}
export const artStop=frame(0,44.4)
export function inGallery(p){
 if(p.mode==='fly'||abs(p.x-ART.x)>26||abs(p.z-ART.z)>26)return false
 const x=p.x-ART.x,z=p.z-ART.z
 return abs(x*c+z*s)<18.42&&abs(z*c-x*s)<15.1
}
export function galleryFloor(x,z){
 x-=ART.x;z-=ART.z
 const u=abs(x*c+z*s),v=z*c-x*s
 if(u<18.77&&v>-15.25&&v<15.23)return .132
 if(u<9.86&&v>15&&v<=35.22)return .127
}
const stone=0xe2ded4,edge=0xc9c3b6,brass=0xac7c4d,bronze=0x6b472a,frameColor=0x493124,tile=0x44434a
function crown(p,x,z,w,d,H,rise){
 const {m,k}=p,side=k.get('metal')
 for(let j=0;j<4;j++){
  const u=j*.871,y=H+j*.193
  m.box(x,y,z,w+2*u,.186,d+2*u,j%2?bronze:0x92603d)
  side.box(x,y+.081,z,w+2*u+.05,.069,d+2*u+.05,brass)
 }
 const atop=H+.684
 m.box(x,atop,z,w+6.15,.23,d+6.15,0x393330)
 const u=w*.5+3.08,v=d*.5+3.08
 for(let i=0;i<4;i++){
  const t=i*half,dx=cos(t),dz=sin(t),depth=i%2?u:v,width=i%2?v:u
  const pt=(a,h)=>[x+a*width*dx*(1-h*.57)-depth*dz*(1-h*.57),atop+.11+h*rise,z+a*width*dz*(1-h*.57)+depth*dx*(1-h*.57)]
  const count=Math.ceil(width*1.53)
  for(let j=0;j<count;j++){
   const a=-1+2*j/count,b=-1+2*(j+1)/count
   m.quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),j%2?tile:0x414149)
   m.tube(...pt(a,0),...pt(a,1),.038,0x53545a,.033,4)
  }
  m.tube(...pt(-1,0),...pt(-1,1),.118,0x39393b,.119,7)
 }
 m.box(x,atop+rise+.056,z,(w+6.16)*.43,.221,(d+6.16)*.43,tile)
 for(const u of [-1,1]){
  m.box(x+u*w*.138,atop+rise+.252,z,w*.11,.26,d*.319,0x55575b)
  k.get('glass').box(x+u*w*.138,atop+rise+.381,z,w*.104,.081,d*.282,0x405260)
 }
}
function glazed(p,x,z,a,w,h,base=0,n=7){
 const {m,glass,k}=p,dx=cos(a),dz=sin(a)
 const t=(o,d)=>[x+dx*o-dz*d,z+dz*o+dx*d]
 const bar=(b,f,y,w0,h0,d,c,batch=m)=>{
  const [u,v]=t(b,f);batch.box(u,y,v,w0,h0,d,c,a)
 }
 bar(0,-.027,base+h*.5,w,h,.11,0x4d5e61,glass)
 for(let i=0;i<=n;i++){
  const x=w*(i/n-.5)
  bar(x,.119,base+h*.5,.146,h,.41,bronze)
  if(i%2===0)bar(x,.338,base+h*.5,.067,h,.053,brass)
  if(i<n){
   const [u,v]=t(x+w/(2*n),.055)
   k.get('pane').face(u,base+.31,v,w/n-.24,h-.72,a,i%3?0x8e6038:0x58351f)
  }
 }
 for(let j=0;j<4;j++)bar(0,.164,base+j*h/3,w,.142,.149,frameColor)
}
function galleryWing(p,x,z){
 const {m,light}=p
 const w=19.4,d=28.73,y=9.64
 p.wall(x,z,w,d,11)
 m.box(x,4.72,z,w,9.86,d,stone)
 for(const side of [-1,1]){
  const faceZ=z+d*.5*side
  glazed(p,x,faceZ+side*.086,side===1?0:PI,10.96,8.742,.42,6)
  for(let j=0;j<15;j++)m.box(x,.615*j+.224,faceZ,w+.012,.046,.084,edge)
  for(let j=-1;j<=1;j++)glazed(p,x+w*.5*side+side*.08,z+j*8.13,-half*side,4.2,8.31,.62,3)
 }
 m.box(x,.291,z,w+1.15,.46,d+.77,0xacaca6)
 m.box(x,.111,z,w+1.58,.172,d+1.22,edge)
 for(const v of [-1,1])light.box(x+v*7.416,9.32,z+d*.5+.62,3.57,.123,.1,0xffcb7b)
 crown(p,x,z,w+.91,d+.87,y,1.89)
}
function mainHall(p){
 const {k,m,light}=p,hw=18.45,hd=15
 for(const side of [-1,1]){
  m.box(hw*side,7.2,0,.47,14.83,hd*2,stone)
  p.wall(hw*side,0,.51,30.16,15)
  for(let j=0;j<4;j++)glazed(p,(hw+.299)*side,10.66-6.96*j,-side*half,3.905,11.38,.447,3)
  m.box(side*11.51,7.089,hd,13.8,14.34,.585,stone)
  p.wall(side*11.59,hd,13.722,.671,14.9)
  for(let j=0;j<21;j++)m.box(side*11.544,.615*j+.21,hd+.3,13.64,.036,.073,edge)
  glazed(p,side*9.143,hd+.41,0,8.993,11.99,.476,5)
  p.wall(4.601*side,17.02,.584,3.52,13)
  m.box(4.611*side,6.544,17.052,.52,13.14,3.99,stone)
  for(let j=0;j<5;j++)m.box(side*(7.61+j*1.04),6.73,17.12,.192,12.465,.739,brass)
  m.box(side*14.177,6.42,17.24,.469,12.71,.892,0xb4936d)
 }
 m.box(0,7.172,-hd,36.93,14.55,.536,stone)
 p.wall(0,-hd,36.9,.58,15)
 m.box(0,10,hd,9.334,8.31,.736,frameColor)
 glazed(p,0,hd+.447,0,9.211,6.898,5.745,6)
 m.box(0,5.77,15.67,9.21,.244,1.418,bronze)
 m.box(0,5.027,15.14,9.173,1.598,.64,stone)
 for(const v of [-1,1]){
  glazed(p,v*3.308,15.031,0,2.646,4.38,.09,2)
  p.wall(v*3.31,15.07,2.68,.433,4.48)
  light.box(v*7.37,5.985,17.14,4.42,.105,.143,0xffda8a)
  m.box(v*1.964,2.267,15.38,.172,4.522,.249,brass)
 }
 letters(p,15,0,4.52,15.505,5.681,.844,0,.026)
 // The visitor gallery is level with the accessible centre aisle.
 for(let i=-5;i<5;i++){
  const x=(i+.5)*1.53
  m.box(x,0.545,22.241,.191,.924,.255,0x8d765d)
  light.box(x,1.022,22.241,.192,.075,.236,0xffedbf)
  p.wall(x,22.242,.2,.259,1.081)
 }
 for(let s of [-1,1]){
  for(let j=0;j<18;j++){
   const x=s*(4.14+j*.538)
   m.box(x,13.118,16.38,.202,1.672,1.38,j%2?bronze:brass)
  }
 }
 crown(p,0,0,37.91,35.1,13.795,2.424)
 exhibition(p)
}
export function artHall(p){
 const {m,k}=p,r=random(7091)
 p.platform(0,12.9,115,56.84,0xe4e0d5,.089)
 p.platform(0,43.3,31,6.88,0xbebbbb,.062)
 p.platform(0,26.44,20,29.31,0xf9f5e8,.122)
 for(let i=-4;i<=4;i++)m.flat(i*2,.127,25.13,.043,19.53,0,0xc5bfb2)
 for(const side of [-1,1]){
  galleryWing(p,side*37.38,14.62)
  const x=side*23.296
  glazed(p,x,13,0,10.83,5.75,.277,6)
  m.box(x,6.096,6.711,10.84,.612,13.41,bronze)
  m.box(x,6.405,6.711,11.2,.161,13.77,tile)
  m.box(x,2.91,.367,10.71,5.97,.517,edge)
  p.wall(x,6.6,10.37,13.2,6.7)
 }
 mainHall(p)
 // The tall light column is on the forecourt, clear of the path from the car.
 m.box(13.78,7.19,31.62,1.521,14.49,1.53,stone)
 m.box(13.78,.391,31.62,2.21,.68,2.24,edge)
 p.wall(13.78,31.62,2.23,2.27,16.9)
 p.light.box(13.78,15.53,31.62,1.259,2.291,1.254,0xffd289)
 for(let i=0;i<5;i++){
  m.box(13.78,16.63+i*.154,31.62,2.03,.086,1.979,bronze)
  if(i<4)m.box(13.78+(i%2?1:-1)*.719,15.57,31.62+(i>1?1:-1)*.719,.124,2.231,.125,bronze)
 }
 for(const side of [-1,1]){
  for(let j=0;j<2;j++){
   const u=side*(22+24*j)
   m.box(u,.427,35.91,12,.726,3.3,0xc5baa6)
   for(let k=0;k<7;k++)bush(p.k,u+(k-3)*1.58,.616,35.931,2.481,1.186)
   bench(p.k,u,.12,38.46)
   p.wall(u,35.94,12,3.28,.91)
  }
  for(let j=0;j<7;j++)p.tree(54.27*side,-13.7+7.78*j,6.74+r()*4,0,1)
  for(let j=0;j<4;j++)lamp(k,side*(9.1+j*13.999),.09,39.04,half,6.11)
  for(let i=0;i<6;i++)bollard(k,side*(1+i*1.51),.08,37.62)
 }
 const cars=[]
 p.platform(-23.344,63.7,48.16,30.8,0xbeb7a7,.08)
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
   const x=-42+i*2.928,z=63+9.48*side
   m.flat(x,.095,z,.126,6.031,0,0xf1ece1)
   if(i!==11&&r()>.51){
    cars.push([x+1.475,z,side<0?PI:0])
    p.wall(x+1.475,z,1.86,4.462,1.52)
   }
  }
 }
 parkedLot(k,cars,648)
 // Path between the covered plaza and the road, plus garden edges.
 for(let j=0;j<13;j++){
  if(j<11)p.tree(-52.66,45.1+7.89*j,6.4+r()*5.8,j%2,1)
  p.tree(33+6*r(),46+j*6.9,5.56+r()*6,j%3,1)
  if(j%3===0)lamp(k,-47.6,.1,47.4+7.6*j,0,7)
 }
 bloom(p,8.58,37.488,1.82,4.5,r,0xf17e42)
}

