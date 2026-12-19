import {project,distanceSq,abs,ceil,cos,sin,max,min,mix,hypot,round,floor,atan2,random,hash,bound} from './math.js'
import {bush} from './flora.js'
import {faceUV} from './mesh.js'

// Clip long OpenStreetMap water polygons to the 256 m scenery cells. Keeping
// their original uncut polygons for queries also gives the roads priority
// over canals where a lane or path crosses the water on a culvert.
function clip(p,axis,line,sign){
 const res=[],n=p.length
 if(!n)return res
 for(let a=n-2,b=0;b<n;a=b,b+=2){
  const d=(p[a+axis]-line)*sign,e=(p[b+axis]-line)*sign
  if(d<0&&e>0||e<0&&d>0){
   const t=d/(d-e)
   if(axis)res.push(mix(p[a],p[b],t),line)
   else res.push(line,mix(p[a+1],p[b+1],t))
  }
  if(e>=0)res.push(p[b],p[b+1])
 }
 return res
}
export function signedArea(p){
 let area=0
 for(let a=p.length-2,b=0;b<p.length;a=b,b+=2)area+=p[a]*p[b+1]-p[a+1]*p[b]
 return area*.5
}
export function channel(g,area){
 const {x0,x1,p}=area
 const winding=Math.sign(signedArea(p))
 for(let i=floor(x0/256);i<=floor(x1/256);i++){
  const col=clip(clip(p,0,i*256,1),0,i*256+256,-1)
  if(col.length<6)continue
  const a=bound(col)
  for(let j=floor(a.z0/256);j<=floor(a.z1/256);j++){
   const sheet=clip(clip(col,1,j*256,1),1,j*256+256,-1)
   if(sheet.length<6||abs(signedArea(sheet))<.001)continue
   const tile=g.tile(i*256+128,j*256+128)
   if(!tile.sheets)tile.sheets=[]
   tile.sheets.push(sheet)
  }
 }
 // Generate the banks from real polygon edges. Tile cuts never get a wall.
 for(let a=p.length-2,b=0;b<p.length;a=b,b+=2){
  const x0=p[a],z0=p[a+1],dx=p[b]-x0,dz=p[b+1]-z0
  const count=ceil(hypot(dx,dz)/52)
  for(let i=0;i<count;i++){
   const x=x0+dx*i/count,z=z0+dz*i/count
   const tile=g.tile(x+dx/(count*2),z+dz/(count*2))
   if(!tile.banks)tile.banks=[]
   tile.banks.push({x,z,dx:dx/count,dz:dz/count,winding})
  }
 }
}
const grasses=faceUV(3,0,4,1,.002)
export function reeds(k,r,x,y,z,h,w,a){
 const m=k.get('crop')
 for(let i=0;i<3;i++){
  const q=a+i*1.0472,W=w*(.85+r()*.216),H=h*(.81+r()*.34)
  const u=W*cos(q),v=W*sin(q),X=x+u*.083,Z=z+v*.083
  m.quad([x-u,y,z-v],[x+u,y,z+v],[X+u,y+H,Z+v],[X-u,y+H,Z-v],0x716e34,grasses,0xc2b960,[0,1,0])
 }
}
function bank(k,g,edge,rich){
 const m=k.get('solid'),{x,z,dx,dz,winding}=edge
 const len=hypot(dx,dz),rx=-dz/len*winding,rz=dx/len*winding
 const r=random(hash(round(x*10),round(z*10)))
 if(len<.16)return
 const n=max(1,ceil(len/4.351)),offset=.49+r()*.32
 const point=(s,t,y)=>{
  const X=x+dx*s+rx*t,Z=z+dz*s+rz*t
  return [X,g.height(X,Z)+y,Z]
 }
 const [top,bottom]=[0xb3ab96,0x726e5c]
 for(let j=0;j<n;j++){
  const t=(j+.5)/n,X=x+dx*t,Z=z+dz*t
  if(g.nearRoad(X,Z,3.6)||g.nearRail(X,Z,2.5)||g.solid(X,Z,1.73))continue
  const a=(j-.009)/n,b=(j+1.009)/n
  const A=point(a,-offset,-.074),B=point(b,-offset,-.074)
  const C=point(a,.02,.281),D=point(b,.02,.281),E=point(a,.532,.022),F=point(b,.532,.022)
  m.quad(A,B,D,C,0x6e6a45,undefined,0x999058)
  m.quad(E,F,D,C,bottom,undefined,top)
  if(!rich)continue
  m.tube(...C,...D,.061,0xbeb9a8,.062,5)
  if(r()<.304)reeds(k,r,...point(t,.66,-.04),.75+r()*.57,.74+r()*.438,atan2(dz,dx))
  if(r()<.143)bush(k,X-rx,g.height(X-rx,Z-rz)+.018,Z-rz,1.14+r()*.51,.57+r()*.441)
 }
}
export function waterways(k,g,cell,level){
 if(cell.sheets){
  const m=k.get('water')
  for(const p of cell.sheets)m.draped(p,(x,z)=>g.height(x,z)+.037,0x749795,.1)
 }
 if(level&&cell.banks)for(const a of cell.banks)bank(k,g,a,level===2)
}
// A stream is useful on its own in reaches where no banks were mapped.
// Inside a polygon it would draw over the narrower canals.
export function unbanked(g,x,z){
 return !g.zone(x,z,'water')
}


export function openStream(g,x,z){
 for(const s of g.hydroGrid.at(x,z)){
  if(distanceSq(s,x,z)>=(s.r.w*.5-.31)**2)continue
  const n=ceil(s.len/5),i=min(n-1,floor(project(s,x,z)*n))
  const u=(i+.5)*s.len/n
  if(unbanked(g,s.a.x+s.dx*u,s.a.z+s.dz*u))return true
 }
 return false
}
