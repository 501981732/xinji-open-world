// A few indexed surfaces for the traveller. Colours remain in linear space;
// negative u tags are unused by the untextured tailor shader on ordinary NPCs.
import {col,tint} from './mesh.js'
import {TAU,cos,sin,smooth,clamp,mix} from './math.js'
export const CLOTH=0,SKIN=1,LEATHER=2,METAL=3,GLASS=4,HAIR=5,RUBBER=6
export const sides=[-1,1]
export function patch(m,n,h,point,color,flip=false,ring=false){
 const stride=ring?n:n+1,offset=m.p.length/3
 for(let i=0;i<=h;i++)for(let j=0;j<stride;j++){
  const u=j/n,v=i/h
  const p=point(u,v)
  const c=typeof color==='function'?color(u,v,p):color
  m.vertex(p,[0,0,1],col(c),u,v)
  if(i&&j<n){
   const a=offset+i*stride+j,b=offset+i*stride+(j+1)%stride
   if(flip)m.index.push(a-stride,b,a,a-stride,b-stride,b)
   else m.index.push(a-stride,a,b,b,b-stride,a-stride)
  }
 }
}
// Catmull–Rom interpolation on an explicitly spaced sequence of profiles.
// End rows are tangential, so shoulders and the chin round into the next row.
export function profile(rows,y){
 let k=1
 while(k<rows.length-1&&y>rows[k][0])k++
 const a=rows[k-1],b=rows[k],l=rows[Math.max(0,k-2)],r=rows[Math.min(k+1,rows.length-1)]
 const span=b[0]-a[0],u=clamp((y-a[0])/span),t=smooth(u)
 return a.slice(1).map((x,i)=>{
  const j=i+1,m1=(b[j]-l[j])/(b[0]-l[0]),m2=(r[j]-a[j])/(r[0]-a[0])
  return mix(x,b[j],t)+span*u*(1-u)*((1-u)*m1-u*m2)
 })
}
export function cord(m,points,radius,c,n=6){
 let a=points[0]
 for(let i=1;i<points.length;i++){
  const b=points[i],u=(i-1)/(points.length-1),v=i/(points.length-1)
  m.tube(...a,...b,typeof radius==='function'?radius(u):radius,typeof c==='function'?c(u):c,
   typeof radius==='function'?radius(v):radius,n)
  a=b
 }
}
export const trace=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
export function seam(m,path,stitches,c,r=.00061,duty=.565){
 for(let i=0;i<stitches;i++)m.tube(...path((i+.1)/stitches),...path((i+.1+duty)/stitches),r,c,r,4)
}
export function roundEdge(m,x,y,z,w,h,r,c){
 const points=[]
 for(const [u,v,t] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
  for(let i=0;i<=3;i++){
   const a=(t+i/3)*TAU*.25
   points.push([x+u*(w*.5-r)+r*cos(a),y+v*(h*.5-r)+r*sin(a),z])
  }
 }
 points.push(points[0]);return points
}
