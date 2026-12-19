import * as T from 'three'
import {cos,sin,atan2,min,max,hypot,ceil,floor,bound,inPoly,Grid,random,hash,mix} from './math.js'
import {pools} from './pools.js'
import {Kit,tint} from './mesh.js'
import {reeds} from './channels.js'
import {tree,bush,tufts} from './flora.js'

// A level water surface for each inferred pond. The shoreline and the
// walkable upper bank are separate. Water height and vegetation are artistic.
export function prepareBasins(g){
 g.basinGrid=new Grid(128)
 g.basins=pools.map(q=>{
  const {x,z,x0,x1,z0,z1}=bound(q.bank)
  const cut=[floor((x0-2)/32)*32,floor((z0-2)/32)*32,ceil((x1+2)/32)*32,ceil((z1+2)/32)*32]
  const basin={...q,cut,x,z,x0,x1,z0,z1,y:g.height(x,z)-(q.id===0?1.81:q.id===3?1.34:.829)}
  g.basinGrid.add(basin,x0,z0,x1,z1)
  const tile=g.tile(x,z)
  if(!tile.inlets)tile.inlets=[]
  tile.inlets.push(basin)
  return basin
 })
}
export function basinAt(g,x,z){
 for(const b of g.basinGrid.at(x,z))
  if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&inPoly(b.bank,x,z))return b
}
export function nearbyBasin(g,x,z,pad=69){
 let best=pad,found
 for(const q of g.basins){
  const dist=max(q.x0-x,q.z0-z,x-q.x1,z-q.z1)
  if(dist<best){best=dist;found=q}
 }
 return found
}

// The base terrain uses 32 m cells with a shared diagonal. Remove only
// complete cells, then fill the gap between their outer boundary and the rim.
// This keeps the views from a plane and on foot consistent at all LODs.
export function cutBasins(geom,g,x,z){
 const active=g.basins.filter(({cut:[a,b,u,v]})=>x+512>a&&x-512<u&&z+512>b&&z-512<v)
 if(!active.length)return
 const idx=geom.index.array,out=[]
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
  const X=x-496+i*32,Z=z-496+j*32
  if(active.some(({cut:[a,b,u,v]})=>X>a&&X<u&&Z>b&&Z<v))continue
  const start=(j*32+i)*6
  for(let t=0;t<6;t++)out.push(idx[start+t])
 }
 geom.setIndex(out)
}
function refill(m,g,{cut:[x,z,u,v],bank}){
 const rim=[]
 for(let i=x;i<u;i+=32)rim.push(new T.Vector2(i,z))
 for(let j=z;j<v;j+=32)rim.push(new T.Vector2(u,j))
 for(let i=u;i>x;i-=32)rim.push(new T.Vector2(i,v))
 for(let j=v;j>z;j-=32)rim.push(new T.Vector2(x,j))
 const hole=[]
 for(let j=0;j<bank.length;j+=2)hole.push(new T.Vector2(bank[j],bank[j+1]))
 const faces=T.ShapeUtils.triangulateShape(rim,[hole])
 const samples=rim.concat(hole),xyz=p=>[p.x,g.height(p.x,p.y)-.026,p.y]
 function add(a,b,c){
  const A=a.distanceToSquared(b),B=b.distanceToSquared(c),C=a.distanceToSquared(c)
  if(max(A,B,C)>44*44){
   if(B>=A&&B>=C)[a,b,c]=[b,c,a]
   else if(C>A&&C>B)[a,b,c]=[c,a,b]
   const mid=a.clone().lerp(b,.5)
   add(a,mid,c);add(mid,b,c)
   return
  }
  m.tri(xyz(a),xyz(c),xyz(b),0xffffff,undefined,[0,1,0])
 }
 for(const [a,b,c]of faces)add(samples[a],samples[b],samples[c])
}
function edgePoint(a,i,t){
 const j=(i+2)%a.length
 return [mix(a[i],a[j],t),mix(a[i+1],a[j+1],t)]
}
function bankSections(q,fn){
 const {bank,water}=q
 for(let j=0;j<bank.length;j+=2){
  const n=(j+2)%bank.length
  const len=hypot(bank[j]-bank[n],bank[j+1]-bank[n+1])
  const count=max(1,ceil(len/4.51))
  for(let a=0;a<count;a++){
   const t=a/count,u=(a+1)/count
   fn(edgePoint(bank,j,t),edgePoint(bank,j,u),edgePoint(water,j,t),edgePoint(water,j,u),len/count)
  }
 }
}
export function buildBasin(k,g,q){
 const {water,y}=q
 refill(k.get('ground'),g,q)
 k.get('water').poly(water,y,q.id===0?0x6994ad:0xabb97c,.042)
 const hard=q.id===0
 const m=k.get('solid'),r=random(48371+q.id)
 const level=([x,z])=>[x,g.height(x,z),z]
 const wood=0x9f9974
 bankSections(q,(A,B,C,D,len)=>{
  const a=level(A),b=level(B),c=[C[0],y,C[1]],d=[D[0],y,D[1]]
  const l=tint(hard?0xc8c0af:0x98865d,.86+.167*r())
  const E=a.map((v,i)=>mix(v,c[i],.71)),F=b.map((v,i)=>mix(v,d[i],.71))
  m.quad([c[0],y-.48,c[2]],[d[0],y-.48,d[2]],d,c,0x54533b)
  m.quad(c,d,F,E,hard?0x6a684d:0x525638,undefined,hard?0x988d79:0x827555)
  m.quad(E,F,b,a,l,undefined,hard?0xcec9bc:wood)
  m.quad([a[0],a[1]-.43,a[2]],[b[0],b[1]-.43,b[2]],b,a,wood)
  if(hard){
   m.tube(...a,...b,.095,0xa5a699,.098,5)
   m.tube(...a,...c,.017,0x6c6a64,.014,4)
  }else m.tube(...a,...b,.12,0x786d4d,.114,5)
 })
}
export function addBasins(scene,g,mats){
 for(const q of g.basins){
  const k=new Kit(mats)
  buildBasin(k,g,q)
  const mesh=k.make(null,false,true)
  mesh.name='推定水面 '+q.id
  scene.add(mesh)
 }
}
export function bankside(k,g,q){
 const {y}=q,m=k.get('detail'),hard=q.id===0
 const stand=walkToShore(g,q)
 const r=random(hash(q.id,7757)),free=(x,z,d)=>(!stand||hypot(x-stand.x,z-stand.z)>d+1.24)&&!g.nearRoad(x,z,d)&&!g.nearRail(x,z,d)&&!g.solid(x,z,d)&&!g.noDecor?.(x,z)
 bankSections(q,(A,B,C,D,len)=>{
  const angle=atan2(B[1]-A[1],B[0]-A[0]),nx=sin(angle),nz=-cos(angle)
  const edge=(t,offset)=>[mix(A[0],B[0],t)+nx*offset,mix(A[1],B[1],t)+nz*offset]
  const mid=edge(.5,2.2)
  if(hard){
   const v=([x,z])=>[x,g.height(x,z)+.053,z]
   const a=v(edge(-.034,.08)),b=v(edge(1.034,.08)),c=v(edge(-.034,3.55)),d=v(edge(1.034,3.55))
   k.get('paving').quad(a,b,d,c,0xe1d0b4,[0,0,len*.19,.76])
   const x=mid[0]+nx*2.4,z=mid[1]+nz*2.4
   if(r()<.41)bush(k,x,g.height(x,z),z,1.66,.51+r()*.47)
   return
  }
  const sparse=r()<.22
  for(let i=0;i<(sparse?1:4);i++){
   const t=r(),x=mix(C[0],D[0],t),z=mix(C[1],D[1],t)
   if(r()<.28)m.ellipsoid(x,y+.052,z,.327+r()*.26,.13+r()*.19,.289,0x877966,7,4)
   else reeds(k,r,x,y-.22,z,.89+r()*.764,.385+r()*.476,angle+.36)
   const [u,v]=edge(t,r()*1.68)
   if(free(u,v,.72))tufts(k,u,g.height(u,v),v,.57+.82*r(),.42+.354*r(),0x999454,angle)
  }
  const [x,z]=mid
  if(!free(x,z,2.8))return
  if(r()<.118&&g.greenness(x,z)>2)tree(k,x,g.height(x,z),z,4.18+4.143*r(),q.id%3?1:0,1)
  else if(r()<.632)bush(k,x,g.height(x,z),z,1.16+1.12*r(),.58+r()*.964)
 })
}


export function basinMark(q,exact){
 const position=exact||{x:q.x,z:q.z}
 const radius=max(q.x1-q.x0,q.z1-q.z0)
 const label=q.nearest.replace(/村$/,'')
 const feature=q.nearest+'附近水面'
 let note='约距'+q.nearest+'地图点 '+(q.distance>1000?(q.distance/1000).toFixed(1)+' 公里':q.distance+' 米')+'。依据四期卫星影像估计，水位、岸线和现状未核。'
 if(q.id===0)note='村南的水面覆盖了底图中一段断头路。两期影像都没有显示水上通道，游戏在北岸前截断约 437 米。'
 return {id:'pond-'+q.id,kind:6,...position,mapLabel:'推定水面',name:feature+'（推定）',basin:q,note,subtitle:'影像推定 · 仅供游戏观察',
  aliases:['卫星水面','推定水面','水塘','池塘','水池',...['水面','水塘','池塘','水池'].flatMap(k=>[q.nearest+k,label+k]),...(q.id===0?['徐家庄村南','徐家庄村南水池']:[])],
  viewpoint:{fov:48,range:min(860,max(182,radius*1.68)),bearing:0,tilt:0}}
}
export function walkToShore(g,q){
 const a=q.bank,candidates=[]
 for(let j=0;j<a.length;j+=2){
  const i=(j+2)%a.length,dx=a[i]-a[j],dz=a[i+1]-a[j+1],len=hypot(dx,dz)
  for(const f of [.5,.23,.77]){
   const x=a[j]+dx*f+dz*2.54/len,z=a[j+1]+dz*f-dx*2.54/len
   if(!g.within(x,z)||g.isWater(x,z)||g.nearRoad(x,z,2.11)||g.solid(x,z,1.38))continue
   const d=g.nearest(x,z,74)?.d??80
   const h=atan2(q.x-x,z-q.z)
   candidates.push({x,z,h,priority:d+1.1*hypot(x-q.x,z-q.z)/len})
  }
 }
 return candidates.sort((a,b)=>a.priority-b.priority)[0]
}
