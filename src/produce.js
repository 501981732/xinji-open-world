// Roadside set dressing. A stop can host one small arrangement on each
// approach. Tile ownership, collision and view placement use the same pose.
import {PI,cos,sin,random,hash,rnd,rect,choice} from './math.js'
import {aroundSign} from './verges.js'
import {tint,Kit} from './mesh.js'
const blue=0x2a6689,steel=0x616666,tyre=0x191c1d,alloy=0xb9bdb9,black=0x2a2a29
const wood=0x96623a,red=0xa83d21
function crate(k,x,y,z,c,seed,full=true){
 const body=k.get('solid'),r=random(seed),d=k.get('detail')
 body.box(x,y+.027,z,.726,.056,.466,c)
 for(const side of [-1,1]){
  for(const dir of [-1,1])d.box(x+.353*side,y+.155,z+.21*dir,.047,.311,.046,c)
  for(let j=0;j<3;j++){
   body.box(x,y+.071+j*.098,z+side*.22,.692,.064,.036,c)
   body.box(x+side*.348,y+.071+j*.098,z,.048,.064,.448,c)
  }
 }
 if(full){
  const fruit=k.get('fruit'),leaf=0x5c6f3a,hue=choice([0xe2c753,0xefcc53,0xdac25b,0xd7bb46,0xacbb41],r)
  body.box(x,y+.146,z,.659,.183,.417,0xb39943)
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const u=x+(i-2)*.129+r()*.027-.014,v=z+(j-1)*.136+r()*.027-.014,t=y+.264+.032*r()
   fruit.ellipsoid(u,t,v,.065,.072,.063,tint(hue,.806+r()*.313),6,4)
   if(r()>.52)fruit.tube(u,t+.062,v,u+.022,t+.111,v+.013,.009,leaf,.012,3)
  }
 }
}
function wheel(k,x,z){
 const m=k.get('solid'),d=k.get('detail')
 m.tube(x-.076,.318,z,x+.076,.318,z,.312,tyre,.312,18,true)
 for(let s of [-1,1]){
  d.tube(x+s*.078,.318,z,x+s*.09,.318,z,.213,alloy,.208,16,true)
  d.tube(x+s*.091,.318,z,x+s*.094,.318,z,.153,0x4e504b,.149,10,true)
  d.tube(x+s*.092,.318,z,x+s*.1,.318,z,.072,alloy,.069,8,true)
  for(let j=0;j<5;j++){
   const a=j*PI*.4
   d.tube(x+s*.096,.318,z,x+s*.096,.318+.171*cos(a),z+.171*sin(a),.027,steel,.035,4)
  }
 }
}
export function tricycle(k,seed=91,loaded=false){
 // Negative z points forwards. Axle, fork, handlebar and bed share the
 // same metre-scale local frame as the other road users.
 const r=random(seed),m=k.get('solid'),d=k.get('detail')
 const c=choice([blue,0x2a8278,0x2666a1,0xa3282c,0xb14d29,0x336a96],r),edge=tint(c,1.38)
 m.box(0,.374,.135,.768,.156,1.812,steel)
 m.tube(-.65,.33,.827,.65,.33,.827,.073,black,.073,8)
 wheel(k,0,-1.171)
 m.box(0,.39,-.719,.714,.088,.766,black)
 m.box(0,.598,-.279,.863,.411,.395,c)
 m.box(0,.854,-.332,.932,.134,.451,0x312a26)
 m.box(0,1.011,-.091,.849,.34,.085,black)
 m.box(0,.627,.743,1.27,.109,1.634,c)
 m.box(0,.696,.743,1.142,.054,1.5,0x4d6467)
 for(let s of [-1,1]){
  wheel(k,s*.589,.827)
  d.tube(s*.107,.32,-1.178,s*.107,.712,-1.046,.039,steel,.041,6)
  d.tube(s*.107,.702,-1.046,s*.086,1.055,-.968,.049,c,.048,6)
  d.tube(s*.357,.414,-.9,s*.246,.856,-1,.041,c,.046,7)
  m.box(s*.613,.895,.746,.056,.449,1.631,c)
  m.box(s*.639,.674,.799,.247,.058,.915,c)
  for(let j=0;j<4;j++){
   d.box(s*.654,.789+j*.071,.746,.044,.033,1.483,edge)
   d.box(s*.665,.9,.041+j*.469,.042,.426,.074,edge)
  }
  d.box(s*.624,1.133,.741,.089,.057,1.693,edge)
  d.box(s*.441,.61,1.582,.266,.117,.058,0xad2921)
  d.box(s*.52,.63,1.611,.107,.063,.021,0xe98630)
  m.box(0,.899,.746+s*.793,1.244,.463,.054,c)
  d.box(0,1.13,.746+s*.797,1.311,.062,.069,edge)
  d.tube(s*.076,1.074,-.952,s*.43,1.227,-.82,.021,alloy,.021,7)
  d.tube(s*.285,1.17,-.878,s*.473,1.25,-.806,.032,black,.042,8)
  d.tube(s*.279,1.183,-.894,s*.417,1.509,-.965,.013,steel,.013,4)
  d.ellipsoid(s*.417,1.508,-.969,.091,.064,.043,black,9,5)
  d.ellipsoid(s*.417,1.511,-.944,.079,.054,.035,0x93a7ae,9,5)
 }
 m.tube(0,.684,-1.112,0,1.128,-.936,.117,c,.101,10)
 m.tube(0,1.007,-1.022,0,1.008,-1.186,.153,steel,.14,12,true)
 d.tube(0,1.008,-1.174,0,1.008,-1.211,.12,0xece8cd,.123,10,true)
 m.box(0,.632,-1.185,.306,.089,.497,c)
 m.box(0,1.181,-.057,1.26,.101,.069,c)
 d.box(0,.901,1.572,1.158,.241,.053,edge)
 for(let j=0;j<5;j++)d.box(-.498+j*.249,.861,1.599,.139,.041,.012,j%2?0xca3120:0xeee6d6)
 if(loaded){
  crate(k,0,.738,.431,wood,seed)
  crate(k,0,.738,.981,wood,hash(417,seed),false)
 }
}
function stand(k,seed){
 const r=random(seed),m=k.get('solid'),d=k.get('detail')
 const colour=choice([red,0x438375,0x326998],r)
 m.box(0,.69,0,1.831,.109,.852,wood)
 for(const s of [-1,1]){
  for(const t of [-1,1])m.box(s*.74,.372,t*.29,.102,.744,.122,0x77513a)
  crate(k,s*.408,.762,.001,s>0?0xb1834f:0x578563,seed*(s+2))
  d.pole(s*.794,.113,-.34,.032,2.312,steel,.032,6)
  d.tube(s*.796,1.626,-.34,s*.796,2.002,.678,.027,steel,.026,5)
 }
 for(let i=0;i<9;i++){
  const x=-1.197+i*.266,c=i%2?colour:0xefe2c9
  m.quad([x,2.042,.741],[x+.268,2.042,.741],[x+.268,2.421,-.53],[x,2.421,-.53],c)
  m.face(x+.133,1.906,.741,.266,.136,0,c)
 }
 crate(k,-1.339,.04,.133,0xaf6940,seed,false)
}
function washing(k,seed){
 const m=k.get('solid'),d=k.get('detail'),r=random(seed)
 for(const j of [-1,1]){
  m.pole(j*1.809,-.05,0,.046,2.42,0xa69a85,.039,6)
  m.pole(j*1.809,-.04,0,.157,.385,cement,.114,6)
 }
 const y=x=>2.223-.153*(1-(x/1.809)**2)
 for(let i=-3;i<3;i++)d.tube(i*.603,y(i*.603),0,(i+1)*.603,y((i+1)*.603),0,.011,0x514333,.011,4)
 for(let i=-2;i<3;i++){
  const x=i*.661,a=y(x),h=.63+r()*.326,f=r()*.144
  const c=choice([0x8d4740,0xc7cdd0,0x3f5f7a,0x777459,0x344265,0xd2b994,0xbd7161,0x6c9289],r)
  const w=i%3?.211:.27
  m.quad([x-w*.97,a-h,f],[x+w*.99,a-h+.048,f+.081],[x+w,a-.031,-.025],[x-w,a+.025,.015],c)
  d.tube(x-w+.022,a+.033,-.02,x-w+.026,a-.063,.043,.016,wood,.015,4)
  d.tube(x+w-.022,a+.033,-.02,x+w-.026,a-.063,.043,.016,wood,.015,4)
  if(i%3){
   m.quad([x-w-.096,a-.31,.042],[x-w+.032,a-.286,.02],[x-w+.05,a,-.02],[x-w-.048,a-.112,.006],c)
   m.quad([x+w-.049,a-.286,.02],[x+w+.106,a-.317,.041],[x+w+.064,a-.095,.001],[x+w-.068,a-.039,-.01],c)
  }
 }
}
const cement=0x99948b
function plants(k,seed){
 const r=random(seed),m=k.get('solid'),d=k.get('detail')
 const hue=choice([0xc72f36,0xf09e26,0xe0646d,0xc54b74],r)
 for(const side of [-1,0,1]){
  const x=side*.69,z=r()*.3-.13,t=.31+r()*.231
  const c=choice([0x955b3d,0xa46950,0x807767,0x917668],r)
  m.pole(x,.051,z,.189,t,c,.267,10)
  d.pole(x,t+.006,z,.292,.072,c,.279,10)
  d.pole(x,t+.072,z,.257,.011,0x4e3d26,.257,10)
  for(let j=0;j<11;j++){
   const a=PI*2*j/11,h=t+.156+r()*.33,w=.07+r()*.231
   const u=x+w*cos(a),v=z+w*sin(a)
   d.tube(x,t+.05,z,u,h,v,.041,0x475820,.059,4)
   d.ellipsoid(u,h,v,.114,.064,.089,j%3?0x639042:0x737e35,6,3)
   if(j%3===1)d.ellipsoid(u,h+.081,v,.057,.061,.057,hue,6,4)
  }
 }
}
// Copy local vertices into the static cell streams so every arrangement
// in a district renders in a handful of material batches.
function place(k,temp,q,y){
 const a=q.h,co=cos(a),si=sin(a)
 for(const [key,b] of Object.entries(temp.data)){
  const m=k.get(key),off=m.p.length/3
  for(let j=0;j<b.p.length;j+=3){
   m.p.push(q.x+b.p[j]*co-b.p[j+2]*si,y+b.p[j+1],q.z+b.p[j]*si+b.p[j+2]*co)
   m.n.push(b.n[j]*co-b.n[j+2]*si,b.n[j+1],b.n[j]*si+b.n[j+2]*co)
   m.c.push(b.c[j],b.c[j+1],b.c[j+2])
  }
  for(let j=0;j<b.uv.length;j+=2)m.uv.push(b.uv[j],b.uv[j+1])
  for(const idx of b.index)m.index.push(idx+off)
 }
}
export function streetLife(k,g,q){
 const temp=new Kit()
 if(q.type===0)tricycle(temp,q.seed,!!(q.seed&4))
 if(q.type===1)stand(temp,q.seed)
 if(q.type===2)washing(temp,q.seed)
 if(q.type===3)plants(temp,q.seed)
 const y=g.height(q.x,q.z)+.053
 place(k,temp,q,y)
 k.get('shadow').flat(q.x,y+.067,q.z,q.w*1.55+.27,q.d*1.69+.13,q.h,0x312417)
}
export function planLife(g){
 const props=g.household=[]
 for(const p of g.nameSigns){
  const s=p.s,r=s.r
  if(r.grade===4||p.out&&rnd(r.id,p.code*1)<.33)continue
  const seed=hash(Number(p.code),p.out+6569),rng=random(seed)
  const type=p.town?choice([0,0,1,3],rng):choice([0,0,1,2,3],rng)
  const [w,d,h]=[[1.54,3.23,1.25],[3.28,1.563,2.447],[3.71,.646,2.33],[2.17,1.058,.87]][type]
  const half=type===0?d/2:w/2
  // Use both widths of apron and test both directions along the way.
  let found=false
  for(let j=0;j<42;j++){
   const dir=(j%4===0?1:-1)*p.dir
   const u=dir*(9.1+Math.floor(j/2)*2.13+j%3)
   const side=(j%2?1:-1)*p.dir
   const t=side*(r.w*.5+(type===2?3.774:2.928)+rng()*.986)
   const v=p.half+r.w*.5+.77
   const x=p.x+s.dx*u+s.rx*(t-p.dir*v),z=p.z+s.dz*u+s.rz*(t-p.dir*v)
   if(g.surface(x,z)!==50||g.zone(x,z,'land')?.sub==='industrial'||!g.within(x,z)||g.noDecor?.(x,z))continue
   const angle=s.h+(type===0?0:PI*.5)+(side>0?0:PI)+(rng()-.5)*.159
   found=true
   for(let a of [-1,0,1]){
    const X=x+s.dx*a*half,Z=z+s.dz*a*half
    if(g.nearRoad(X,Z,1.56)||g.nearRail(X,Z,2.07)||g.solid(X,Z,1.56)||g.nearStream(X,Z,1.68)||g.isWater(X,Z)||aroundSign(g,X,Z,2.81)){found=false;break}
   }
   if(!found)continue
   g.addCollider(rect(x,z,w,d,angle,h,'乡间摆设'))
   const item={x,z,h:angle,type,w,d,seed,place:p.code}
   const tile=g.tile(x,z);(tile.life??=[]).push(item);props.push(item)
   break
  }
 }
}


