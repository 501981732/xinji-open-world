import {random,PI} from './math.js'
import {arc,tint} from './mesh.js'
import {letters} from './lettering.js'
import {xyCars,xyProps} from './xinyuSite.js'
import {xyPoster} from './departmentArt.js'
import {parkedLot} from './fleet.js'
import {bench,bollard} from './flora.js'

const half=PI/2,green=0xbace9e,apple=0xc9dda9,pine=0x77966e,seal=0x26282d,chrome=0xc1c1ba,
 gold=0xb8894c,bronze=0x755137,jet=0x201f1f,bright=0xffdea7,sand=0xd0bfa8
// Local picture references show a tall parapet, a projecting northern
// ledge, small top windows and a reflected triangular recess at the corner.
function body(p){
 const {m,k,glass}=p,r=random(433102)
 m.box(-4.93,13.432,-13.611,67.86,18.08,26.98,green)
 m.box(33.94,13.433,-18.219,9.88,18.076,17.786,green)
 m.box(-23.581,2.074,-13.523,30.55,4.707,27.122,seal)
 m.box(18.695,2.073,-13.528,20.74,4.712,27.113,seal)
 m.box(33.924,2.077,-18.185,9.867,4.714,17.834,seal)
 m.box(0,2.065,-21.557,17.02,4.723,11.083,0x8f8069)
 m.box(-.023,21.476,-13.384,77.772,1.992,26.99,green)
 for(const i of [-1,1]){
  m.box(0,22.426,-13.51+i*13.525,77.95,.18,.218,apple)
  m.box(i*38.748,22.44,-13.494,.252,.225,27.14,apple)
  m.box(i*38.769,11.06,-19.586,.22,22.65,15.23,green)
  for(let j=0;j<6;j++){
   const x=i*38.927,z=-11.62-j*2.742
   for(const y of [2.48,19.686]){
    m.box(x,y,z,.11,1.623,1.223,pine)
    glass.box(x+i*.066,y,z,.036,1.312,.976,0x394758)
    m.box(x+i*.186,y-.801,z,.28,.078,1.34,chrome)
   }
  }
 }
 m.box(0,22.421,-13.8,77.462,.095,26.18,0xb6ae9b)
 m.box(0,22.58,-13.778,77.42,.333,25.77,0x939389)
 for(let j=0;j<5;j++)m.box(0,22.738,-4.68-j*4.35,77.42,.171,.107,0xc1bca9)
 // Roof railing, service rooms and condenser units.
 for(let i=0;i<76;i++)m.box(-37.45+i,22.938,-.606,.036,1.01,.037,seal)
 for(const y of [22.936,23.418])m.box(0,y,-.606,75.28,.038,.037,0x64777f)
 for(const x of [-25.68,24.85,2.169]){
  m.box(x,24.447,-22.864,7.89,3.52,6.44,0xb7b9a4)
  m.box(x,26.271,-22.923,8.135,.217,6.752,0x7d8474)
  m.box(x-1.38,23.959,-19.61,1.33,2.358,.236,0x6f7770)
  for(let j=0;j<3;j++){
   const X=x-4.21+4.08*j
   m.box(X,23.452,-13.84,3.085,1.447,2.13,0xc9c7bf)
   for(const i of [-1,1]){
    m.pole(X+i*.727,24.177,-13.84,.61,.12,0x575e60,.61,12)
    m.pole(X+i*.727,24.304,-13.84,.19,.06,0xb5b3a4,.19,8)
   }
   m.tube(X,23,-13.84,X,23,-20.18,.139,0x999993)
  }
 }
 for(let j=0;j<25;j++){
  const x=-37.18+j*3.104
  m.box(x,10.98,-27.112,.188,22.57,.351,0x9daa8e)
  if(j===24)break
  for(let l=0;l<5;l++){
   const y=2.43+l*4.231
   m.box(x+1.38,y,-27.218,1.928,1.863,.061,0x61675d)
   glass.box(x+1.38,y,-27.25,1.847,1.657,.07,0x687b87)
   m.box(x+1.38,y,-27.3,.06,1.763,.066,0xb9b7a6)
  }
 }
 m.box(-38.76,12.085,-5.8,.221,20.64,11.725,green)
 // The windows and expansion joints run behind the two projecting returns.
 for(let i=0;i<28;i++){
  const x=-36.787+i*2.367
  if(x>25.79||x< -19.68||x>1&&x<8.6)continue
  m.box(x,19.875,.051,1.087,1.679,.32,pine)
  glass.box(x,19.858,.13,.856,1.468,.19,0x46545a)
  m.box(x,19.828,.251,.046,1.46,.047,0xd9d8ca)
  m.box(x,20.24,.248,.93,.068,.057,0xbec5ad)
  m.box(x,19.021,.148,1.25,.09,.48,apple)
 }
 for(const x of [-38.647,-20.648,9.437,27.552]){
  m.box(x,13.35,-.024,.274,17.925,.674,0xa8be91)
  m.box(x+.144,13.35,.069,.052,17.925,.387,pine)
 }
 for(const [x,y,w,h,n] of [[-29.65,19.935,19.5,5.581,3],[5.27,18.751,8.215,10.347,1]]){
  m.box(x,y-.44,1.428,w,h,3.453,0x789470)
  m.box(x,y-.276,1.5,w,h,3.422,green)
  for(let j=0;j<n;j++){
   const a=x-w*.5+w*(j+.5)/n
   glass.box(a,y-.16,3.217,w/n-.688,h-1.156,.054,0x71899b)
   for(let k=0;k<3;k++)m.box(a-w/(4*n)+w*k/(4*n),y-.162,3.255,.024,h-1.17,.026,0x687f84)
   for(let k=-1;k<=1;k++)m.box(a,y-.16+k*h*.199,3.257,w/n-.687,.027,.027,0x708189)
  }
  for(let j=0;j<5;j++)k.get('light').box(x-w*.39+j*w*.195,y-.491-h*.5,2.246,.121,.144,.122,bright)
 }
 for(const [x,w,y,h] of [[-29.92,16.81,5.28,8.692],[18.311,16.23,4.879,13.46]]){
  const cols=x>0?3:4,rows=x>0?2:1
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const u=x+w*((i+.5)/cols-.5),v=y+j*h/rows
   m.box(u,v+(h/rows-.14)*.5,.264,w/cols-.142,h/rows-.14,.621,0x606464)
   m.box(u,v+h/(rows*2),.582,w/cols-.218,h/rows-.216,.059,0xb8b4a6)
   xyPoster(k,x<0?6+i:i+(j?0:3),u,v+.142,.617,w/cols-.346,h/rows-.333)
  }
 }
 for(let j=0;j<2;j++){
  m.box(39.04,8.151+6.782*j,-13.647,.418,6.47,6.191,0x626461)
  xyPoster(k,j?1:4,39.266,5.043+j*6.782,-13.647,5.95,6.237,-half)
 }
 m.box(39.894,13.989,-20.976,2.82,18.437,6.593,green)
 glass.box(41.313,13.91,-20.975,.08,17.28,5.45,0x688096)
 for(let j=0;j<9;j++)m.box(41.37,6.172+j*1.931,-20.977,.022,.022,5.525,0x485059)
 for(const j of [-1,0,1])m.box(41.37,13.914,-20.977+j*1.411,.025,17.27,.026,0x485059)
 for(const [lo,hi] of [[-38.834,-8.248],[8.33,29.12]]){
  const n=Math.round((hi-lo)/4.162),w=(hi-lo)/n
  m.box((lo+hi)*.5,.37,.22,hi-lo,.692,.412,0xbbb6ac)
  m.box((lo+hi)*.5,4.224,.633,hi-lo,.226,1.656,0x93958c)
  m.box((lo+hi)*.5,4.107,1.432,hi-lo,.079,.188,chrome)
  for(let j=0;j<n;j++){
   const x=lo+(j+.5)*w
   m.box(x,2.257,.245,w-.114,3.42,.24,seal)
   glass.box(x,2.306,.377,w-.196,3.26,.086,j%3?0x303d45:0x293347)
   m.box(x,2.311,.447,.063,3.276,.079,chrome)
   m.box(x+w*.5,2.226,.363,.136,3.96,.224,0x9aa6a9)
   if(x>5||x< -21){
    const n=x>0?2:1
    for(let t=0;t<n;t++)xyPoster(k,(Math.floor(r()*6)+6)%12,x+(t-(n-1)*.5)*1.398,1.28,.505,1.238,1.954)
    k.get('light').box(x,3.935,.807,1.91,.044,.096,bright)
   }
  }
 }
}


// Two orthogonal panels with a sloped, dark bronze triangular cut at
// street level. Each pane follows the diagonal. No billboard impostors.
function corner(p){
 const {m,k,glass}=p,r=random(916)
 const cornerU=38.876,front=.42,span=9.795,bottom=3.79,top=20.51,apex=12.15
 const a=cornerU-span,b=front-span,y=(j)=>bottom+(top-bottom)*j/10
 for(let face=0;face<2;face++){
  const project=(u,h)=>face?[cornerU,h,b+u]:[a+u,h,front]
  const pane=(l,q,h1,h2)=>{
   const E=v=>Math.min(span,(v-bottom)*span/(apex-bottom))
   const [lo,hi]=[E(h1),E(h2)]
   if(l>=hi-.0001)return
   const L=project(Math.min(l,lo),h1),R=project(Math.min(q,lo),h1),T=project(Math.min(q,hi),h2),S=project(l,h2)
   const color=tint(face?0x8797a3:0x788c9c,.931+r()*.15)
   if(lo<=l+.001)face?glass.tri(L,S,T,color):glass.tri(L,T,S,color)
   else face?glass.quad(L,S,T,R,color):glass.quad(L,R,T,S,color)
   m.tube(...S,...T,.0292,seal,.0292,4)
   m.tube(...L,...S,.028,seal,.028,4)
   if(r()<.5)m.box(S[0],S[1],S[2],.099,.091,.092,chrome)
  }
  for(let i=0;i<5;i++)for(let j=0;j<10;j++)pane(i*span/5,(i+1)*span/5,y(j),y(j+1))
  m.tube(...project(span,apex),...project(span,top),.05,0x4a535c)
 }
 const sw=[a,bottom,front],se=[cornerU,bottom,b],peak=[cornerU,apex,front]
 const mix=(a,b,f)=>a.map((n,i)=>n+(b[i]-n)*f)
 glass.tri(sw,se,peak,0x514337)
 for(let j=0;j<=5;j++){
  const t=j/5,U=mix(sw,se,t)
  if(j<5)m.tube(...mix(sw,peak,t),...mix(se,peak,t),.036,jet)
  m.tube(...U,...peak,.041,jet)
 }
 // Entrance glazing below the sloping panels.
 const u=(cornerU+a)*.5,z=(front+b)*.5,w=span*Math.SQRT2,angle=-PI/4
 const at=(d,v=0)=>[u+(d+v)*Math.SQRT1_2,z+(v-d)*Math.SQRT1_2]
 m.box(u,1.854,z,w,3.943,.249,seal,angle)
 for(let i=0;i<8;i++){
  const [x,d]=at((i-3.5)*w/8,.168)
  glass.box(x,1.701,d,w/8-.081,2.958,.136,0x534b40,angle)
  const [j,b]=at((i-3.997)*w/8,.25)
  m.box(j,1.654,b,.09,3.119,.122,bronze,angle)
  if(i>1&&i<6){
   const [j,b]=at((i-3.5+(i%2?.389:-.389))*w/8,.271)
   m.box(j,1.402,b,.044,1.37,.053,chrome,angle)
  }
 }
 const [j,d]=at(0,.153)
 glass.box(j,3.778,d,w+.08,1.251,.427,0x40362a,angle)
 const [X,Z]=at(0,.49)
 letters(p,126,X+.236,3.281,Z-.236,11.868,1.045,angle,.084)
 for(let i=0;i<8;i++){
  const [x,z]=at((i-3.5)*1.396+.35,.355)
  m.box(x,3.343,z,.039,.573,.054,bronze,angle)
 }
 m.box(j,3.071,d,w+.344,.119,.807,bronze,angle)
 k.get('light').box(j,2.974,d,w-.26,.074,.745,0xffdfbb,angle)
 m.box(28.736,12.25,.421,.727,16.913,.461,0x3d4343)
 m.box(39.006,12.01,-9.56,.43,16.987,.696,0x3d4343)
 m.box(cornerU-span*.5,20.634,.43,10.351,.716,.54,seal)
 m.box(cornerU,20.64,front-span*.5,.52,.721,10.02,seal)
 m.box(28.26,12.48,.327,.296,17.39,.78,0xcbcabf)
 m.box(33.842,21.044,.347,11.638,.182,.78,chrome)
 m.box(39.043,21.015,-4.812,.66,.179,10.93,chrome)
 m.box(33.98,21.64,.133,9.97,1.16,.41,green)
 m.box(38.746,21.647,-4.794,.41,1.143,10.403,green)
 // Cap the return below the inset triangular panel, not above it.
 m.tri([a-.25,3.731,b-.22],[a,3.731,front],[cornerU,3.731,b],seal)
}
function portal(p){
 const {m,k,glass}=p
 letters(p,125,-11.38,13.514,.467,15.496,2.971,0,.174)
 k.get('halo').face(-10.933,12.45,.092,21.68,5.822,0,0xb7976e)
 m.box(-5.394,7.019,.083,15.937,5.366,.668,0x343539)
 m.box(-1.776,10.609,.22,8.263,5.509,.381,0x323136)
 for(let j=0;j<7;j++){
  const x=-12.023+j*2.193,h=j<3?4.014:7.526
  glass.box(x,4.853+h*.5,.489,2.123,h,.204,j%2?0x385267:0x405869)
  m.box(x,6.871,.613,2.18,.053,.068,seal)
  if(j>=3)m.box(x,10.49,.613,2.18,.061,.069,seal)
 }
 m.box(5.974,7.371,.18,5.522,6.007,1.243,green)
 m.box(5.977,7.469,.92,5.034,5.51,.846,seal)
 xyPoster(k,8,5.973,4.881,1.352,4.771,5.204)
 for(const i of [-1,1]){
  m.box(i*8.064,2.4,1.534,.667,4.784,2.688,0x373a3a)
  m.box(i*8.064,.46,1.534,.857,.548,2.827,0x9c9e96)
  m.box(i*5.316,2.286,.389,6.17,4.318,.24,seal)
  for(let j=0;j<4;j++){
   const x=i*(3.003+j*1.484)
   glass.box(x,2.22,.439,1.396,3.882,.183,0x394c58)
   m.box(x,1.603,.542,1.441,.154,.027,0xc04228)
   m.box(x,3.171,.552,1.42,.082,.05,chrome)
   if(j===2)xyPoster(k,6,x,1.165,.551,1.12,1.765)
  }
  m.box(i*2.229,2.296,.33,.215,4.367,.591,0xb69871)
  m.box(i*2.035,1.823,.675,.151,3.222,.081,bronze)
  m.box(i*2.046,1.473,.745,.071,.948,.097,gold)
 }
 m.box(0,3.839,.255,4.485,1.239,.488,0x3c454c)
 m.box(0,4.455,1.26,17.592,.41,4.734,seal)
 m.box(0,4.496,3.639,17.616,.312,.198,chrome)
 for(let j=-4;j<=4;j++)k.get('light').box(j*1.847,4.21,2.601,.241,.078,.233,bright)
 letters(p,125,-.06,3.441,.618,4.169,.773,0,.055)
 m.box(0,.067,1.22,17.622,.212,4.786,0xc9c2b8)
 for(let i=0;i<3;i++)m.box(0,.033+i*.015,5.645-i*.91,17.61,.127+i*.027,.944,0xc9c2ba)
 for(const x of [-1.226,1.226])bollard(k,x,.165,3.69,.097)
}


// The ground-floor gift counter is fictional. Geometry is kept local so
// storefront changes do not change the surveyed street or the bus route.
function gifts(p){
 const {m,k,glass}=p,r=random(249108)
 const oak=0x753d20,cloth=0xf0debc,red=0xb32124
 const lit=k.get('light')
 m.box(0,.057,-7.668,16.859,.229,16.52,0xefe2cd)
 m.box(0,4.408,-7.67,16.844,.249,16.42,0xf4ecdd)
 for(let i=-5;i<=5;i++)m.flat(1.48*i,.175,-7.672,.018,16.402,0,0xb39d80)
 for(let j=0;j<11;j++)m.flat(0,.178,-1.481*j,16.63,.018,0,0xc3b599)
 m.flat(0,.185,-1.141,5.498,2.346,0,0x7b2322)
 for(let t of [-1,1]){
  m.box(t*8.27,2.134,-7.83,.25,4.411,16.32,sand)
  for(let j=0;j<7;j++){
   const z=-1.824-1.93*j
   m.box(t*8.136,2.139,z,.133,3.12,1.834,oak)
   xyPoster(k,(t<0?j:11-j),t*8.054,.687,z,1.644,2.951,t*half)
   lit.box(t*7.941,3.706,z,.276,.123,1.545,bright)
  }
  m.box(t*5.466,.564,-7.81,3.246,.83,8.135,oak)
  m.box(t*5.466,1.05,-7.81,3.409,.172,8.199,cloth)
  for(let j=0;j<4;j++){
   const z=-4.884-1.983*j
   m.box(t*5.466,1.142,z,3.239,.037,1.703,0xccaf83)
   for(let f=0;f<4;f++){
    const x=t*(4.38+f*.731)
    if(t===1){
     // Trapezoidal leather bags with brass buckles, rails and handles.
     const color=[0x73331c,0x3d393c,0x283c46,0xc37a34,0x932525][(f+3*j)%5]
     m.box(x,1.327,z,.41,.33,.20,color)
     m.box(x,1.476,z,.434,.132,.24,tint(color,1.31))
     m.box(x,1.397,z+.126,.091,.05,.032,gold)
     arc(m,x,1.528,z,.117,.11,.015,bronze,0,PI,9)
     m.box(x,1.204,z+.51,.436,.085,.181,0xcbb598)
     m.box(x,1.237,z+.521,.241,.027,.093,chrome)
    }else if(j%2===0){
     m.box(x,1.216,z,.635,.136,.726,0x968041)
     for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const X=x+u*.171+r()*.023,Z=z+v*.174+r()*.021
      m.pole(X,1.271,Z,.067,.108,0xe9bb4a,.088,7)
      m.pole(X,1.379,Z,.088,.072,0xf4d773,.049,7)
      m.pole(X,1.449,Z,.009,.038,0x80532d,.009,4)
     }
    }else for(let v=-1;v<=1;v++){
     const Z=z+v*.254
     m.box(x,1.374,Z,.51,.421,.193,j===1?red:pine)
     m.box(x,1.381,Z,.146,.421,.224,gold)
     m.box(x,1.347,Z+.111,.221,.171,.017,cloth)
    }
   }
  }
  for(let j=0;j<6;j++){
   const z=-1.4-2.366*j
   m.box(t*5.72,4.125,z,3.75,.274,.663,chrome)
   lit.box(t*5.72,3.979,z,3.582,.058,.518,0xfff4df)
   lit.box(t*1.7,4.163,z,.371,.205,.371,0xffecca)
  }
  m.box(t*5.3,2.21,-15.841,5.74,4.23,.31,oak)
  for(let j=0;j<3;j++)xyPoster(k,(t===1?5:8)+j,t*(3.673+1.78*j),.767,-15.656,1.662,2.551)
  m.box(t*2.865,2.276,-.29,1.189,4.46,1.033,0x7e503a)
  k.get('light').box(t*2.316,2.91,-.263,.072,2.22,.551,bright)
 }
 m.box(-.337,.705,-14.602,6.04,1.06,1.606,oak)
 m.box(-.337,.452,-14.593,6.011,.474,1.671,0x492a18)
 m.box(-.337,1.251,-14.61,6.118,.094,1.72,cloth)
 for(let j=-1;j<=1;j++){
  const x=j*1.786-.304
  m.box(x,1.462,-14.46,.041,.364,.082,seal)
  m.box(x,1.721,-14.46,.693,.411,.044,seal)
  glass.box(x,1.721,-14.417,.652,.36,.024,0x445766)
  m.box(x+.35,1.355,-14.241,.213,.094,.154,seal)
 }
 m.box(0,2.675,-15.886,5.04,2.801,.266,0x902c22)
 letters(p,125,0,2.543,-15.677,3.943,.769,0,.036)
 lit.box(0,3.943,-15.586,4.923,.078,.13,bright)
}
function forecourt(p){
 const {m,k}=p
 p.platform(0,13.131,77.702,28.49,0xf1eddf,.094)
 p.platform(10.8,28.67,57.1,4.17,0xe1dace,.091,.031)
 p.platform(34.23,-8.431,10.1,19.73,0xd0c9b4,.085)
 for(let i=-5;i<=5;i++){
  m.flat(i*6.411,.104,12.581,.234,27.487,0,0xaeaaa2)
 }
 for(const v of [5.691,6.172,14.864,15.36,26.576])m.flat(0,.104,v,77.29,.246,0,0xbab3a5)
 for(const [i,[u,v,w,d]] of xyProps.entries()){
  if(i%2){bench(k,u,.084,v);continue}
  m.box(u,.599,v,w,1.044,d,0x5d6764)
  for(const t of [-1,1]){
   m.box(u+t*.321,.557,v,.56,.891,d+.044,0x393d3c)
   m.box(u+t*.321,.799,v+.386,.401,.144,.037,jet)
   m.box(u+t*.321,.528,v+.389,.245,.244,.037,t<0?0x467885:0x888174)
  }
  m.box(u,1.175,v,w+.067,.121,d+.094,0xbabbb2)
 }
 for(let i=-8;i<=8;i++){
  const x=i*4.32
  if(!i||i>=6)continue
  for(let j=-3;j<=3;j++)m.box(x+j*.156,.159,6.047,.155,.144,.236,j%2?jet:0xe4bb28)
 }
 for(const [x,z,n] of [[-29.2,23.12,6],[29.2,21.07,3]]){
  for(let i=0;i<=n;i++)m.flat(x-1.4+2.8*i,.107,z,.106,5.501,0,0xf4ebda)
  m.flat(x+1.4*(n-1),.109,z-2.734,n*2.8,.106,0,0xf4ebda)
 }
 parkedLot(k,xyCars,87611,()=>.003)
}
export function xinyulou(p){
 body(p);corner(p);portal(p);gifts(p);forecourt(p)
}

