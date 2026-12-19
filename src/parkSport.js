import {PI,TAU,cos,sin,abs,hypot} from './math.js'
import {lamp} from './flora.js'

// Local +x goes east and +z south. Two courts, a five-a-side pitch
// and four badminton surfaces are visible in the 2024 Hebei sports photo.
export const XZ={x:1578,z:2450,a:.017}
const ca=cos(XZ.a),sa=sin(XZ.a)
export const parkWorld=(x,z)=>({x:XZ.x+x*ca-z*sa,z:XZ.z+z*ca+x*sa})
export const parkLocal=(x,z)=>({x:(x-XZ.x)*ca+(z-XZ.z)*sa,z:(z-XZ.z)*ca-(x-XZ.x)*sa})
export const COURT={x:119.4,z:45.6,level:.154,rim:3.05,back:12.8,offset:12.425}
const white=0xfffcdf,red=0xbd5f49,teal=0x388e7d,rust=0xd47755,steel=0x275148
const base=COURT.level,line=base+.008

export function courtFloor(x,z){
 const p=parkLocal(x,z)
 if(p.x>109.67&&p.x<148&&abs(p.z-45.6)<15.8)return base
 if(abs(p.x-138)<21.45&&abs(p.z-85)<11.46)return base
 if(abs(p.x-75.1)<10.72&&(abs(p.z-50.95)<8.52||abs(p.z-25.04)<8.52))return base
}

function basketball(p,x,z){
 const {m,k}=p,mat=k.get('sport'),chalk=k.get('paint')
 mat.flat(x,base,z,19.08,31.6,0,red)
 mat.flat(x,base+.002,z,15.02,28.04,0,teal)
 mat.disc(x,base+.004,z,1.8,1.8,rust,32)
 const stripe=(u,v,w,d)=>chalk.flat(x+u,line,z+v,w,d,0,white)
 stripe(0,0,15.09,.055)
 chalk.ring(x,line,z,1.77,.057,white,48)
 for(const s of [-1,1]){
  stripe(7.5*s,0,.06,28.06)
  stripe(0,14*s,15,.06)
  mat.flat(x,base+.004,z+s*11.1,4.9,5.8,0,red)
  stripe(0,s*8.2,4.94,.06)
  for(const d of [-1,1]){
   stripe(2.45*d,s*11.1,.058,5.8)
   stripe(6.6*d,s*12.507,.06,3.021)
   for(let i=0;i<4;i++)stripe(2.526*d,s*(9.07+i*.96),.16,.059)
  }
  chalk.ring(x,line,z+s*8.2,1.755,.053,white,48)
  const t0=.211
  for(let i=0;i<61;i++){
   const arc=(j,r)=>{
    const a=t0+(PI-2*t0)*j/61
    return [x+r*cos(a),line,z+(COURT.offset-r*sin(a))*s]
   }
   chalk.quad(arc(i,6.75),arc(i+1,6.75),arc(i+1,6.687),arc(i,6.687),white)
   if(i<47){
    const key=(j,r)=>[x+r*cos(j*PI/47),line,z+s*(COURT.offset-r*sin(j*PI/47))]
    chalk.quad(key(i,1.25),key(i+1,1.25),key(i+1,1.20),key(i,1.20),white)
   }
  }
  basket(p,x,z,s)
 }
}

function basket(p,x,z,s){
 const {m,k}=p,st=k.get('metal'),trim=0x285144,pad=0x226a62
 const zz=v=>z+v*s,Y=base+COURT.rim,Z=zz(COURT.back)
 st.box(x,base+.1,zz(15.15),1.1,.2,1.49,trim)
 m.box(x,base+.83,zz(15.11),.55,1.63,.71,pad)
 m.box(x,base+1.72,zz(15.11),.49,.18,.65,0xf6e5cf)
 st.tube(x,base+1.57,zz(15.15),x,base+3.27,zz(14.22),.156,trim,.122,7)
 st.tube(x,base+3.27,zz(14.22),x,base+3.29,Z,.103,trim,.095,8)
 for(const i of [-1,1]){
  st.tube(x,base+3.25,zz(13.61),x+i*.51,base+3.7,Z,.039,trim)
  st.tube(x,base+2.56,zz(14.63),x+i*.46,base+3.04,Z,.042,trim)
 }
 k.get('clearBoard').face(x,Y-.15,Z,1.8,1.05,0,0xabcede)
 for(const [dx,y,w,h,c] of [
  [0,-.15,1.89,.092,pad],[0,.907,1.86,.054,white],[0,.023,.59,.042,white],
  [0,.449,.59,.042,white],[.273,.24,.043,.427,white],[-.273,.24,.043,.427,white],
  [.899,.38,.058,1.093,pad],[-.899,.38,.058,1.093,pad]
 ])m.box(x+dx,Y+y,Z,w,h,.054,c)
 st.box(x,Y-.039,Z-s*.088,.144,.063,.188,0xd54826)
 const net=k.get('detail'),pos=(j,r=.235,h=0)=>[x+r*cos(j/32*TAU),Y+h,zz(COURT.offset)+r*sin(j/32*TAU)]
 for(let i=0;i<32;i++){
  st.tube(...pos(i),...pos(i+1),.0128,0xf85021,.0128,6)
  if(i%2)continue
  for(const d of [-1,1]){
   net.tube(...pos(i,.218,-.009),...pos(i+d*3,.141,-.25),.0043,white,.004,3)
   net.tube(...pos(i+d*3,.141,-.25),...pos(i+d*2,.143,-.432),.0038,white,.0038,3)
  }
 }
 p.wall(x,zz(15.15),1.12,1.39,3.38)
}

function fence(p,x,z,w,h,a,spacing=3.08){
 const {m,k}=p,d=Math.ceil(w/spacing),X=u=>x+cos(a)*u,Z=u=>z+sin(a)*u
 for(let i=0;i<=d;i++){
  const t=w*(i/d-.5)
  m.pole(X(t),.072,Z(t),.065,h+.205,steel,.064,6)
 }
 k.get('chain').face(x,.188,z,w,h,a,0x3f6e58,[0,0,w*.979,h*.979])
 for(const y of [.192,.81,h+.077])m.box(x,y,z,w,.066,.057,steel,a)
 p.wall(x,z,w,.114,h,a)
}

function football(p,x,z){
 const {m,k}=p,grass=k.get('park'),chalk=k.get('paint')
 for(let i=0;i<20;i++)grass.flat(x-20.377+i*2.145,base,z,2.15,22.9,0,i%2?0x78ba56:0x91ce67,[0,0,.44,4.16])
 chalk.ring(x,line,z,2.94,.07,white,36)
 chalk.flat(x,line,z,.08,20.04,0,white)
 for(const s of [-1,1]){
  chalk.flat(x+s*20,line,z,.072,20.05,0,white)
  chalk.flat(x,line,z+s*10,40,.073,0,white)
  const goal=x+s*20
  for(const i of [-1,1]){
   m.pole(goal,base,z+i*1.536,.048,2.067,white,.048)
   m.pole(goal+s*.926,base,z+i*1.536,.031,1.86,white)
   m.tube(goal,base+2.05,z+i*1.536,goal+s*.926,base+1.86,z+i*1.536,.039,white)
   k.get('chain').face(goal+s*.463,base,z+i*1.536,.93,1.87,0,0xb9bfa7,[0,0,1,2])
  }
  m.tube(goal,base+2.05,z-1.536,goal,base+2.05,z+1.536,.05,white,.05,7)
  k.get('chain').face(goal+s*.926,base,z,3.09,1.86,PI/2,0xcad5bf,[0,0,3,2])
  chalk.disc(goal-s*6,line,z,.105,.105,white)
  for(let i=0;i<30;i++){
   const t=(j,r)=>[goal-r*s*sin(PI*j/30),line,z+r*cos(PI*j/30)]
   chalk.quad(t(i,5.7),t(i+1,5.7),t(i+1,5.78),t(i,5.78),white)
  }
  fence(p,x+s*21.51,z,23.08,4.8,PI/2)
  if(s>0)fence(p,x,z+11.54,43.02,4.8,0)
  else{
   fence(p,x,z-11.54,43.02-10,4.8,0)
   for(let d of [-1,1])fence(p,x+d*20,z-11.54,3,4.8,0)
  }
 }
}
function badminton(p,x,z){
 const {m,k}=p,chalk=k.get('paint'),mat=k.get('sport')
 mat.flat(x,base,z,21.45,17,0,0xc47755)
 for(const d of [-1,1]){
  const a=x+d*4.57
  mat.flat(a,base+.004,z,6.11,13.39,0,0x489577)
  for(const s of [-1,1]){
   for(const i of [3.05,2.59])chalk.flat(a+s*i,line,z,.048,13.4,0,white)
   for(const i of [1.98,5.94,6.7])chalk.flat(a,line,z+i*s,6.1,.048,0,white)
   chalk.flat(a,line,z+s*4.34,.042,4.72,0,white)
   m.pole(a+s*3.12,base,z,.038,1.55,0x34455a)
  }
  k.get('chain').face(a,base+.806,z,6.24,.73,0,0x302d26,[0,0,12.48,1.47])
  m.box(a,base+1.549,z,6.24,.04,.032,white)
 }
}

export function recreation(p){
 basketball(p,COURT.x,COURT.z)
 basketball(p,COURT.x+18.9,COURT.z)
 badminton(p,75.1,50.95)
 badminton(p,75.1,25.04)
 football(p,138,85)
 for(let s of [-1,1])for(let a of [-1,1])lamp(p.k,128.8+a*20.6,.09,45.6+s*12.8,a<0?0:PI,7.92)
 for(let a of [-1,1])for(let i=0;i<4;i++)p.tree(112.6+i*10.39,45.6+a*17.34,5.675+.442*i,1)
}


export const parkMarkers=[
 ['西门园名石',-92.7,0],['教泽宏深水景',-50.7,0],['篮球场',128.85,45.6],['羽毛球场',75.1,38],['五人制足球场',138,85]
].map(([name,x,z])=>({name,...parkWorld(x,z)}))

export function planPark(ct,k,small){
 ct.save()
 ct.translate(XZ.x,XZ.z);ct.rotate(XZ.a)
 const box=(x,z,w,h,c)=>{ct.fillStyle=c;ct.fillRect(x-w/2,z-h/2,w,h)}
 const grey=small?'#747975':'#7b8278'
 box(-96.75,0,29.5,46.7,grey)
 box(-49,0,70.5,16.19,grey)
 box(-92.7,0,7.62,15.27,'#d0bb94')
 box(-50.7,0,32.6,4.03,'#73acc6')
 box(49,0,65,7.8,grey)
 box(130,5.6,106,12.48,grey)
 ct.beginPath();ct.arc(0,0,21.46,0,TAU);ct.fillStyle=grey;ct.fill()
 ct.beginPath();ct.arc(0,0,4.67,0,TAU);ct.fillStyle='#e0cfab';ct.fill()
 for(let x of [COURT.x,COURT.x+18.9]){
  box(x,COURT.z,19.08,31.6,'#b57855')
  box(x,COURT.z,15.02,28.04,'#54a194')
  box(x,COURT.z,15.02,.86,'#d7d5b8')
 }
 for(let z of [25.04,50.95]){
  box(75.1,z,21.45,17,'#b57855')
  for(let s of [-1,1])box(75.1+s*4.57,z,6.11,13.39,'#489577')
 }
 box(138,85,42.9,22.9,'#acbb8e')
 box(138,85,41.6,21.6,'#538946')
 box(138,85,.75,21.6,'#bfc3a0')
 if(k>.66&&!small){
  ct.lineWidth=1.13/k;ct.strokeStyle='#e0d5a9'
  ct.strokeRect(109.8,29.8,38,31.6)
 }
 ct.restore()
}

