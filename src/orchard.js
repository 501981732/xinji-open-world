import {PI,TAU,sin,cos,abs,random,choice,hypot} from './math.js'
import {groveRows,archU,archD,trails,spread,depth,nearPath,fences,pearLane,mainHalf} from './orchardSite.js'
import {tint} from './mesh.js'
import {letters} from './lettering.js'
import {tufts,bush} from './flora.js'
import {scatter} from './spring.js'
import {pearTrees} from './pearTrees.js'

function lamp(p,x,y,z,s=1){
 const {m,light}=p
 const gold=0xe6ad42
 m.pole(x,y-.061*s,z,.041*s,.086*s,gold,.046*s)
 m.ellipsoid(x,y-.192*s,z,.209*s,.171*s,.208*s,0xd11d17,14,9)
 for(let i=0;i<12;i++){
  const t=i*TAU/12
  let a
  for(let j=0;j<=6;j++){
   const v=-1.28+j*2.56/6,q=[x+s*.21*cos(v)*cos(t),y+s*(.169*sin(v)-.192),z+s*.21*cos(v)*sin(t)]
   if(a)light.tube(...a,...q,s*.00256,0xfc783b,s*.00256,3)
   a=q
  }
 }
 m.pole(x,y-.414*s,z,.065*s,.083*s,gold,.078*s,10)
 m.pole(x,y-.576*s,z,.034*s,.16*s,0xc03921,.016*s,7)
 light.pole(x,y-.356*s,z,.081*s,.009*s,0xeabd48,.081*s,10)
}
function entrance(p,H){
 const {m,k}=p,x=archU,z=-archD,y=H(x,archD)
 for(const side of [-1,1]){
  const a=x+side*2.46
  m.pole(a,y-.22,z,.176,4.91,0x5e4431,.137,11)
  m.box(a,y+.248,z,.536,.667,.558,0xaba99a)
  m.box(a,y+.62,z,.57,.099,.59,0xbeb9ad)
  m.box(a,y+.711,z,.38,.084,.38,0x7c7260)
  for(const h of [1.07,3.127,3.73,4.53])m.pole(a,y+h,z,.171,.123,0x463931,.17,13)
  m.tube(a,y+2.952,z,a-side*.879,y+3.797,z,.053,0x614329,.054,8)
  const rope=k.get('shadow')
  rope.flat(a,y+.055,z,1.2,1.26,0,0x34261f)
 }
 for(const h of [3.414,3.999])m.tube(x-3.27,y+h,z,x+3.27,y+h,z,.087,0x73503a,.082,10,true)
 m.box(x,y+3.737,z+.047,3.79,.821,.201,0x482a1d)
 m.box(x,y+3.739,z+.169,3.606,.727,.068,0x765030)
 for(const h of [3.43,4.053])m.box(x,y+h,z+.206,3.521,.019,.018,0xc69048)
 letters(p,127,x,y+3.467,z+.227,2.33,.559,0,.028)
 letters(p,128,x,y+3.467,z-.082,2.1,.559,PI)
 for(let j=-3;j<=3;j++){
  const u=x+j*.614,l=3.289+.0066*j*j
  m.pole(u,y+l,z,.015,3.406-l,0x751f0d)
  lamp(p,u,y+l,z,j===0?1.247:1.024)
 }
 // The crossed split-wood fence follows the path even where it turns.
 const r=random(827899)
 for(const line of fences){
  for(let j=0;j<line.length;j++){
   const [u,d]=line[j],h=H(u,d)
   m.pole(u,h-.093,-d,.072,1.36+r()*.214,0x654938,.063,7)
   if(!j)continue
   const [a,b]=line[j-1],k=H(a,b)
   for(const l of [.29,1.037])m.tube(a,k+l,-b,u,h+l,-d,.035,0x937852,.032,5)
   for(let i=0;i<7;i++){
    const q=i/7,X=a+(u-a)*q,D=b+(d-b)*q,Y=H(X,D)
    const color=choice([0x81694f,0x846b56,0xa18765,0x745842],r)
    m.tube(X-.014,Y-.024,-D,X+r()*.094-.047,Y+1.184+r()*.135,-D-.39,.03,color,.022,5,true)
    m.tube(X+.051,Y-.034,-D-.471,X+.045,Y+1.18,-D+.16,.022,color,.02,5,true)
   }
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const d=5.07+j*2.19,u=pearLane(d)+s*(3.8+r()*.61),y=H(u,d)
   bush(k,u,y,-d,1.073+r()*.72,.47+r()*.52)
  }
 }
}
function landscape(p,H){
 const {k}=p,r=random(284698)
 const soil=k.get('park')
 for(let i=0;i<10;i++)for(let j=0;j<41;j++){
  const x=-spread+6.1*i,X=x+6.1,d=7.6+j*5.91,D=d+5.91
  soil.quad([x,H(x,d)+.032,-d],[X,H(X,d)+.032,-d],[X,H(X,D)+.032,-D],[x,H(x,D)+.032,-D],
   tint([0xa08f67,0xa99b75,0x9c8e61,0x958656][i%4],.94+.126*r()),[i*.895,j*.86,(i+1)*.895,(j+1)*.86])
 }
 const shadow=k.get('shadow'),items=[]
 for(const q of groveRows){
  const {u,d,size}=q,y=H(u,d)
  items.push({...q,y})
  shadow.flat(u,y+.062,-d,6.24*size,5.98*size,0,0x48382c)
  shadow.flat(u,y+.068,-d,1.74*size,1.51*size,0,0x312519)
  if(d<104&&abs(u-pearLane(d))<6.13&&r()<.49){
   const x=u+.25*sin(q.t),z=-d+.25*cos(q.t)
   p.m.box(x,y+.89,z,.202,.13,.03,0x813425,q.t-PI)
  }
 }
 pearTrees(p,items)
 for(let j=0;j<5960;j++){
  const u=(r()-.5)*60,d=5+r()*(depth-7)
  if(d<9&&abs(u)>6||nearPath(u,d,.19))continue
  const y=H(u,d),w=.27+r()*.88
  tufts(k,u,y+.052,-d,w,.156+r()*.28,choice([0xb5b871,0xa9b65c,0x84a44c,0x86a453,0x99ac5e,0xb2a669],r),r()*TAU)
 }
 for(let j=0;j<3480;j++){
  const d=4+r()*243,u=pearLane(d)+(r()-.5)*18,high=abs(u-pearLane(d))<mainHalf(d)||nearPath(u,d)
  const y=H(u,d)+(high?.12:.066)
  scatter(k,u,y,-d,r,j%4===0,true)
  if(j%3===0)for(let i=0;i<5;i++)scatter(k,u+(r()-.5)*.51,y+.004,-d+(r()-.5)*.46,r,false,true)
 }
}
function paving(p,H){
 const k=p.k.get('gardenPath'),r=random(89099)
 for(const [i,{path,tint:c}] of trails.entries()){
  let a,b,len=0
  for(let j=0;j<path.length;j++){
   const [x,d,w]=path[j],[x0,d0]=path[j?j-1:0],[x1,d1]=path[j<path.length-1?j+1:j]
   const angle=Math.atan2(x1-x0,d1-d0)
   const point=side=>{
    const u=x+cos(angle)*side*w,D=d-sin(angle)*side*w
    return [u,H(u,D)+(i?.097:.108),-D]
   }
   const A=point(-1),B=point(1)
   if(a){
    const L=len+hypot(x-x0,d-d0)
    k.quad(a,b,B,A,tint(c,.976+r()*.044),[0,len*.51,w,L*.51])
    for(const [a1,b1] of [[a,A],[B,b]])k.quad([a1[0],a1[1]-.154,a1[2]],[b1[0],b1[1]-.154,b1[2]],b1,a1,0x8c7353)
    if(j%3===0)p.m.tube(a[0],a[1]+.001,a[2],b[0],b[1]+.001,b[2],.0047,0xa68368,.0047,3)
    len=L
   }
   a=A;b=B
  }
 }
}
export function orchard(p){
 const H=(u,d)=>p.g.height(...p.pt(u,-d))-p.y
 landscape(p,H)
 paving(p,H)
 entrance(p,H)
}
