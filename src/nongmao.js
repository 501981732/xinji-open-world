import {parkedLot} from './fleet.js'
import {PI,hash,rect,random,abs,cos,sin} from './math.js'
import {tree,bush,bench} from './flora.js'
import {letters} from './lettering.js'

// The solar fits constrain roof centre and massing. Resolve parallax with
// the mapped access lanes. No unit numbers or surveyed counts are implied.
const lane=.003
export const jingGate={x:1034.3,z:2764.56,a:lane-PI/2}
export const jingStart={x:1056.72,z:2764.51,h:lane-PI/2}
export const farmBlocks=[
 [28,[
  // Jingzhou. Four aligned roofs, three bars on the western edge.
  [727,2642,60.4,16.6,29,0,-.028],[796,2641,33.7,15.6,32,0,-.028],
  [889,2640,33.92,15.9,31,0,-.028],[986,2637.6,56.4,17,32,0,-.028],
  [705.9,2709,54.9,16.4,29],[698.2,2779,55.4,16.2,31],[689.9,2843,53.1,16.8,31],
  // Preserve the oval and the service lanes on the open street map.
  [773.38,2712,42.6,13.6,15],[874.4,2710,39.6,14.4,16],
  [773.35,2803,42.4,17.3,29],[874.5,2802,42.8,17.6,29],
  [938,2693,31.4,13.8,17],[938,2736,31.4,14.4,10],[937.3,2811,38.6,14.3,15],
  [1008,2690,43.7,14.4,7],[1008,2738.6,44,14.4,9],[1008,2789,44.4,14.6,9],
  [1008,2834,44,14.4,9],[1007,2881,49.6,15.1,17],
  [778,2860,48.6,13.8,14,0,.093],[867,2867,53.61,13.8,15,0,.093]
 ]],
 [29,[
  // Aosen Chengyuan. Do not infer towers in the unconfirmed north-east lot.
  [1136,2635,48,16.8,28],[1114,2687,59,16.9,28],
  [1113,2747,63,16.9,30],[1111,2821,65,17.6,30],
  [1119,2881,66,17.6,21],[1336,2733,43,16.7,30],[1347,2778,40,16.7,30],
  [1280,2814,35,15.7,22],[1269,2860,39,16,30],[1218,2891,36.3,16,30]
 ]],
 [30,[
  [898,2489,55,15.4,14,0,-.026],[1006,2474,60,15.9,28,0,-.026],
  [891,2542,68,15.6,15,0,-.027],[993,2538,67,15.8,13,0,-.027],
  // The podium faces the two parallel lanes of Nongmao Jie.
  [888.2,2566.4,72,11.1,2,1,-.027],[996,2563.4,83,11.1,2,1,-.027]
 ]],
 [31,[
  [1116,2418,59.4,15.9,22],[1318,2396,58,16.8,33],[1322,2460,50,16.7,31]
 ]]
]
export function farmInfill(x,z){
 if(z<2340||z>2942||x<620||x>1420)return false
 if(z<2581)return x>846+(2510-z)*.141&&x<1048&&z>2410&&z>2411+(x-989)*.43||
  x>1064&&x<1381&&z>2350&&z<Math.min(2507,2427+(x-1050)*.448)
 if(x<1044)return x>658-(z-2600)*.138&&z>2608&&z<2872+(x-620)*.098
 return x>1056&&z>2602&&z<2916+(x-1064)*.09&&(x<1172||z>2671&&x<1381)
}

// Four ashlar piers bound the three arched driveways. The central passage
// lines up with the existing service road. The portals are scenery in a
// game and imply nothing about public access on site.
export function jingColliders(g){
 const {x,z,a}=jingGate
 g.courtBays=[]
 for(const [cx,cz,n,axis,skip] of parking){
  for(let j=0;j<n;j++){
   const u=(j+.5-n*.5)*2.875,X=cx+cos(axis)*u,Z=cz+sin(axis)*u
   if(g.nearRoad(X,Z,3.26)||g.solid(X,Z,3.35))continue
   const face=axis+(j%3?0:PI)
   const empty=(skip&(1<<j))!==0
   g.courtBays.push({x:X,z:Z,face,axis,empty})
   if(!empty)g.addCollider(rect(X,Z,1.924,4.812,face,1.673,'小区停车位'))
  }
 }
 for(const dir of [-1,1])for(const offset of [5.26,11.61]){
  const u=offset*dir
  g.addCollider(rect(x+cos(a)*u,z+sin(a)*u,offset>7?2.44:2.86,4.86,a,offset>7?7.3:9.63,'京州幸福城门楼'))
 }
}
// Parking is scene dressing. A bay and its collision object are generated
// once per world so the same cars reappear when returning to the block.
const parking=[
 [729,2611.97,10,-.029,18],[769,2612.41,7,-.029,10],[856,2611,8,-.029,42],
 [911,2611.6,10,-.029,146],[692.5,2659.5,6,-.024,6],
 [928,2680,7,.012,9],[987.4,2725.1,8,.012,66],
 [1003,2801.6,8,.012,26],[998,2846.21,9,.012,45],
 [719.5,2808.3,6,PI*.5,36],[688,2859.32,11,.091,577],
 [857,2553.81,6,-.024,17],[1008,2513,8,-.024,9],
 [1180,2739,10,PI*.5,76],[1307,2892,8,.092,34]
]
function archway(k,g,rich){
 const {x,z,a}=jingGate,y=g.height(x,z),c=cos(a),s=sin(a)
 const stone=0xb6aba1,light=0xcfc5b8,base=0x877d74,dark=0x5a554e
 const box=(u,h,v,w,d,l,color,mat='solid')=>k.get(mat).box(x+c*u-s*v,y+h,z+s*u+c*v,w,d,l,color,a)
 const ledge=(u,h,w,ext=.22,depth=4.93)=>{
  box(u,h,0,w+.16,ext,depth,base)
  box(u,h+ext*.59,0,w+.4,ext*.38,depth+.22,light)
 }
 for(const t of [-1,1]){
  box(t*5.26,4.5,0,2.64,9.25,4.81,stone)
  box(t*11.61,3.52,0,2.26,7.22,4.4,stone)
  box(t*8.55,5.78,0,8.43,3.042,4.31,stone)
  ledge(t*8.76,7.33,8.4,.16,4.49)
  ledge(t*8.76,7.11,8.17,.13,4.49)
  ledge(t*8.76,5.43,8.38,.19,4.6)
  for(const [i,p] of [5.26,11.61].entries()){
   const w=i?2.33:2.76,d=i?4.5:4.9
   box(t*p,.644,0,w,1.392,d,base)
   box(t*p,.193,0,w+.15,.4,d+.08,dark)
   ledge(t*p,1.31,w,.083,d)
   ledge(t*p,i?4.151:5.02,w,.128,d)
   for(const b of [-1,1]){
    box(t*p,i?2.71:3.11,b*d*.5,w-.47,i?2.55:3.22,.11,light)
    if(!rich)continue
    for(let m=1;m<(i?10:13);m++)box(t*p,.63*m,b*(d*.5+.074),w-.16,.019,.027,base,'detail')
    for(const p2 of [-1,1])box(t*p+p2*w*.38,3.16,b*(d*.5+.09),.068,3.35,.08,light,'detail')
   }
  }
 }
 box(0,7.168,0,12.88,3.903,4.654,stone)
 box(0,5.34,0,8.11,.35,4.826,light)
 for(const h of [6.67,7.049,8.95,9.266])ledge(0,h,13.3,h===9.266?.217:.185,5.071)
 for(const b of [-1,1]){
  box(0,8.017,b*2.339,9,1.613,.129,light)
  if(rich){
   for(let i=-6;i<=6;i++)box(i*.945,5.915,b*2.37,.025,1.23,.1,base,'detail')
   for(let i=-4;i<=4;i++)box(i*1.047,8.02,b*2.409,.021,1.556,.027,stone,'detail')
   for(const side of [-1,1])for(let j=0;j<4;j++)box((7.36+1.32*j)*side,6.18,b*2.17,.019,1.31,.01,base,'detail')
  }
 }
 letters({k},120,x-s*2.49,y+7.5,z+c*2.49,6.84,1.11,a,.107)
 // Knotted red silk below the raised letters. Keep a clear line of sight.
 const cord=(u,v,r=0.076,col=0xb21c22)=>{
  const [a,b]=u,[d,h]=v
  k.get('solid').tube(x+c*a-s*2.79,y+b,z+s*a+c*2.79,x+c*d-s*2.79,y+h,z+s*d+c*2.79,r,col,r,5)
 }
 for(const t of [-1,1]){
  const center=[0,6.58]
  cord(center,[t*.417,6.932]);cord([t*.417,6.932],[t*.581,6.687])
  cord([t*.581,6.687],[t*.387,6.483]);cord([t*.387,6.483],center)
  cord(center,[t*.237,6.057],.092)
  if(rich){
   cord([t*.212,6.113],[t*.268,5.876],.062,0xcd4333)
   cord([t*.241,6.025],[t*.25,5.974],.087,0xe8a541)
   // Clipped gate wheels and a pair of panelled notice boards.
   const p=t*7.087
   box(p,.87,1.806,.072,1.76,.097,0x434442)
   box(p+t*.34,1.23,1.873,.78,.978,.106,0x234557)
   box(p+t*.34,1.22,1.934,.684,.893,.023,0xcdd6c7)
   for(let j=0;j<5;j++)box(p+t*.34,1.358-.11*j,1.953,.433,.029,.018,0x537079,'detail')
   box(p+t*.34,1.54,1.954,.504,.081,.026,0xac3337,'detail')
   box(p+t*.34,.127,1.806,1.2,.073,.69,0x33404b)
  }
 }
 box(0,6.617,2.819,.26,.26,.147,0xb31d25)
 for(const t of [-1,1])for(let j=0;j<3;j++){
  const u=t*(5.82+j*.424)
  box(u,.374,-2.67,.344,.75,.41,0x824d3c)
  box(u,.763,-2.67,.39,.19,.46,0x46663e)
 }
 if(rich)for(let side of [-1,1]){
  const u=side*3.103
  for(let l=0;l<5;l++)box(u,.51+.145*l,-.509,.215,.041,.044,l%2?0xf3e7bb:0xb24134,'detail')
 }
 for(const t of [-1,1]){
  for(const u of [-8.56,-2.1,2.1,8.56]){
   box(u,abs(u)>4?4.217:5.11,t*1.236,.41,.065,.353,0xf9d49e,'light')
  }
  if(!rich)continue
  // Folded metal accordion gates stay to either side of the drive.
  for(let j=0;j<7;j++){
   const u=t*(3.801-j*.102)
   box(u,.81,-.83,.065,1.42,.34,0x928e8a)
   if(!(j%3))box(u,.135,-.83,.071,.235,.375,0x393638)
  }
  box(t*3.06,.812,-.83,.315,1.398,.563,0x484a4d)
  box(t*3.06,.958,-.535,.176,.81,.021,0xbec9bd)
 }
 k.get('shadow').flat(x,y+.147,z,29.72,7.38,a,0x2f271f)
 k.get('pool').flat(x,y+.15,z,25.36,11.75,a,0xffcd8d)
}

// Approximate hardscape. Keep all public and residential road surfaces
// clear of planting. The interior footpaths do not create road connections.
const paving=[
 [759,2747,181,257,0xb5b2a9],[941,2746,196,257,0xb6b2aa],
 [711,2680,78,121,0xbab6a9],[682,2806,61,122,0xbab4ab],
 [962,2876,148,27,0xbfb9ac,.096],[722,2616,101,15,0xc4bbae,-.028],
 [921,2613,231,15,0xc2baaa,-.028],[1026,2764.57,38,28,0xb6b5b2],
 [946,2506,188,122,0xb4b2aa,-.027],[1209,2405,263,58,0xbec2c3],
 [1301,2468,132,70,0xbcc0c3],[1121,2748,108,284,0xbec1b9],
 [1273,2820,173,177,0xc4c0b2],[1323,2737,91,72,0xc2bfba],
 [1171,2618,62,26,0xc3bcb0]
]
const grass=[
 [714,2676,38,19],[698,2745,46,27],[685,2811,39,22],
 [771,2755,37,56],[877,2756,36,56],[823.45,2749,27,117],
 [774,2686,43,14],[875,2687,39,13],[937,2777,36,16],[943,2836,36,10],
 [1006,2716,44,11],[1005,2812,45,13],[1006,2858,45,13],
 [938,2716,34,11],[870,2825,36,9],[780,2826,35,10],
 [930,2642,36,22],[977,2612,91,8],[738,2620,47,6.4],
 [898,2513,57,15],[973,2507,42,19],[1118,2381,61,20],[1202,2418,66,28],
 [1319,2429,55,26],[1119,2664,41,14],[1112,2717,56,24],
 [1117,2780,52,30],[1118,2852,51,17],[1206,2850,52,27],[1324,2850,35,21],
 [1236,2760,80,47],[1276,2789,38,13],[1350,2817,23,31]
]
function post(k,g,x,z,rich){
 const y=g.height(x,z)+.09,m=k.get('solid')
 m.pole(x,y,z,.173,.47,0x383932,.09,8)
 m.pole(x,y+.44,z,.076,2.48,0x33332e,.063,7)
 m.pole(x,y+2.84,z,.095,.146,0x48423a,.264,7)
 k.get('light').pole(x,y+2.986,z,.227,.351,0xffe1b1,.313,7)
 m.pole(x,y+3.339,z,.359,.169,0x43392f,.041,8)
 k.get('pool').flat(x,y+.071,z,7.5,7.5,0,0xffdc96)
 if(rich)for(const a of [0,PI*.5])k.get('glow').face(x,y+2.189,z,2.11,2.11,a,0xffd499)
}
function loop(k,g,rich,plane){
 const floor=k.get('paving')
 for(const sign of [-1,1]){
  const x=823.4+sign*5.02
  plane(floor,g,x,2750,2.41,85.91,.095,0xdab392,0,.163)
  for(let i=0;i<6;i++){
   const z=2713+i*14.5
   const t=x+sign*2.66
   post(k,g,t,z,rich)
   if(rich)bench(k,t,g.height(t,z+2.08)+.102,z+2.08,sign*PI*.5)
  }
 }
 for(const z of [2708.5,2736,2763,2790.5])plane(floor,g,823.45,z,10.6,1.865,.108,0xcd9e74,0,.112)
 for(let i=0;i<11;i++)for(const t of [-1,1]){
  const x=823.47+t*(i%2?10.15:10.68),z=2704+i*9.18
  if(g.nearRoad(x,z,1.97))continue
  const height=4.67+sin(1.42*i)*.945
  tree(k,x,g.height(x,z)+.033,z,height,i%5?1:0,rich)
  if(rich)bush(k,x,g.height(x,z+2.39)+.085,z+2.39,2.13,.924)
 }
 for(let j=0;j<3;j++){
  const z=2722+j*27.04
  for(let i=0;i<6;i++){
   const x=823.46+cos(i*PI/3)*1.68,Z=z+sin(i*PI/3)*2.21,y=g.height(x,Z)+.056
   bush(k,x,y,Z,2.13,.985)
   if(!rich)continue
   const r=random(hash(i,j+190)),petal=k.get('detail')
   for(let u=0;u<14;u++){
    const X=x+r()*1.7-.85,V=Z+r()*.8-.4
    petal.pole(X,y+.63+r()*.26,V,.089,.13,r()>.34?0xcd4943:0xf4aa76,.11,4)
   }
  }
 }
}
export function farmCourts(k,g,tx,tz,rich,plane){
 const inside=(x,z)=>Math.floor(x/256)===tx&&Math.floor(z/256)===tz
 for(const [x,z,w,d,col,a=0] of paving){
  if(inside(x,z))plane(k.get('paving'),g,x,z,w,d,.025,col,a,.121)
 }
 for(const [x,z,w,d] of grass){
  if(!inside(x,z))continue
  const r=random(hash(x,z))
  plane(k.get('paving'),g,x,z,w+.59,d+.62,.047,0x948f81,.004)
  plane(k.get('park'),g,x,z,w,d,.061,r()>.5?0x98a564:0xa6af68,.004,.136)
  if(x===823.45)continue
  for(let i=0;i<Math.min(22,w*d/78);i++){
   const X=x+(r()-.5)*(w-3.4),Z=z+(r()-.5)*(d-3.4)
   if(g.solid(X,Z,2.52)||g.nearRoad(X,Z,1.96))continue
   const y=g.height(X,Z)+.044
   if(i%3!==1)tree(k,X,y,Z,4.38+r()*4.1,r()>.63?0:1,rich&&i%2===0)
   else if(rich)bush(k,X,y,Z,3.5,1.17)
  }
  const u=x-w*.41,v=z+d*.5-1.81
  if(rich&&!g.solid(u,v,1.97)&&!g.nearRoad(u,v,1.75))bench(k,u,g.height(u,v)+.053,v,0)
 }
 const cars=[]
 for(const {x,z,face,axis,empty} of g.courtBays){
  if(!inside(x,z))continue
  const h=g.height(x,z)+.089
  plane(k.get('paving'),g,x,z,2.88,5.8,.051,0x99999a,axis,.141)
  const strip=k.get('solid')
  for(const t of [-1,1]){
   strip.flat(x+t*1.424*cos(axis),h,z+t*1.424*sin(axis),.0844,5.44,axis,0xeae6de)
   if(rich){
    strip.box(x+t*.713*cos(face)-1.82*sin(face),h+.064,z+t*.713*sin(face)+1.82*cos(face),.632,.154,.227,0x3e3c38,axis)
    strip.box(x+t*.713*cos(face)-1.82*sin(face),h+.151,z+t*.713*sin(face)+1.82*cos(face),.392,.031,.221,0xfcb749,axis)
   }
  }
  if(!empty)cars.push([x,z,face,hash(x,z)%4?0:5])
 }
 if(cars.length)parkedLot(k,cars,hash(tx,tz),(x,z)=>g.height(x,z))
 if(inside(823.45,2749))loop(k,g,rich,plane)
 if(inside(jingGate.x,jingGate.z))archway(k,g,rich)
 for(const [x,z] of [[836,2625],[888,2676],[902,2751],[1012,2752],[1013,2777],[966,2699],[907,2861],[735,2753],[706,2827],
 [1087,2662],[1145,2803],[1196,2619],[931,2524],[1294,2441]]){
  if(inside(x,z)&&!g.solid(x,z,1.3)&&!g.nearRoad(x,z,1.13))post(k,g,x,z,rich)
 }
}

