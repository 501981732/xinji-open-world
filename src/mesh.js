import * as T from 'three'
import {PI,TAU,cos,sin,abs,atan2,hypot,sqrt,max,min,floor,clamp,mix} from './math.js'

const colorCache=new Map()
export function col(c){
 if(Array.isArray(c))return c
 if(!colorCache.has(c)){const a=new T.Color(c);colorCache.set(c,[a.r,a.g,a.b])}
 return colorCache.get(c)
}
export function tint(c,f){const a=col(c);return [a[0]*f,a[1]*f,a[2]*f]}
export function blend(a,b,f){a=col(a);b=col(b);return [mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]}
export const white=0xffffff
const UP=[0,1,0],DOWN=[0,-1,0],RECT=[0,0,1,1]
function normal(a,b,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
 const dx=y*w-z*v,dy=z*u-x*w,dz=x*v-y*u,k=1/(sqrt(dx*dx+dy*dy+dz*dz)||1)
 return [dx*k,dy*k,dz*k]
}
export class Batch{
 constructor(){this.p=[];this.n=[];this.uv=[];this.c=[];this.index=[]}
 vertex(p,n,c,u=0,v=0){
  this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);this.uv.push(u,v)
 }
 tri(a,b,c,color,uv,ns){
  const k=this.p.length/3,n=ns||normal(a,b,c),q=col(color)
  this.vertex(a,n,q,uv?.[0]||0,uv?.[1]||0);this.vertex(b,n,q,uv?.[2]??1,uv?.[3]||0);this.vertex(c,n,q,uv?.[4]??.5,uv?.[5]??1)
  this.index.push(k,k+1,k+2)
 }
 quad(a,b,c,d,color=white,uv=RECT,top,ns){
  const k=this.p.length/3,n=ns||normal(a,b,c),q=col(color),t=top===undefined?q:col(top)
  this.vertex(a,n,q,uv[0],uv[1]);this.vertex(b,n,q,uv[2],uv[1]);this.vertex(c,n,t,uv[2],uv[3]);this.vertex(d,n,t,uv[0],uv[3])
  this.index.push(k,k+1,k+2,k,k+2,k+3)
 }
 // Upright rectangle, rotated about the centre. Its face normal is (-sin a,0,cos a).
 face(x,y,z,w,h,a,c=white,uv=RECT,top){
  const u=cos(a)*w*.5,v=sin(a)*w*.5
  this.quad([x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],c,uv,top,[-sin(a),0,cos(a)])
 }
 // Rectangle on the horizontal plane. Tangent direction is (cos a, sin a).
 flat(x,y,z,w,d,a=0,c=white,uv=RECT){
  const co=cos(a),si=sin(a),u=co*w*.5,v=si*w*.5,j=-si*d*.5,k=co*d*.5
  this.quad([x-u+j,y,z-v+k],[x+u+j,y,z+v+k],[x+u-j,y,z+v-k],[x-u-j,y,z-v-k],c,uv,undefined,UP)
 }
 box(x,y,z,w,h,d,c=white,a=0,top=c,bottom=true){
  const co=cos(a),si=sin(a),u=co*w*.5,v=si*w*.5,j=-si*d*.5,k=co*d*.5,Y=y+h/2,B=y-h/2
  const A=[x-u+j,B,z-v+k],C=[x+u+j,B,z+v+k],E=[x+u-j,B,z+v-k],G=[x-u-j,B,z-v-k]
  const H=[A[0],Y,A[2]],D=[C[0],Y,C[2]],F=[E[0],Y,E[2]],I=[G[0],Y,G[2]]
  this.quad(A,C,D,H,c,RECT,top,[-si,0,co])
  this.quad(C,E,F,D,c,RECT,top,[co,0,si])
  this.quad(E,G,I,F,c,RECT,top,[si,0,-co])
  this.quad(G,A,H,I,c,RECT,top,[-co,0,-si])
  this.quad(H,D,F,I,top,RECT,undefined,UP)
  if(bottom)this.quad(G,E,C,A,c,RECT,undefined,DOWN)
 }
 pole(x,y,z,r,h,c,r2=r,n=8,cap=true,a=0){
  const k=this.p.length/3,q=col(c)
  for(let i=0;i<n;i++){
   const t=a+TAU*i/n,u=cos(t),v=sin(t),normal=[u,(r-r2)/h,v]
   this.vertex([x+u*r,y,z+v*r],normal,q,i/n,0);this.vertex([x+u*r2,y+h,z+v*r2],normal,q,i/n,1)
   const j=k+2*i,l=k+((i+1)%n)*2
   this.index.push(j,j+1,l+1,j,l+1,l)
  }
  if(cap&&r2>0)this.disc(x,y+h,z,r2,r2,c,n,a)
 }
 disc(x,y,z,w,d,c,n=16,a=0){
  let k=this.p.length/3,q=col(c)
  for(let i=0;i<n;i++){
   const t=a-TAU*i/n
   this.vertex([x+w*cos(t),y,z+d*sin(t)],UP,q,.5+.5*cos(t),.5+.5*sin(t))
   if(i>1)this.index.push(k,k+i-1,k+i)
  }
 }
 tube(x1,y1,z1,x2,y2,z2,r,c,r2=r,n=5,cap=false){
  const x=x2-x1,y=y2-y1,z=z2-z1,l=hypot(x,y,z)
  if(l<.0001)return
  let dx=x/l,dy=y/l,dz=z/l
  const h=hypot(dx,dz),ux=h>.001?dz/h:1,uz=h>.001?-dx/h:0
  const vx=dy*uz,vy=dz*ux-dx*uz,vz=-dy*ux
  const k=this.p.length/3,q=col(c)
  for(let i=0;i<n;i++){
   const t=TAU*i/n,co=cos(t),si=sin(t),u=ux*co+vx*si,v=vy*si,w=uz*co+vz*si,m=[u,v,w]
   this.vertex([x1+u*r,y1+v*r,z1+w*r],m,q,i/n,0);this.vertex([x2+u*r2,y2+v*r2,z2+w*r2],m,q,i/n,1)
   let j=k+i*2,b=k+(i+1)%n*2
   this.index.push(j,b,b+1,j,b+1,j+1)
  }
  if(cap)for(let i=2;i<n;i++)this.index.push(k+1,k+i*2-1,k+i*2+1,k,k+i*2,k+i*2-2)
 }
 ring(x,y,z,r,t,c,n=24,aspect=1,a=0){
  for(let i=0;i<n;i++){
   const point=(i,k)=>{const f=TAU*i/n,u=k*cos(f),v=k*sin(f)*aspect;return [x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a)]}
   this.quad(point(i,r),point(i+1,r),point(i+1,r+t),point(i,r+t),c)
  }
 }
 ellipsoid(x,y,z,w,h,d,c,n=10,m=6,a=0){
  const k=this.p.length/3,q=col(c),co=cos(a),si=sin(a)
  for(let i=0;i<=m;i++){
   const p=PI*(i/m-.5),v=sin(p),r=cos(p)
   for(let j=0;j<n;j++){
    const f=TAU*j/n,u=cos(f)*r,t=sin(f)*r
    this.vertex([x+u*w*co-t*d*si,y+h*v,z+t*d*co+u*w*si],[u*co-t*si,v,t*co+u*si],q,j/n,i/m)
    if(i){const t=k+(i-1)*n+j,b=k+(i-1)*n+(j+1)%n;this.index.push(t,t+n,b+n,t,b+n,b)}
   }
  }
 }
 // Split long edges before sampling elevation. Corner-only polygons can
 // bridge several DEM cells and rise through roads and playing fields.
 draped(p,height,c,scale=0){
  const p2=[],k=this
  for(let j=0;j<p.length;j+=2)p2.push(new T.Vector2(p[j],p[j+1]))
  const faces=T.ShapeUtils.triangulateShape(p2,[])
  const split=(a,b,d)=>{
   const ab=a.distanceToSquared(b),bd=b.distanceToSquared(d),da=d.distanceToSquared(a)
   const size=max(ab,bd,da)
   if(size>39*39){
    if(size===bd)[a,b,d]=[b,d,a]
    else if(size===da)[a,b,d]=[d,a,b]
    const mid=a.clone().lerp(b,.5)
    split(a,mid,d);split(mid,b,d);return
   }
   k.tri([a.x,height(a.x,a.y),a.y],[b.x,height(b.x,b.y),b.y],[d.x,height(d.x,d.y),d.y],c,
    [a.x*scale,a.y*scale,b.x*scale,b.y*scale,d.x*scale,d.y*scale],UP)
  }
  for(const [a,b,d] of faces)split(p2[a],p2[d],p2[b])
 }
 poly(p,y,c,scale=0){
  const points=[]
  for(let j=0;j<p.length;j+=2)points.push(new T.Vector2(p[j],p[j+1]))
  const faces=T.ShapeUtils.triangulateShape(points,[]),k=this.p.length/3
  for(const a of points)this.vertex([a.x,typeof y==='function'?y(a.x,a.y):y,a.y],UP,col(c),a.x*scale,a.y*scale)
  for(const [i,j,l] of faces)this.index.push(k+i,k+l,k+j)
 }
 footprint(b,y,c,scale=0){
  // Reuse triangulation across LOD changes. Courtyard holes remain open.
  if(!b.roofMesh){
   const rings=b.rings.map(r=>{
    const pts=[]
    for(let i=0;i<r.length;i+=2)pts.push(new T.Vector2(r[i],r[i+1]))
    return pts
   })
   b.roofMesh=new Uint16Array(T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)).flat())
  }
  const tris=b.roofMesh,k=this.p.length/3,color=col(c)
  for(const ring of b.rings)for(let j=0;j<ring.length;j+=2){
   const x=ring[j],z=ring[j+1],u=x-b.x,v=z-b.z
   this.vertex([x,y,z],UP,color,(u*b.co+v*b.si)*scale,(v*b.co-u*b.si)*scale)
  }
  for(let j=0;j<tris.length;j+=3)this.index.push(k+tris[j],k+tris[j+2],k+tris[j+1])
 }
 build(){
  if(!this.index.length)return null
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setIndex(this.index)
  g.computeBoundingSphere()
  return g
 }
}
export class Kit{
 constructor(mats){this.mats=mats;this.data={}}
 get(name='solid'){return this.data[name]??(this.data[name]=new Batch())}
 make(parent,cast=true,receive=true){
  const g=parent??new T.Group()
  for(const [key,b] of Object.entries(this.data)){
   const geo=b.build();if(!geo)continue
   const mat=this.mats[key];if(!mat)throw new Error('Missing material '+key)
   const m=new T.Mesh(geo,mat)
   m.name=key;m.castShadow=cast&&!(mat.userData.noCast||mat.isMeshBasicMaterial);m.receiveShadow=receive&&!mat.isMeshBasicMaterial
   m.renderOrder=mat.userData.order||0
   if(mat.userData.depthMaterial)m.customDepthMaterial=mat.userData.depthMaterial
   m.matrixAutoUpdate=false;m.updateMatrix()
   g.add(m)
  }
  for(const fn of this.after||[])fn(g)
  return g
 }
}
export function release(g){
 g.traverse(m=>{if(m.userData.ownsSkeleton)m.skeleton?.dispose();if((m.isMesh||m.isPoints)&&!m.userData.shared){if(m.isInstancedMesh){m.dispose();if(m.userData.ownsInstanceGeometry)m.geometry.dispose()}else m.geometry.dispose()}})
 g.removeFromParent()
}
// One renderer per document. Only scale large, draw-once atlases. Dynamic
// instruments, photos and canvases used for picking keep their own pixels.
let compactAtlases=false
export function useCompactAtlases(enabled){compactAtlases=enabled}
export function canvas(w,h,draw){
 const scale=compactAtlases&&draw&&max(w,h)>1280?.5:1
 const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale
 const ctx=c.getContext('2d')
 if(scale!==1)ctx.scale(scale,scale)
 draw?.(ctx,w,h);return c
}
export function tex(c,repeat=false,srgb=true){
 const t=new T.CanvasTexture(c)
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export const faceUV=(col,row,n,m=n,pad=.001)=>[col/n+pad,1-(row+1)/m+pad,(col+1)/n-pad,1-row/m-pad]
export function lineShape(mesh,points,r,c,n=5){
 for(let i=1;i<points.length;i++)mesh.tube(...points[i-1],...points[i],r,c,r,n)
}
export function arc(mesh,x,y,z,rx,ry,t,c,start=0,end=TAU,n=30,a=0){
 const f=q=>[x+cos(q)*rx*cos(a),y+sin(q)*ry,z+cos(q)*rx*sin(a)]
 for(let i=1;i<=n;i++)mesh.tube(...f(mix(start,end,(i-1)/n)),...f(mix(start,end,i/n)),t,c,t,6)
}
