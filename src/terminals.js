import {PI,TAU,cos,sin,abs,round,ceil,floor,min,max,mix,random} from './math.js'
import {depotGarden} from './stationArea.js'
import {letters} from './lettering.js'
import {lamp,bench,bush,bollard} from './flora.js'
import {parkedLot} from './traffic.js'

// Local z points out of the concourse, toward the city. Coordinates are in
// metres. The surveyed references supply envelopes, not interior floor plans.
export {OLD} from './coachSite.js'
export const SOUTH={x:-462.8,z:5323.1,a:PI+.358}
const salt=0xe7e4dc,trim=0x9b9b95,granite=0x777777,white=0xf2f0e8,navy=0x2a3a49,ink=0x26313a,deep=0x273948,pale=0xbebfb8,half=PI/2,glassBlue=0x466880
function windowBay(p,x,y,z,w,h,cols,rows,side=1,bright=false){
 const {m,k,glass}=p,angle=side<0?PI:0,f=bright?'pane':'glass'
 k.get(f).face(x,y,z,w,h,angle,bright?0x5d503e:0x243440,undefined,bright?0x716954:0x597887)
 const band=k.get('detail')
 for(let i=0;i<=cols;i++)band.box(x+w*(i/cols-.5),y+h/2,z+side*.035,.071,h,.12,ink)
 for(let j=0;j<=rows;j++)band.box(x,y+h*j/rows,z+side*.045,w,.064,.147,ink)
}
function stationTitle(p,id,w,h,y,z,side=1){
 const {m}=p,n=id===1?4:3,a=side>0?0:PI
 for(let j=0;j<n;j++){
  const x=w*((j+.5)/n-.5)
  for(let k of [-1,1]){
   m.tube(x+k*w/n*.21,y-.84,z-.08*side,x+k*w/n*.21,y+h*.73,z-.08*side,.049,0x67686a,.046,6)
   m.tube(x+k*w/n*.21,y-.72,z-1.89*side,x+k*w/n*.21,y+h*.57,z-.12*side,.047,0x777a7a,.036,5)
  }
 }
 letters(p,id,0,y,z+.25*side,w,h,a,.21)
}
function hallDoors(p,x,z,count,side,label=2){
 const {m,glass,k}=p
 const width=2.83
 const a=side>0?0:PI
 for(let j=0;j<count;j++){
  const u=x+(j-(count-1)*.5)*width
  m.box(u,1.995,z,width-.053,3.54,.31,0x9faaa6)
  for(let v of [-1,1]){
   const X=u+v*.629
   glass.box(X,1.82,z+side*.159,1.13,2.83,.084,0x2e434e)
   m.box(X,1.46,z+side*.223,1.09,.091,.05,0xc89e53)
   m.pole(u+v*.18,1.01,z+side*.226,.031,.79,0xccccbd)
  }
  m.box(u,3.47,z+side*.22,2.53,.38,.092,0x424d4e)
 }
 const len=width*count+.38
 m.box(x,4.28,z,len,1.13,.68,navy)
 letters(p,label,x,3.81,z+side*.352,2.83,.91,a)
}
function eave(p,x,y,z,w,d,h,spread){
 const {m}=p
 const pt=(u,v,t=0)=>[x+u*(w/2+spread*t),y+h*t,z+v*(d/2+spread*.71*t)]
 m.box(x,y-.087,z,w,.25,d,navy)
 for(const s of [-1,1]){
  m.quad(pt(-1,s),pt(1,s),pt(1,s,1),pt(-1,s,1),trim,undefined,white)
  m.quad(pt(s,-1),pt(s,1),pt(s,1,1),pt(s,-1,1),pale,undefined,salt)
 }
 m.box(x,y+h+.17,z,w+2*spread+.39,.39,d+1.42*spread+.39,salt)
 m.box(x,y+h+.44,z,w+2*spread,.15,d+1.42*spread,0xa6aaa8)
}
function platform(p,fast){
 const {m,k}=p
 const total=fast?216:166,top=fast?9.21:1.58,side=fast?-1:1
 const stops=fast?[-29,-61.4]:[-28.5,-53.21]
 for(let i=0;i<2;i++){
  let z=stops[i],w=fast?10.6:(i?8.19:11.66),frame=fast?white:0xc2c1b4
  const Y=top+4.93
  if(fast){
   m.box(0,top-.64,z,total,1.25,w,pale)
   for(let j=-5;j<=5;j++)m.box(j*20,3.91,z,2.35,7.98,3.28,pale)
  }else m.box(0,top*.5,z,total,top,w,0xadaaa1)
  p.platform(0,z,total,w,0xe0dace,top+.044)
  for(const s of [-1,1]){
   m.box(0,top+.057,z+s*(w*.5-.75),total,.032,.22,0xe0af44)
   m.box(0,top+.067,z+s*(w*.5-.38),total,.027,.49,0xe4e2d5)
  }
  // Refer to the open platform in the July 2025 photograph of Xinji
  // station. Leave the eaves on the second island and at the HSR stop.
  if(!fast&&i===0)continue
  for(let j=-6;j<=6;j++){
   let x=j*total/13
   m.box(x,top+2.29,z,.69,4.68,.89,frame)
   m.box(x,top+.43,z,.8,.93,.93,granite)
   for(let s of [-1,1]){
    m.tube(x,top+3.14,z,x,top+4.82,z+s*w*.41,fast?.13:.29,trim,fast?.092:.19,5)
    if(j%3===0){
     const X=x+2.76
     m.box(X,top+2.95,z,3.72,1.17,.128,white)
     letters(p,fast?7:6,X,top+2.45,z+s*.07,3.27,.989,s>0?0:PI)
     for(let side of [-1,1])m.pole(X+side*1.55,top+3.5,z,.035,1.45,trim)
    }
    if(j%3===2||j%3===-1)bench(k,x+2.33,top+.082,z+s*.75,s===1?0:PI)
   }
  }
  for(let s of [-1,1]){
   const X=total/2+.62
   m.quad([-X,Y,z],[X,Y,z],[X,Y+.55,z+s*w*.52],[-X,Y+.55,z+s*w*.52],white)
   m.box(0,Y+.59,z+s*w*.5,total+1.33,.37,.32,frame)
   for(let j=-8;j<=8;j++)k.get('pane').box(j*total/17,Y+.14,z+s*w*.286,3.95,.091,.22,0xffe8b0)
  }
 }
 if(!fast)depotGarden(p,top)
}
function platformExits(p,z){
 const {m,glass}=p
 m.box(0,2.085,z-.059,46.17,1.178,.222,0x505762)
 for(let i=-1;i<2;i++){
  const u=i*4.446
  m.box(u,3.39,z-.395,3.647,3.589,.316,white)
  for(let j=-1;j<2;j++){
   const x=u+j*1.072
   glass.face(x,1.657,z-.562,.982,2.887,PI,0x213336)
   m.box(x+.376,3.18,z-.631,.035,.66,.089,steelDoor)
  }
  glass.face(u,4.61,z-.567,3.26,.393,PI,0x384645)
 }
}
const steelDoor=0x9babae
export function oldStation(p){
 const {m,k}=p
 const wall=0xe1ded4,stainless=0xa0a4a3
 p.platform(-1,42,117,94,0xf4eada,.063)
 p.wall(0,0,81.1,19.44,10.54)
 p.wall(0,0,46.77,22.12,13.67)
 m.box(0,4.616,0,81,9.24,18.52,wall)
 m.box(0,5.39,0,45.63,10.97,21.7,salt)
 // The platform face has ten glazed bays between white piers. The entrance
 // side follows the public building envelope with a ticket and exit wing.
 for(const s of [-1,1]){
  const z=s*11.08
  const y=s>0?.41:2.696
  m.box(0,10.8,z,47.31,.45,1.43,trim)
  for(let j=-5;j<=5;j++){
   const x=j*4.46
   m.box(x,5.4,z,.74,10.66,.87,white)
   m.box(x,.67,z+.36*s,.78,1.39,.32,0x858589)
   if(j<5)windowBay(p,x+2.23,y,z,3.68,9.96-y,3,4,s,abs(j)<3&&s===1)
  }
  for(let side of [-1,1])for(let j=0;j<4;j++){
   const X=side*(25.01+j*4.4)
   m.box(X+side*2.1,4.62,s*9.49,.53,9.11,.58,white)
   for(let v of [2.22,6.31]){
    const y=s<0?(v<4?2.67:6.178):v-.62
    m.box(X,y+1.18,s*9.33,2.56,2.65,.18,0xb5b3ae)
    windowBay(p,X,y,s*9.48,2.33,2.31,3,2,s)
   }
  }
  if(s===1)hallDoors(p,0,z+s*.43,5,s,2)
  else platformExits(p,z)
  for(let j=-2;j<=2;j++)m.pole(j*4.84,.23,s*14.11,.173,4.91,salt,.162,9)
  m.box(0,5.16,s*12.9,23.4,.31,4.9,white)
  m.box(0,4.96,s*13,23.27,.083,4.61,0x7f7d7a)
  stationTitle(p,0,15.24,2.84,12.326,s*10.5,s)
  for(let j=-4;j<=4;j++)k.get('pane').box(j*2.47,4.92,s*13.52,1.38,.053,.32,0xffe0b6)
 }
 for(let s of [-1,1]){
  const x=s*31.04
  m.box(x,9.46,0,19.67,.71,20.52,salt)
  m.box(x,9.86,0,19.67,.115,20.35,stainless)
  hallDoors(p,x,9.91,2,1,s===1?4:3)
 }
 eave(p,0,10.83,0,45.95,22.57,.47,1.24)
 for(let j=0;j<3;j++)m.box(0,.254-.078*j,14.3+j*.64,19.31,.259,.71,0xcac6bc)
 for(let j=-4;j<=4;j++){
  if(abs(j)<2)continue
  const x=7*j
  m.box(x,.394,23.22,3.8,.81,2.85,granite)
  m.box(x,.76,23.22,3.96,.14,3,white)
  bush(k,x,1,23.22,3.02,1.07)
  p.tree(x,23,5.4+j%2,0)
  if(j%2===0)lamp(k,x+2.57,.069,23,half,8.7)
  bench(k,x,.087,26.11,0)
 }
 for(let i=0;i<15;i++){
  if(i===7||i===8)continue
  bollard(k,(i-7)*2.57,.08,28.11)
 }
 const cars=[]
 for(let j=0;j<7;j++){
  const x=-24.81+4.53*j
  m.flat(x,.098,43,.14,5.72,0,salt)
  if(j<6&&j%4!==2){cars.push([x+2.265,43,j%2?PI:0,0]);p.wall(x+2.265,43,2.11,4.76,1.53)}
 }
 parkedLot(k,cars,666)
 platform(p,false)
}

export function southStation(p){
 const {m,k,glass}=p
 // Central concourse, two wings and a deeply overhanging pale roof.
 p.platform(0,6,156,44,0xdcd7c9,.069)
 p.platform(0,52,203,60,0xfcf5ea,.064)
 p.platform(0,148,161,125,0xe3e2da,.065)
 p.wall(0,0,80.33,36.21,21.19)
 p.wall(0,.5,135,22.83,12.6)
 m.box(0,6.39,0,134.2,12.78,21.8,0xc3c2ba)
 m.box(0,8,0,79.3,16.44,34.69,0xc8c8c0)
 for(let s of [-1,1]){
  const X=s*53.12
  m.box(X,12.94,.02,29.41,.84,23.91,white)
  m.box(X,13.46,.02,29.36,.18,23.65,0xaaa8a3)
  m.box(X,6.39,11.2,28.9,12.69,.67,0xa69e93)
  for(let j=0;j<6;j++){
   const x=s*(41.66+j*4.47)
   windowBay(p,x,.82,11.69,4.23,11.37,3,5)
   m.box(x+2.21,.462+5.9,11.72,.25,11.95,.53,trim)
  }
  hallDoors(p,s*51,12.21,3,1,s>0?3:4)
  m.box(s*51,5.17,13,15,.56,7.52,salt)
  for(let i of [-1,1])m.box(s*51+i*6.27,2.66,15.77,.6,5.29,.61,salt)
  m.box(39.12*s,7.83,17.83,2.01,15.67,2.55,0xd0cabb)
  m.box(39.12*s,8.1,19.13,.99,14.44,.24,0x545455)
  // Side walls have a horizontal clerestory and vertical stone cladding.
  for(let j=0;j<9;j++){
   const z=(j-4)*2.28
   m.box(s*67.23,6.24,z,.42,12.4,2.24,0xd6d1c4)
   glass.box(s*67.49,8.29,z,.25,4.23,1.84,0x3e5564)
  }
 }
 for(let s of [-1,1]){
  for(let j=-6;j<=6;j++){
   const x=j*5.88,z=s*17.58
   windowBay(p,x,.513,z,5.67,11.04,3,5,s,j%5===2)
   if(j<6){
    let u=x+2.94
    m.box(u,6.324,z+.41*s,2.04,12.65,1.32,white)
    m.box(u,6.553,z+1.1*s,1.31,10.83,.13,salt)
    m.box(u,1.05,z+1.16*s,2.17,2.12,.21,0x999895)
    for(let i=0;i<6;i++)m.box(u,i*1.56+2.48,z+1.16*s,1.96,.02,.13,0xb4b7b4)
   }
  }
  m.box(0,12.87,17.97*s,82.1,1.54,2.37,0xd5d2c7)
  m.box(0,13.81,17.98*s,83.6,.45,4.45,0xe2dfd7)
  windowBay(p,0,14.24,17.61*s,74.51,2.71,32,2,s)
  hallDoors(p,0,19.67*s,6,s,s>0?2:5)
  m.box(0,5.63,20.77*s,25.22,.51,6.53,navy)
  m.box(0,5.9,20.74*s,25.5,.12,6.8,pale)
  for(let i of [-1,1])m.box(i*10.7,2.73,s*22.96,.52,5.48,.63,0xc8bba7)
  for(let i=-5;i<=5;i++)k.get('pane').box(i*2.19,5.34,s*21.76,1.49,.09,1.37,0xffe5b2)
  for(let j=-13;j<=13;j++)m.box(j*2.87,17.25,s*18.53,.061,.61,4.88,0x79716e)
 }
 eave(p,0,16.87,0,79.91,37.4,2.59,5.74)
 for(let j=-23;j<=23;j++){
  m.box(j*1.92,19.7,21.39,.047,.69,.17,0xb1afa6)
  m.box(j*1.92,19.7,-21.39,.047,.69,.17,0xb1afa6)
 }
 stationTitle(p,1,24.94,3.77,20.75,18.27)
 for(let j=0;j<4;j++)m.box(0,.327-.071*j,24.41+.52*j,25.12,.22,.66,pale)
 // Alternating light and dark borders and round medallions on the forecourt.
 const tile=m
 const dark=0x444d4c,red=0xc08c77,snow=0xeee4cf
 for(const [a,b] of [[28,77],[86,208]]){
  tile.flat(0,.079,(a+b)/2,40.61,b-a,0,snow)
  for(let offset of [-20,20])tile.flat(offset,.086,(a+b)/2,1.13,b-a,0,dark)
  for(let z=a+5;z<b;z+=19){
   tile.flat(0,.092,z,40.11,.31,0,dark)
   tile.flat(0,.095,z+1.7,40.11,1.39,0,red)
  }
 }
 for(let [z,size] of [[48,8.21],[69,4.88],[124,9.7],[160,8.72],[194,7.2]]){
  for(let j=0;j<4;j++)m.ring(0,.137,z,size*(1-.21*j),size*(j%2?.051:.122),j%2?0xe0dacc:dark,48)
  m.disc(0,.157,z,2.1,2.11,0x5a6669,28)
  for(let i of [-1,1])m.ring(i*13.14,.166,z,2.03,.62,dark,25)
 }
 for(let s of [-1,1]){
  const x=s*56.19
  m.box(x,.429,54,7.13,.79,7.27,trim)
  m.box(x,6.559,54,3.57,12.2,3.62,0xe4e4db)
  m.box(x,13.42,54,3.96,1.22,4.03,salt)
  for(let i=0;i<4;i++)m.box(x,1.27+i*3.51,54,3.72,.26,3.73,0xabaaa2)
  for(let i=0;i<9;i++){
   const x=s*(19.67+6.38*i)
   p.tree(x,34.37,6.54+(i%3)*1.14,0)
   p.turf(x,34.3,6.25,3.3,0x91b457,.093)
   bush(k,x,0,34.77,4.96,.95)
   if(i%2)bench(k,x,.066,38,0)
  }
  for(let j=0;j<6;j++){
   const Z=[40,64,104,136,167,196][j]
   const x=s*(j%2===0?23.57:24.98)
   lamp(k,x,.08,Z,0,9.37)
   m.pole(s*27.75,.073,Z,.071,5.84,0x515355)
   m.box(s*27.75,5.237,Z,1.12,1.57,.31,0x293033)
   m.box(s*27.75,5.25,Z+.172,1.01,1.39,.077,0x425459)
  }
  for(let j=0;j<12;j++){
   let Z=98+9.5*j
   p.tree(s*72.77,Z,5.5+(j%3)*1.23,0)
   bush(k,s*69.4,.1,Z,4.63,1.15)
   if(j%3===0)bench(k,s*66.31,.096,Z,-half*s)
  }
  for(let j=0;j<24;j++)bollard(k,s*(3.1+j*2.01),.086,75.44,.11)
 }
 platform(p,true)
}
