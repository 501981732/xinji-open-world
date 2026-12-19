import {eastGates} from './citySlabs.js'
import {qingGates} from './qinghe.js'
import {PI,sin,cos,abs,rect,random,choice,hash} from './math.js'
import {tree,bush} from './flora.js'
import {scatter} from './spring.js'
import {letters} from './lettering.js'

// Public reporting locates the cherry walk between Hexie Rd and Jiaoyu Rd.
// The paving, planting rhythm, entrances and park furniture are approximations.
const axis=.01213
export const streetZ=x=>-1658.6+(x-1125.9)*axis
export const onFlowerWalk=(x,z)=>x>1135&&x<1440&&abs(z-streetZ(x))<10.98
export const walkStart={x:1198.4,z:streetZ(1198.4)-8.285,h:PI*.5+axis,view:PI*.5+axis-.028}
const left=1140,dx=7.12,steps=40
const inTile=(x,z,i,j)=>Math.floor(x/256)===i&&Math.floor(z/256)===j
const gap=(j,side)=>side<0?(j===22||j===23):j===26||j===27
const trunk=(x,side,i)=>[x+dx*.5+sin(i*724+side)*.134,streetZ(x+dx*.5)+side*6.28]
// Apartment gateways occupy gaps in the residential baselines, separate from
// the inferred commercial shop fronts. The two lanes stay passable.
const gates=[
 ...qingGates,...eastGates,
 [1250.4,-2402.56,axis,72,0x413c37,0xd3cbc0,1.21],
 [1183.4,2612.2,PI-.0265,121,0x423830,0xe7cfb2,1.11],
 [939.7,2566.4,-.027,122,0x594238,0xd3c4ad,.98],
 [1079.6,2389.3,PI*.5,123,0x614839,0xe7d2ba,.93],
 [962.8,-1946.65,axis,117,0x453e33,0xd8be9e,.955],
 [781,-1812.5,axis-PI*.5,119,0x495354,0xd9d2c6,.876],
 [780,-1588.4,axis-PI*.5,118,0x664539,0xe9cead,.851],
 [1110.5,-2013.5,axis-PI*.5,116,0x57443b,0xdfc9ab,.891],
 [971.4,-1675.6,axis,50,0x645041,0xddd0b5,1.04],
 [1403.6,-1801.9,axis-PI*.5,51,0x4b3d34,0xe4d2ac,1.24],
 [1260,-1899.9,axis+PI,51,0x46403a,0xdcccac,1.32],
 [1422.4,-1586,axis-PI*.5,52,0x824e39,0xddc094,.97],
 [1265,-2163,axis,53,0x493d36,0xbca185,.92]
]
export function fixedGardens(g){
 for(const [x,z,a,id,c,b,s] of gates){
  for(const side of [-1,1])g.addCollider(rect(x+cos(a)*side*7*s,z+sin(a)*side*7*s,2.36*s,3.1*s,a,5.5*s,'门柱'))
  g.addCollider(rect(x,z,2.11*s,3.66*s,a,3.18*s,'门卫室'))
 }
 for(const side of [-1,1])for(let i=0;i<steps;i++){
  if(gap(i,side))continue
  const x=left+dx*i,t=x+dx*.5,z=streetZ(t)
  g.addCollider(rect(t,z+side*10.83,dx+.1,.49,axis,side<0?2.9:2.02,'围墙'))
  const [u,v]=trunk(x,side,i)
  g.addCollider(rect(u,v,.29,.29,axis,2.6,'树干'))
  if(i%3===1&&side<0)g.addCollider(rect(t,z+side*9.997,3.29,.82,axis,.6,'花池'))
 }
}
function entry(k,g,gate,rich){
 const [x,z,a,id,frame,stone,s]=gate,Y=g.height(x,z),co=cos(a),si=sin(a)
 const pos=(u,v)=>[x+(co*u-si*v)*s,z+(si*u+co*v)*s]
 const box=(u,y,v,w,h,d,c,t='solid')=>{
  const [X,Z]=pos(u,v)
  k.get(t).box(X,Y+y*s,Z,w*s,h*s,d*s,c,a)
 }
 // Surface slopes gently into the existing footway.
 for(let j=0;j<4;j++){
  const [X,Z]=pos(0,2.73*j-.2)
  k.get('paving').flat(X,g.height(X,Z)+.082,Z,18.15*s,2.8*s,a,0xbabab4)
 }
 for(const side of [-1,1]){
  box(7*side,2.489,0,2.45,5.31,3.12,stone)
  box(7*side,.481,0,2.63,1.06,3.28,frame)
  box(7*side,4.52,0,2.74,.21,3.31,stone)
  box(7*side,2.79,1.57,1.53,3.11,.08,0x77614b)
  box(7*side,2.79,1.626,1.34,2.93,.08,stone)
  box(side*5.128,.513,.34,.18,1.06,.32,0x323334)
  box(side*5.128,1.107,.34,.25,.283,.33,0xadb1a7)
  if(rich){
   box(7*side,2.58,1.77,.355,1.051,.32,0x272421)
   box(7*side,2.58,1.938,.235,.893,.032,0xf1d496,'light')
   for(let i=1;i<10;i++)box(7*side,.11+i*.46,1.564,2.39,.016,.024,0x97886f,'detail')
   for(const b of [-1,1])box(7*side+b*1.026,2.6,1.645,.057,3.35,.071,0xc4b28b,'detail')
   for(let i=0;i<3;i++){
    const [u,v]=pos(8.97*side,i*2.6-2.2)
    bush(k,u,g.height(u,v)+.57,v,2.29,1.167)
    box(8.97*side,.28,i*2.6-2.2,1.43,.61,2.57,frame)
   }
   for(let i=0;i<3;i++)box(3.07*side,.166,3.15+i*.573,3.63,.015,.235,0xe1dcb7,'detail')
  }
  box(3.244*side,4.416,.024,5.065,.121,2.747,frame)
 }
 box(0,4.951,0,17.17,.887,3.816,stone)
 box(0,5.421,0,17.84,.155,4.327,frame)
 box(0,5.567,0,18.26,.131,4.684,frame)
 box(0,5.654,0,17.6,.043,4.2,0xd8c596)
 box(0,4.993,1.948,7.142,1.172,.195,frame)
 box(0,5.579,2.06,7.241,.037,.092,0xc4ae76)
 box(0,4.409,2.06,7.241,.037,.092,0xc4ae76)
 const [X,Z]=pos(0,2.126)
 letters({k},id,X,Y+4.597*s,Z,4.11*s,.756*s,a,.058*s)
 box(0,1.055,0,2.086,2.31,3.57,stone)
 box(0,1.8,0,2.136,1.26,3.6,0x3c5869,'glass')
 for(const side of [-1,1])for(const f of [-1,1])box(1.049*side,1.81,1.782*f,.089,1.31,.089,0x393a3a)
 box(0,2.512,0,2.43,.231,3.89,frame)
 box(0,2.651,0,2.63,.041,4.001,0xbba775)
 if(!rich)return
 const trim=0x3b3933
 box(0,.193,0,2.147,.36,3.631,frame)
 box(0,1.16,0,2.231,.111,3.71,trim)
 box(0,2.396,0,2.216,.122,3.68,trim)
 for(const side of [-1,1]){
  for(let j=-1;j<=1;j++)box(1.068*side,1.762,j*.87,.064,1.188,.058,trim,'detail')
  box(.125*side,1.762,side*1.807,.066,1.18,.046,trim,'detail')
  box(-.492*side,2.23,side*1.818,.968,.038,.04,trim,'detail')
  box(.467*side,1.347,side*1.825,.877,.051,.038,trim,'detail')
  box(side*5.124,1.372,.351,.22,.289,.264,0x232829)
  box(side*5.124,1.382,.491,.14,.126,.017,0x99d7bc,'light')
  box(side*5.124,1.531,.388,.311,.031,.349,trim)
  // Split bollard with reflective collar and a short stop bar.
  box(side*5.128,.928,.34,.208,.126,.325,0xf3ce63)
  box(side*4.689,4.307,.962,.39,.06,.423,0xffda89,'light')
  box(side*2.211,4.307,.962,.39,.06,.423,0xffda89,'light')
  box(side*1.771,4.134,.015,1.076,.418,.152,trim)
  box(side*1.77,4.134,.098,.924,.289,.042,0x478675)
  for(let i=0;i<3;i++)box(side*1.77,4.066+i*.064,.127+i*.001,.088+i*.117,.063,.039,0xdde8cc,'detail')
  for(let i=1;i<=3;i++)box(side*7.02,.177+i*.223,-1.692,2.36,.018,.034,0xa18768,'detail')
 }
 box(0,.927,1.814,.856,.313,.06,0x1e526b)
 for(let j=0;j<4;j++)box(-.247+j*.164,.94,1.85,.099,.109,.021,0xb8d4dc,'detail')
}
export function blossomStreet(k,g,tx,tz,rich){
 for(const gate of gates)if(inTile(gate[0],gate[1],tx,tz))entry(k,g,gate,rich)
 if(tz!==-7||tx<4||tx>5)return
 const solid=k.get('solid'),fine=k.get('detail'),lit=k.get('light'),curb=k.get('curb')
 for(let side of [-1,1])for(let i=0;i<steps;i++){
  const x=left+dx*i,t=x+dx*.5,z=streetZ(t)
  if(!inTile(t,z,tx,tz))continue
  const r=random(hash(327519+i,side)),north=side<0
  const tile=(mat,u,y,v,w,h,d,c)=>{
   const X=t+u-axis*v*side,Z=z+v*side+axis*u
   mat.box(X,g.height(X,Z)+y,Z,w,h,d,c,axis)
  }
  const h=north?2.85:1.937
  const c=north?choice([0xe2cdb4,0xe5d2bc,0xe3d0bb],r):0x985441
  const trim=north?0xf2e2d0:0xb37559,base=north?0xb7a793:0x703827
  // Fit the joints and tactile strips to the same height field as the shoes.
  const strip=(mat,u,y,v,w,d,c)=>{
   const pt=(u,v)=>{
    const X=t+u-axis*v*side,Z=z+v*side+axis*u
    return [X,g.height(X,Z)+y,Z]
   }
   const f=v+d*.5*side,b=v-d*.5*side,l=u-w*.5,h=u+w*.5
   mat.quad(pt(l,f),pt(h,f),pt(h,b),pt(l,b),c,[0,0,w*.46,d*.46],undefined,[0,1,0])
  }
  strip(k.get('promenade'),0,.163,8.223,dx+.006,5.768,choice([0xe6dfd9,0xe4ded4,0xebe6dc],r))
  strip(fine,0,.178,7.947,dx+.012,.352,0xcaa863)
  if(rich){
   for(let j=-1;j<=1;j++)strip(fine,0,.189,7.947+j*.091,dx,.032,0xe6be78)
   for(let j=0;j<11;j++)strip(fine,-dx*.5+j*dx/11,.193,7.948,.012,.348,0x9d7e55)
   tile(fine,0,.171,5.431,dx+.031,.071,.252,0xd4d0c5)
   strip(k.get('shadow'),0,.199,10.454,dx*1.517,2.291,0x654731)
  }
  if(gap(i,side)){
   for(const e of [-1,1])tile(solid,2.29*e,.566,10.73,.18,1.12,.18,0x565b57)
   continue
  }
  tile(solid,0,h*.49,10.83,dx+.032,h,.407,c)
  tile(solid,0,h-.115,10.83,dx+.043,.209,.565,trim)
  tile(solid,-dx*.5,h*.5+.133,10.834,.941,h+.343,.829,c)
  tile(solid,-dx*.5,h+.374,10.834,1.106,.23,1.006,trim)
  tile(solid,0,.38,10.753,dx,.54,.554,base)
  const [u,v]=trunk(x,side,i),ground=g.height(u,v)
  tree(k,u,ground+.127,v,5.61+r()*1.364,4,rich,hash(i,15497*side))
  strip(curb,0,.184,6.365,1.73,1.665,0x578433)
  strip(k.get('shadow'),0,.195,6.365,1.862,1.716,0x241d1b)
  if(!rich)continue
  // Shrub planter, shadow joint, coping and two subtly protruding sconces.
  tile(fine,0,h-.72,10.566,dx,.137,.169,trim)
  tile(fine,-dx*.5,h+.163,10.831,1.083,.058,.968,base)
  tile(fine,-dx*.5,h+.052,10.831,1.211,.092,1.073,trim)
  const count=north?6:12
  for(let l=0;l<count;l++){
   const y=.612+(h-.855)*l/count
   tile(fine,0,y,10.615,dx-.86,.014,.031,north?0xc8b5a0:base)
   if(north)for(const u of [-1.86,.21,2.17])tile(fine,u+(l%2?.6:0),y+.174,10.615,.012,.368,.029,0xcabbaa)
  }
  if(north||i%2===1){
   tile(fine,-dx*.5,h*.664,10.268,.211,.894,.26,0x312b2a)
   tile(lit,-dx*.5,h*.664,10.129,.141,.732,.038,0xe9b661)
   for(let l=-1;l<=1;l++)tile(fine,-dx*.5,h*.664+l*.218,10.1,.191,.022,.061,0x3a302a)
   for(let l of [-1,1])tile(fine,-dx*.5+l*.047,h*.664,10.1,.017,.761,.066,0x403331)
  }
  for(let j=0;j<7;j++){
   const u=t+r()*1.17-.57,v=z+side*6.4+r()*1.12-.55
   bush(k,u,g.height(u,v)+.189,v,1.073,.223)
  }
  if(i%3===1&&north){
   tile(solid,.21,.415,9.997,3.74,.544,.83,0x6c6d6c)
   tile(solid,.21,.686,9.997,3.811,.128,.962,0x949590)
   tile(fine,.093,.759,10.13,3.53,.051,.518,0x51453b)
   for(let j=-1;j<=1;j++){
    const X=t+j*.93,Z=z-10.12
    bush(k,X,g.height(X,Z)+.724,Z,1.385,.622)
   }
   tile(solid,.21,.574,9.427,2.916,.11,.382,0xb6b2a6)
  }
  if(north&&i%2===0)strip(k.get('pool'),-dx*.5,.202,9.722,3.543,2.86,0xe8bc7a)
  for(let q=0;q<79;q++){
   const u=t+(r()-.5)*dx,v=streetZ(u)+side*(5.54+r()*4.674)
   scatter(k,u,g.height(u,v)+.207+r()*.009,v,r,q<11)
  }
 }
}

