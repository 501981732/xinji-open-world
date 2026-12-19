import {PI,sin,cos,random} from './math.js'
import {tint} from './mesh.js'
import {mallLocal} from './mallSite.js'
import {mallLevel,cinemaFurniture} from './mallWalk.js'
import {plazaTag} from './mallArt.js'
import {poster} from './storeArt.js'
import {shoppers} from './showrooms.js'

const half=PI/2,brass=0xc8a262,stone=0xf6efe4,ink=0x27272f,oak=0xc48d59,white=0xffffff,steel=0x89919a
const palettes=[
 [0x005f64,0x9df4ea,0xcedcce],[0x78514d,0xffd596,0xc0a287],
 [0x028386,0xcbfffc,0xe6f3eb],[0x643f2b,0xf2e6bf,0xe9d7be],
 [0x4e4092,0xffdc42,0x393d5e],[0xe0c2ad,0xfff4e4,0xcdb79e],
 [0x6e6053,0xfadaad,0xe2d1b6],[0x212329,0xff5729,0x595663],
 [0x966892,0xffecfe,0xe9cfa9],[0x463375,0xbeaeff,0x8462a0],
 [0xc47773,0xffebdc,0xe3bba2],[0x957850,0xe7e5c9,0xceb8a0],
 [0xb63f22,0xffdeb0,0x926143],[0xf56d31,0xffefdc,0xefdbbd],
 [0xa46c4b,0xffdfa7,0xf8ebd5],[0x282c32,0xffb870,0x665146],
 [0x353432,0xfece89,0x955d41],[0x6a8465,0xffe2be,0xd5debe],
 [0x83312c,0xffc660,0xb18762],[0xecad35,0xfff1b7,0xe4dfc5]
]
const goods=[0xe8723c,0x5b3941,0x82c6c2,0xf4d987,0x999ab3,0x744d35,0xf3e6c7,0xf6ccc9,0x7b926a,0xda6249]
function windowBay(k,x,y,z,a,w,id,seed){
 const b=k.get('plazaWall'),li=k.get('hall'),pane=k.get('railing'),rng=random(seed)
 const c=cos(a),s=sin(a),style=palettes[id-1],color=style[0],lit=style[1],wall=style[2]
 const pt=(u,h,v=0)=>[x+c*u-s*v,y+h,z+s*u+c*v]
 const box=(m,u,h,v,l,H,d,g)=>m.box(...pt(u,h,v),l,H,d,g,a)
 const plaque=(key,u,h,v,l,H,col=white)=>plazaTag(k,key,...pt(u,h,v),l,H,a,col)
 const toy=id===5||id===10,meal=id>12,arched=id===9||id===6||id===11
 const draw=(u,h,v,r,dy,g)=>b.pole(...pt(u,h,v),r,dy,g,r*.947,7)
 // A return and a full-height floor behind each glass bay keep oblique
 // views opaque, even when the player looks along a row of shop fronts.
 box(b,0,2.513,-3.107,w,5.21,.18,wall)
 box(b,0,-.041,-1.48,w,.126,3.05,wall)
 box(b,0,4.128,-1.48,w,.174,3.141,toy?ink:stone)
 box(b,0,4.953,-.14,w,1.617,.46,stone)
 box(b,0,3.986,0,w-.215,1.209,.344,color)
 box(b,0,.184,.04,w-.116,.298,.231,tint(color,.65))
 for(const dir of [-1,1]){
  box(b,dir*(w*.5-.087),2.637,-1.411,.174,5.46,3.38,stone)
  box(b,dir*(w*.5-.32),2.249,.022,.34,4.561,.301,color)
  box(li,dir*(w*.5-.529),1.889,.179,.034,3.134,.052,lit)
  box(b,dir*(w*.5-.181),.223,.186,.318,.411,.131,brass)
  box(b,dir*w*.158,1.831,.079,.059,3.117,.078,toy?lit:steel)
 }
 box(li,0,3.41,.176,w-1.02,.064,.045,lit)
 box(li,0,4.606,.153,w-.31,.054,.05,lit)
 const inkColor=[6,20].includes(id)?0x56342c:white
 plaque('s'+id,0,3.573,.189,Math.min(w-1.44,4.33),.901,inkColor)
 for(let j=-1;j<=1;j++){
  const u=j*(w-.94)/3
  pane.face(...pt(u,.311,.121),(w-1.04)/3-.035,3.083,a,0x8ea8bc)
  box(li,u,3.967,-1.34,(w-1.11)/3-.22,.047,.105,0xfff3da)
  if(!arched)continue
  const R=(w-.85)/6-.14
  for(const sign of [-1,1])box(b,u+sign*R,1.098,.21,.092,1.75,.066,brass)
  const at=j=>pt(u+cos(j)*R,1.966+sin(j)*1.235,.207)
  for(let n=0;n<14;n++)b.tube(...at(PI*n/14),...at(PI*(n+1)/14),.046,brass,.046,6)
 }
 if(meal){
  for(let j=-1;j<=1;j++){
   const u=j*w*.281
   draw(u,.07,-1.063,.153,.645,ink)
   draw(u,.702,-1.063,.58,.078,oak)
   draw(u,.781,-1.063,.083,.126,white)
   for(const t of [-1,1]){
    draw(u+t*.822,.021,-1.066,.069,.439,ink)
    draw(u+t*.822,.451,-1.066,.346,.114,color)
    box(b,u+t*1.127,.78,-1.066,.127,.56,.491,wall)
   }
   box(b,u,2.305,-2.857,1.816,.791,.088,ink)
   for(let n=0;n<5;n++)box(li,u-.173,2.569-n*.124,-2.798,.9+.315*rng(),.037,.038,0xffd188)
   b.pole(...pt(u,2.276,-1.066),.024,1.743,ink,.024,5)
   b.pole(...pt(u,2.237,-1.066),.326,.229,color,.099,10)
   li.disc(...pt(u,2.232,-1.066),.284,.284,0xffedc2,9)
  }
  box(b,0,.583,-2.683,w-.81,1.16,.59,oak)
  box(b,0,1.17,-2.64,w-.727,.109,.722,stone)
 }else{
  for(let r=0;r<4;r++){
   const h=.467+r*.576
   box(b,0,h,-2.656,w-.512,.087,.681,oak)
   box(li,0,h-.048,-2.437,w-.758,.019,.045,0xffeace)
   const count=toy?10:13
   for(let v=0;v<count;v++){
    const u=((v+.5)/count-.5)*(w-1.41)
    const g=goods[Math.floor(rng()*goods.length)]
    if(toy&&r%2===0){
     b.ellipsoid(...pt(u,h+.247,-2.51),.21,.222,.211,g,7,4)
     for(const dir of [-1,1])draw(u+.116*dir,h+.358,-2.503,.061,.143,g)
    }else{
     const H=.184+rng()*.31
     box(b,u,h+.041+H*.5,-2.556,(w-1.716)/count*(.548+rng()*.412),H,.264,g)
    }
   }
  }
  for(const dir of [-1,1]){
   const u=dir*w*.234
   box(b,u,.467,-.913,w*.341,.896,1.049,toy?0xeca91b:wall)
   box(b,u,.397,-.396,w*.341-.177,.502,.097,toy?color:oak)
   box(b,u,.949,-.91,w*.352,.113,1.139,stone)
   for(let i=0;i<6;i++){
    const f=u+(.1+.166*i-.512)*w*.316
    const t=1.04+(.47-.12*(i%3))*rng()
    box(b,f,(t+1.01)*.5,-.973,.269,t-1.01,.36,goods[(i+id)%10])
    if(id===3||toy)draw(f,t,-1.023,.112,.123,white)
   }
   if(toy)for(const q of [-1,1])box(li,u+q*.367,3.831,-1.471,.072,.047,2.642,0xabaeff)
  }
 }
}


function cinemaLobby(k){
 const m=k.get('plazaWall'),l=k.get('hall'),y=mallLevel(2)
 const orange=0xf77d25,yellow=0xffcc57,ebony=0x343139
 m.box(0,y+2.855,-86.11,39.84,5.731,.391,ebony)
 l.box(0,y+5.379,-85.889,39.63,.065,.048,0xffd594)
 for(const s of [-1,1]){
  for(const u of [4.3,10.42,16.32]){
   m.box(s*u,y+2.678,-85.753,.189,5.417,.315,0xc16937)
   l.box(s*u,y+2.73,-85.563,.061,5.421,.052,0xffeba9)
  }
  m.box(s*13.3,y+2.424,-85.769,5.78,4.641,.381,0x221f2b)
  plazaTag(k,s<0?'snacks':'theatre',s*13.32,y+3.24,-85.512,3.442,.83,0,0xffd77e)
  for(let j=0;j<4;j++)l.box(s*13.318,y+2.96+j*.071,-85.532,5.498,.029,.082,j%2?orange:yellow)
 }
 for(let i=-1;i<=1;i++){
  const u=13.287+i*1.582
  poster(k,['rail','pear','bus'][i+1],u,y+.457,-85.513,1.409,2.294)
  const n=-13.26+i*1.623
  m.box(n,y+.535,-85.234,1.623,.996,.905,0x723c27)
  m.box(n,y+1.081,-85.23,1.631,.107,1.011,0x2a272a)
  for(let j=-3;j<=3;j++)m.pole(n+j*.204,y+1.135,-85.217,.088,.274,j%2?0xbc3c2c:white,.104,7)
 }
 m.box(0,y+1.388,-85.724,7.78,2.783,.186,0x272125)
 plazaTag(k,'film',0,y+3.18,-85.669,6.291,1.533,0,0xffd478)
 for(let i=-1;i<=1;i++)poster(k,['bus','home','pear'][i+1],i*2.321,y+.751,-85.573,i?1.227:3.302,1.868)
 for(let s of [-1,1]){
  const mid=s*7.34
  plazaTag(k,'tickets',mid,y+3.075,-85.753,3.581,.906,0,yellow)
  for(let i=0;i<4;i++){
   const X=mid+(i-1.5)*1.114
   m.box(X,y+1.212,-85.563,.988,2.396,.688,i%2?0x8c312a:0xa4322e)
   m.box(X,y+1.406,-85.194,.885,1.686,.082,0x291e2c)
   poster(k,i%2?'home':'silk',X,y+1.326,-85.139,.831,.72)
   l.box(X,y+1.061,-85.118,.525,.056,.085,0xffc16b)
   m.box(X,y+.732,-85.119,.644,.123,.268,0x3f414b)
   l.box(X,y+2.33,-85.196,.906,.067,.142,0xffab72)
  }
 }
 const [u,d]=cinemaFurniture[0]
 m.box(u,y+.176,-d,3.48,.341,3.254,stone)
 l.box(u,y+.159,-d,3.512,.086,3.286,0xffedc9)
 m.box(u,y+2.91,-d,1.507,5.808,1.507,0xbb4122)
 for(let i=0;i<11;i++){
  const b=i*.176
  m.box(u,y+.417+b,-d,1.655,.183,1.655,orange)
  l.box(u,y+.468+b,-d,1.688,.047,1.688,0xffad4b)
 }
 for(let i=0;i<4;i++){
  const a=i*half
  m.box(u-.832*sin(a),y+3.305,-d+.832*cos(a),1.819,2.157,.141,0xeeac32,a)
  poster(k,i%2?'pear':'rail',u-.913*sin(a),y+2.29,-d+.913*cos(a),1.624,2.04,a)
 }
 for(const [x,z,w,b] of cinemaFurniture.slice(1)){
  m.pole(x,y+.054,-z,.107,.61,ink,.153,10)
  m.pole(x,y+.653,-z,.603,.065,0xb7472c,.609,24)
  m.pole(x,y+.713,-z,.15,.26,0xd5b878,.178,10)
  for(let j=0;j<5;j++){
   const a=j*2*PI/5,X=x+(w-.35)*cos(a),Z=-z+(b-.341)*sin(a)
   for(let i=0;i<2;i++)m.pole(X,y+i*.178+.009,Z,.321,.17,0x231f21,.346,14)
   m.pole(X,y+.366,Z,.351,.086,0xb66e36,.335,14)
  }
 }
 for(const x of [-16.49,-4,4,16.49]){
  m.box(x,y+5.393,-80,.173,.39,11.26,ebony)
  l.box(x,y+5.19,-80,.079,.034,11.26,0xffcf85)
 }
}
export function mallStores(k){
 const m=k.get('plazaWall'),l=k.get('hall')
 const bays=[[2,6,3,4,7,8,1,11,18,17,12,20,8,15],[8,3,10,5,9,6,4,9,12,8,5,7,6,10],[15,20,17,13,16,19,14,18,19,15,11,17,14,16]]
 for(let i=0;i<3;i++){
  const y=mallLevel(i)
  for(const side of [-1,1]){
   for(let j=0;j<7;j++)windowBay(k,side*19.65,y,-21-j*10,side*half,10,bays[i][j+(side===-1?0:7)],i*11+j+55*side)
   if(!i){
    windowBay(k,side*12.5,y,-16,PI,13.93,side===-1?6:3,45)
    windowBay(k,side*13.39,y,-86,0,12.51,side===-1?2:17,115)
   }
  }
  if(i){
   for(let j=-1;j<=1;j++)windowBay(k,j*13.094,y,-15.902,PI,13.096,j?i===2?14:8:i===2?17:5,i*53+j)
   if(i===1)for(let j=-1;j<=1;j++)windowBay(k,j*13.094,y,-86,0,13.096,j?9:10,54+j)
  }
  for(const s of [-1,1]){
   m.box(s*18.729,y+4.485,-16.548,1.746,1.125,.329,ink)
   plazaTag(k,'east'+(i+1),s*18.729,y+4.079,-16.744,1.626,.778,PI)
   l.box(s*18.729,y+5.029,-16.548,1.77,.082,.379,0xffdf9d)
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<(side<0?5:6);i++){
   const w=side<0?11.172:11.357
   windowBay(k,7.26*side,mallLevel(0),-86-(i+.5)*w,side*half,w,[4,7,2,12,3,17,20,8,15][(i+2+side)%9],688+i*7+side)
  }
  for(let j=0;j<4;j++)windowBay(k,-7.26-(j+.5)*11.995,mallLevel(0),-148-side*6.14,side>0?0:PI,11.995,[8,6,18,11,17,1,3][j+2+side],104+j*7+side)
 }
 cinemaLobby(k)
}
export function mallCrowd(root,mats,camera){
 return shoppers(root,mats,camera,{
  level:mallLevel,
  local(x,z){const {u,v}=mallLocal(x,z);return [u,-v]},
  fill(add,rng){
   let n=880
   for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
     add(sign*(sign<0&&i===1?16.916:17.38),18.62,i,56.3,0,1.026+rng()*.391,sign*half,n++)
     add(sign*16.74,20.33,i,51.9,0,.911+rng()*.16,-sign*half,n++)
     for(let j=0;j<3;j++)add(sign*(18.61-.353*rng()),21+17.68*j+9*rng()+(i===1&&j===2?3:0),i,0,0,0,sign*half+rng()*.29-.15,n++)
    }
    add(sign*3.233,5.6,0,25.8,0,1.233,0,n++)
    add(sign*7.17,24.32,0,53.62,0,.978,half,n++)
    add(sign*5.558,42.73,0,0,0,0,-sign*.542,n++)
    add(sign*5.367,90,0,48.2,0,1.18,-sign*half,n++)
    add(sign*9.549,84.105,2,0,0,0,0,n++)
    add(sign*11.182,76.79,2,0,0,0,sign*half,n++)
   }
   for(let i=0;i<3;i++){
    add(-14.66,26.413,i,28.097,1,1.28,half,n++)
    add(-13.76,71.235,i,28.112,1,1.042,-half,n++)
   }
   add(-48.7,146.145,0,49.93,1,1.263,PI,n++)
   add(-50.118,149.264,0,44.31,1,1.041,0,n++)
  }
 })
}

