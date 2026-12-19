import {PI,sin,cos,abs,hash,random} from './math.js'
import {bush,tree,bench} from './flora.js'
import {tint} from './mesh.js'

// Broad warm / cool groups follow the visible roof bands. The gardens, lane
// surfaces, lighting and exercise courts are scene dressing, not mapped POI.
export function fubeiRoof(scheme,floors,stores,seed){
 if(stores)return 0x8d8780
 const value=scheme===1||scheme===5?floors>12?0x98877e:0x8d857e:
  scheme===2||scheme===26?0xd5d1c9:scheme===3?0x887468:
  scheme===27?0x8b8178:scheme===4?0xb2a593:0xb0ada6
 return tint(value,1+.053*sin(seed))
}
const patches=[
 [740,-1796,96,243,0xadb3b9],[740,-1555,97,183,0xb5babc],
 [966,-1791,298,231,0xb4bfc9],[964,-1606,290,77,0xb2bbc3],
 [858,-1539,77,64,0xbababd],[1273,-1787,273,230,0xb4bec8],
 [1273,-1569,269,146,0xa4b0b6],[1265,-2252,243,167,0xb1b9bb],
 [923,-2034,198,181,0xbfb6ad],[1075,-2034,86,181,0xacb7bb]
]
const yards=[
 // x,z, length of south and west edge, local tint.
 [932,-1861,34,39,0x98a667],[999,-1857,41,27,0xa8ad72],
 [1185,-1826,62,53,0x9cac63],[1334,-1828,60,51,0x8aa455],
 [1197,-1605,54,23,0xabb86d],[1278,-1597,51,27,0x9fac66],
 [1340,-2255,53,31,0xafaf6a],[951,-2081,34,13.2,0xa4b069],
 [863,-2009,51,37,0xa4b473],[850,-2069,31,19,0x95a860],
 [938,-2031,39,15,0xa0a75d],[995,-2030,32,17,0x9baa61],
 [868,-1950,57,10,0x91a758],[1077,-2059,43,24,0x9caa63],
 [1080,-1998,36,15,0x96ab65],[935,-1950,28,10,0x9ea759]
]
function lamp(k,x,y,z,full){
 const m=k.get('solid'),c=0x4c4640
 m.pole(x,y,z,.12,.21,c,.123,8)
 m.pole(x,y+.21,z,.081,2.72,c,.048,7)
 m.pole(x,y+2.803,z,.078,.31,c,.274,7)
 k.get('light').pole(x,y+3.075,z,.246,.282,0xffcf8f,.303,8)
 m.pole(x,y+3.356,z,.354,.131,c,.038,8)
 k.get('pool').flat(x,y+.09,z,8.1,8.1,0,0xffc792)
 if(full)for(const d of [0,1])k.get('glow').face(x,y+2.038,z,2.24,2.24,d*PI/2,0xf9c577)
}
// Surface of a gently winding garden path. Each segment follows the local DEM.
function stroll(k,g,x,z,w,d,full){
 const path=k.get('paving'),r=random(hash(x,z)),phase=r()*PI
 const count=full?23:14
 const point=(u,v)=>{
  const xx=x+(u-.5)*w,zz=z+d*(.174*sin(u*PI*1.72+phase)+.097*cos(u*PI*.91))+.012*(xx-x)+v
  return [xx,g.height(xx,zz)+.113,zz]
 }
 for(let j=0;j<count;j++){
  const a=j/count,b=(j+1)/count
  for(const [m,n,c] of [[-1.26,-1.033,0x8d7061],[-1.033,1.033,0xd5bea0],[1.033,1.26,0x8d7061]]){
   path.quad(point(a,m),point(a,n),point(b,n),point(b,m),c,[a*5,0,b*5,(n-m)*.17])
  }
 }
 for(const side of [-1,1]){
  const u=side===1?.26:.74
  const [X,Y,Z]=point(u,side*2.411)
  if(!g.solid(X,Z,2.1)){
   lamp(k,X,Y-.048,Z,full)
   if(full&&!g.solid(X+3,Z,2.3))bench(k,X+2.23,Y,Z,side>0?PI:0)
  }
  const [bx,by,bz]=point(u+.09,side*5.14)
  if(full&&!g.solid(bx,bz,1.93))bush(k,bx,by,bz,3.6,.98)
 }
 return (X,Z)=>{
  const u=(X-x)/w+.5
  return u>=-.04&&u<=1.04&&abs(Z-point(u,0)[2])<2.15
 }
}
// The general courtyard planter must not grow a tree on a path.
export const planted=(x,z)=>x>821&&x<1380&&z< -1550&&z> -2280&&yards.some(([u,v,w,d])=>abs(x-u)<w*.5+1.6&&abs(z-v)<d*.5+1.6)
export function fubeiYards(k,g,tx,tz,rich,plane){
 const inside=(x,z)=>Math.floor(x/256)===tx&&Math.floor(z/256)===tz
 const paving=k.get('paving')
 for(const [x,z,w,d,c] of patches){
  if(inside(x,z))plane(paving,g,x,z,w,d,.024,c,.012,.173)
 }
 for(const [x,z,w,d] of [[789,-1812.31,16,16],[789,-1588.28,15,15.8]])if(inside(x,z)){
  plane(paving,g,x,z,w,d,.069,0xbebbb3,.012,.173)
 }
 for(const [x,z,w,d,c] of yards){
  if(!inside(x,z))continue
  const r=random(hash(x,z))
  plane(k.get('park'),g,x,z,w,d,.064,c,.012,.097)
  const walk=stroll(k,g,x,z,w+2.79,d,rich)
  for(let i=0;i<20;i++){
   const X=x+(r()-.5)*(w-3.5),Z=z+(r()-.5)*(d-3.1)
   if(walk(X,Z)||g.solid(X,Z,2.24)||g.nearRoad(X,Z,2.13))continue
   const Y=g.height(X,Z)+.088
   if(i%3===0)tree(k,X,Y,Z,3.47+r()*3.6,r()<.78?0:1,rich)
   else if(rich)bush(k,X,Y,Z,1.51+r()*1.53,.52+r()*.71)
  }
 }
 for(const [x,z] of [[931,-1708],[1001,-1711],[1088,-1779],[1185,-1744],[1261,-1743],[1323,-1743],[1335,-1581],
  [932,-2041],[1068,-2018],[1081,-2002],[861,-1541],[770,-1772],[775,-1701]]){
  if(!inside(x,z)||g.solid(x,z,1.51)||g.nearRoad(x,z,1.216))continue
  lamp(k,x,g.height(x,z)+.037,z,rich)
 }
}

