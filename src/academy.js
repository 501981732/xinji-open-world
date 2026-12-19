import {PI,TAU,cos,sin,abs,random,clamp,min,max} from './math.js'
import {Kit,tint} from './mesh.js'
import {letters} from './lettering.js'
import {lamp,bench,bush} from './flora.js'
import {football} from './athletics.js'

// The west-facing Hebei Xinji Middle School on Jiaoyu South Road and the
// south-facing No. 1 School on Shifu East Avenue are two separate campuses.
export const YIZHONG={x:1738.35,z:-1366,a:.011}
const frost=0xd9dbdb,cream=0xe8e5dc,brick=0xad5745,metal=0x8e9399,tan=0xb5a798
const fz=-34.7
export function academyDeck(x,z){
 const dx=x-YIZHONG.x,dz=z-YIZHONG.z
 const u=dx*cos(YIZHONG.a)+dz*sin(YIZHONG.a),v=-dx*sin(YIZHONG.a)+dz*cos(YIZHONG.a)
 if(abs(u)<12.61&&v<=-64.7&&v>=-72.6)return .14+clamp((-v-64.68)/5.08)*2.94
 if(abs(u+143)<47&&abs(v+179.5)<89)return .138
}
function gate(p){
 const {m,k,glass,light}=p,granite=0x848184,shadow=0x5d5858,rail=0x444b50,pale=0xbdb9ac
 p.platform(0,10.7,135,23.76,0xd5a994,.081)
 p.platform(0,10.61,15.93,23.21,0xf3e6d2,.131)
 p.platform(0,-31.5,24,63.28,0xb0afad,.125)
 for(const s of [-1,1]){
  for(let i=0;i<7;i++)m.flat(s*(10.12+4.3*i),.119,11.48,.133,20.4,0,cream)
  for(let j=0;j<3;j++)m.flat(s*25,.119,1.34+j*10.21,34,.139,0,cream)
  // Black and yellow folding barriers beside the south entrance.
  for(let j=0;j<14;j++){
   const t=s*7.75,h=.79,v=.913,a=j*v+.61
   for(let k of [-1,1]){
    m.tube(t,.113,a+(k+1)*.5*v,t,h,a+(1-k)*.5*v,.031,0x443e32,.032,4)
    m.tube(t,.207,a+(.5+k*.38)*v,t-.022,h-.08,a+(.5-k*.38)*v,.043,0xf3b635,.044,4)
   }
   m.box(t,h,a+v*.5,.055,.059,v,0xe1b04a)
   m.box(t,.17,a,.37,.087,.057,rail)
  }
  p.wall(7.75*s,7.1,.091,13.24,.8)
 }
 // Yellow box marking. Keep it on the forecourt, outside the travel lanes.
 for(let i=0;i<9;i++)for(const s of [-1,1]){
  const x=7.44*s
  m.flat(x*.5,.157,1.94+i*1.41,7.58,.073,-s*.18,0xf5c45d)
 }
 // Building on the right of the entrance integrates the inscribed name wall.
 m.box(11.81,2.09,-1.62,11.84,4.18,4.04,shadow,0,granite)
 m.box(12.98,2.128,.21,9.39,4.091,.58,0x666164,0,0x868288)
 m.box(11.81,4.192,-1.61,11.94,.084,4.09,0x999495)
 m.box(7,1.65,.47,2.29,3.17,.176,0x453d37)
 m.box(7,1.48,.596,1.67,2.91,.09,rail)
 glass.box(7,1.69,.669,1.47,2.41,.047,0x172029)
 for(let x of [6.21,7,7.79])m.box(x,1.51,.71,.058,2.911,.05,metal)
 m.box(7,3.581,.518,2.26,.49,.167,0x2a3037)
 letters(p,49,7,3.377,.623,2.01,.425)
 letters(p,44,12.99,1.115,.632,8.882,1.92,0,.101)
 p.wall(11.79,-1.51,11.88,4.38,4.21)
 // Taller stone monument and information board on the left.
 m.box(-7.9,4.64,-.64,4.02,9.28,1.45,0x989895,0,0xb7b2ac)
 m.box(-9.67,1.827,.391,3.28,3.57,.731,granite)
 m.box(-9.67,2.663,.83,3.28,1.64,.164,0x4b4944)
 for(let j=0;j<3;j++)m.box(-10.75+j*1.061,1.046,.822,.998,.691,.051,[0x97b9ce,0x9aaba4,0xabbcba][j])
 for(let i=0;i<4;i++)letters(p,45+i,-9.41+i*.882+(i>1?.33:0),3.622,.182,.883,5.464,0,.068)
 p.wall(-8.57,0,5.45,1.66,9.19)
 // Rolled partly open in play to leave the original driveway clear.
 for(let s of [-1,1]){
  const begin=s>0?17.69:11.28,span=s>0?184:142
  m.box(s*(begin+span*.5),.271,-.409,span,.49,.65,0xaba597)
  for(let y of [.57,2.36])m.box(s*(begin+span*.5),y,-.409,span,.063,.082,rail)
  for(let j=0;j<span;j+=.465)m.face(s*(begin+j),.48,-.398,.048,1.877,0,rail)
  for(let j=0;j<=span;j+=3.72){
   m.box(s*(begin+j),1.241,-.408,.154,2.5,.217,rail)
   if(j<25)m.box(s*(begin+j),1.968,-.391,.131,.139,.262,pale)
  }
  p.wall(s*(begin+span*.5),-.409,span,.627,2.38)
  for(let j=0;j<9;j++){
   const x=s*(5.731-j*.197)
   m.box(x,1.03,.234,.074,1.71,.188,metal)
   if(j%4===1)m.pole(x,.109,.258,.116,.185,rail)
  }
  for(let y of [.26,1.85])m.box(s*4.96,y,.244,1.906,.144,.21,rail)
  p.wall(s*4.96,.21,1.887,.42,1.86)
  m.box(s*4.03,.956,.25,.344,1.689,.322,rail)
  light.box(s*4.03,1.094,.436,.103,.37,.045,0xf05136)
 }
}
function flag(p){
 const {m}=p
 for(let i=0;i<4;i++)m.box(0,.181+i*.224,fz,6.18-.354*i,.239,4.78-i*.391,i===3?0x4f5256:0xa1988b)
 m.pole(0,1.02,fz,.109,14.31,frost,.061,11)
 m.ellipsoid(0,15.38,fz,.131,.125,.132,0xffcf83,9,5)
 p.wall(0,fz,5.87,4.3,1.73)
 for(let i=0;i<4;i++)m.box(0,.981+i*.12,fz,3.72-i*.19,.125,2.3-i*.21,0x505258)
 p.effects.push(parent=>{
  const kit=new Kit(p.k.mats),cloth=kit.get('solid')
  // Fabric and its inlaid stars share the same continuously moving surface.
  const unit=.106,v=(x,y,d=0)=>[x*unit,-y*unit,d]
  for(let j=0;j<30;j++)for(let l=0;l<5;l++)cloth.quad(v(j,4*l+4),v(j+1,4*l+4),v(j+1,4*l),v(j,4*l),0xd3232b)
  for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   const a=r===3?-PI/2:Math.atan2(5-y,5-x)
   for(const s of [-1,1]){
    const pt=j=>v(x+cos(j*PI/5+a)*r*(j%2?.382:1),y+sin(j*PI/5+a)*r*(j%2?.382:1),s*.016)
    for(let i=0;i<10;i++)cloth.tri(v(x,y,s*.016),pt(i),pt(i+1),0xffd55a)
   }
  }
  const o=kit.make();o.position.set(.071,14.84,fz);parent.add(o)
  const geom=o.children[0].geometry,data=geom.attributes.position,src=data.array.slice()
  let prev=-1
  return t=>{
   if(t-prev<1/36)return
   prev=t
   for(let i=0;i<src.length;i+=3){
    const x=src[i],y=src[i+1],d=src[i+2],s=x/(unit*30),w=sin(x*4.16-t*6.51-y*.39)
    data.array[i]=x*(.843+.066*w*s)
    data.array[i+1]=y-.61*s*s+s*(.166*sin(x*2.31-t*4.12)+w*.04)
    data.array[i+2]=d+s*(.445*w+.13*sin(x*7.11-t*8.11)+.45)
   }
   data.needsUpdate=true;geom.computeVertexNormals()
  }
 })
}


function classrooms(p){
 const {m,k,glass,light}=p
 const body=0xa55649,eaves=0xc4bfba,frame=0xdbdad5
 // Imported outline steps out at the entrance and the two stair cores.
 m.box(1.5,8.53,-88.51,149,17.1,19.11,0x843e32,0,brick)
 p.wall(1.5,-88.51,149,19.11,17.1)
 m.box(1.5,17.21,-88.51,149.46,.48,19.65,cream)
 m.box(1.5,17.76,-88.51,148.65,.67,18.97,eaves)
 for(const s of [-1,1]){
  const a=s<0?PI:0,z=s>0?-78.84:-98.19
  for(let j=-16;j<=16;j++){
   const x=1.48+j*4.476
   if(s>0&&abs(x)<14)continue
   const stair=s>0&&abs(abs(x-1.48)-51.6)<9
   const w=stair?2.87:3.09,v=z+(stair?1.65:0)
   if(stair){
    m.box(x,8.73,z+.71,4.482,17.61,1.65,body)
    m.box(x,17.68,z+.796,4.49,.356,2.06,cream)
   }
   for(let f=0;f<4;f++){
    const y=.96+4.05*f
    m.face(x,y,v,w+.16,2.77,a,frame)
    glass.face(x,y+.09,v+.021*s,w,2.59,a,[0x304b5e,0x273744,0x364d59][(j+f+18)%3],undefined,0x5e7581)
    m.face(x,y+1.91,v+.049*s,w+.11,.069,a,frame)
    for(let t=-1;t<=1;t++)m.face(x+t*w*.25,y+.066,v+.038*s,.065,2.596,a,frame)
    if(s>0)m.box(x,y,v+.052,w+.298,.129,.269,eaves)
   }
  }
  m.box(1.5,4.39,z,149.13,.272,.385,eaves)
  m.box(1.5,16.52,z,149.04,.213,.324,eaves)
  for(let q=-1;q<=1;q++)m.box((s<0?-73.02:76.02),8.43,q*6.1-88.53,.243,16.94,.462,0xa0897e)
 }
 const z=-69.66
 m.box(0,9.32,-76.61,27.93,18.65,8.12,0x9b4639)
 p.wall(0,-76.61,27.98,8.12,20.81)
 m.box(0,1.51,-71.02,25.27,3.14,3.45,tan)
 for(let j=0;j<16;j++){
  const h=3.08-j*.184
  m.box(0,h*.5,-69.61+j*.319,25.19,h,.33,0x9c9997,0,0xaca7a2)
  for(let n=-1;n<=1;n++)m.box(n*6.37,h+.016,-69.61+j*.319,.557,.037,.345,0xba7059)
 }
 for(let j=-4;j<=4;j++){
  const x=j*2.622
  glass.face(x,3.08,-72.49,2.43,3.32,0,0x172c37)
  m.box(x,4.66,-72.42,.091,3.23,.167,0x525862)
  m.box(x,5.82,-72.43,2.47,.108,.143,0x7a766f)
 }
 for(let x of [-12,-6,6,12])m.box(x,4.71,-69.94,.724,3.34,.67,0x883d39)
 m.box(0,7.12,z-1.14,27.99,1.72,4.05,0x9c9993,0,0xcccac4)
 for(let i=-12;i<=12;i++)m.box(i*1.102,7.02,z+.914,.031,1.617,.122,0x858483)
 for(let i=-7;i<=7;i++)light.box(i*1.707,6.242,z,1.031,.04,.081,0xffe6c5)
 for(let i=-9;i<=9;i++){
  let step=abs(i)<=2?3:abs(i)<=4?2:1
  const x=i*1.453,top=18.757+step*1.72,v=z+step*.47
  m.box(x,(8+top)*.5,z-2.015,1.452,top-8,3.87+step*.8,0x626c71)
  glass.face(x,8.017,v,1.453,top-8,0,i%3===0?0x2c4654:0x293d4d,undefined,0x8da8b8)
  m.box(x+.694,(top+8)*.5,v+.048,.073,top-7.96,.138,metal)
  for(let y=8.1;y<top-.04;y+=2.154)m.box(x,y,v+.048,1.464,.057,.13,metal)
  m.box(x,top+.14,z-2,1.47,.238,4.74+step*.93,frost)
 }
 for(let s of [-1,1])for(let j of [0,1]){
  let top=j?23.31:22.12
  m.box((j?3.7:6.65)*s,(8+top)*.5,z+1.06,.38,top-7.97,.856,0xc2bdb5)
 }
 m.box(0,23.91,z+.76,7.81,.346,2.37,frost)
 m.pole(0,23.76,z,.055,6.54,metal,.024,6)
 m.box(0,11.11,-82.42,8.02,22.14,17.83,0xbbbbc0)
}
function courts(p){
 const {m,k}=p,chalk=0xece3cc
 p.platform(-147,-46,48,37,0xdc966c,.073)
 for(let j=-1;j<=1;j++){
  const x=-146.4+j*15.83,z=-46
  m.flat(x,.088,z,14.61,26.83,0,0xbf7756)
  const line=(X,Z,w,d)=>m.flat(x+X,.101,z+Z,w,d,0,chalk)
  line(0,0,14.57,.089)
  m.ring(x,.107,z,1.8,.08,chalk)
  for(let s of [-1,1]){
   line(0,13.359*s,14.62,.079)
   line(7.244*s,0,.081,26.78)
   line(0,7.53*s,4.68,.083)
   m.flat(x,.091,z+10.42*s,4.64,5.75,0,0x55796a)
   for(let t of [-1,1])line(2.34*t,10.43*s,.077,5.81)
   m.box(x,1.44,z+s*14.67,.238,2.86,.244,0x255869)
   m.tube(x,2.64,z+s*14.68,x,3.31,z+s*12.43,.095,0x2a6878)
   m.box(x,3.51,z+s*12.39,1.8,1.05,.091,0xdddcd6)
   m.ring(x,3.057,z+s*12.06,.212,.044,0xc84c2f)
  }
 }
}
export function academy(p){
 const {m,k}=p,r=random(11092004)
 p.platform(0,-28.43,159,58,0xc4c0ac,.062)
 p.turf(-143,-179.5,106,181,0x94b36e,.066)
 football(p,-143,-179.5,false)
 courts(p)
 classrooms(p)
 for(let s of [-1,1]){
  for(let i=0;i<2;i++){
   p.turf(s*(51+i*34),-32,30,51,0x91a964,.077)
   for(let j=0;j<12;j++)p.tree(s*(41+i*34+r()*23),-5-r()*48,8+r()*6,j%3===2?1:0,1)
  }
  p.turf(s*22.78,-29.3,21.06,53.25,0x8dab66,.081)
  for(let j=0;j<7;j++){
   const z=-7.31-j*7.45
   p.tree(s*(13.16+r()*.79),z,13.96+r()*2.43,0,1)
   p.tree(s*(23.12+r()*3.76),z,9.14+r()*3.72,0,1)
   bush(k,s*13.64,.09,z,6.47,1.14)
   m.box(s*12.11,.171,z,.215,.22,7.46,0xb2a08e)
   if(j%3===1){
    lamp(k,11.53*s,.097,z,s>0?PI:0,7.44)
    bench(k,11.35*s,.089,z+2.16,s*PI*.5)
   }
  }
  for(let j=0;j<11;j++)p.tree(s*(32.4+j*11.84),1.16,8.14+r()*3.91,j%4===1?1:0)
  for(let j=0;j<14;j++)p.tree(s*81.11,-84-j*12.67,8.41+r()*4.14,1)
 }
 gate(p);flag(p)
}

