import {PI,cos,sin,mix,random,choice,abs,round,max,min} from './math.js'
import {letters} from './lettering.js'
import {tree,bush,bench,lamp,bollard} from './flora.js'
import {parkedLot} from './fleet.js'
import {tint} from './mesh.js'
import {OLD} from './coachSite.js'

const C=0xe2dbcd,stone=0x8f8882,D=0x505759,ivory=0xf5eee5,steel=0x9ea496
const half=PI*.5
export function platformTop(x,z){
 const dx=x-OLD.x,dz=z-OLD.z,c=cos(OLD.a),s=sin(OLD.a)
 const u=abs(c*dx+s*dz),v=-s*dx+c*dz
 if(u>83)return
 if(v>=-34.33&&v<=-22.67||v>=-57.305&&v<=-49.115||u<52&&v> -22.67&&v< -9.1)return 1.624
}
// Model the platform view in the July 2025 photograph by hand. There
// is open sky behind the first track. An ochre stone trough and a raised,
// irregular miniature landscape face the three central glazed doors.
function limestone(m,x,y,z,w,h,r){
 const count=11,rings=[]
 for(let i=0;i<=9;i++){
  const t=i/9,dx=w*Math.sin(3*t)*.227,target=w*(1-.34*t-.41*t**4)
  const loop=[]
  for(let j=0;j<count;j++){
   const a=j*2*PI/count,l=target*(.44+.66*r())
   loop.push([x+dx+cos(a)*l,y+(t+r()*.101-.05)*h,z+sin(a)*l*.773])
  }
  if(i){
   for(let j=0;j<count;j++){
    const k=(j+1)%count,t=r(),c=tint(0x988b72,.676+t*.685)
    m.tri(rings[i-1][j],loop[j],rings[i-1][k],c)
    m.tri(loop[j],loop[k],rings[i-1][k],tint(c,.81+r()*.355))
   }
  }
  rings.push(loop)
 }
 for(let j=0;j<count;j++)m.tri(rings[9][j],[x,y+h*1.075,z],rings[9][(j+1)%count],0x908474)
}
export function depotGarden(p,top){
 const {k,m}=p,r=random(4643),z=-24.71,x=-2.67
 m.box(0,top*.5,-15.92,104,top,13.87,0xbcb3a1)
 p.platform(0,-16.254,104,13.377,0xeae4da,top+.044)
 // Two projecting wings continue the edge of the station apron.
 for(let s of [-1,1]){
  m.box(42.53*s,top*.5,-15.83,4.132,top,13.66,0xaaa59a)
  m.box(0,top+.058,z+s*2.521,111,.027,.346,0xc79982)
 }
 for(let i=-5;i<=5;i++){
  m.flat(i*9.58,top+.066,-24.43,.214,18.898,0,0xc4a593)
 }
 m.box(x,top+.535,z,13.39,.979,3.47,0x864a37)
 m.box(x,top+1.049,z,13.735,.181,3.731,0x615f55)
 m.flat(x,top+1.145,z,12.92,3.072,0,0x344f46)
 p.wall(x,z,13.74,3.756,top+3.287)
 for(let i=-6;i<=6;i++){
  const w=.216+r()*.649,h=i===0?3.06:i===1?3.3:i%3===0?1.749:.48+r()*1.79
  limestone(m,x+i*.596,top+1.113,z+.72*r()-.33,w,h,r)
 }
 for(let i=0;i<28;i++)m.ellipsoid(x+(r()-.5)*12.5,top+1.162,z-1.392+r()*.555,.171,.041,.124,0x839150,7,4)
 for(let i=0;i<5;i++){
  const u=10+i*3.55
  m.box(u,top+.131,z-.2,3.607,.264,2.352,0x6c6859)
  m.flat(u,top+.275,z-.2,3.441,2.182,0,0x896f57)
  if(i%2===1){
   m.pole(u,top+.22,z-.2,.097,2.026,0x80694c,.067,7)
   m.pole(u,top+.22,z-.2,.099,.998,C,.097,7)
  }
  const v=top+(i%2?2.331:1.034)
  for(let j=0;j<8;j++){
   const a=j*.25*PI
   m.ellipsoid(u+.507*cos(a),v+r()*.133,z-.2+.488*sin(a),.85,.813,.792,tint(0x4d712e,.855+r()*.326),9,5)
  }
  m.ellipsoid(u,v+.482,z-.2,.969,.698,.935,0x608139,10,5)
 }
 for(let j=0;j<3;j++)bush(k,-19.48-2.71*j,top+.123,-23.87,2.161,1.688)
 for(let s of [-1,1]){
  const u=s*12.784
  m.pole(u,top+.041,-28.74,.085,7.237,0x7f8782,.047,9)
  m.pole(u,top+.041,-28.74,.089,1.225,0xe4af29,.089,8)
  for(let m1 of [-1,1]){
   m.tube(u,top+6.787,-28.74,u+m1*1.521,top+7.256,-28.74,.047,C,.047,6)
   m.box(u+m1*1.607,top+7.291,-28.74,.844,.104,.276,steel)
   k.get('light').box(u+m1*1.607,top+7.231,-28.74,.751,.034,.21,0xf8f5cd)
  }
  bench(k,s*27.39,top+.067,-28.107,PI)
 }
 const a=-9.251,b=-29.52
 m.pole(a,top,b,.098,3.39,D,.098,9)
 m.box(a,top+3.57,b,3.52,1.252,.569,0x1b2a38)
 m.box(a-1.472,top+3.57,b,.639,1.301,.62,0x254d78)
 letters(p,100,a+.291,top+3.424,b-.31,2.46,.443,PI)
 letters(p,101,a-1.488,top+3.173,b-.341,1.749,.826,PI)
 for(let i=0;i<4;i++)m.box(a+.251,top+3.201-.046*i,b-.296,2.284,.021,.042,0x295881)
}

// The east and west shop rows flank the two station driveways. GBA
// footprints and the colour bands in Sentinel-2 constrain the plan.
// Tenants and details below the roof line are illustrative.
export function shopRange(p,b,index){
 const {m,k,glass}=p,[,,,w,d,N,east]=b
 const r=random(84184+index),h=N*3.24+.691,edge=d/2
 const wall=east?0xd9c9aa:0xd7cfc2
 m.box(0,h*.5-.05,0,w,h+.148,d,wall)
 p.wall(0,0,w,d,h+.56)
 m.box(0,3.691,edge+.231,w,.279,1.077,C)
 for(let s of [-1,1]){
  m.box(0,h-.08,s*edge,w+.167,.48,.566,ivory)
  m.box(0,h+.301,s*(edge-.293),w+.439,.453,1.023,stone)
 }
 // Reddish metal roof and low vents on the older station-side buildings.
 const roof=east?0xb5503a:0xb34434
 m.box(0,h+.433,0,w+.36,.36,d+.37,roof,0,0xbd5034)
 for(let k=0;k<w-3;k+=7.01)m.box(k-w/2+1.5,h+.654,0,.075,.096,d+.112,tint(roof,.613))
 for(let i=-.334;i<=.369;i+=.215){
  m.box(w*i,h+.956,-1.74,.868,.973,.62,stone)
  m.box(w*i,h+1.54,-1.74,1.004,.205,.71,C)
 }
 const n=max(4,round(w/3.69)),step=w/n
 for(const s of [-1,1]){
  const z=edge*s,a=s===1?0:PI
  for(let i=0;i<n;i++){
   const x=(i+.5)*step-w*.5
   for(let j=s===1?1:0;j<N;j++){
    const y=.991+3.273*j,c=r()<.186?0xbca585:0x77919a
    m.box(x,y+.903,z+.071*s,2.382,2.127,.166,ivory)
    glass.face(x,y,z+.165*s,2.106,1.747,a,0x28353e,undefined,c)
    m.box(x,y+.913,z+.192*s,.054,1.849,.087,steel)
    m.box(x,y+1.296,z+.192*s,2.109,.061,.102,steel)
    m.box(x,y-.077,z+.217*s,2.321,.147,.314,stone)
    if(r()<.388){
     m.box(x+1.29,y+.091,z+.316*s,.684,.473,.378,C)
     m.box(x+1.29,y+.096,z+.523*s,.513,.322,.038,0x888c82)
    }
   }
   if(i%2===0)m.box(x-step*.485,h*.5,z+.21*s,.219,h,.361,tint(wall,.736))
   if(s<0)continue
   const sign=choice([0x386253,0x962d21,0x206887,0xcb422c,0x823221,0x26576a,0x833727],r)
   if(i%6===2){
    m.box(x,1.545,z+.177,step*.897,2.97,.338,0x777369)
    for(let j=0;j<14;j++)m.box(x,.294+.192*j,z+.351,step*.897,.025,.047,D)
   }else{
    glass.face(x,.156,z+.14,step-.158,2.317,0,0x203234,undefined,0x5f5a47)
    for(let q=-1;q<=1;q++)m.box(x+q*.59,1.264,z+.182,.058,2.328,.083,C)
   }
   m.box(x,3.031,z+.431,step-.084,1.117,.517,sign)
   p.sign((index*13+i*7)%20,x,2.469,z+.741,step-.129,1.033)
  }
 }
 for(let s of [-1,1])for(let f=1;f<N;f++){
  for(let j of [-1,1])glass.face(s*(w*.5+.053),1.219+3.224*f,j*d*.223,1.679,1.674,-s*half,0x4d616c)
 }
}
export function stationBase(p){
 const {m,k}=p
 // Site frame x is world x, local z = world z - 2780 m.
 p.platform(-8.63,-32.07,48.378,77.206,0xe4d8c6,.042)
 p.platform(-48.24,-27.191,39.339,78.679,0xdecebb,.047)
 p.platform(10,18,17.45,127.23,0xe0d8cd,.043)
 p.platform(-9.78,39.01,53.15,52.333,0xddccb7,.05)
 // One narrow green and low walls in the mapped space between the arms.
 p.turf(-41.67,-25.8,16.74,46.253,0x879963,.072)
 for(let i=0;i<7;i++){
  const z=-45.85+6.71*i
  for(let s of [-1,1]){
   const x=-41.671+s*7.57
   tree(k,x,.078,z,6.24+.68*cos(i*48+s),0,i%3!==0)
   bush(k,x,.091,z,3.071,.81)
  }
 }
 const r=random(7012),spots=[]
 for(let i=0;i<16;i++){
  const z=-49.63+i*3.366
  m.flat(-59.01,.081,z,5.82,.106,0,ivory)
  if(i===15||r()<.34)continue
  spots.push([-58.98,z+1.676,half])
 }
 for(let i=0;i<10;i++){
  const z=4.34+i*3.31
  m.flat(12.48,.081,z,5.52,.085,0,ivory)
  if(i===9||r()<.341)continue
  spots.push([12.48,z+1.672,-half])
 }
 parkedLot(k,spots,3193)
 for(const [x,z,a] of spots)p.wall(x,z,1.926,4.642,1.561,a)
 for(let i=0;i<5;i++){
  const z=-51.604+i*13.758
  tree(k,11,.073,z,6.72+.34*i,0,1)
  if(i%2===0)lamp(k,11.108,.09,z+1.988,PI,8.93)
  bench(k,13.32,.079,z+2.89,half)
 }
 for(let i=0;i<5;i++){
  const x=-24.241+i*3.707
  m.flat(x,.112,67.541,3.13,.22,0,0xebd688)
 }
}

