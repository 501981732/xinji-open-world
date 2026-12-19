import {PI,TAU,cos,sin,atan2,max,min,abs,hypot,sqrt,round,floor,random,clamp,damp,wrap,turn} from './math.js'
import {tint,col,white,blend} from './mesh.js'
import {letters} from './lettering.js'
import {bush,bench,lamp} from './flora.js'
const bronze=0xbf8445,brick=0xbf713a,panel=0xb5793f,rail=0x892333,coal=0x3b3430,ash=0x737976,wood=0x916342
const half=PI*.5,iceWhite=0xfcfdff,iceBlue=0x215b90,silver=0x92b1c0
// Coordinates are metres. Roof footprint follows the bright rectangle north
// of Fangbei Street Primary School. The internal arena is a playable layout.
export const RINK={x:1920,z:-391,w:30,d:61,corner:6.4}
export function onRink(x,z,margin=0){
 const dx=abs(x-RINK.x),dz=abs(z-RINK.z)
 return hypot(max(0,dx-8.6),max(0,dz-24.1))<6.4+margin
}
export function inRinkHall(p){
 const {x,z}=RINK
 return abs(p.x-x)<25.6&&p.z>z-37&&p.z<z+37&&p.mode!=='fly'
}
function bubble(p){
 const {k,m}=p
 const n=78,b=90
 const fabric=k.get('fabric')
 const surface=(i,j)=>{
  const u=sin((i/n-.5)*PI),v=sin((j/b-.5)*PI)
  const q=sqrt(max(0,1-abs(u)**2.57)),t=sqrt(max(0,1-abs(v)**4.13))
  const x=25.01*u,z=35.47*v
  const seam=.076*(.5+.5*cos(1.437*z+.15*u))+.046*(.5+.5*cos(x*1.52))
  const h=4.41+(16.71+seam)*q*t
  return [x,h,z]
 }
 const q=col(0xf4f7ff)
 const start=fabric.p.length/3
 for(let j=0;j<=b;j++){
  for(let i=0;i<=n;i++){
   const v=surface(i,j),l=surface(max(0,i-1),j),r=surface(min(n,i+1),j),f=surface(i,max(0,j-1)),s=surface(i,min(b,j+1))
   const dx=-(r[1]-l[1])/(r[0]-l[0]),dz=-(s[1]-f[1])/(s[2]-f[2])
   const len=hypot(dx,1,dz)
   fabric.vertex(v,[dx/len,1/len,dz/len],q,i/n,j/b)
   const id=start+i+j*(n+1)
   if(i&&j)fabric.index.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
  }
 }
 for(let j=4;j<b;j+=4){
  for(let i=1;i<=n;i+=3)m.tube(...surface(i-1,j),...surface(min(n,i+2),j),.022,silver,.022,4)
 }
 // Air ducts and the perimeter tension rail.
 for(let s of [-1,1]){
  m.box(24.97*s,4.15,0,.45,.44,71.26,0x75818c)
  m.box(24.98*s,4.51,0,.24,.15,71.48,0xd0d1c8)
  for(let z of [-29,-23,-17,-11,-5,1,7,13,19,25,31])m.box(25.1*s,4.93,z,.24,1.06,.22,0xc7d3db)
  m.box(0,4.26,s*35.59,50.5,.34,.44,0xc8caca)
 }
}
export function iceHall(p){
 const {k,m,light,glass}=p,r=random(3284)
 const trim=0x97382f
 p.turf(0,0,66.92,101.34,0x71ca64,.064)
 p.platform(15,-49.3,40.61,14.62,0xefdec6,.092)
 p.platform(34.92,-50.89,12,9.1,0xded5ca,.083)
 p.platform(0,0,50.7,71.24,0xbdbab7,.087)
 // Long low wings, clad in horizontal slats.
 for(let s of [-1,1]){
  m.box(25.15*s,2.14,0,.74,4.27,71.53,0xc48547)
  p.wall(25.15*s,0,.9,71.53,7.47)
  for(let j=0;j<7;j++){
   const y=.58+j*.5
   m.box(s*25.49,y,0,.35,.19,70.91,j%2?0x935335:0x9b633b)
   m.box(s*25.69,y+.09,0,.18,.049,71.01,j%2?0xd2945c:0xdda570)
  }
  for(let j=-1;j<=1;j++){
   const z=j*18.97
   m.box(25.73*s,1.82,z,1.39,3.66,3.5,0x9b8e7b)
   glass.face(26.47*s,.126,z,2.76,2.68,-s*half,0x163649)
   m.box(26.56*s,2.88,z,1.68,.26,3.55,0xa79f93)
   p.wall(26.17*s,z,1.25,3.49,4)
  }
  m.box(0,3.74,35.63*s,50.01,1.39,.69,bronze)
 }
 const ends=[[0,35.63,50.22],[-9.78,-35.63,30.71],[17.39,-35.63,15.33]]
 for(const [x,z,w] of ends){
  m.box(x,1.52,z,w,3.08,.7,panel)
  p.wall(x,z,w,.87,4.42)
  for(let j=0;j<9;j++)m.box(x,.37+j*.42,z+Math.sign(z)*.38,w,.053,.04,wood)
 }
 bubble(p)
 // Raised orange portal on the north-east corner with exposed stair landing.
 m.box(12.31,10.01,-42.12,26.6,.68,13.16,0xbb814b)
 m.box(12.31,10.34,-42.12,26.74,.15,13.29,0x96512d)
 m.box(12.31,10.44,-42.12,26,.09,12.48,0xbeb7a9)
 for(let x of [-.61,5,12.41,25.21]){
  m.box(x,4.87,-42.2,.62,9.75,13.05,bronze)
  p.wall(x,-42.2,.74,13.01,10.22)
 }
 m.box(18.94,4.86,-48.41,12.72,9.73,.6,bronze)
 m.box(18.94,4.99,-41.03,12.61,9.83,11.35,bronze)
 p.wall(18.96,-42,12.75,13.54,9.78)
 m.box(5.94,9.26,-48.55,13.03,1.37,.54,bronze)
 for(let j=0;j<39;j++){
  const y=.18+j*.253
  m.box(18.94,y,-48.746,12.9,.029,.044,0x926134)
  m.box(25.552,y,-42.32,.047,.029,12.83,0x926134)
  m.box(-.952,y,-42.22,.047,.029,12.86,0x926134)
 }
 for(let j=0;j<6;j++){
  const x=25.74+j*.02,z=-47.43+j*.371
  m.tube(x,.31,-39.6+j*.45,x,8.52,z,.163,trim,.163,7)
  m.tube(x,8.52,z,x,8.52,-35.5,.158,trim,.158,7)
  m.tube(x,.36,-39.6+j*.45,x,.36,-35.22,.158,trim,.158,7)
  m.box(25.71,.41+j*.313,-21.11,.19,.17,28.8,trim)
 }
 m.box(23.11,4.75,-48.787,2.06,9.52,.076,0x151f29)
 glass.face(23.11,.13,-48.858,1.89,9.17,PI,0x2d4854)
 for(let j=0;j<8;j++)m.box(23.11,.19+1.16*j,-48.925,1.99,.067,.036,0x101825)
 letters(p,38,23.11,3.74,-48.988,1.04,4.9,PI,.037)
 letters(p,40,17.43,6.13,-48.815,5.43,1.73,PI,.064)
 letters(p,39,25.663,.79,-44.79,6.72,1.38,-half,.052)
 for(let u of [2.24,8.62]){
  m.box(u,8.52,-40.37,5.52,.24,4.64,0xa66a3d)
  light.box(u,8.33,-40.55,2.04,.092,.91,0xfff5da)
 }
 for(let j=0;j<4;j++)m.box(1.96,.19+j*.159,-47+.71*j,5.04,.22,.77,0xd7d0cb)
 m.box(1.96,.395,-40,5.02,.72,7.21,0xbcb4a8)
 p.wall(1.96,-41.83,5.01,11.16,2)
 for(const x of [5.78,9.48]){
  m.box(x,1.53,-35.93,.121,3.11,.42,ash)
  m.pole(x,-.01,-47.33,.096,.91,coal)
  p.wall(x,-47.33,.199,.273,1.01)
 }
 m.box(7.57,3.03,-35.91,4.09,.16,.32,ash)
 light.box(7.57,3.24,-36.13,3.91,.154,.15,0xf8eedc)
 // Entrance bollards leave a pedestrian gap.
 for(let j=0;j<5;j++){
  const x=5.56+j*1.58
  m.pole(x,.092,-48.13,.094,.87,0x89919a,.091,8)
  m.pole(x,.71,-48.13,.099,.067,0xf8cc5e)
  p.wall(x,-48.13,.24,.24,1.05)
 }
 for(let s of [-1,1])for(let j=0;j<8;j++){
  const z=39.36-j*10.9
  if(j%3===2)lamp(k,s*30.53,0,z,s<0?0:PI,6.61)
  if(j%2!==1||s===-1)p.tree(s*31.03,z,6.61+1.7*r(),0)
  if(s===-1)bush(k,-31.4,.09,z+3.11,4.9,1.42)
 }
 iceFloor(p)
}

function iceFloor(p){
 const {k,m}=p,b=k.get('hall'),ice=k.get('ice'),glass=k.get('glass')
 const red=0xbc3851,blue=0x4265ad,ink=0x1b466d
 const A=RINK.w/2,D=RINK.d/2,R=RINK.corner
 const edge=[]
 for(let j=0;j<4;j++){
  const h=j*half+half*.5
  for(let i=0;i<=18;i++)edge.push([Math.sign(cos(h))*(A-R)+R*cos((j+i/18)*half),Math.sign(sin(h))*(D-R)+R*sin((j+i/18)*half)])
 }
 ice.poly(edge.flat(),.104,0xd3ecf4,.135)
 // Banded kickplate and tempered clear opening on the north side.
 const board=([x,z],[u,v])=>{
  const d=hypot(x-u,z-v),n=Math.ceil(d/2.35),a=atan2(v-z,u-x)
  const X=(x+u)/2,Z=(z+v)/2
  b.box(X,.623,Z,d+.03,1.07,.126,0xe4e9ed,a)
  b.box(X,.261,Z,d+.04,.32,.144,0xe3b32c,a)
  b.box(X,1.206,Z,d+.05,.136,.166,iceBlue,a)
  for(let j=0;j<n;j++)b.box(x+(u-x)*j/n,.611,z+(v-z)*j/n,.032,.974,.145,silver,a)
  p.wall(X,Z,d+.072,.162,1.24,a)
 }
 for(let j=0;j<edge.length;j++){
  const a=edge[j],q=edge[(j+1)%edge.length]
  if(j===56)board(a,[5.03,-D])
  else board(a,q)
 }
 for(let s of [-1,1]){
  ice.flat(0,.111,s*8.61,29.95,.293,0,blue)
  ice.flat(0,.112,s*25.5,29.33,.075,0,red)
  for(let u of [-1,1]){
   ice.ring(s*6.83,.114,u*18.67,4.45,.101,red,54)
   ice.disc(s*6.83,.115,u*18.67,.307,.307,red,22)
   ice.disc(s*6.83,.114,u*7.16,.285,.285,red,19)
  }
 }
 ice.flat(0,.113,0,29.95,.276,0,red)
 ice.ring(0,.115,0,4.54,.113,blue,52);ice.disc(0,.118,0,.5,.5,blue,24)
 const track=k.get('hall')
 for(let s of [-1,1]){
  track.flat(9*s,.114,0,.061,28.62,0,0x83b4ce)
  for(let i=0;i<42;i++){
   const a=(i+.5)*PI/42
   track.flat(8.99*cos(a),.115,s*(14.31+8.99*sin(a)),.692,.062,s*(a+half),0x83b4ce)
  }
  // Blue tiered seating, two central stair aisles.
  for(let j=0;j<7;j++){
   const x=s*(17.67+j*.856)
   b.box(x,.14+.163*j,0,.88,.33*j+.19,54,0x9badbf)
   for(let i=0;i<78;i++){
    if(i%20<3)continue
    const z=(i-38.5)*.69,y=.665+.33*j
    b.box(x,y,z,.51,.17,.516,i%13===0?0xffeaac:0x185c9b)
    b.box(x+s*.216,y+.19,z,.104,.46,.52,i%13===0?0xf6e2ac:0x2766ab)
   }
  }
  p.wall(s*20.2,0,6.36,54,2.8)
  b.box(s*24.1,3.57,0,.284,2.05,70.36,0x396492)
  b.box(s*24.1,2.31,0,.276,.38,70.36,0x2c4772)
  b.box(s*24.1,1.04,0,.271,1.84,70.36,0xd4e5ea)
  for(let j=-4;j<=4;j++){
   const z=j*6.14,x=s*13.08
   b.box(x,12.4,z,.83,.172,4.6,0xf7ffff)
   b.tube(x,12.41,z-2,x,14.8,z-2,.026,ink)
   b.tube(x,12.41,z+2,x,14.8,z+2,.026,ink)
   k.get('glow').face(x,10.3,z,5.31,4.14,s*half,0xb8e7ff)
  }
  b.box(0,3.778,s*34.98,48.23,.628,.15,0x225396)
  if(s>0)b.box(.2,1.684,34.97,47.89,3.26,.16,0xa4b8ca)
 }
 b.box(0,5.41,34.14,12.26,3.41,.423,0x102c4c)
 b.box(0,3.72,34.122,12.33,.096,.5,0x4594cd)
 letters(p,39,0,4.48,33.91,8.45,1.96,PI,.08)
 b.box(0,1.45,-35.12,10.89,2.72,.22,0x8cafc5)
 letters(p,40,0,1.43,-34.984,4.72,1.26,0,.05)
 for(let i=-1;i<=1;i++)bench(k,-6.71+i*5.02,.124,-33.46)
}

