import {outlineDistance} from './outlines.js'
export const PI=Math.PI,TAU=PI*2,rad=PI/180, {sin,cos,min,max,hypot,atan2,abs,sqrt,floor,ceil,round}=Math
export const mix=(a,b,k)=>a+(b-a)*k
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(t,b))
export const mod=(a,b)=>((a%b)+b)%b
export const wrap=a=>mod(a+PI,TAU)-PI
export const smooth=t=>(t=clamp(t),t*t*(3-2*t))
export const ease=(a,b,t)=>smooth((t-a)/(b-a))
export const damping=(speed,dt)=>1-Math.exp(-speed*dt)
export const damp=(a,b,s,dt)=>mix(a,b,damping(s,dt))
export const turn=(a,b,s,dt)=>a+wrap(b-a)*damping(s,dt)
export const dot=(ax,az,bx,bz)=>ax*bx+az*bz
export const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
export const dist=(a,b)=>Math.sqrt(dist2(a,b))
export const ahead=(p,heading,d,side=0)=>({x:p.x+sin(heading)*d+cos(heading)*side,z:p.z-cos(heading)*d+sin(heading)*side})
export const yaw=(dx,dz)=>atan2(dx,-dz)
export const bearing=(a,b)=>yaw(b.x-a.x,b.z-a.z)
export const asDist=d=>d>=1000?(d/1000).toFixed(d<10000?2:1)+' km':round(d)+' m'
export const asTime=t=>String(floor(t/60)).padStart(2,'0')+':'+String(floor(t%60)).padStart(2,'0')+'.'+floor(t*10)%10
export function random(seed){
 let s=seed|0
 return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
export function hash(x,y=0){let a=Math.imul(x,0x1f1f1f1f)^Math.imul(y,0x5977cb2b);a=Math.imul(a^a>>>16,0x45d9f3b);a=Math.imul(a^a>>>16,0x45d9f3b);return (a^a>>>16)>>>0}
export const rnd=(x,z=0)=>hash(x,z)/4294967296
export const choice=(a,f=Math.random)=>a[Math.floor(f()*a.length)]
export function inPoly(p,x,z){
 let inside=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!=(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside
 return inside
}
export function bound(p){
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
 for(let j=0;j<p.length;j+=2){x0=min(x0,p[j]);x1=max(x1,p[j]);z0=min(z0,p[j+1]);z1=max(z1,p[j+1])}
 return {x0,z0,x1,z1,x:(x0+x1)/2,z:(z0+z1)/2}
}
export function project(s,x,z){return clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len)}
export function nearLine(s,x,z){
 const t=project(s,x,z),px=s.a.x+s.dx*t*s.len,pz=s.a.z+s.dz*t*s.len
 return {s,t,x:px,z:pz,d:hypot(x-px,z-pz),along:s.start+t*s.len,side:(x-px)*s.rx+(z-pz)*s.rz}
}
export function distanceSq(s,x,z){
 const u=clamp((x-s.a.x)*s.dx+(z-s.a.z)*s.dz,0,s.len)
 return (s.a.x+s.dx*u-x)**2+(s.a.z+s.dz*u-z)**2
}
export class Grid{
 constructor(size){this.size=size;this.cells=new Map();this.serial=1}
 key(i,j){return i*65536+j}
 at(x,z){return this.cells.get(this.key(floor(x/this.size),floor(z/this.size)))||EMPTY}
 add(o,x,z,X=x,Z=z){
  for(let i=floor(x/this.size);i<=floor(X/this.size);i++)for(let j=floor(z/this.size);j<=floor(Z/this.size);j++){
   const k=this.key(i,j)
   if(!this.cells.has(k))this.cells.set(k,[])
   this.cells.get(k).push(o)
  }
 }
 query(x,z,r,fn){
  const q=++serial
  for(let i=floor((x-r)/this.size);i<=floor((x+r)/this.size);i++)
   for(let j=floor((z-r)/this.size);j<=floor((z+r)/this.size);j++){
    const cell=this.cells.get(this.key(i,j));if(!cell)continue
    for(let k=0;k<cell.length;k++){const o=cell[k];if(o._seen===q)continue;o._seen=q;fn(o)}
   }
 }
}
let serial=0
const EMPTY=[]
export const nextFrame=()=>new Promise(r=>requestAnimationFrame(r))
export function rect(x,z,w,d,ang=0,h=100,kind='楼体'){
 return {x,z,hw:w*.5,hd:d*.5,co:cos(ang),si:sin(ang),ang,h,kind}
}
export function orientDistance(b,x,z,limit=Infinity){
 const u=abs((x-b.x)*b.co+(z-b.z)*b.si)-b.hw,v=abs((z-b.z)*b.co-(x-b.x)*b.si)-b.hd
 const d=min(max(u,v),0)+hypot(max(u,0),max(v,0))
 return b.rings&&d<limit?outlineDistance(b.rings,x,z):d
}
export function pushout(b,p,r){
 const dx=p.x-b.x,dz=p.z-b.z,u=dx*b.co+dz*b.si,v=dz*b.co-dx*b.si
 const du=abs(u)-b.hw,dv=abs(v)-b.hd
 if(du>=r||dv>=r)return 0
 if(b.rings)return outlineDistance(b.rings,p.x,p.z,p,r)
 let nx=0,nz=0,d
 if(du>0&&dv>0){const l=hypot(du,dv);if(l>r)return 0;nx=Math.sign(u)*du/l;nz=Math.sign(v)*dv/l;d=r-l}
 else if(du>dv){nx=Math.sign(u)||1;d=r-du}else{nz=Math.sign(v)||1;d=r-dv}
 p.x+=d*(nx*b.co-nz*b.si);p.z+=d*(nx*b.si+nz*b.co)
 return d
}
export class Heap{
 a=[]
 push(n,p){
  const a=this.a,e={n,p}
  let i=a.length
  while(i){const j=(i-1)>>1;if(a[j].p<=p)break;a[i]=a[j];i=j}
  a[i]=e
 }
 pop(){
  const a=this.a,e=a[0],r=a.pop()
  if(a.length){
   let i=0
   while(i*2+1<a.length){
    let j=i*2+1;if(j+1<a.length&&a[j+1].p<a[j].p)j++
    if(r.p<=a[j].p)break;a[i]=a[j];i=j
   }
   a[i]=r
  }
  return e.n
 }
}
