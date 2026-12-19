import * as T from 'three'
import {conifer} from './cypress.js'
import {PI,TAU,sin,cos,abs,min,max,round,mix,hypot,clamp,bound,random} from './math.js'
import {Batch} from './mesh.js'
import {letters} from './lettering.js'
import {conform} from './xinzhong.js'
import {bush,bench} from './flora.js'

// The five central buildings follow the GBA roof centroids. Use one local
// frame for the water, meshes, footfall, collision and approach from the south.
export const QL={x:3676.4,z:-1159.9,a:-.03}
const ca=cos(QL.a),sa=sin(QL.a),half=PI/2
const red=0x98342a,vermilion=0xbd3727,brick=0x87342c,tile=0xc3662b,ochre=0xd8883c,glint=0xf3be60
const teal=0x2d7779,ink=0x213847,cream=0xe3d6bd,white=0xe6ded1,stone=0xb6ae9c,slate=0x646665
const pondZ=73.7,pondW=44.6,pondD=15.4,span=18.6
const spans=[[-10.4,2.8],[0,5.18],[10.4,2.8]]
const arch=z=>.174+1.035*cos((z-pondZ)/span*PI)
const stair=z=>.13+.17*clamp(Math.ceil((21.34-z)/.43),0,11)
export function templePool(g){
 const p=[-1,-1,1,-1,1,1,-1,1].map((q,i,a)=>{
  const u=a[i-i%2]*(pondW*.5-.28),v=a[i-i%2+1]*(pondD*.5-.29)+pondZ
  return i%2?QL.z+sa*u+ca*v:QL.x+ca*u-sa*v
 })
 g.ponds.push({...bound(p),p})
}
export function templeGround(x,z){
 x-=QL.x;z-=QL.z
 const u=x*ca+z*sa,v=z*ca-x*sa
 if(abs(v-pondZ)<span*.5){
  if(spans.some(([x,w])=>abs(u-x)<=w*.5+.06))return arch(v)
  if(abs(v-pondZ)<pondD*.5&&abs(u)<pondW*.5)return
 }
 if(abs(u)<22.91&&abs(v)<16.66)return 2.016
 if(v>=16.66&&v<21.35&&abs(u)<9.55)return stair(v)
 if(abs(u)<26&&v> -65&&v<114||abs(u)<9.34&&v>=114&&v<127)return .121
}

// Curved hips are generated in three dimensions. A trapezoidal lower eave
// joins the middle storey; a shallower ridge caps the upper storey.
export function eave(p,x,z,w,d,y,rise,f,r,turn=false,rich=true){
 const {m,k}=p,glaze=k.get('glaze'),detail=k.get('detail')
 const l=w*.5,t=d*.5
 const pt=(u,v,s,end,dy=0)=>{
  const di=mix(l,f,v),dj=mix(t,r,v)
  const a=end?s*di:u*di,b=end?u*dj:s*dj
  const sweep=abs(u)**7.5*(1-v)**3.1
  return [x+(turn?-b:a),y+rise*(.53*v+.47*v*v)+rise*.335*sweep+dy,z+(turn?a:b)]
 }
 for(const end of [false,true])for(const s of [-1,1]){
  const top=end?r:f,low=end?t:l,n=rich?max(13,round(low*1.65)):11
  const H=hypot((end?l-f:t-r),rise)
  const a=(u,v,h)=>pt(u,v,s,end,h)
  const num=rich?7:4
  for(let i=0;i<n;i++){
   const u=i*2/n-1,U=(i+1)*2/n-1,left=a(u,0),right=a(U,0)
   const reverse=end?s>0:s<0
   for(let j=0;j<num;j++){
    const v=j/num,V=(j+1)/num,L=mix(low,top,v),R=mix(low,top,V)
    const q=reverse?U:u,Q=reverse?u:U
    const start=glaze.uv.length
    const tone=.908-.24*(1-v)**7
    glaze.quad(a(q,v),a(Q,v),a(Q,V),a(q,V),[tone,tone*.705,tone*.741],[q*L*.519,H*v*.484,Q*L*.519,H*V*.484])
    glaze.uv[start+4]=Q*R*.519;glaze.uv[start+6]=q*R*.519
   }
   m.quad(a(u,0,-.291),a(U,0,-.291),right,left,0x432c22,undefined,0x804533)
   m.tube(...a(u,0,-.193),...a(U,0,-.193),.063,teal,.063,5)
   m.tube(...left,...right,.077,ochre,.077,5)
   const col=rich?0x53312a:0x432a26
   m.quad(a(u,0,-.282),a(U,0,-.282),a(U,.55,-.32),a(u,.55,-.32),col)
   if(rich)for(let j=0;j<4;j++){
    const v=mix(u,U,j*.25)
    detail.tube(...a(v,.02,-.289),...a(v,.28,-.361),.039,j%2?0x885b36:0x806944,.043,4)
    detail.tube(...a(v,0,.012),...a(v,.165,.021),.043,ochre,.039,4)
   }
  }
  if(!end)for(const u of [-1,1]){
   for(let i=0;i<num;i++){
    const A=a(u,i/num,.075),B=a(u,(i+1)/num,.075)
    m.tube(...A,...B,.123,tile,.121,7)
    if(i<3&&rich){
     const [X,Y,Z]=a(u,(i+.3)/num,.142)
     m.pole(X,Y,Z,.112,.19,ochre,.066,6)
     m.ellipsoid(X,Y+.233,Z,.103,.187,.106,glint,6,4)
    }
   }
   const [X,Y,Z]=a(u,0,.114)
   m.pole(X,Y-.022,Z,.161,.465,ochre,.027,7)
   if(w>15){
    detail.tube(X,Y-.17,Z,X,Y-.61,Z,.023,0x473a30)
    m.pole(X,Y-.85,Z,.127,.254,0xa37843,.065,6)
   }
  }
 }
 const align=t=>turn?[x,y+rise+.12,z+t]:[x+t,y+rise+.12,z]
 if(r<.02){
  m.tube(...align(-f-.19),...align(f+.19),.162,tile,.162,8)
  for(const s of [-1,1]){
   const [X,Y,Z]=align((f-.09)*s)
   m.pole(X,Y-.07,Z,.217,.37,ochre,.156,8)
   m.ellipsoid(X,Y+.312,Z,.188,.18,.143,tile,8,5)
   m.pole(X,Y+.338,Z,.118,.363,glint,.014,7)
  }
 }
 m.box(x,y-.374,z,turn?d*.799:w*.852,.21,turn?w*.852:d*.799,0x45352f)
}
function pillar(p,x,z,y,h,r,rich=false){
 const {m}=p
 m.pole(x,y,z,r*1.48,.176,stone,r*1.36,10)
 m.pole(x,y+.17,z,r*1.325,.202,0xb3a389,r*1.21,10)
 m.pole(x,y+.32,z,r,h-.32,vermilion,r*.93,10)
 m.pole(x,y+.377,z,r*1.067,.137,0xb97a39,r*1.062,10)
 m.box(x,y+h-.14,z,r*2.44,.29,r*2.47,ink)
 if(!rich)return
 for(let j=0;j<4;j++){
  m.box(x,y+h+j*.183,z+j*.13,.89+j*.401,.167,.82,j%2?ink:teal)
  for(const t of [-1,1])m.box(x+t*(.314+j*.196),y+h+j*.183,z+j*.13+.415,.119,.092,.046,j%2?cream:glint)
 }
}
function tablets(p,i,x,y,z,w,h){
 p.m.box(x,y+h*.5,z,w+.105,h+.156,.23,0x8f6832)
 p.m.box(x,y+h*.5,z+.101,w,h,.108,0x182c35)
 letters(p,i,x,y+h*.084,z+.19,w*.92,h*.836,0,.018)
}
function frieze(p,x,z,w,d,y,h,bays){
 const {k,m}=p
 m.box(x,y+h*.5,z,w,h,d,ink)
 for(const s of [-1,1]){
  k.get('beam').face(x,y,z+s*(d*.5+.012),w,h, s===1?0:PI,0xffffff,[0,0,bays,1])
  k.get('beam').face(x+s*(w*.5+.014),y,z,d,h,-s*half,0xffffff,[0,0,Math.ceil(d*bays/w),1])
 }
 for(const j of [0,h]){
  m.box(x,y+j-.024,z,w+.26,.103,d+.21,0x266b63)
  m.box(x,y+j+.039,z,w+.3,.034,d+.27,0xe3ad58)
 }
}
function lattice(p,x,z,w,h,y,a=0){
 const {m,k}=p
 k.get('pane').face(x,y,z,w,h,a,0x46342a,undefined,0x392d29)
 for(let i=0;i<=8;i++){
  const d=(i/8-.5)*w
  m.box(x+cos(a)*d-sin(a)*.046,y+h/2,z+sin(a)*d+cos(a)*.046,i%2?.041:.086,h,.117,0x87412d,a)
 }
 for(const i of [.08,.24,.39,.68,.81,.96])m.box(x-.06*sin(a),y+i*h,z+.06*cos(a),w,.055,.076,0xa85339,a)
}
function parapet(p,x,z,w,y,n){
 const {m}=p
 for(let j=0;j<=n;j++){
  const u=x+w*(j/n-.5)
  m.box(u,y+.43,z,.173,.958,.18,white)
  m.pole(u,y+.90,z,.119,.132,white,.068,8)
  if(j<n){
   m.box(u+w/(n*2),y+.27,z,w/n,.353,.124,cream)
   m.box(u+w/(n*2),y+.741,z,w/n,.108,.14,white)
  }
 }
}
function mainHall(p){
 const {m,k}=p
 const rock=k.get('granite')
 rock.box(0,1.04,0,45.8,1.914,33.32,0x9b4737)
 rock.box(0,1.931,0,46.14,.173,33.5,cream)
 p.wall(0,-1.185,41.6,27.08,13.7)
 // Leave the main stair and the veranda walkable but close the vertical drop.
 for(const s of [-1,1]){
  p.wall(16.24*s,16.55,13.23,.39,2.7)
  p.wall(22.81*s,0,.26,33.21,2.63)
  p.wall(s*9.39,19,.42,4.92,2.1)
  parapet(p,s*16.03,16.42,13.11,2.02,8)
  const u=s*9.45
  m.tube(u,.22,21.32,u,2.25,16.52,.203,white,.2,6)
 }
 p.wall(0,-16.52,45.58,.36,2.93)
 for(let j=0;j<11;j++){
  const z=21.34-(j+.5)*.43,Y=stair(z)
  rock.box(0,Y-.108,z,18.59,.215,.447,stone)
  m.box(0,Y-.009,z+.211,18.56,.036,.051,0xd5cbb3)
 }
 m.box(0,4.59,-1.186,41.52,5.36,26.99,red)
 const bay=5.634
 for(let j=0;j<8;j++){
  const x=(j-3.5)*bay
  pillar(p,x,15.416,2,4.58,.33,true);p.wall(x,15.416,.726,.726,6.74)
  if(j<7){
   const X=x+bay*.5
   lattice(p,X,12.36,5.28,3.09,2.81)
   m.box(X,2.53,12.38,5.41,.92,.35,0x7c402e)
   m.box(X,6.21,12.43,bay,.35,.43,0x795134)
   if(j>1&&j<5)for(const s of [-1,1])m.pole(X+s*.191,3.5,12.62,.062,.372,0xb89951,.062,7)
  }
 }
 for(const t of [-1,1])for(let j=0;j<6;j++)pillar(p,t*21.7,10.38-j*4.94,2,4.58,.289)
 frieze(p,0,0,43.4,30.55,6.176,1.12,7)
 frieze(p,0,0,44.96,31.6,7.316,.988,11)
 tablets(p,69,0,5.99,16.06,4.05,1.046)
 eave(p,0,0,50.55,35.12,8.55,3.328,17.51,10.374)
 m.box(0,11.6,0,35.6,3.8,21.27,brick)
 for(let s of [-1,1])for(let j=-4;j<=4;j++){
  const x=j*3.867
  lattice(p,x,10.676*s,3.52,1.934,10.674,s===1?0:PI)
  m.box(x-1.834,11.632,10.7*s,.315,2.1,.44,cream)
 }
 frieze(p,0,0,35.95,21.47,12.32,1.07,9)
 frieze(p,0,0,36.72,21.97,13.42,.75,13)
 eave(p,0,0,41.36,24.87,14.35,5.868,10.56,0)
}

function lantern(p,x,z,y,r=.44){
 const {m}=p
 m.tube(x,y,z,x,y+.67,z,.017,slate)
 m.pole(x,y-r*1.04,z,r*.37,r*2.12,ochre,r*.37,8)
 p.k.get('pane').ellipsoid(x,y,z,r,r*.929,r,0xd33219,12,6)
 for(const s of [-1,1])m.pole(x,y+s*r*.84,z,r*.41,.058,glint,r*.41,8)
 m.pole(x,y-r*1.72,z,.053,r*.7,0xd83b1c,.023)
}
function gate(p){
 const {m,k}=p,Z=100.14
 walls(p,-9.61,100.13,4.88,2.67,.48)
 walls(p,7.835,100.17,1.41,2.67,.48)
 for(const s of [-1,1]){
  const x=s*4.928
  k.get('granite').box(x,.33,Z,4.63,.48,10.43,slate)
  m.box(x,2.573,Z,4.4,4.12,9.57,red)
  p.wall(x,Z,4.496,9.71,6.7)
  m.box(s*2.74,2.511,Z+.28,.295,4.16,5.12,0x7a2f25)
  for(const j of [1,-1])for(const u of [2.461,6.52]){
   pillar(p,u*s,Z+5.093*j,.11,4.72,.243,true)
   p.wall(u*s,Z+5.093*j,.51,.51,5)
  }
  lantern(p,x,Z+5.51,3.868,.56)
  lattice(p,x,Z+4.821,2.6,1.84,1.54)
 }
 frieze(p,0,Z,14.04,10.2,4.514,1.148,5)
 eave(p,0,Z,18.85,13.42,5.906,2.941,4.11,0)
 tablets(p,68,0,4.18,Z+5.5,3.596,1.316)
 for(const s of [-1,1]){
  const x=7.93*s
  const rock=k.get('granite')
  rock.box(x,.561,Z+7.41,1.451,.898,1.52,slate)
  rock.box(x,.98,Z+7.41,1.658,.28,1.76,stone)
  rock.pole(x,1.04,Z+7.41,.68,.75,stone,.481,8)
  rock.ellipsoid(x,2.08,Z+7.41,.573,.678,.584,stone)
  for(let i=0;i<8;i++)rock.ellipsoid(x+.51*cos(i*PI/4),2.52,Z+7.41+.47*sin(i*PI/4),.228,.227,.208,cream,7,4)
  p.wall(x,Z+7.41,1.653,1.77,2.37)
 }
}
function walls(p,x,z,w,h,d,turn=false){
 const rock=p.k.get('granite'),a=turn?half:0
 rock.box(x,.06+h*.5,z,w,h,d,0xb86042,a)
 rock.box(x,.327,z,w+.08,.534,d+.11,slate,a)
 p.m.box(x,h+.071,z,w+.12,.19,d+.32,0x4d4a43,a)
 p.m.box(x,h+.202,z,w+.12,.114,d+.167,0x8d887c,a)
 p.wall(x,z,turn?d:w,turn?w:d,h)
}
function pairedHalls(p){
 const {m,k}=p
 for(const s of [-1,1]){
  const x=17.079*s,z=50.912
  k.get('granite').box(x,.41,z,8.4,.62,19.2,stone)
  m.box(x+s*.69,2.61,z,6.39,3.937,18.29,red)
  p.wall(x,z,8.31,19.03,6.15)
  for(let j=0;j<6;j++){
   const Z=z+(j-2.5)*3.54
   pillar(p,x-3.556*s,Z,.643,3.965,.193)
   p.wall(x-3.556*s,Z,.452,.44,4.6)
   if(j!==5)lattice(p,x-2.564*s,Z+1.77,3.18,2.302,1.35,s*half)
  }
  for(const z1 of [z+5.32,z-5.32])lantern(p,x-s*3.77,z1,3.486)
  frieze(p,x,z,8.127,18.63,4.364,.886,3)
  eave(p,x,z,21.89,11.23,5.412,2.15,5.143,0,true,false)
 }
 const x=-1.51,z=-50.26
 p.wall(x,z,22.75,13.34,8.24)
 k.get('granite').box(x,.444,z,23.72,.802,14.47,stone)
 m.box(x,3.23,z-.8,22.52,5.148,11.82,red)
 for(let i=-3;i<=3;i++){
  pillar(p,x+3.523*i,z+6.377,.784,4.712,.224)
  if(i!==3)lattice(p,x+3.523*i+1.76,z+5.139,3.15,2.74,1.704)
 }
 frieze(p,x,z,23.2,13.38,5.18,1.09,6)
 eave(p,x,z,26.6,16.67,6.481,3.291,6.3,0,false,false)
 tablets(p,70,x,4.79,z+6.961,3.19,1.028)
 for(const s of [-1,1]){
  walls(p,s*26.39,15.29,157,2.79,.43,true)
  walls(p,s*25.74,96.32,5.91,2.39,.43,true)
 }
 walls(p,0,-63.026,53,2.71,.463)
}
function incense(p){
 const {m,k}=p,z=39.11,bronze=0x5b5541,deep=0x3b453f,green=0x758475
 k.get('granite').box(0,.2,z,2.11,.198,1.26,0x999187)
 for(const s of [-1,1]){
  for(const v of [-1,1])m.box(s*.536,.458,z+.29*v,.13,.446,.121,deep)
  m.box(s*.807,.976,z,.08,.58,.86,deep)
  const path=[[.748,1.168],[.91,1.32],[.989,1.56],[1.062,1.599],[1.199,1.618]]
  for(let i=1;i<path.length;i++)m.tube(s*path[i-1][0],path[i-1][1],z,s*path[i][0],path[i][1],z,.056,bronze,.055,7)
 }
 m.box(0,.842,z,1.55,.496,.769,deep)
 for(let i=0;i<6;i++)m.box(0,.616+i*.097,z,1.59,.021,.804,i%2?bronze:green)
 m.box(0,1.13,z,1.723,.169,.94,bronze)
 m.box(0,1.217,z,1.57,.071,.86,slate)
 for(let s of [-1,1]){
  m.box(0,1.28,z+s*.411,1.76,.085,.092,deep)
  m.box(s*.831,1.28,z,.092,.087,.834,deep)
 }
 p.wall(0,z,1.768,1.032,1.43)
 for(let j=0;j<9;j++){
  const x=.374*sin(j*5.5),Z=z+.15*cos(j*3.7)
  m.pole(x,1.236,Z,.008,.32+.058*cos(j),0x8a4b2a,.009,5)
  p.light.pole(x,1.553+.058*cos(j),Z,.0095,.014,0xff6631)
 }
 for(const s of [-1,1]){
  const x=s*7.76
  for(const a of [0,4.5]){
   const Z=31.44-a
   k.get('granite').pole(x,.12,Z,.436,.77,0xae7142,.601,11)
   m.pole(x,.784,Z,.629,.107,0xdea379,.621,12)
   bush(k,x,.871,Z,1.37,.58)
   for(let j=0;j<17;j++){
    const theta=2.399*j,r=.13* Math.sqrt(j)
    m.ellipsoid(x+cos(theta)*r,1.51-r*.61,Z+sin(theta)*r,.131,.117,.131,j%3===0?0xffcd90:0xea7e84,6,4)
   }
   p.wall(x,Z,1.19,1.19,.987)
  }
 }
}
function bridges(p){
 const {k,m}=p,y=pondZ,rock=k.get('granite')
 const water=k.get('water')
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)water.flat((i-1.5)*pondW/4,.083,y+(j-.5)*pondD*.5,pondW/4+.02,pondD*.5+.02,0,0x408486)
 for(const s of [-1,1]){
  rock.box(s*pondW*.5,.181,y,.492,.364,pondD+.36,0xb7b3a5)
  for(const [x,w] of [[-17,10.76],[-5.92,5.748],[5.92,5.748],[17,10.76]])rock.box(x,.163,y+s*pondD*.5,w,.202,.513,0x9d9a85)
 }
 const rng=random(4497)
 for(const [x,w] of spans){
  const n=24
  for(let j=0;j<n;j++){
   const a=y-span*.5+j*span/n,b=a+span/n,A=arch(a),B=arch(b)
   rock.quad([x-w/2,A,a],[x-w/2,B,b],[x+w/2,B,b],[x+w/2,A,a],j%2?0xc8bfb0:0xd3c9bb)
   for(let s of [-1,1]){
    const X=x+s*(w*.5-.116)
    rock.quad([X,A+.18,a],[X,B+.18,b],[X,B-.46,b],[X,A-.46,a],cream,undefined,0x756f61)
    m.tube(X,A+.811,a,X,B+.811,b,.053,white,.053,8)
    m.tube(X,A+.414,a,X,B+.414,b,.041,cream,.041,6)
    if(j%2===0||j===n-1){
     rock.box(X,A+.536,a,.148,.912,.144,white)
     rock.ellipsoid(X,A+1.011,a,.097,.129,.097,cream,6,4)
    }
   }
  }
  for(const s of [-1,1])p.wall(x+s*(w*.5-.095),y,.22,span,2.17)
 }
 for(const x of [-16.81,-5.8,5.8,16.81]){
  for(let j=0;j<23;j++){
   const X=x+(rng()-.5)*2.701,Z=y+(rng()<.49?-1:1)*(4.29+rng()*2.49)
   m.disc(X,.122,Z,.214,.171,0x788e49,9)
   if(j%5===0)m.ellipsoid(X,.213,Z,.142,.126,.166,0xeb9c90,7,4)
  }
 }
 for(const s of [-1,1])for(let j=0;j<6;j++){
  const Z=y+(j-2.5)*3.023,X=s*23.54
  rock.box(X,.35,Z,1.167,.418,1.692,slate)
  rock.box(X,1.282,Z,.34,1.89,1.052,stone)
  rock.pole(X,2.267,Z,.573,.277,stone,.281,6)
  p.wall(X,Z,.51,1.13,2.06)
 }
}

function koi(p){
 p.effects.push(group=>{
  const b=new Batch(),fin=new Batch()
  b.ellipsoid(0,0,0,.094,.065,.28,0xf1dec0,9,5)
  b.ellipsoid(.011,.009,-.151,.066,.056,.101,0xe55a21,8,5)
  b.ellipsoid(-.014,.012,.081,.069,.06,.088,0xdf6b2a,8,4)
  for(let s of [-1,1])b.tri([s*.059,.02,-.11],[s*.145,0,.084],[s*.051,0,.037],0xf69b57)
  fin.tri([-.021,0,-.031],[.018,.068,.174],[.062,0,.085],0xf18a49)
  fin.tri([.023,.011,-.019],[-.121,.029,.186],[.011,.016,.098],0xffac76)
  const count=14
  const make=geo=>{
   const obj=new T.InstancedMesh(geo.build(),p.k.mats.solid,count)
   obj.frustumCulled=false;obj.userData.ownsInstanceGeometry=true
   group.add(obj);return obj
  }
  const body=make(b),tail=make(fin),tmp=new T.Object3D()
  return (t,h,q)=>{
   body.visible=tail.visible=hypot(q.x-p.x-2.12,q.z-p.z-73)<92
   if(!body.visible)return
   for(let i=0;i<count;i++){
    const a=i*7.24+t*(.183+.034*(i%3)),u=1.27+i%2*.66,v=2.33+i%4*.784
    const x=[-16.1,-5.21,5.27,16.31][i%4]+u*cos(a),z=pondZ+v*sin(a)
    const [X,Z]=p.pt(x,z),y=p.g.height(X,Z)-p.y+.062+.034*cos(i+t)
    const heading=Math.atan2(u*sin(a),-v*cos(a))
    tmp.position.set(x,y,z);tmp.rotation.y=heading
    tmp.scale.setScalar(.62+.125*(i%5))
    tmp.updateMatrix();body.setMatrixAt(i,tmp.matrix)
    tmp.translateZ(.201*tmp.scale.x)
    tmp.rotation.y+=.62*sin(i+t*7.36)
    tmp.updateMatrix();tail.setMatrixAt(i,tmp.matrix)
   }
   body.instanceMatrix.needsUpdate=tail.instanceMatrix.needsUpdate=true
  }
 })
}
function gardens(p){
 const rng=random(2027119)
 for(const s of [-1,1]){
  p.turf(15.69*s,32.97,13.72,19.71,0x86ad65,.136)
  p.turf(20.12*s,-34.14,11.71,34.38,0x86a850,.136)
  for(let i=0;i<4;i++){
   const x=13.71+i*2.66,z=25+4.52*i
   if(i%2||!i)conifer(p,s*x,z,4.84+rng()*1.63,true)
   else p.tree(s*x,z,6.12+rng()*2.07,0)
   for(let j=0;j<3;j++)bush(p.k,s*(11.7+j*3.89),.126,z+1.601,2.981+rng()*1.36,.53+rng()*.73)
  }
  for(let j=0;j<3;j++)conifer(p,s*(10.641+j*1.84),37.64+j*4.74,4.14+rng()*1.314,true)
  p.tree(s*12.66,42.55,6.21+rng()*2,0)
  for(let i=0;i<6;i++)p.tree(s*(17.6+i%2*4.44),-22-i*7.44,7.71+rng()*2.12,0)
  for(let i=0;i<3;i++){
   const x=s*(9.6+i*6.22)
   p.tree(x,89.4,7.54+rng()*2.13,1)
   bush(p.k,x,.081,87.266,3.76,1.37)
  }
  for(const z of [25.1,40.9,63.4,86,-28,-40]){
   const X=z>55?16.5:z>0?9:12.44
   bench(p.k,X*s,.132,z,s*half)
  }
 }
}
export function temple(p){
 const {k}=p
 // The stone ground is broken into short spans against the relief grid.
 const paving=(x,z,w,d)=>{
  const n=Math.ceil(w/7),t=Math.ceil(d/7),l=w/n,v=d/t
  for(let i=0;i<n;i++)for(let j=0;j<t;j++){
   p.platform(x-w*.5+l*(i+.5),z-d*.5+v*(j+.5),l+.027,v+.027,[1.312,1.335,1.426],.109)
  }
 }
 paving(0,-.614,52.716,133.14)
 paving(0,87.64,52.716,12.74)
 paving(0,103.29,13.7,19.44)
 paving(0,118.84,18.9,18.83)
 for(const s of [-1,1])paving(24.375*s,pondZ,4.34,pondD+.151)
 for(const s of [-1,1]){
  k.get('paint').flat(s*7.19,.125,43.65,.13,43.66,0,slate)
  k.get('paint').flat(s*3.842,.125,96.73,.087,30.59,0,slate)
 }
 const shade=k.get('shadow')
 shade.flat(0,.126,39.11,4.45,2.54,0,0x101016)
 shade.flat(0,.123,18.33,49.59,7.029,0,0x130e0e)
 for(const s of [-1,1]){
  shade.flat(16.44*s,.125,50.91,16.91,25.45,0,0x201013)
  shade.flat(17.41*s,.144,31.13,19.29,21.95,0,0x211213)
  shade.flat(4.31*s,.128,101.15,12.6,14.46,0,0x311415)
  shade.flat(7.93*s,.128,107.55,5.81,5.82,0,0x120d0e)
  for(const z of [31.44,26.94])shade.flat(7.76*s,.132,z,2.92,2.78,0,0x211717)
 }
 mainHall(p);gate(p);pairedHalls(p);bridges(p);gardens(p);incense(p);koi(p)
 conform(p)
}
