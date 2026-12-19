// Faceted corner facing the intersection of Gucheng and Jiaoyu. The
// directory, the chamfer in both roof sources and the two hotel photos
// agree on the quadrant. Wing lengths and the arcade are approximate.
import {PI,cos,sin,random} from './math.js'
import {bush,bollard} from './flora.js'
import {faceKit,mark} from './boulevard.js'
import {parkedLot} from './fleet.js'
const diagonal=-PI/4,cut=5.09117,half=PI*.5
const dark=0x383631,edge=0x69635b,rib=0xc2b6aa,stone=0xd6cbbc,base=0x78726b,warm=0xffc774
function segment(p,a,d,lo,hi,n,top,corner,r){
 const {k,m,glass,light}=p,halo=k.get('halo'),wash=k.get('wash'),pane=k.get('pane')
 const b=(hi-lo)/n,x=(lo+hi)*.5,span=hi-lo,{box,face}=faceKit(p,a,d)
 const glow=(u,y,w,h,v=.51,c=0xff9224)=>{
  face(light,u,y,v,w,h,warm)
  if(w<h)face(halo,u,y,v+.042,w+.956,h,c)
  else face(wash,u,y-.248,v+.042,w,h+.341,0x622309,c)
 }
 face(m,x,.256,.051,span,top-.256,rib,stone)
 for(let j=0;j<n;j++){
  const u=lo+b*(j+.5),fw=b*.82
  if(!corner){
   face(m,u,.46,.09,b-.42,8.39,0x68625d)
   face(glass,u,.685,.154,b-.761,3.871,0x1f2a36,0x3c4e62)
   face(glass,u,5.031,.157,b-.75,3.231,0x1e3140,0x526579)
   for(let k=-1;k<=1;k++)face(m,u+k*b*.22,.62,.177,.085,7.691,dark)
   face(m,u,4.19,.192,fw,.12,dark)
   face(m,u,4.52,.165,fw,.536,edge)
   face(wash,u,4.472,.212,fw,.445,0x773808,0x361b08)
  }
  if(corner){
   if(j!==1)face(m,u,9.1,.064,.92,top-9.92,0x9f9585)
   face(m,u,9.58,.076,fw,top-12.62,0xb4a994)
  }
  for(let f=0;f<3;f++){
   const y=9.352+f*3.963
   const w=corner?(j===1?4.91:2.342):fw-.16
   const side=corner&&j!==1
   const offset=side?(j===0?.095:-.095):0
   const t=u+offset
   face(m,t,y,.095,w+.17,3.05,0x4e4940)
   face(glass,t,y+.136,.112,w-.139,2.759,0x2d3647,0x5e7186)
   if(side){
    for(let q=0;q<2;q++){
     const h=y+.842+q*1.43
     face(light,t,h,.144,.064,.133,warm)
     face(halo,t,h-.151,.17,.606,.521,0xb46d32)
    }
   }else{
    if(!corner&&r()>.77)face(pane,t,y+.298,.128,w-.37,2.525,0x664f44,0xa38b75)
    for(let n=-1;n<=1;n++)face(m,t+n*w*.223,y+.11,.145,.08,2.855,dark)
   }
   for(const t2 of [.725,2.54])face(m,t,y+t2,.15,w-.1,.081,dark)
   face(m,t,y+3.119,.12,w+.166,.18,base)
   face(m,t,y+3.303,.127,w+.066,.619,stone)
   if(corner)glow(t,y+3.103,w+.12,.096,.177)
  }
 }
 for(let j=0;j<=n;j++){
  const u=lo+b*j,w=corner?1.013:.765
  box(m,u,(top+8.95)*.5,.293,w,top-8.95,.412,rib)
  for(let v=9.93;v<top;v+=1.079)face(m,u,v,.518,w,.024,0x7c7063)
  glow(u-w*.435,8.984,.079,top-9.064,.542)
  if(corner||j%3===0)glow(u+w*.435,8.984,.079,top-9.064,.549)
  if(!corner){
   box(m,u,4.729,.413,.847,8.481,.693,rib)
   box(m,u,1.173,.458,.941,1.476,.737,0x7f756b)
   face(wash,u,4.67,.809,.721,2.98,0xf6952f,0x401600)
   box(m,u,4.683,.87,.18,.51,.191,brass)
  }
 }
 box(m,x,8.883,.371,span+.17,.633,.804,base)
 glow(x,8.56,span+.168,.106,.788)
 glow(x,9.111,span+.163,.105,.801)
 box(m,x,top-.421,.424,span+.38,.866,.922,stone)
 for(let i=0;i<3;i++)glow(x,top-.814+i*.321,span+.397,.169,.906)
 box(m,x,top+.104,.294,span+.57,.229,1.38,edge)
}
const brass=0x956943
function reception(p){
 const {m,k,glass,light}=p,{box,face,px}=faceKit(p,diagonal,0)
 const tube=(u,y1,v1,Y,t2,c,rb,z=0)=>{
  const [x,v]=px(u,v1),[xx,vv]=px(u+z,t2)
  m.tube(x,y1,v,xx,Y,vv,rb,c,rb,6)
 }
 // A pair of steps and a red runner wrap the splayed entrance.
 for(let i=0;i<4;i++){
  const v=2.944-i*.372,h=.056+i*.145
  box(m,0,h+.066,v*.5,15.061-i*.125,.146,v,0x403c38,0x81776f)
  box(m,0,h+.077,v-.198,5.008,.152,.401,0xa1231a,0xc33d22)
 }
 box(m,0,.63,.82,14.839,.158,1.764,0x676260)
 box(m,0,.726,.782,4.996,.035,1.783,0xbc3320)
 face(glass,0,.706,.094,14.367,7.79,0x1f3436,0x4c5d6e)
 face(k.get('pane'),0,.73,.105,11.77,3.769,0x634c36,0xb4ac98)
 for(let x=-6;x<=6;x++)face(m,x,.66,.136,.081,7.55,0x413734)
 for(let y of [.717,3.754,4.67,5.94,7.917])face(m,0,y,.164,14.33,.094,dark)
 // Recessed rotating glass door and two inset bays with pots.
 box(m,0,3.925,.798,4.67,.291,1.437,0x44382d)
 for(let j=-4;j<=4;j++){
  const u=sin(j*.35)*2.131,v=cos(j*.35)*1.443
  box(m,u,2.24,v,.083,3.159,.086,dark)
 }
 for(let j=-2;j<=2;j+=4){
  for(const x of [j*1.415,j*3.341]){
   box(m,x,2.92,.547,1.063,4.58,.855,0xa0907d)
   box(light,x,2.947,1.016,.17,1.116,.126,0xffda98)
   face(k.get('halo'),x,1.603,1.112,1.182,2.411,0xffdda2)
   box(m,x,1.092,.589,1.131,.881,.917,base)
  }
  const [x,z]=px(j*2.334,1.23)
  m.pole(x,.661,z,.241,.514,0x49372f,.38,9)
  m.pole(x,1.115,z,.053,.81,0x553a17,.031)
  bush(k,x,1.528,z,1.164,1.25)
 }
 box(m,0,5.208,1.417,14.525,.42,2.91,0x7d5740,0xa87346)
 for(let i=-52;i<=52;i++){
  box(m,i*.137,5.117,2.892,.051,.361,.062,0xb59973)
  if(i%8===0)box(light,i*.137,4.984,2.661,.094,.066,.094,0xfff7ce)
 }
 box(light,0,5.389,2.979,14.582,.077,.076,0xffcc76)
 face(k.get('wash'),0,.764,.188,14.441,3.973,0x345255,0x223038)
 face(k.get('wash'),0,4.844,2.996,14.51,.542,0xff8923,0x65310d)
 for(const u of [-6.451,-1.791,1.89,6.44])tube(u,5.35,2.335,7.139,.276,brass,.056)
 for(const u of [7.01,5.882,-5.882,-7.01])face(light,u,.716,1.024,.076,7.848,0xffcc75)
 const [x,z]=px(0,2.57)
 mark(p,'magn',x,5.552,z,13.774,2.361,diagonal)
 k.get('pool').flat(x,.762,z,13.41,6.44,diagonal,0xffba56)
 k.get('pool').flat(x+3,.124,z+3,16.77,12,diagonal,0xffcc7d)
 k.get('wash').flat(x,4.967,z-.341,13.63,2.71,diagonal,0x574436)
 for(const s of [-1,1]){
  const [u,v]=px(s*3.439,3.61)
  k.get('pool').flat(u,.157,v,10.21,7.44,diagonal,0xc67a2e)
 }
 k.get('shadow').flat(x,.116,z,26,8.82,diagonal,0x47362c)
}
function mass(p){
 const {m}=p,r=random(37236)
 const south=-49.85,north=-52.39,d=-13.33
 const shape=[south,d,d,d,d,north,cut,north,cut,-cut,-cut,cut,south,cut]
 const body=(x,z,w,h)=>{p.wall(x,z,w,h,24.24);m.box(x,11.43,z,w,23.3,h,0xbdb3a3)}
 body((south-cut)/2,(d+cut)/2,-cut-south,cut-d)
 body((d+cut)/2,(north-cut)/2,cut-d,-cut-north)
 m.poly(shape,23.111,0xaaa69c)
 m.poly(shape,.12,0x908573)
 p.wall(-cut*.5,-cut*.5,cut*2.813,cut*1.416,24.112,diagonal)
 m.box(-3.55,11.498,-3.55,12.87,23.182,6.541,0xb4a697,diagonal)
 m.face(0,-.135,0,14.421,23.269,diagonal,0xbab4a7)
 const wall=(a,d,x0,x1)=>{
  const left=x0-.06,right=x1+.06,u=(left+right)/2,w=right-left
  faceKit(p,a,d).face(m,u,-.067,.011,w,23.275,0xc2bbaf)
 }
 wall(PI,cut,-cut,cut)
 wall(half,cut,-cut,cut)
 m.box(-6.456,23.91,-6.456,11.41,1.67,11.41,0xaca897)
 m.box(-21.332,23.946,-3.742,17.169,1.743,13.641,0xaaa392)
 m.box(-3.616,23.945,-21.916,13.213,1.749,17.331,0xaaa392)
 // The stepped cap is taller at the central three bays on each wing.
 segment(p,0,cut,south,-26.708,5,23.304,false,r)
 segment(p,0,cut,-26.708,-cut,4,24.733,false,r)
 segment(p,diagonal,0,-7.2,7.2,3,24.733,true,r)
 segment(p,-half,cut,cut,26.708,4,24.733,false,r)
 segment(p,-half,cut,26.708,-north,5,23.304,false,r)
 m.box(-11.45,23.949,-.282,12.939,1.691,10.7,0xcabfb0)
 m.box(-.26,23.949,-11.449,10.68,1.69,12.95,0xcabfb0)
 for(let i=0;i<4;i++){
  const u=-33.631-i*3.731
  for(const [x,z] of [[u,-6.129],[-6.473,u]]){
   m.box(x,23.715,z,3.024,1.14,4.448,0xa0a29f)
   m.pole(x,24.33,z,1.129,.3,0x555653,1.113,8)
  }
 }
}
export function magnotel(p){
 p.platform(-3.21,18.494,108.65,32.15,0xd5dae5,.086)
 p.platform(26.442,-26.052,45.14,57.019,0xd5dae5,.084)
 p.platform(19.28,-66.932,31.35,35.049,0xd5dae5,.081)
 mass(p)
 reception(p)
 const {m,k}=p
 for(const a of [0,-half]){
  const {box,px}=faceKit(p,a,cut)
  const x=a?28.861:-27.32,w=a?47.385:44.836
  for(let j=0;j<5;j++){
   const u=(a?1:-1)*(7.87+9.472*j)
   const [x1,z1]=px(u,4.47)
   k.get('pool').flat(x1,.127,z1,16,11.738,a,0xffc667)
   box(k.get('wash'),u,.684,2.531,6.3,.012,2.171,0x322718)
  }
  for(let j=0;j<3;j++)box(m,x,.205+j*.159,1.546-j*.192,w,.153,3.618-.384*j,0x6c6965,0x928d85)
  for(let j=0;j<8;j++){
   const u=(a?1:-1)*(10.539+j*5.124)
   const [X,Z]=px(u,5.144);bollard(k,X,.138,Z,.116)
  }
 }
 for(let j=0;j<7;j++){
  const x=38.314-j*6.94
  m.flat(x,.111,10,.181,49.46,0,0x918983)
  m.flat(10,.112,x,49.46,.18,0,0x918983)
 }
 const spots=[]
 for(let j=0;j<12;j++){
  const u=-21.271-j*2.818
  m.flat(u+1.402,.107,18.088,.094,5.557,0,0xf5e5d9)
  m.flat(24.22,.107,u+1.402,5.524,.091,0,0xefece7)
  if(j!==3&&j%4!==2){
   spots.push([u,18.13,j%2===0?PI:0,j%3===1?5:0]);p.wall(u,18.13,1.912,4.62,1.746)
  }
  if(j%4===0||j===3){
   spots.push([24.184,u,-half,0]);p.wall(24.184,u,4.62,1.87,1.63)
  }
 }
 parkedLot(k,spots,73728)
 for(const [x,z] of [[-7.849,23.71],[1.01,26.934],[24.39,-10.723],[30.809,-24.74]]){
  m.box(x,.265,z,3.416,.363,3.362,base,0,0x574632)
  p.tree(x,z,5.872)
  bush(k,x,.448,z,3.15,.741)
 }
}

