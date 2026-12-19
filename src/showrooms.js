import * as T from 'three'
import {Batch,tint,white,faceUV} from './mesh.js'
import {Human} from './human.js'
import {PI,TAU,abs,cos,sin,random,turn,mod,hypot,min,max,clamp} from './math.js'
import {RETAIL,atLevel,retailFloor} from './concourse.js'
import {retailTag} from './retailArt.js'

const bone=0xeee9df,mahogany=0x643f31,oak=0x966e50,brass=0xc39a5b,steel=0xbdb9ad,ink=0x2b2b2a
const handbags=[0x63362c,0xbb542d,0x293e30,0xdfcfac,0x8c4b3a,0x3d4457,0xb59873,0xaf3931,0x2a2729,0x6d3846]
const coats=[0x1d2125,0x79594c,0x332824,0x805b4d,0xbb9d76,0x27282b,0xb39278,0x3a312f,0x522724,0x987051,0x252e34,0x655c58]
const furs=[0x686260,0xccbda8,0xbca38b,0x452e24,0x644f43,0x2d2b2d,0x604434,0xb3a28e,0xddd6ca,0xeeebdf]
const choice=(rng,list)=>list[Math.floor(rng()*list.length)]
// Goods are drawn once per style. Colour and scale change between hangers.
function product(k,make){
 const body=new Batch(),trim=new Batch()
 make(body,trim)
 const matrices=[],colors=[]
 ;(k.after??=[]).push(parent=>{
  for(const batch of [body,trim]){
   const g=batch.build()
   if(!g||!matrices.length)continue
   const mesh=new T.InstancedMesh(g,k.mats.counter,matrices.length)
   for(const [i,m] of matrices.entries()){
    mesh.setMatrixAt(i,m)
    if(batch===body)mesh.setColorAt(i,colors[i])
   }
   mesh.userData.ownsInstanceGeometry=true
   mesh.matrixAutoUpdate=false;mesh.name='橱窗陈列'
   parent.add(mesh)
  }
 })
 return (x,y,z,a,c,w=1,h=w,d=w)=>{
  const m=new T.Matrix4().makeRotationY(-a).scale(new T.Vector3(w,h,d))
  m.setPosition(x,y,z);matrices.push(m);colors.push(new T.Color(c))
 }
}
function bags(b,m){
 b.box(0,.129,0,.39,.243,.157,0xb6b6b6,0,white)
 b.box(0,.213,.011,.388,.139,.166,white)
 b.box(0,.016,0,.398,.03,.167,0xa6a6a6)
 for(const sign of [-1,1]){
  const u=sign*.107
  b.tube(u,.266,.043,u*.858,.389,.046,.013,0xababab)
  b.tube(u*.858,.389,.046,u*.487,.426,.046,.013,0xb6b6b6)
  b.box(u,.194,.099,.019,.17,.014,0xdadada)
  m.box(u,.246,.103,.032,.044,.014,brass)
 }
 b.tube(-.056,.426,.046,.056,.426,.046,.013,0x909090)
 m.box(0,.143,.107,.048,.037,.013,brass)
 b.box(0,.019,.086,.389,.009,.014,0x727272)
}
function cases(b,m){
 b.box(0,.401,0,.463,.673,.235,0xb6b6b6,0,white)
 b.box(0,.401,.024,.41,.626,.238,0xdadada)
 for(let j=-3;j<=3;j++)b.box(j*.052,.402,.145,.022,.53,.01,0xf8f8f8)
 for(const s of [-1,1]){
  m.box(s*.083,.905,-.081,.016,.353,.016,steel)
  for(const v of [-1,1])m.tube(s*.161,.04,v*.079,s*.161,.04,v*.079+.019,.041,ink,.041,5,true)
 }
 m.box(0,1.082,-.081,.21,.03,.039,ink)
 m.box(0,.574,.153,.086,.028,.014,brass)
}
function jacket(b,m,long=false){
 const hem=long?-.943:-.684
 m.tube(0,.031,0,0,-.12,0,.008,brass)
 const levels=[[-.093,.073,.067],[-.159,.235,.102],[-.289,.224,.135],[-.571,.192,.118],[hem,.216,.125]]
 const ring=(i,j)=>{
  const [h,x,z]=levels[i]
  return [x*cos(j*TAU/10),h,z*sin(j*TAU/10)]
 }
 for(let i=1;i<levels.length;i++)for(let j=0;j<10;j++){
  b.quad(ring(i-1,j),ring(i-1,j+1),ring(i,j+1),ring(i,j),i===1?white:0xe5e5e5)
 }
 for(const s of [-1,1]){
  b.tube(.187*s,-.196,0,.263*s,-.445,-.008,long?.104:.082,0xe6e6e6,.073,7)
  b.tube(.263*s,-.445,-.008,.281*s,-.754,.067,.076,0xd9d9d9,.057,7,true)
  b.tube(.281*s,-.697,.063,.281*s,-.755,.067,.059,0xc4c4c4,.057,7,true)
  b.tri([0,-.375,.143],[s*.148,-.17,.1],[s*.064,-.071,.065],long?0xd8d8d8:white)
  b.tube(.172*s,-.472,.078,.094*s,-.569,.116,.01,0x969696)
 }
 b.tube(0,-.35,.132,0,hem,.122,.006,0x747474)
 for(let j=0;j<(long?4:2);j++)m.box(0,-.419-j*.123,.136,.018,.018,.009,brass)
 if(long)for(const s of [-1,1])b.tube(0,-.32,.13,.117*s,-.15,.079,.063,white,.081,6)
}
function cafe(k,s,y,z,type,rng){
 const d=k.get('counter'),l=k.get('light')
 const wood=type===1?mahogany:type===2?0x927349:0x534339
 d.box(s*15.76,y+.58,z,.92,1.146,6.872,wood)
 d.box(s*15.727,y+1.173,z,1.1,.104,6.927,bone)
 d.box(s*15.766,y+.141,z,.972,.107,6.901,brass)
 for(let i=-2;i<=2;i++){
  const v=z+i*1.306
  d.pole(s*15.61,y+3.208,v,.016,.821,ink)
  d.pole(s*15.61,y+2.925,v,.236,.294,brass,.058,9)
  l.pole(s*15.61,y+2.914,v,.201,.021,0xffeab0)
  if(i===1){
   d.box(s*15.664,y+1.446,v,.351,.413,.83,ink)
   d.box(s*15.475,y+1.446,v,.052,.322,.694,0x434e52)
   continue
  }
  for(let j=0;j<3;j++){
   const h=.119+rng()*.128,x=s*(15.41+rng()*.164),w=v+.25*(j-1),c=choice(rng,[0x92694b,bone,0x567a59,0xc2784b])
   d.pole(x,y+1.232,w,.078,h,c,.094,8)
   d.pole(x,y+1.232+h,w,.099,.019,bone)
  }
  if(i%2===0){
   d.pole(s*14.83,y+.071,v,.053,.71,brass)
   d.pole(s*14.83,y+.783,v,.315,.134,wood)
   d.pole(s*14.83,y+.023,v,.23,.065,ink)
  }
 }
}
// Fictional staffed workshop. The same designs travel from the sample
// rack to the cutting mat and onto the articulated backpack.
function atelier(k,y,z){
 const d=k.get('counter'),metal=k.get('metal'),light=k.get('light'),art=k.get('cutSamples')
 const hues=[0x8b4734,0xddad64,0x335e50,0x304260,0x6c3c32,0xd39b58,0x543d2d]
 const r=random(12775)
 const x=-15.143,T=y+1.116
 d.box(-17.137,y+1.625,z,.294,2.817,7.091,0x463530)
 for(let i=-14;i<=14;i++)d.box(-16.969,y+1.625,z+i*.239,.08,2.81,.063,0x573d32,0,oak)
 for(let i=0;i<3;i++){
  const v=z+1.98-1.98*i
  d.box(-16.889,y+2.072,v,.13,1.642,1.642,brass)
  d.box(-16.809,y+2.072,v,.067,1.587,1.587,0xd2b996,0,bone)
  d.box(-16.759,y+2.072,v,.08,1.424,1.424,0x6c5141)
  art.face(-16.709,y+1.38,v,1.384,1.384,-PI/2,white,faceUV(i,0,3,1,.001))
  light.box(-16.684,y+2.958,v,.27,.052,1.579,0xfff2b9)
 }
 d.box(-16.717,y+.588,z,.666,.811,6.83,mahogany)
 d.box(-16.648,y+1.017,z,.773,.06,6.926,oak)
 for(let i=-4;i<=4;i++){
  const v=z+i*.746
  d.box(-16.37,y+.614,v,.038,.705,.715,0x815038)
  metal.box(-16.338,y+.877,v,.032,.037,.143,brass)
  for(let j=0;j<3;j++){
   const u=v+j*.151-.151
   d.tube(-16.697,y+1.124,u,-16.312,y+1.124,u,.074,hues[Math.floor(r()*hues.length)],.074,10,true)
   d.tube(-16.313,y+1.124,u,-16.298,y+1.124,u,.035,ink,.035,9,true)
  }
 }
 // Ribbed counter with an inset cutting surface and brass rail.
 d.box(x,y+.618,z,.722,.865,6.801,0x633729)
 for(let i=-44;i<=44;i++)d.box(x+.371,y+.617,z+i*.075,.035,.836,.049,choice(r,[0x8b5738,0x956140,0x9b6446]))
 for(const h of [.271,1.004])metal.box(x+.401,y+h,z,.048,.035,6.838,brass)
 d.box(x,T-.04,z,.913,.08,6.908,0x95684a,0,0xc79468)
 d.box(x+.407,y+.646,z-1.013,.07,.497,1.812,0x332c28)
 retailTag(k,31,x+.449,y+.445,z-1.013,1.546,.39,-PI/2)
 const Q=-5.13
 d.box(x-.102,T+.008,Q,.567,.016,1.275,0x304a43)
 for(let i=-5;i<=5;i++)d.flat(x-.087,T+.018,Q+i*.099,.488,.002,0,0x789d91)
 for(let i=-2;i<=2;i++)d.flat(x-.087+i*.098,T+.018,Q,.002,1.17,0,0x789d91)
 d.box(x-.139,T+.024,Q,.394,.011,.457,hues[0],.132)
 d.disc(x-.148,T+.031,Q,.146,.146,hues[1],20)
 art.flat(x-.148,T+.033,Q,.286,.286,-PI/2,white,faceUV(0,0,3,1,.001))
 // Awls and a paring knife, a ruler and a box of coloured offcuts.
 for(let i=0;i<3;i++){
  const v=Q-.397-i*.068
  metal.tube(x-.237,T+.032,v,x-.092,T+.032,v-.013,i?.006:.017,steel,.004,6,true)
  d.tube(x-.092,T+.032,v-.013,x+.042,T+.032,v-.026,.017,mahogany,.014,8,true)
 }
 metal.box(x+.158,T+.022,Q,.024,.007,.461,brass,-.182)
 for(const [v,w] of [[z-2.619,.733],[z-1.577,.527],[z+2.585,.718]]){
  d.box(x,T+.072,v,.598,.144,w+.141,mahogany)
  for(let i=0;i<11;i++)d.box(x,T+.153+i*.009,v,.527,.009,w,choice(r,hues),.196*r()-.098)
  const base=T+.26
  d.box(x-.015,base+.259,v,.109,.548,.542,0x342e2b)
  art.face(x+.045,base,v,.52,.52,-PI/2,white,faceUV(v<z-2?2:v<z?1:0,0,3,1,.001))
 }
 for(let i=0;i<6;i++){
  const v=z-.883+i*.134
  d.pole(x-.134,T,v,.044,.201,oak)
  d.pole(x-.134,T+.015,v,.053,.156,hues[i])
  d.pole(x-.134,T+.169,v,.055,.012,0xf1dbb0)
  for(let n=0;n<5;n++){
   const a=PI/12-n*.163
   d.box(x+.16,T+.012+n*.005,v,.16,.008,.103,hues[(i+n)%7],a)
  }
 }
 const V=Q+.797
 metal.pole(x-.196,T,V,.139,.034,ink)
 metal.tube(x-.19,T+.027,V,x-.292,T+.412,V+.085,.017,ink)
 metal.tube(x-.292,T+.412,V+.085,x-.098,T+.792,V-.206,.016,brass)
 metal.pole(x-.098,T+.594,V-.206,.157,.19,0x233e3a,.05,13)
 light.pole(x-.098,T+.581,V-.206,.141,.023,0xffefc3,.137,13)
}
function tooling(person,t,near){
 const up=near*clamp((sin(t*.904)-.41)*3.1)
 const strike=(.5+.5*sin(t*4.627))**1.67*(1-up)
 person.spine.rotation.x=-.16+.093*up
 person.head.rotation.x=-.361+.474*up;person.head.rotation.y=.064*cos(t*1.192)+.177*up
 for(const s of [-1,1]){
  const side=s===1?'R':'L',f=s===1?strike:0
  person['arm'+side].rotation.set(.476+.021*f+.022*up,s*(.263+(s===1?.102+.082*f:0)),s*.027,'YXZ')
  person['fore'+side].rotation.x=.99+.262*f+(s===1?.077:.028)-.066*up
  person['hand'+side].rotation.x=.221-.073*f
 }
}

export function showrooms(k){
 const handbagsAt=product(k,bags),suitcasesAt=product(k,cases)
 const outerwear=[product(k,jacket),product(k,(b,m)=>jacket(b,m,true))]
 const d=k.get('counter'),b=k.get('limestone'),m=k.get('metal'),l=k.get('light'),g=k.get('railing')
 const rng=random(17157)
 for(let level=0;level<4;level++)for(const s of [-1,1]){
  const y=atLevel(level),a=s*PI/2
  for(let j=0;j<7;j++){
   const type=(j+(s===1?2:0))%4
   const z=-6.336-j*7.953,studio=level===0&&s===-1&&j===0
   const fascia=choice(rng,[0x392e29,0x53493f,0x2f3437,0x4e3331,0x39302c,0x4d5451,0x393234])
   const timber=choice(rng,[0xc59774,oak,0xa98059,0xa38260])
   const display=choice(rng,[0xe8dbcc,bone,0xe7e3da,0xd6c2b1,0xd8cbb9])
   b.box(s*15.861,y+2,z+3.956,3.15,4,.351,0xcdbda6)
   b.box(s*14.432,y+2.1,z+3.911,.653,4.146,.421,0xdfcebb)
   d.box(s*14.45,y+3.593,z,.349,.906,7.58,fascia)
   m.box(s*14.33,y+3.137,z,.25,.056,7.571,brass)
   retailTag(k,level*4+type,s*14.26,y+3.206,z,3.071,.748,a)
   l.box(s*14.64,y+3.078,z,.14,.058,7.401,0xffe9b8)
   d.box(s*17.4,y+1.751,z,.094,3.45,7.72,display)
   d.box(s*15.878,y+.094,z,2.742,.176,7.693,tint(timber,.82),0,timber)
   for(let q=-1;q<=1;q++){
    d.box(s*17.221,y+1.652,z+2.36*q,.23,2.817,.086,timber)
    l.box(s*16.98,y+2.965,z+2.34*q,.311,.056,1.742,0xffe9c7)
    if(q===0||studio)continue
    m.box(s*14.486,y+1.631,z+1.163*q,.053,3.015,.043,steel)
    d.box(s*14.641,y+.277,z+q*2.493,.521,.293,2.651,fascia)
   }
   if(studio){atelier(k,y,z);continue}
   if(level!==3){
    g.face(s*14.472,y+.186,z,7.49,2.983,a,0x8fb9bb)
    m.box(s*14.44,y+.182,z,.141,.084,7.52,steel)
   }
   if(level===0){
    if(type===2){
     for(let row=0;row<2;row++)for(let n=-4;n<=4;n++){
      const x=s*(15.058+row*1.212),v=z+n*.731,scale=.734+rng()*.401
      if(row)d.box(x,y+.572,v,.811,.774,.687,display)
      suitcasesAt(x,y+.193+.78*row,v,a+.206*cos(v),choice(rng,handbags),scale)
     }
    }else{
     for(const q of [-1,1]){
      const x=s*16.543,v=z+q*1.748
      for(let row=0;row<4;row++){
       const h=y+.459+row*.621
       d.box(x,h,v,.69,.064,3.402,display)
       l.box(s*16.832,h+.517,v,.115,.043,3.235,0xffeed4)
       for(let n=-2;n<=2;n++){
        const col=choice(rng,handbags),u=v+.629*n
        handbagsAt(x,h+.044,u,a+.21*sin(u),col,.767+rng()*.481,.771+rng()*.361,1)
       }
      }
      const top=y+.967+(q<0?.124:0)
      d.box(s*15.262,y+.541,v,.785,.793,2.598,display)
      d.box(s*15.262,top-.056,v,.937,.126,2.781,timber)
      for(let i=-1;i<=1;i++)handbagsAt(s*15.22,top,v+i*.762,a+.411*i,choice(rng,handbags),1.228)
     }
    }
   }else if(level<3){
    for(const q of [-1,1]){
     const u=s*15.481,v=z+q*1.864
     m.box(u,y+1.991,v,.044,.041,3.121,brass)
     for(const h of [-1,1]){
      m.box(u,y+1.097,v+h*1.566,.034,1.812,.034,brass)
      m.box(u,y+.196,v+h*1.566,.872,.082,.177,ink)
      outerwear[level-1](s*16.907,y+2.707,v+h*.696,a,choice(rng,level===2?furs:coats),1.21)
     }
     for(let n=-3;n<=3;n++){
      const finish=choice(rng,level===2?furs:coats),angle=a+q*(.7+.221*sin(v))-.362*(n===0)
      outerwear[level-1](u,y+1.987,v+n*.406,angle,finish,1,1+rng()*.24,1)
     }
    }
   }else cafe(k,s,y,z,type,rng)
  }
  b.box(s*15.85,y+1.964,-57.973,3.157,3.89,2.813,0xcdbda6)
 }
}

export function shoppers(root,mats,camera,layout=null){
 const cast=[],rng=random(67243)
 const add=(u,d,level,len,dx,rate,look,seed)=>{
  const person=new Human(mats.fiber,seed,false,false)
  const mesh=person.mesh
  mesh.castShadow=false;mesh.userData.shared=true;mesh.userData.ownsSkeleton=true
  root.add(mesh)
  cast.push({person,mesh,u,d,level,len,dx,rate,look,phase:rng()*100,yaw:look})
 }
 if(layout)layout.fill(add,rng)
 else{
 for(let i=0;i<4;i++){
  for(const side of [-1,1]){
   const v=side>0?1:0
   add(side*10.12,3.92,i,49.61,0,1.143+rng()*.19,side*PI/2,350+i*11+v)
   add(side*11.59,6.46,i,45.44,0,.875+rng()*.155,side*PI/2,352+i*11+v)
   for(let j=0;j<2;j++)add(side*(13.17-.38*rng()),4+19*rng()+j*25,i,0,0,0,side*PI/2+.493*rng()-.21,354+i*11+v*2+j)
  }
  add(-11.17,i===0?10.775:28.373,i,22.34,1,1.036+rng()*.223,0,358+i*11)
 }
 add(-1.739,4.2,0,25.98,0,1.141,-PI/2,521)
 add(2.547,5.7,0,20.52,0,1.289,PI/2,522)
 add(-15.714,5.13,0,0,0,0,PI/2,787)
 }
 const local=layout?.local||((x,z)=>[z-RETAIL.z,x-RETAIL.x]),elevation=layout?.level||atLevel
 const b=new Batch()
 b.flat(0,.013,0,1.163,.95,0,0x2c1f18)
 const shadows=new T.InstancedMesh(b.build(),mats.shadow,cast.length)
 shadows.frustumCulled=false;shadows.renderOrder=4;shadows.userData.ownsInstanceGeometry=true
 root.add(shadows)
 let old=0
 const M=new T.Matrix4()
 return (t,p)=>{
  const dt=clamp(t-old,.00001,.16)
  old=t
  let idx=0
  const [px,pz]=local(p.x,p.z),eye=camera?.position,[ex,ez]=eye?local(eye.x,eye.z):[0,0]
  for(const c of cast){
   const {u,d,level,len,rate,look,dx,mesh,person}=c
   const part=rate?len/rate:0,duration=part+4.273
   const q=mod(t+c.phase,duration*2),direction=q<duration?1:-1
   const h=mod(q,duration)
   const f=rate?clamp(h/part):0
   const walk=len*(direction>0?f:1-f)
   let x=u+dx*walk,z=d+(1-dx)*walk
   const H=elevation(level)
   const margin=hypot(x-px,z-pz)
   const active=abs(H+3.44-p.y)<1.7&&margin<1.62
   const side=dx?1:u>11.15?-1:u< -11.15?1:u>0?1:-1
   const drift=active?side*.973*clamp(1.6-margin):0
   c.offset=(c.offset||0)+(drift-(c.offset||0))*(1-Math.exp(-dt*9.34))
   if(dx)z+=c.offset
   else x+=c.offset
   const dist=hypot(x-px,z-pz,(H-(p.y-3.44))*1.86)
   // Keep hair and bags clear of the player's first-person camera.
   const overlap=eye&&eye.y-H-3.44<2.08&&eye.y-H-3.44>-.39&&hypot(x-ex,z-ez)<.828
   mesh.visible=dist<46&&!overlap&&dist>.41
   if(!mesh.visible)continue
   const close=dist<8.7
   person.detail(close)
   const yaw=h>=part?look+.362*sin(c.phase+t*.697):(dx?PI*.5:0)+(direction<0?PI:0)
   c.yaw=turn(c.yaw,yaw,5.54,dt)
   const v=rate*clamp(min(h,part-h)*3.6)
   person.animate(dt,v,'walk',t)
   if(person.seed===787){
    tooling(person,t,clamp(5.4-dist))
    mesh.position.set(u,H+.18,-d);mesh.rotation.y=-PI/2
   }else{mesh.position.set(x,H,-z);mesh.rotation.y=-c.yaw}
   shadows.setMatrixAt(idx++,M.makeTranslation(x,H,-z))
  }
  shadows.count=idx;shadows.instanceMatrix.needsUpdate=true
 }
}
