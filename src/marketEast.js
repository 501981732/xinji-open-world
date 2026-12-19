// East forecourt of the shopping centre. Four pairs of transverse
// driveways and the central apron follow mapped service lanes. Stalls,
// glazing, rooftop equipment and lighting are visual estimates.
import {PI,random,abs} from './math.js'
import {lamp,bollard,bush} from './flora.js'
import {parkedLot,familyType} from './fleet.js'
const metal=0x98a3a7,ivory=0xd9d8d0,pane=0x20445a,grille=0x515b60
export function eastStalls(g){
 const spaces=[],lanes=[]
 const r=random(3498)
 // The perpendicular aisles have a slight eastward slope.
 for(const [z0,z1] of [[-2282.71,-2217.91],[-2217.91,-2144.79],[-2105.51,-2032.94],[-2032.94,-1967.75]]){
  const n=Math.floor((z1-z0-14.75)/2.66),len=n*2.66
  for(let j=0;j<(z1< -2100?3:2);j++){
   const x=(j===0?1899.94:j===1?1919.75:1939.52)+.0054*(-2172-(z0+z1)*.5)
   const u=(z0+z1)*.5+2126.04,mid=1591-x
   lanes.push({u,mid,len,n})
   for(let i=0;i<n;i++)for(let s of [-1,1]){
    const a=(i+.5)*2.66-len*.5+u,v=mid+s*3.283
    const model=r()<.213?2:familyType(r)
    const [w,d,h]=model===2?[2.1,5.14,2.415]:model===5?[1.9,4.75,1.787]:model===6?[1.782,4.17,1.62]:[1.853,4.636,1.534]
    const occupied=r()<.177&&!g.nearRoad(1591-v,a-2126,3.016)
    spaces.push({a,v,w,d,h,model,occupied,angle:(r()<.72?s===1:s===-1)?PI:0})
   }
  }
 }
 return {spaces,lanes}
}
export function eastSquare(p,tag){
 const {m,k,glass,light}=p,mark=k.get('paint'),road=k.get('road')
 const {lanes,spaces}=eastStalls(p.g)
 const cars=[]
 for(let {u,mid,len,n} of lanes){
  road.flat(u,.084,mid,len+3.4,14.16,0,0xf7f6ed,[0,0,len*.162,2.21])
  m.box(u,.161,mid,len,.208,.862,0xbeb8ae)
  for(let i=-1;i<=1;i+=2){
   const X=u+i*(len/2+.903)
   m.box(X,.159,mid,1.656,.21,6.873,ivory)
   p.turf(X,mid,1.475,6.69,0x778c53,.274)
   for(const dir of [-1,1])bush(k,X,.256,mid+2.22*dir,1.45,.77)
   if(i===1){
    p.tree(X,mid,5.676,0)
    p.wall(X,mid,.47,.46,5)
   }else{
    lamp(k,X,.179,mid,PI*.5,8.764,false,true)
    p.wall(X,mid,.43,.43,8.9)
   }
   mark.flat(u,.126,mid+i*.99,len,.095,0,ivory)
   for(let j=0;j<=n;j++)mark.flat(u+j*2.66-len*.5,.127,mid+i*3.33,.083,4.998,0,ivory)
  }
 }
 for(const {a,v,w,d,h,model,occupied,angle} of spaces)if(occupied){
  p.wall(a,v,w,d,h)
  cars.push([a,v,angle,model])
 }
 parkedLot(k,cars,192272)
 // A pedestrian strip between the mapped north and south parking aisles.
 p.platform(.72,-329.65,29.32,50.78,0xdfdacf,.096)
 for(let j=-4;j<=4;j++)k.get('paving').flat(.72+3*j,.116,-329.65,.109,50.61,0,0x8d8882)
 for(let j=-4;j<=4;j++)k.get('paving').flat(.72,.117,-329.65+j*5.53,29.27,.088,0,0xbab8ad)
 for(let side of [-1,1]){
  for(let k0=0;k0<3;k0++){
   const u=side*12.41+.72,d=-312.38-17.18*k0
   m.box(u,.315,d,2.68,.429,11.55,0x90847b,0,0xd4cec6)
   p.wall(u,d,2.68,11.55,.624)
   p.turf(u,d,2.48,11.36,0x829453,.551)
   for(let i=-2;i<=2;i++){
    if(i===0)continue
    bush(k,u,.55,d+i*2.087,1.819,.83)
   }
   if(k0===1)lamp(k,u,.55,d,0,8.5,false,true)
   else p.tree(u,d,6.71,0)
  }
 }
 // Reverse elevation, a short canopy at the end of the central axis.
 for(let j=-5;j<=5;j++){
  const x=j*25.1
  m.box(x,8.43,-287,25,16.81,.65,0x819497)
  for(let i=0;i<4;i++){
   glass.face(x,.516+i*4.123,-287.456,24.43,3.067,PI,i===0?0x172c3d:pane,undefined,0x3c5762)
   m.box(x,3.69+i*4.123,-287.671,24.94,.34,.413,0xacb4b7)
  }
  for(let t=-4;t<=4;t++)m.box(x+t*2.746,8.47,-287.669,.142,16.211,.46,0x627178)
  if(j===0)continue
  const u=x-Math.sign(x)*12.55
  m.box(u,8.528,-287.878,1.156,17.15,.964,metal,0,ivory)
  light.box(u,14.69,-288.391,.152,4.37,.095,0x98ccf1)
  for(let i=-2;i<=2;i++){
   const a=x+i*4.462
   if(i===0)tag(p,'door',x,.122,-287.957,4.51,3.43,PI)
   else tag(p,'cafe',a,.096,-287.958,4.389,3.486,PI,0xd8d8d7,true)
  }
 }
 for(let i=-3;i<=3;i++){
  tag(p,'door',3.44*i,.125,-287.968,3.37,3.99,PI)
  m.box(3.44*i+1.71,2.209,-288.05,.122,4.253,.111,metal)
  bollard(k,3.44*i,.12,-294.013,.139)
  p.wall(3.44*i,-294.013,.261,.261,.809)
 }
 m.box(0,4.623,-290.14,26.2,.596,5.135,0x50626d)
 m.box(0,4.958,-290.14,26.45,.314,5.25,ivory)
 for(const t of [-1,1])for(const i of [6.88,12.36]){
  m.pole(t*i,.1,-291.97,.213,4.55,metal,.21,9)
  p.wall(t*i,-291.97,.426,.426,4.56)
 }
 tag(p,'display',0,5.677,-288.46,22.73,7.151,PI)
 m.box(0,9.181,-288.21,23.31,7.724,.48,0x465666)
 light.box(0,4.314,-292.59,25.76,.115,.097,0xffedd7)
 k.get('pool').flat(0,.145,-291.439,39,15,0,0xffdda6)
}
export function roofService(p){
 const {m}=p
 // Service wells along the higher strips and a mixture of slotted
 // coolers and box-shaped plant beyond the forecourt's solar panels.
 const r=random(435)
 for(let s of [-1,1]){
  for(const [u,v,w,d,h] of [[s*52,-71,18,11,3.75],[s*127,-75,25,10,4.53],[s*101,-139,16,31,2.13],[s*139,-205,21,23,3.33],[s*51,-214,26,11,4.39],[s*101,-215,19,8,4.12]]){
   const y=19.31,roof=y+h
   m.box(u,y+h*.5-.43,v,w,h+.92,d,0xabab9d,0,0xf0ece4)
   m.box(u,roof,v,w+.625,.468,d+.535,0x909a9d,0,ivory)
   m.box(u,roof+.243,v,w-.42,.094,d-.43,0xbcb7a9)
   for(let i=1;i<=3;i++){
    const x=u+(.5-i*.25)*w
    m.box(x,roof-1.2,v+d*.5,2.54,1.41,.219,grille)
    for(let j=-2;j<=2;j++)m.box(x,roof-1.23+j*.244,v+d*.5+.115,2.55,.059,.212,0xadb1ac)
   }
   if(d<=11)continue
   for(let t of [-1,1]){
    const a=v+t*d*.252
    m.pole(u,roof+.27,a,3.48,1.397,ivory,3.777,14)
    m.pole(u,roof+1.68,a,3.352,.061,grille,3.352,14)
    for(let j=-4;j<=4;j++)m.box(u+j*.686,roof+1.74,a,.117,.094,6.18-abs(j*j)*.154,0xc2c3c1)
   }
  }
  for(let i=-5;i<=5;i++){
   const u=s*(92.41+r()*.225),v=-140+i*10
   m.box(u,19.54,v,6.18,1.87,5.785,0x959894,0,0xb8c3c1)
   for(let j=-2;j<=2;j++)m.box(u,20.48,v+j*.952,5.17,.06,.533,0x777d7c)
  }
  for(let j=-1;j<=1;j++){
   const u=s*(86.11+j*.693),y=19.384+.263*(j===0)
   m.tube(u,y,-72,u,y,-210,.233,metal,.232,6)
  }
  for(let u=-7;u<=7;u++){
   const x=u*10.55
   m.box(x,19.62,-141+s*41.09,10.53,2.16,1.35,metal,0,0xe6e8e4)
  }
 }
}
