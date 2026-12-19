// Xinji, west of the old city. E and East are different developments.
// Slab runs were fitted to visible roof/shadow rhythms over 10 dates.
// Approximate storey ranges are constrained by published housing listings.
// Width, depth, access gates and landscaping are not cadastral measurements.
import {eastBlocks,eastWalks,inEast} from './citySlabs.js'
import {PI,rect,cos,sin,floor,abs,random,choice,hash,max,min} from './math.js'
import {tree,bench,bush} from './flora.js'
const south=.0095,north=south+PI,east=south-PI*.5,west=south+PI*.5
export const qingBlocks=[
 // C, between Yong'an and Ping'an, west of Chaoyang.
 [14,[
  [-1179,-1920,64,16,31],[-1049,-1919,72,16,31],[-932,-1918,76,16,27],[-812,-1917,61,15.7,21],
  [-1179,-1851,68,16.6,31],[-1058,-1850,80,15.8,27],[-939,-1849,65,16,27],[-816,-1848,75,15.8,27],
  [-1179,-1783,68,16.6,31],[-1051,-1782,60,16,26],[-939,-1781,66,16.3,25],[-814,-1780,65,16,26],
  [-1179,-1717,67,16,29],[-1052,-1716,61,15.7,25],[-930,-1715,65,15.7,25],[-812,-1714,62,15.9,26],
  [-1151,-1696,140,9.7,2,1],[-1043,-1695,66,9.7,2,1],[-872,-1693,184,9.7,2,1],
  [-772,-1832,94,11,2,1,east],[-773,-1734,87,11,2,1,east]
 ]],
 // A and B share one registered address, south of Ping'an.
 [15,[
  [-1183,-1628,61,16,26],[-1055,-1627,61,16,26],[-938,-1626,62,16,26],[-810,-1637,61,16,26],
  [-1183,-1562,61,16,26],[-1053,-1541,59,16,26],[-941,-1540,60,16,26],[-810,-1561,54,17,26],
  [-1184,-1497,58,16,26],[-1052,-1479,46,16,26],[-938,-1477,65,16,26],[-810,-1496,53,17,26],
  [-1185,-1438,59,16,26],[-1094,-1437,34,16,26],[-887,-1435,34,16,26],
  [-1170,-1401,139,13.6,2,1],[-1056,-1400,76,14,2,1],[-916,-1398.5,117,14,2,1],[-809,-1397.5,84,14,3,1],
  [-1146,-1659.7,172,10.48,2,1,north],[-905,-1657.5,165,10.48,2,1,north],
  [-773,-1511,154,10.8,2,1,east]
 ]],
 // D, east of Chaoyang at the bend in the side road.
 [14,[
  [-653,-1920,65,15.9,26],[-540,-1919,66,17,26],[-477,-1918,32,16.5,27],
  [-659,-1858,55,16,26],[-574,-1867,65,16,27],[-445,-1842,78,15.8,26],
  [-659,-1796,53,16,27],[-423,-1779,54,16,27],
  [-659,-1731,52,16,18],[-432,-1716,49,16,26],[-441,-1657,49,16,26],[-441,-1593,48,16,26],
  [-622,-1694,129,9.5,2,1],[-534,-1693,39,9.5,2,1],
  [-695,-1866,95,11,2,1,west],[-696,-1749,111,11,2,1,west]
 ]],
 // E, south of Ping'an. The southeast edge remains an older low block.
 [15,[
  [-649,-1623,61,16,26],[-544,-1639,60,16,26],[-545,-1576,57,16,26],
  [-649,-1541,60,16,26],[-584,-1503,55,16,26],[-663,-1438,42,16.4,27],
  [-654,-1660,72,10,2,1,north],[-551,-1659,71,10,2,1,north],
  [-696,-1607,78,10,2,1,west],[-697,-1504,111,10,2,1,west],
  [-652,-1399,87,13,2,1],[-548,-1398,111,13,2,1]
 ]],
 // North, around Qinghewan School. The school and its approach remain clear.
 [16,[
  [-1170,-2338,66,15.3,19],[-1095,-2337,63,15.3,18],[-1024,-2336,56,15.3,18],
  [-919,-2335,72,15.2,18],[-818,-2334,69,15.2,18],
  [-1184,-2249,46,15.5,16],[-1104,-2248.2,50,15.5,16],[-1024,-2247.4,47,15.5,16],
  [-909,-2281,84,14.2,18],[-806,-2280,49,15.4,18],
  [-911,-2224,56,15.2,17],[-805,-2223,49,15.2,18],
  [-910,-2163,54,15.2,18],[-805,-2162,46,15.2,18],
  [-910,-2102,54,15.2,18],[-805,-2101,46,15.2,18],
  [-910,-2044,56,15.2,18],[-805,-2043,48,15.2,18],
  [-917,-1985,79,15.1,15],[-805,-1984,48,15.2,18],
  [-1145,-2360,165,11,2,1,north],[-967,-2358,138,11,2,1,north],[-807,-2357,95,11,2,1,north],
  [-762,-2273,141,11,2,1,east],[-763,-2068,160,11,2,1,east]
 ]],
 // East, Gucheng north side. Long winter shadows on north and east edges,
 // much shorter ones in the centre and at the southwest corner.
 [17,[
  [-644,-2713,63,17.2,33],[-540,-2712,51,17.2,32],[-436,-2711,65,17.2,33],
  [-441,-2643,58,17,33],[-441,-2563,65,17,32],[-443,-2497,55,17,32],[-452,-2433,59,17,32],
  [-555,-2646,82,13.8,7],[-647,-2647,50,13.8,7],[-654,-2576,41,14,7],[-585,-2575,65,14,8],
  [-658,-2520,41,14,8],[-589,-2519,48,14,7],[-520,-2485,50,13,9],[-657,-2470,40,15,9],[-550,-2429,69,13,8],
  [-643,-2418,80,12,2,1],[-455,-2416,87,10,2,1]
 ]]
]
export const qingGates=[
 [-998,-1399,south,104,0x85694d,0xe2d0b4,1.23],
 [-995,-1695,south,105,0x8b6b50,0xeadac0,1.17],
 [-611,-1931,north,106,0x71553e,0xead6ba,1.11],
 [-602,-1659,north,107,0x705541,0xd6c3ab,1.032],
 [-877,-2358,north,108,0xb89d75,0xdbc8a5,1.21],
 [-589,-2417,south,109,0x745441,0xe3d2b5,1.18]
]
export function inQing(x,z){
 if(x< -1251||x> -374||z< -2730||z> -1385)return false
 if(z< -2399)return x> -696&&x< -396
 if(z< -1970)return z> -2372&&x< -752&&x> -1234&&(z< -2224||x> -973)
 if(z< -1943)return false
 if(x< -752)return x> -1240
 if(x< -706)return false
 if(z< -1569)return x< -384
 return x< -493&&(z< -1478||x< -616||z> -1413)
}
// Curved garden footpaths and grass bays are indicative, not real street links.


const walks=[
 [-998,-1528,8.8,270],[-1118,-1538,5.6,233],[-874,-1575,5.8,152],[-1226,-1532,5,227],
 [-995,-1818,8.1,245],[-1116,-1811,5.2,206],[-874,-1807,5.6,195],[-1219,-1817,4.9,211],
 [-611,-1818,7.1,230],[-509,-1794,4.52,184],[-602,-1600,7.3,119],
 [-877,-2170,6.55,381],[-974,-2307,5.6,106],[-589,-2449,6.2,63],[-489,-2562,6.2,233],
 ...[-1884,-1816,-1749,-1595,-1520].map(z=>[-998,z,455,5.3]),
 [-991,-1456,218,4.1],[-556,-1894,241,5.8],[-557,-1829,224,5.07],[-540,-1762,222,5.07],[-595,-1600,165,5.66],
 [-1077,-2291,310,5.22],...[-2309,-2254,-2193,-2131,-2072,-2015].map(z=>[-867,z,182,4.92]),
 ...[-2681,-2608,-2543,-2453].map(z=>[-547,z,238,4.24])
]
const inside=(x,z,tx,tz)=>floor(x/256)===tx&&floor(z/256)===tz
const pathNear=(walks,x,z)=>walks.some(([u,v,w,d])=>abs(u-x)<w*.5+1.86&&abs(v-z)<d*.5+1.86)
export function qingCourt(k,g,tx,tz,rich,plane){
 const old=tx>=-5&&tx<=-2&&tz>=-11&&tz<=-6
 if(!old&&!((tx>=-5&&tx<=-3&&tz>=-4&&tz<=-2)||(tx>=4&&tx<=8&&tz>=-3&&tz<=4)))return
 const listOfBlocks=old?qingBlocks:eastBlocks,paths=old?walks:eastWalks,contains=old?inQing:inEast
 const pathAt=(x,z)=>pathNear(paths,x,z)
 const paving=k.get('paving'),park=k.get('park')
 for(const [x,z,w,d] of paths){
  if(!inside(x,z,tx,tz))continue
  plane(paving,g,x,z,w,d,w>d?.079:.081,0xbbb9ae,w>d?south:0,.21)
 }
 if(!old&&tx===5&&tz>=-3&&tz<=-2){
  // Tree belt on the east side of Jiaoyu. The mid-block path is kept open.
  for(const [z,d] of [[-557,154],[-416,115]]){
   if(!inside(1510,z,tx,tz))continue
   plane(park,g,1510,z,59,d-5,.041,0x829c4c,south,.085)
   const r=random(4812+d)
   for(let j=0;j<139;j++){
    const X=1484.6+r()*55.8,Z=z+(r()-.5)*(d-5)
    if(abs(Z+473)<12.1||Z< -590&&X>1521||g.solid(X,Z,3)||g.nearRoad(X,Z,3.9))continue
    if(j%4===2)bush(k,X,g.height(X,Z),Z,4+r()*2,1.27)
    else tree(k,X,g.height(X,Z),Z,8.5+5.4*r(),j%5===3?1:0,rich&&j%5===0)
   }
  }
 }
 for(const [style,list] of listOfBlocks)for(const [x,z,w,d,n,store] of list){
  if(store||!inside(x,z,tx,tz))continue
  const back=z-d/2-4.3
  plane(paving,g,x,back,w+6.1,6.21,.071,0xb9b9b1,south,.17)
  const lean=z+d/2+3.19
  if(!g.nearRoad(x,lean,5))plane(paving,g,x,lean,w+4.5,3.26,.07,0xcfc8b5,south,.29)
  const rand=random(hash(x,z)),z0=z+d*.5+6.73
  let run=30
  for(let t=0;t<3;t++){
   const u=x+(t-1)*w*.45
   for(let j=1;j<run;j+=3){
    if(g.nearRoad(u,z0+j,4.8)||g.solid(u,z0+j,3.1)||!contains(u,z0+j)){run=j-2;break}
   }
  }
  if(run<6)continue
  plane(park,g,x,z0+run*.5,w-.6,run,.042,choice([0x82a654,0x84a05a,0x94ab64,0x899d4e],rand),south,.089)
  const garden=z0+run*.63
  const count=max(4,min(19,Math.round(w*run/95)))
  for(let i=0;i<count;i++){
   const u=x+(rand()-.5)*(w-3),v=z0+1+rand()*(run-2)
   if(pathAt(u,v)||g.solid(u,v,2.76)||g.nearRoad(u,v,4.2))continue
   const y=g.height(u,v)
   tree(k,u,y,v,4.3+5.47*rand(),rand()<.26?1:0,rich&&i%3===1)
   if(rich&&i%2===0)bush(k,u+1.24,y,v,1.95+rand()*.92,1.06)
  }
  if(!rich)continue
  // Paved spur from the row to a low circular planting bed.
  if(run>15&&!g.solid(x,garden,4.62)&&!g.nearRoad(x,garden,5)&&!pathAt(x,garden)){
   const y=g.height(x,garden)
   const m=k.get('curb')
   m.pole(x,y+.039,garden,3.17,.253,0xa09c90,3.16,16)
   m.pole(x,y+.287,garden,3.29,.091,0xede2c9,3.28,16)
   m.pole(x,y+.375,garden,3.05,.014,0x776244,3.05,16)
   for(let j=0;j<8;j++)bush(k,x+sin(j*.7854)*1.896,y+.36,garden+cos(j*.7854)*1.896,2.22,1.1)
   for(const i of [-1,1]){
    const x1=x+i*5.9
    if(!pathAt(x1,garden))bench(k,x1,g.height(x1,garden)+.08,garden,PI*.5*i)
   }
  }
  for(const i of [-1,1]){
   const u=x+i*(w*.5-2.1),v=z0+.21
   if(g.solid(u,v,1.26)||g.nearRoad(u,v,3.3)||pathAt(u,v))continue
   const h=g.height(u,v)
   bush(k,u,h,v,3.7,1.05)
   k.get('solid').pole(u,h,v,.084,3.55,0x51483d,.051,7)
   k.get('light').pole(u,h+3.41,v,.177,.46,0xf6e2ac,.21,7)
   k.get('solid').pole(u,h+3.87,v,.284,.121,0x65544b,.15,7)
  }
 }
}
