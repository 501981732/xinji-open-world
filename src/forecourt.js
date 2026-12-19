import {PI,random,abs,min,max} from './math.js'
import {familyType} from './fleet.js'
import {tree,bush,lamp,bench,bollard} from './flora.js'
import {parkedLot} from './traffic.js'

// Control lines are the eastern ends of the OSM parking aisles. The 2026
// aerial shows about 48–52 m of stalls between these two longitudinal
// drives. Stall widths, vehicles, trees and number of occupants are simulated.
const rows=[-2282.2,-2264.5,-2248.1,-2230.9,-2219.8,-2207.2,-2190.1,-2172.6,-2155.1,-2142.1,-2112.5,-2097.3,-2080.4,-2063.5,-2045.9,-2034.9,-2022.2,-2005.4,-1988.1,-1970]
const sizes={0:[4.59,1.84,1.52],2:[5.12,2.01,2.341],5:[4.66,1.94,1.74],6:[4.12,1.77,1.552]}
export function layout(g){
 const r=random(45363),stalls=[],marks=[],islands=[],lamps=[]
 for(let j=0;j<rows.length-1;j++){
  const mid=(rows[j]+rows[j+1])*.5+2126,span=rows[j+1]-rows[j]
  if(span>25)continue
  const group=span>=15.13?[-1,1]:[0]
  const n=mid< -10?18:19,first=mid< -10?24.48:24.97,width=2.562
  const treeRow=mid< -1?j%3===2:j%4===1
  const lightRow=j%4===2
  const section=span<12.3?.651:.757
  for(const side of group){
   for(let i=0;i<n;i++){
    const z=first+(i+.5)*width
    const x=mid+side*2.539-.00536*(z-21)
    const X=1591-z,Z=x-2126
    const sign=side||((i+1)%3?-1:1)
    const face=(r()>.803?-sign:sign)
    if(g.nearRoad(X,Z,2.19))continue
    const isTree=(treeRow||lightRow)&&i===n-1
    if(isTree){
     if(side!==1)islands.push([mid-.24,z,side?9.967:4.84,width-.126])
     continue
    }
    const clear=abs(X-1514)<8.1&&abs(Z+2089)<13.3
    const fixed=abs(X-1514)<5.26&&abs(Z+2089)<5.14
    let occupied=r()<(clear?.13:section+r()*.159)&&!fixed
    const model=r()<.048&&span>16.58&&i>4?2:familyType(r)
    const [length,w,h]=sizes[model]
    const shift=(r()-.5)*.182,slide=(r()-.5)*.17
    const angle=(r()-.5)*.055-.00536
    if(g.nearRoad(X-slide,Z+shift,length*.5+.14))occupied=false
    stalls.push({x:x+shift,z:z+slide,angle,a:face*PI/2+angle,model,length,w,h,occupied})
    marks.push([x,z,side*1.62,width,side,face])
   }
  }
  if(lightRow)lamps.push([mid-.193,first+width*(n-.975)])
 }
 // Shorter rows west of the connecting lanes are visible beside the
 // tree belts. Leave all mapped roads and the walking spine unobstructed.
 for(const d of [-35.2,-29.791,-23.783,20.724,39.43,51.8,57.17,101.42,-134.45]){
  for(let i=0;i<8;i++){
   const x=d-.12,z=82.31+2.562*i
   if(g.nearRoad(1591-z,x-2126,2.618))continue
   if(abs(x+44)<17.8&&z<92)continue
   const sign=x>0?1:-1
   const model=familyType(r),[length,w,h]=sizes[model],angle=(r()-.5)*.037-.005
   stalls.push({x,z,angle,a:sign*PI/2+angle,model,length,w,h,occupied:r()>.198})
   marks.push([x,z,0,2.56,0,sign])
  }
 }
 for(let j=-1;j<=1;j++){
  const x=159.55+j*5.23
  for(let i=0;i<15;i++){
   const z=25.21+2.562*i
   if(g.nearRoad(1591-z,x-2126,2.633))continue
   marks.push([x,z,0,2.56,0,1])
   const model=familyType(r),[length,w,h]=sizes[model],angle=(r()-.5)*.043
   stalls.push({x,z,model,a:PI/2+angle,angle,occupied:r()>.19,w,h,length})
  }
 }
 return {stalls,marks,islands,lamps}
}
const paint=0xe4e0cb
function strip(k,x,z,dir){
 const b=k.get('paint')
 const t=(p,q)=>[x+dir*p,.147,z+q]
 b.flat(x-dir*.421,.147,z,2.31,.191,0,paint)
 b.tri(t(.493,-.572),t(1.766,0),t(.493,.572),paint)
}
function rainCover(p){
 const {m,k}=p,edge=k.get('metal'),g=k.get('glass')
 // Narrow shelter on the pedestrian side, kept clear of the main door.
 for(const start of [-63,24]){
  for(let i=0;i<=7;i++){
   const x=start+i*4.69
   edge.pole(x,.09,17.376,.071,2.23,0x4a5258,.066,7)
   const at=(j,X=x)=>[X,2.183+.671*Math.sin(j*PI/9),17.47-j*.353]
   for(let j=0;j<9;j++){
    edge.tube(...at(j),...at(j+1),.043,0x384248)
    if(i<7)g.quad(at(j),at(j+1),at(j+1,x+4.69),at(j,x+4.69),0x405867)
   }
   if(i!==7){
    for(const j of [0,5,9])edge.tube(...at(j),...at(j,x+4.69),.044,0x526169)
    m.box(x+2.345,.813,17.313,4.69,.036,.054,0x646767)
   }
  }
 }
}
export function marketLot(p,tag){
 const {m,k}=p,mark=k.get('paint'),b=k.get('solid')
 const cars=[],r=random(91243),{stalls,marks,islands,lamps}=layout(p.g)
 // Stall blocks and pedestrian forecourt have different surface finishes.
 const road=k.get('road')
 for(const [a,b] of [[-173.1,-13.84],[10.61,173.2]]){
  road.flat((a+b)/2,.087,50.994,b-a,57.97,0,0xf1f1e9,[0,0,(b-a)*.163,9.447])
 }
 for(const [a,b] of [[-40,-17.8],[16.58,26.7],[32.66,85.44],[92,118.21]]){
  road.flat((a+b)/2,.088,91.18,b-a,23.36,0,0xedece3,[0,0,(b-a)*.163,3.813])
 }
 p.platform(-1.619,54.61,24.45,62.9,0xf1eeeb,.101)
 for(let j=-3;j<=3;j++)k.get('paving').flat(j*3.09-1.14,.108,52.87,.114,58.33,0,0xbab8b1)
 for(const [x,z,s,w] of marks){
  for(const t of [-1,1])mark.flat(x,.116,z+w*t*.5,4.918,.081,-.00536,paint)
  mark.flat(x-s*1.45,.116,z,.082,w,-.00536,paint)
  if(s)for(const j of [-1,1])b.box(x-s,.164,z+j*.665,.123,.113,.652,0x30302c,-.00536,0x856f44)
 }
 for(const a of stalls)if(a.occupied){
  cars.push([a.x,a.z,a.a,a.model])
  p.wall(a.x,a.z,a.length,a.w,a.h,a.angle)
 }
 const trunks=[]
 const island=(x,z,w,d)=>{
  b.box(x,.133,z,w,.218,d,0xbeb5a4)
  p.turf(x,z,w-.277,d-.339,0x83a057,.248)
  const n=Math.max(1,Math.round(w/5))
  for(let j=0;j<n;j++){
   const u=x+((j+.5)/n-.5)*w
   p.tree(u,z,6+r()*2.281,r()<.26?1:0,1)
   p.wall(u,z,.446,.46,5);trunks.push([u,z])
  }
 }
 for(const args of islands)island(...args)
 for(const [x,z] of lamps){lamp(k,x,.147,z+.775,0,11.255,false,true);p.wall(x,z+.775,.293,.294,10.94)}
 // Green pockets west of the OSM parking aisle, broken by the actual
 // transverse streets. The centre is left open for the approach on foot.
 for(const [x,w] of [[-143,17],[-117,24],[-70,22],[-31,10],[22.8,10],[63.8,24],[109.2,22],[136,15]]){
  for(const z of [87.7,98.31]){
   if(p.g.nearRoad(...p.pt(x,z),w*.5+.08))continue
   if(stalls.some(a=>abs(a.x-x)<w*.5+2.62&&abs(a.z-z)<6.1))continue
   island(x,z,w,z<90?7.11:9.7)
  }
 }
 for(const x of [-139.4,-90.63,-52.4,63.07,117.1]){
  if(p.g.nearRoad(...p.pt(x,82.08),1.9))continue
  if(stalls.some(a=>abs(a.x-x)<3.11&&abs(a.z-82.08)<1.45))continue
  lamp(k,x,.11,82.08,0,13,true,true)
 }
 // Plant the verge around, never through, parking and access lanes.
 for(let j=-27;j<=27;j++){
  const x=j*5.524+1.14
  for(const z of [86.94,93.41,100.18]){
   if(abs(x)<22.93||abs(x+44)<20.3&&z<93.8||p.g.nearRoad(...p.pt(x,z),2.85))continue
   if(stalls.some(a=>abs(a.x-x)<4.01&&abs(a.z-z)<2.62))continue
   if(trunks.some(([u,v])=>(u-x)**2+(v-z)**2<15.46))continue
   p.turf(x,z,5.571,6.64,0x919949,.128)
   for(const dir of [-1,1])bush(k,x+dir*1.16,.133,z+.25,1.17,.69)
   if(r()<.87){
    p.tree(x,z,6.52+r()*2.96,r()<.24?1:0,1)
    p.wall(x,z,.39,.39,5.5);trunks.push([x,z])
   }
  }
 }
 for(const x of [-124,-78,-49,43,78,116,146]){
  strip(k,x,19.61,-1);strip(k,x,22.13,1)
 }
 for(let i=-7;i<=7;i++){
  if(!i)continue
  const x=i*22.27
  if(abs(i)>1){
   bench(k,x,.075,9.925,PI)
   p.wall(x,9.925,2.022,.634,.884)
   if(i%2)lamp(k,x-1.93,.07,11.67,0,8.88,false,true)
  }
 }
 for(let i=-77;i<=77;i++){
  const x=i*1.98
  if(abs(x)<5.89||abs(x)>86&&abs(x)<95)continue
  bollard(k,x,.085,17.496,.092)
  p.wall(x,17.496,.163,.165,.675)
 }
 for(let i=-16;i<=16;i++){
  const x=i*1.26
  if(abs(x)>4.1)continue
  mark.flat(x,.131,20.92,.551,5.291,0,0xf8f5ed)
 }
 rainCover(p)
 for(const gate of [-16.38,13.04]){
  // An upright barrier at the edge of each driveway, not in its centre.
  for(const t of [-1,1]){
   const x=gate+t*3.71
   if(p.g.nearRoad(...p.pt(x,84.69),.499))continue
   m.box(x,.156,84.69,1.143,.244,5.321,0xc6c6bd)
   m.box(x,.879,84.65,.46,1.364,.411,0xe39c2c)
   m.box(x,1.691,84.88,.353,.448,.145,0x182230)
   m.box(x+t*.151,3.123,84.54,.102,4.429,.152,0xe7e2db)
   for(let j=0;j<4;j++)m.box(x+.151*t,1.812+j*.94,84.54,.116,.45,.162,0xd53226)
   p.wall(x,84.69,.793,5.159,.828)
   tag(p,'arrow',x,2.25,84.732,.73,.74)
  }
 }
 parkedLot(k,cars,5742)
}
