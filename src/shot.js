import {COURT} from './parkSport.js'
import {PI,abs,sin,cos,min,max,clamp,hypot} from './math.js'

// Metres in the frame of the north hoop. +z goes towards the free-throw line.
export const SHOTS=[
 {x:0,z:4.25,worth:1,name:'罚球线'},
 {x:-3.22,z:3.14,worth:2,name:'左侧中投'},
 {x:3.82,z:3.39,worth:2,name:'右侧中投'},
 {x:0,z:6.97,worth:3,name:'弧顶三分'},
 {x:-5.81,z:3.92,worth:3,name:'左翼三分'}
]
export const BALL=.1195
export const height=COURT.rim
const gravity=9.81,iron=.235,edge=.0128,board=COURT.offset-COURT.back
export function target(spot){
 const d=hypot(spot.x,spot.z)
 return {d,at:.467+(d-4)*.075,wide:.054*(4.25/d),speed:.824+.042*(d-4)}
}
export function fire(start,error=0){
 const d=hypot(start.x,start.z)
 const loft=(55+2.8*clamp((6-d)/2))*PI/180
 const climb=sin(loft)/cos(loft)
 const v=Math.sqrt(.5*gravity*d*d/max(.3,d*climb+start.y-height))*(1+clamp(error,-1,1)*(.066+.54*abs(error)))
 return {x:start.x,y:start.y,z:start.z,dx:-start.x*v/d,dy:v*climb,dz:-start.z*v/d,rim:false,board:false,floor:false,hit:false,age:0,bounces:0}
}
export function advanceShot(b,dt,report=()=>{}){
 const n=Math.ceil(dt*255),step=dt/n
 function reflect(x,y,z,size,rest){
  const d=hypot(x,y,z)
  if(d>=size||d<1e-7)return 0
  x/=d;y/=d;z/=d
  b.x+=x*(size-d);b.y+=y*(size-d);b.z+=z*(size-d)
  const speed=-(b.dx*x+b.dy*y+b.dz*z)
  if(speed<=0)return 0
  b.dx+=x*speed*(1+rest)
  b.dy+=y*speed*(1+rest)
  b.dz+=z*speed*(1+rest)
  return speed
 }
 for(let i=0;i<n;i++){
  b.age+=step
  const y=b.y
  b.x+=b.dx*step;b.z+=b.dz*step
  b.y+=(b.dy-.5*gravity*step)*step;b.dy-=gravity*step
  if(b.z<board+BALL+.028&&b.z>board-.214){
   const v=reflect(b.x-clamp(b.x,-.899,.899),b.y-clamp(b.y,height-.15,height+.905),b.z-clamp(b.z,board-.021,board+.021),BALL,.653)
   if(v>.087){b.board=true;report('board',v)}
  }
  if(abs(b.y-height)<BALL+edge){
   const r=hypot(b.x,b.z)||.00001
   const t=1-iron/r
   const v=reflect(t*b.x,b.y-height,t*b.z,BALL+edge,.683)
   if(v>.125){b.rim=true;report('rim',v)}
  }
  if(!b.hit&&!b.floor&&y>height&&b.y<=height&&b.dy<0&&hypot(b.x,b.z)<iron){
   b.hit=true;b.dy*=.62
   report('net',1)
  }
  if(b.hit&&!b.floor&&b.y<height&&b.y>height-.429){
   const drag=Math.exp(-step*26.1)
   b.dx=b.dx*drag-b.x*step*61;b.dz=b.dz*drag-b.z*step*61
  }
  if(b.y<BALL&&b.dy<0){
   b.floor=true;b.y=BALL
   b.dy=-b.dy*.765;b.dx*=.839;b.dz*=.839
   if(b.dy>.268){b.bounces++;report('floor',b.dy)}
   if(b.dy<.081)b.dy=0
  }
 }
 return b
}

