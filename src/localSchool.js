// The new residential area surrounds a public school parcel. Only the
// roof envelopes and the parcel are data-derived. All exterior details,
// heights and the access lane are gameplay approximations.
import {parkedLot} from './fleet.js'
import {PI,abs,cos} from './math.js'
import {letters} from './lettering.js'
import {tree,bush} from './flora.js'
const brick=0xab5636,cream=0xe7d6b3,coping=0xe2dacd,grey=0x666355
export function peixinzhuang(p){
 const {m,glass,k}=p,h=(x,z)=>p.g.height(...p.pt(x,z))-p.y
 const surface=(mat,x,z,w,d,H,c)=>k.get(mat).draped([x,z,x+w,z,x+w,z+d,x,z+d],(X,Z)=>h(X,Z)+H,c,.163)
 surface('paving',-67.7,-62.04,76,61.8,.062,0xd6c6a8)
 surface('paving',8.3,-45.24,56.83,45.112,.064,0xccc1af)
 surface('paving',-7.26,-.31,14.68,5.528,.079,0xedcfb3)
 surface('park',-53,-25.4,34.9,20.2,.116,0x87a76d)
 const main=(x,z,w,d,floors)=>{
  const dy=h(x,z),H=floors*3.522+.47
  m.box(x,dy+H*.5-.12,z,w,H+.37,d,0xbf9069,0,0xe7d3a8)
  m.box(x,dy+H+.39,z,w+.45,.652,d+.45,coping,0,0x898681)
  p.wall(x,z,w,d,H+.613)
  for(let s of [1,-1]){
   const a=s===1?0:PI,Z=z+d*.5*s
   const N=Math.round(w/3.37),step=w/N
   for(let i=0;i<N;i++){
    const u=x+(i-(N-1)*.5)*step
    for(let j=0;j<floors;j++){
     const base=dy+.77+j*3.522
     if(abs(u-x)<3.49&&s===1)continue
     m.face(u,base-.149,Z+.038*s,step*.854,2.624,a,cream)
     glass.face(u,base,Z+.081*s,step*.722,2.132,a,0x2e424a,undefined,0x718783)
     for(let n of [-1,1])m.box(u+n*step*.109,base+1.07,Z+.12*s,.065,2.11,.09,coping)
     m.box(u,base+1.391,Z+.12*s,step*.76,.085,.084,coping)
    }
    if(i%3===0)m.box(u-step*.47,dy+H*.5,Z+.18*s,.432,H,.416,brick)
   }
   for(let j=0;j<floors+1;j++)m.box(x,dy+j*3.522+.182,Z+.178*s,w+.265,.153,.467,coping)
   for(let q of [-1,1]){
    for(let j=0;j<floors;j++)glass.face(x+q*(w*.5+.098),dy+.828+j*3.522,z+.222*s+d*.24*s,2.042,2.162,-q*PI/2,0x344c52)
   }
  }
  m.box(x,dy+H*.5+.06,z+d*.5+.316,7.21,H+1.132,.812,brick)
  for(let j=0;j<floors;j++){
   glass.face(x,dy+.326+j*3.522,z+d*.5+.746,5.019,3.221,0,0x22465c)
   for(let q=-2;q<=2;q++)m.box(x+q*.861,dy+1.926+j*3.522,z+d*.5+.778,.077,3.221,.094,coping)
  }
  m.box(x,dy+3.461,z+d*.5+1.484,8.24,.411,3.511,cream)
 }
 main(-28.592,-43.141,62.73,20.887,4)
 main(53.301,-53.516,21.92,14.95,2)
 p.block(-1.777,-57.53,8.56,7.54,14.66,0xcdb698,1)
 p.block(-50.118,-2.874,7.73,3.061,3.094,cream,1)
 for(let s of [-1,1]){
  const r=s<0?65.1:64.42,x=s*(r+5.472)*.5,w=r-5.472
  p.wall(x,-.6,w,.633,1.78)
  for(let k=0;k<w;k+=2.964){
   const X=s*(5.472+k),y=h(X,-.674)
   m.box(X,y+1.039,-.663,.378,2.066,.518,brick)
   m.box(X,y+2.099,-.663,.453,.143,.56,coping)
   if(k+2.18>w)continue
   m.box(X+1.482*s,y+.367,-.664,2.961,.655,.449,0xa68a6e)
   m.box(X+1.482*s,y+1.677,-.664,2.931,.082,.104,grey)
   for(let i=0;i<10;i++)m.box(X+(.312+i*.267)*s,y+1.158,-.663,.036,1.057,.048,grey)
  }
  for(let i=0;i<4;i++){
   const x=(18.607+11.47*i)*s
   tree(k,x,h(x,-3.017),-3.017,6.7+cos(x),0,1)
   bush(k,x-1.23,h(x,-2.76),-2.76,4.389,.79)
  }
  m.box(s*5.575,h(0,0)+1.789,-.732,.84,3.571,1.12,brick)
  m.box(s*5.575,h(0,0)+3.631,-.732,1.12,.231,1.33,cream)
  m.box(s*2.644,h(0,0)+.927,-.591,5.256,1.772,.087,grey)
 }
 m.box(10.924,h(10,0)+1.149,.119,9.623,2.228,.621,brick)
 m.box(10.924,h(10,0)+2.32,.119,9.88,.212,.817,coping)
 letters(p,88,10.924,h(10,0)+.689,.489,8.83,1.182,0,.041)
 p.wall(0,-.586,11.68,.547,1.83)
 p.wall(10.924,.071,9.652,.765,2.453)
 const C=h(32,-17)
 k.get('sport').flat(32,C+.137,-19,30.45,17.24,0,0x568785,[0,0,7,3.6])
 const line=(x,z,w,d)=>m.flat(x,C+.145,z,w,d,0,0xf6e3b2)
 line(32,-19,.1,15)
 for(let s of [-1,1]){
  line(32,-19+s*7.47,28.1,.11);line(32+s*13.97,-19,.112,15.081)
  const x=32+s*14.62
  m.pole(x,C,-19,.131,3.62,0x2e5956)
  m.box(x-s*.832,C+3.342,-19,.138,1.107,1.86,0xedece3)
  m.ring(x-s*1.149,C+3.04,-19,.226,.035,0xde4a29,14)
 }
 for(let j=0;j<5;j++)tree(k,-4.11,h(-4.11,-28.62+j*4.44),-28.62+j*4.44,5.33,0,1)
}

// Estimated north arrival on the apartment side of Shulu, between the
// two central slab blocks. A small stone sign helps distinguish the stop
// from the village east of here. No assumption about a public through road.
export function peixinNorth(p){
 const {m,k,glass}=p,h=(x,z)=>p.g.height(...p.pt(x,z))-p.y
 const slate=0x77634e,sand=0xdfccad,green=0x5c8148
 const bed=(x,z,w,d,c,name='park')=>k.get(name).draped([x,z,x+w,z,x+w,z+d,x,z+d],(a,b)=>h(a,b)+.097,c,.122)
 bed(-15,-40,30,51,0xdbc5ac,'paving')
 bed(-57,-4.9,42,7.31,green);bed(12,-4.9,46,7.31,green)
 const X=20.58
 m.box(X,.702,2.833,12.8,1.418,1.226,slate)
 m.box(X,1.527,2.833,13.26,.243,1.534,sand)
 m.box(X,.195,2.852,13.189,.416,1.572,0x483932)
 p.wall(X,2.85,13.33,1.45,1.679)
 letters(p,89,X,.483,3.521,9.67,.903,0,.042)
 for(const s of [-1,1]){
  m.box(s*9.4,2.073,0,1.798,4.42,1.756,slate)
  m.box(s*9.4,2.82,.943,1.176,2.693,.2,sand)
  m.box(s*9.4,3.04,1.069,.133,1.943,.13,slate)
  p.wall(s*9.4,0,1.84,2,4.65)
  m.box(s*9.4,4.28,0,2.192,.19,2.204,cream)
  for(let i=0;i<7;i++){
   const x=s*(15.2+6.3*i)
   const z=i%2===0?-1.7:-3.63
   tree(k,x,h(x,z),z,5.8+.3*i,i===2?1:0,1)
   bush(k,x,h(x,1.33)+.063,1.33,5.88,.86)
  }
 }
 m.box(0,4.841,0,24.45,.853,3.74,slate)
 m.box(0,4.431,0,25.32,.222,4.12,sand)
 m.box(0,5.369,0,25.49,.232,4.41,slate)
 for(const s of [-1,1])for(let i=0;i<13;i++)m.box(s*(1.721+.476*i),4.94,1.94,.142,.764,.188,0xae8b5c)
 m.box(0,1.51,0,2.521,3.128,3.292,0xa5997c)
 m.box(0,3.15,0,3.114,.267,3.91,slate)
 glass.face(0,1.081,1.653,2.189,1.8,0,0x426474)
 for(let s of [-1,1])glass.face(1.278*s,1.077,0,2.93,1.791,-s*PI/2,0x4a6174)
 p.wall(0,0,2.582,3.38,3.36)
 const spots=[]
 for(let i=0;i<13;i++){
  const x=(i<7?-42:16)+(i%7)*3.17,z=-41.92
  if(i===2||i===8)continue
  spots.push([x,z,i%2===0?0:PI])
  p.wall(x,z,1.837,4.6,1.54)
 }
 parkedLot(k,spots,77711,h)
}
