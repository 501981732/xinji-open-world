import {PI,abs,min,max,cos,sin,random,round} from './math.js'
import {white,tint,arc} from './mesh.js'
import {imprint} from './oldMaterials.js'
import {oldStreet,historicLots,lanePoint} from './oldTownSite.js'
import {eave} from './temple.js'
import {conform} from './xinzhong.js'
import {tree,tufts} from './flora.js'

const graphite=0x48463e,mortar=0x918779,iron=0x515457,walnut=0x5a3424,ochre=0xbd8b4b
// Batch 400 m of storefronts into a single kit. The same change of frame
// places the collision boxes, sign faces, lamp brackets and roof normals.
function inFrame(p,X,Z,a,build){
 const offsets={}
 for(const [id,b] of Object.entries(p.k.data))offsets[id]=b.p.length
 const cx=cos(a),cz=sin(a),dx=X-p.x,dz=Z-p.z
 const wall=(x,z,w,d,h,b=0)=>p.wall(dx+cx*x-cz*z,dz+cz*x+cx*z,w,d,h,b+a)
 build({m:p.m,k:p.k,glass:p.glass,light:p.light,wall})
 for(const [id,b] of Object.entries(p.k.data)){
  const l=b.p,n=b.n
  for(let j=offsets[id]||0;j<l.length;j+=3){
   const x=l[j],z=l[j+2],u=n[j],v=n[j+2]
   l[j]=dx+x*cx-z*cz;l[j+2]=dz+x*cz+z*cx
   n[j]=u*cx-v*cz;n[j+2]=u*cz+v*cx
  }
 }
}
function wallFace(p,type,x,y,z,w,h,color,a=0,top=color){
 const scale=type===1?.425:type===3?.33:.45
 p.k.get('aged').face(x,y,z,w,h,a,color,[type*128,0,type*128+w*scale,h*scale],top)
}
function windowPane(p,x,y,z,w,h,style=0,rail=false){
 const {m,k}=p,t=k.get('detail'),c=style===1?walnut:style===2?0xcbd1c4:0x56676a
 t.face(x,y,z+.045,w+.17,h+.13,0,0x3d3d35)
 k.get('pane').face(x,y+.064,z+.062,w,h-.11,0,style===1?0x2c261f:0x2c3b40,undefined,style===1?0x513e30:0x677c84)
 for(let j=0;j<4;j++)t.box(x+(j-1.5)*w/3,y+h*.5,z+.098,.054,h+.06,.065,c)
 for(const dy of [0,h*.74,h])t.box(x,y+dy,z+.089,w+.115,.06,.067,c)
 m.box(x,y-.062,z+.088,w+.32,.125,.33,0xb7ad9b)
 if(rail){
  for(let j=0;j<10;j++)t.box(x+(j-4.5)*w/9,y+.36,z+.215,.018,.8,.02,graphite)
  t.box(x,y+.79,z+.213,w+.06,.04,.06,graphite)
 }
}
function cooler(p,x,y,z){
 const m=p.m,t=p.k.get('detail')
 m.box(x,y,z+.22,.88,.56,.39,0xeae6d6)
 for(const s of [-1,1])m.box(x+s*.318,y-.315,z+.25,.036,.065,.58,0x726955)
 t.tube(x-.09,y,z+.415,x-.09,y,z+.448,.237,0x686661,.237,12)
 for(let j=-4;j<=4;j++)t.box(x-.09,y+j*.051,z+.467,.54,.019,.023,0xc4beaf)
 t.tube(x+.39,y-.135,z+.17,x+.49,y-.335,z+.04,.034,0xa79c86)
}
function canopy(p,x,w,y,over,i,r){
 const m=p.m,t=p.k.get('detail'),pale=i%2?0xe2d4b1:0xe4d6bc,shade=[0x416951,0x223f67,0xa13927,0x92522a][i%4]
 const n=max(7,round(w/.35)|1),q=w/n
 for(let j=0;j<n;j++){
  const u=x-w/2+j*q,U=u+q,color=j%2&&i%5!==0?pale:shade,z=over+.23
  m.quad([u,y,.21],[U,y,.21],[U,y-.46,z],[u,y-.46,z],color)
  const v=y-.728+.026*r()
  m.face(u+q*.5,v,z,q+.002,y-.46-v,0,tint(color,.88))
 }
 for(const u of [x-w*.48,x+w*.48])t.tube(u,y-1,.19,u,y-.51,over+.232,.028,iron)
}
function stool(p,x,z,w=.41,h=.45){
 const m=p.m,t=p.k.get('detail')
 for(const s of [-1,1])for(const side of [-1,1]){
  const u=x+s*w*.42,v=z+side*.165
  t.tube(u,.104,v,u-s*.045,h,v-side*.045,.027,ochre,.025,4,true)
 }
 for(const s of [-1,1])t.box(x,h*.7,z+s*.129,w*.75,.044,.032,0x895329)
 m.box(x,h+.074,z,w,.065,.367,0xbf8548)
}
function wares(p,x,side,index){
 const m=p.m,t=p.k.get('detail')
 const u=x+side*.73
 if(index%2===0){
  // Leaning ladder with ten separate wooden rungs.
  for(let s of [-1,1])t.tube(u+s*.345,.087,1.36,u+s*.298,3.16,.22,.047,0xb3773b,.041,6,true)
  for(let j=0;j<10;j++)t.tube(u-.33,.29+j*.284,1.29-j*.105,u+.33,.29+j*.284,1.29-j*.105,.032,0xd4a668,.031,6)
  stool(p,x-side*.08,.86)
  stool(p,x-side*.54,1.28,.46,.39)
 }else{
  m.box(u,.28,.61,1.16,.33,.56,0x977053)
  t.box(u,.468,.61,1.04,.108,.42,graphite)
  for(let j=-2;j<=2;j++){
   const X=u+j*.187,a=X+j*.06,h=1.38+.28*cos(j*17)
   t.tube(X,.44,.65,a,h+.58,.52,.031,0xc29a5b)
   t.box(a,h+.56,.52,.276,.204,.04,0x535b5a,0,0x838987)
   t.box(a,h+.45,.52,.276,.037,.043,0xb1b6b1)
  }
  for(let j=0;j<5;j++)t.pole(x-side*.36,.114+j*.102,1.01,.339-j*.026,.109,j%2?0x42443a:0x3f484e,.333-j*.026,12)
 }
}
const signColors=[0x933b32,0x38638a,0xa92b1a,0x335552,0xd7ba81,0x9f3326,0xb34d38]
function shop(p,x,z,w,text,i,isTools,r,awning=true){
 const m=p.m,t=p.k.get('detail'),sign=signColors[i%signColors.length],clear=i%7!==4
 const door=z+.08
 m.box(x,1.91,z+.025,w-.12,3.73,.12,0x514b3f)
 const raised=(isTools||i%5!==0)
 const height=raised?2.41:0
 if(raised){
  for(const s of [-1,1]){
   const v=x+s*w*.276
   kPane(p,v,.233,door+.035,w*.36,2.05,i%4)
   t.box(x+s*w*.106,1.3,door+.087,.1,2.4,.055,0x72604f)
   t.box(x+s*w*.1,1.25,door+.169,.037,.36,.111,0xe9d7b4)
  }
  p.k.get('pane').face(x,.14,door+.02,w*.18,2.37,0,0x32251a)
  t.box(x,1.31,door+.072,.053,2.23,.064,0x6c645f)
 }
 wallFace(p,2,x,.16+height,.16+z,w-.29,2.87-height,i%3?0xc9c9bd:0x82a4ad)
 m.box(x,3.533,z+.132,w-.09,1.054,.183,sign)
 m.box(x,4.127,z+.197,w+.035,.147,.407,0xbfb29c)
 imprint(p,text,x,3.127,z+.238,min(w*.93,text.length*1.16),.836,clear?i%3?0xffefd0:0xffd353:0x822721)
 if(awning&&i%4!==1)canopy(p,x,w-.25,2.952,.88+r()*.71,i,r)
 if(isTools)wares(p,x-w*.291,i%2?1:-1,i)
 if(i%3===2)cooler(p,x+w*.382,4.82,z)
}
function kPane(p,x,y,z,w,h,id){
 const t=p.k.get('detail'),c=id===2?0x513f2e:0x324040
 p.k.get('pane').face(x,y,z,w,h,0,c,undefined,id===2?0xa5834e:0x597379)
 for(let j=0;j<3;j++)t.box(x+(j-1)*w*.47,y+h/2,z+.041,.05,h,.035,0x68615a)
 for(let j=0;j<2;j++)t.box(x,y+.48+j*.73,z+.045,w,.044,.041,0x807b72)
 for(let j=0;j<6;j++){
  const v=x+(j%3-1)*w*.26
  t.box(v,y+.204+Math.floor(j/3)*.739,z+.015,w*.18,.3+j%3*.102,.02,[0x967d48,0x827066,0xae623c,0x576b62][(id+j)%4])
 }
}
function shell(p,q,r,open=false){
 const {m}=p,{w,d,h,style}=q,half=w*.5
 const side=style==='stage'?0xaea396:style==='general'?0xf5efdb:[0xb5a795,0xaea89e,0xb9a082,0xc0ac8c,0xd0c9b2][round(r()*4)]
 const type=style==='general'?1:style==='stage'||style==='book'?0:3
 const unit=(x,z,w,d,y,t)=>{
  m.box(x,(y+t)/2,z,w,t-y,d,side,0,0xbdb8ac)
  if(y<=0)p.wall(x,z,w,d,t)
 }
 if(open){
  for(const s of [-1,1])unit(s*(half+3.8)*.5,-d/2,half-3.8,d,-.3,h)
  unit(0,-(d+6)*.5,7.61,d-6,-.3,h)
  unit(0,-3,7.61,6,6.044,h)
 }else unit(0,-d*.5,w,d,-.36,h)
 for(const s of [-1,1]){
  wallFace(p,type,s*(half+.016),-.08,-d*.5,d,h+.08,0x9b9185,-s*PI*.5,type===0?0xd5cec1:side)
  m.box(s*(half-.027),h-.106,-d*.5,.17,.324,d,0x998f81)
 }
 wallFace(p,type,0,-.08,-d-.016,w,h+.08,0x9c9585,PI,side)
 if(!open)wallFace(p,type,0,-.086,.018,w,h+.08,type===0?0xa39483:0xb4ad9b,0,type===0?0xe6dace:0xf6efdb)
 if(style==='stage'||style==='book')return
 m.box(0,h-.06,-d*.5,w+.51,.29,d+.53,0x9e9c8f,0,0xcfc8b8)
 if(h>7){
  for(const s of [-1,1])m.box(0,h+.172,-d*.5+s*(d*.5-.06),w+.21,.491,.255,0xb5aa96)
  m.box(w*.17,h+.81,-d*.62,w*.183,1.56,3.17,0xaa9f8d)
 }
}
function windows(p,q,y,n,side=0,warm=false){
 const {w,h}=q,m=p.m,L=(h-y)/n,bays=max(2,round(w/3.4)),step=(w-.92)/bays
 for(let j=0;j<n;j++){
  const v=y+L*j
  m.box(0,v+.04,.09,w+.23,.16,.365,0xd6c9af)
  for(let i=0;i<bays;i++){
   const x=(i-(bays-1)/2)*step
   if(!side||abs(x)>side)windowPane(p,x,v+L*.214,.046,step*.635,L*.544,warm?1:2,j===0&&i%3===1)
  }
 }
}
function library(p,q,r){
 const {m,k}=p,w=q.w
 windows(p,q,4.99,3,0,true)
 for(let i=-4;i<=4;i++){
  const x=i*3.16
  m.box(x,8.85,.03,.17,11.14,.245,0xe2d5b9)
  if(abs(i)>1)windowPane(p,x,1.01,.028,2.132,2.09,1,true)
 }
 for(const s of [-1,1])m.box(s*5.025,2.28,.28,.51,4.43,.65,0xb3a692)
 m.box(0,3.58,.693,10.66,.35,1.944,0x998c7c)
 wallFace(p,2,0,.24,.051,7.6,3.13,0x6d736b)
 for(const x of [-3.91,0,3.91])m.box(x,1.72,.239,.253,3.35,.569,0x9c8d74)
 wallFace(p,3,0,3.808,.231,w-.5,1.086,0xe0d3af)
 imprint(p,'服务第一　读者至上',0,3.904,.264,14.2,.865,0xa46552)
 for(const x of [-12.35,8.04])cooler(p,x,6.637,.08)
 for(let j=0;j<22;j++)k.get('detail').face((r()-.5)*w,3.81+r()*.78,.288,.07+r()*.32,.022+r()*.065,0,0xdfcfa6)
}
function roof(p,w,d,h,rise,c){
 const m=p.m,t=p.k.get('roof')
 for(const side of [-1,1]){
  const a=-d*.5+side*(d*.5+.39),v=-d*.5
  const l=[-w*.5-.41,h,a],r=[w*.5+.41,h,a],top=[-w*.5-.41,h+rise,v],end=[w*.5+.41,h+rise,v]
  t.quad(l,r,end,top,c,[0,0,w*.64,(d*.5+.4)*.65])
  m.box(0,h-.086,a,w+1,.207,.247,tint(c,.77))
  const x=side*(w*.5+.01)
  m.tri([x,h,-d],[x,h,0],[x,h+rise,v],0x9e8773)
 }
 m.box(0,h+rise,-d*.5,w+1.31,.28,.411,tint(c,1.04))
}
function book(p,q){
 const m=p.m
 roof(p,q.w,q.d,q.h,1.66,0x812d28)
 for(const dx of [-10,-7,-4,4,7,10])windowPane(p,dx,.928,.084,1.958,2.139,1,true)
 for(const x of [-.801,.801]){
  m.box(x,1.733,.15,1.566,3,.27,0x58362a)
  for(let j=-2;j<=2;j++)m.box(x+j*.28,1.65,.31,.027,2.79,.021,0x39261c)
  m.box(x,1.873,.329,1.57,.121,.07,0x3a2111)
 }
 m.box(-1.94,2.374,.142,.583,.357,.174,0x244d64)
 imprint(p,'51',-1.94,2.238,.24,.405,.27)
 m.box(0,.289,.273,3.529,.349,1.113,0x968677)
}
function stage(p,q){
 const m=p.m
 shell(p,q,random(1714))
 const h=q.h,d=q.d,w=q.w*.5,v=h+3.537
 m.tri([-w,h-.01,0],[w,h-.01,0],[0,v,0],0x98806a)
 m.tri([w,h-.01,-d],[-w,h-.01,-d],[0,v,-d],0x928574)
 for(const s of [-1,1]){
  const x=s*(w+.48)
  p.k.get('roof').quad([x,h,.78],[x,h,-d-.78],[0,v,-d-.78],[0,v,.78],0x626157,[0,0,d*.48,4.9])
  m.tube(x,h,.78,0,v,.78,.198,0x49312b,.195,8,true)
  for(const u of [4.7,7.83])windowPane(p,s*u,1.1,.081,1.833,6.045,1,true)
  m.box(s*1.48,2.784,.27,2.922,5.46,.272,0x4b3025)
  for(let j=0;j<3;j++)m.box(s*1.48,1+j*1.69,.462,2.92,.116,.105,0x67472e)
  m.box(s*3.06,2.84,.351,.315,5.65,.73,0x5f3622)
 }
 m.box(0,5.721,.318,6.77,.381,1.03,0x502e21)
 m.box(0,6.4,.146,6.36,.753,.232,0x3b2620)
 for(let j=-6;j<=6;j++)m.box(j*.461,6.4,.321,.095,.823,.168,0x7e4c30)
 m.box(0,2.52,.511,.8,.068,.065,0x282725)
 m.box(.06,2.33,.54,.207,.26,.08,0x685a40)
}

function department(p,q){
 const m=p.m,t=p.k.get('detail')
 windows(p,q,4.63,2,0,true)
 for(let i=-4;i<=4;i++){
  const x=i*3.24
  if(i)windowPane(p,x,.58,.093,2.403,2.18,1)
  else wallFace(p,2,0,.146,.107,2.95,2.88,0x69736f)
 }
 m.box(0,3.239,.399,q.w+.12,.286,1.574,0xa59b8e)
 m.box(0,3.994,.178,q.w,1.217,.275,0xe5dac1)
 for(let j=0;j<4;j++)t.box((j-1.5)*3.32,3.971,.342,2.87,1.01,.07,0xded0b4)
 imprint(p,'百货公司',0,3.42,.407,13.74,1.13,0x902b20)
}
function general(p,q){
 const m=p.m,w=q.w,wing=w*.5-3.8
 for(const s of [-1,1]){
  const x=s*(3.8+wing*.5)
  wallFace(p,1,x,.01,.035,wing,q.h-.15,0xfffcf8)
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*(wing-.6)/4
   windowPane(p,u,1.02,.04,2.96,2.41,2,true)
   windowPane(p,u,4.969,.04,2.96,2.711,2)
   windowPane(p,u,8.91,.04,2.96,2.104,2)
   m.box(u+1.776,5.863,.154,.267,11.29,.28,0xf8eedc)
  }
  m.box(x,3.985,.292,wing,.31,1.04,0xd1ccba)
  m.box(x,8.36,.143,wing,.234,.473,0xebe7d6)
  m.box(s*3.61,2.927,.185,.39,5.852,.707,0xeee6d0)
  p.wall(s*3.65,.02,.343,.97,5.91)
  wallFace(p,1,s*3.777,.01,-3,5.89,5.907,0xe3dfd5,s*PI/2)
  m.box(s*2.68,2.276,-5.794,1.71,4.335,.26,0x62463a)
  windowPane(p,s*2.68,1.9,-5.666,1.429,1.98,1)
 }
 wallFace(p,1,0,6.043,.035,7.6,q.h-6.05,0xfffcf7)
 const radius=3.464,y=2.35
 for(let i=0;i<30;i++){
  const a=i*PI/30,b=(i+1)*PI/30,x=radius*cos(a),u=radius*cos(b),v=y+sin(a)*radius,V=y+sin(b)*radius
  m.quad([u,V,.281],[x,v,.281],[x,6.152,.281],[u,6.152,.281],0xe3d9bb)
  m.quad([x,v,.281],[u,V,.281],[u,V,-.227],[x,v,-.227],0xb5aa93)
 }
 arc(m,0,y,.31,radius,radius,.16,0xffefca,0,PI,32)
 m.box(0,7.31,.303,8.8,1.849,.603,0xf1ead7)
 imprint(p,'日杂百货',0,6.624,.639,8.533,1.42,0xb82018)
 for(let j=0;j<3;j++)windowPane(p,(j-1)*2.248,8.782,.073,1.795,2.33,2)
 m.box(0,6.046,-3,7.56,.095,5.951,0xe2dcc4)
 wallFace(p,2,0,.091,-5.93,3.727,3.962,0x7a7368)
 imprint(p,'欢迎再来',0,4.47,-5.79,3.6,.722,0x8d362d)
 p.k.get('paving').flat(0,.142,-2.371,7.55,7.21,0,0xf9edd7,[0,0,1.5,1.6])
 for(let j=0;j<2;j++)p.light.box(0,5.92,-1.45-j*2.55,1.786,.117,.172,0xffddb2)
}
function mainBuilding(p,q){
 const r=random(round(q.x*61)),st=q.style
 if(st==='stage')return stage(p,q)
 shell(p,q,r,st==='general')
 if(st==='library')return library(p,q,r)
 if(st==='book')return book(p,q)
 if(st==='department')return department(p,q)
 if(st==='general')return general(p,q)
 if(st==='back')return
 const n=q.names.length,w=q.w/n
 if(q.h>=5.72)windows(p,q,4.286,max(1,round((q.h-4.2)/3.817)))
 for(let j=0;j<n;j++){
  const x=w*(j-(n-1)*.5)
  shop(p,x,0,w,q.names[j],j+round(q.x),st==='tools',r,q.h>4.87||n>1)
 }
}
const teal=0x365959,clay=0x8a3120,gild=0xf4cf82
function gate(p){
 const {m,k}=p,t=k.get('detail')
 const z=.175
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=s*(j?4.67:2.66),h=j?4.414:6.005
   m.box(x,.42,z,.79,.676,.88,0x8a8172)
   m.pole(x,.49,z,.305,h-.41,clay,.243,10)
   m.pole(x,.733,z,.388,.221,0xa39883,.339,10)
   p.wall(x,z,.763,.891,h)
   for(let b of [-1,1])m.box(x,h-.777,z+b*.074,.883,.14,.841,teal,b*.104)
   for(let v=0;v<3;v++)t.pole(x,h-1.4+v*.381,z,.265,.037,gild,.269,10)
  }
  const x=s*3.709
  k.get('beam').face(x,3.689,z-.291,2.228,.535,PI,white,[0,0,1,1])
  m.box(x,3.618,z,2.32,.16,.442,clay)
  m.tube(s*2.713,3.113,z,s*3.313,3.621,z,.088,teal)
  eave(p,x,z,3.102,2.26,4.428,.921,.825,.053,false,false)
 }
 m.box(0,4.476,z,5.55,.345,.623,clay)
 m.box(0,5.275,z,5.69,1.201,.422,teal)
 for(let s of [-1,1]){
  k.get('beam').face(0,4.62,z+s*.255,5.66,1.023,s<0?PI:0,white,[0,0,2,1])
  m.box(0,5.213,z+s*.308,3.307,1.245,.131,0xc09453)
  m.box(0,5.213,z+s*.389,3.177,1.105,.07,0x2f342d)
  imprint(p,'商古巷',0,4.765,z+s*.439,3.058,.902,gild,s<0?PI:0)
  m.tube(s*2.588,3.372,z,s*1.58,4.47,z,.126,teal)
  m.box(0,5.934,z+s*.216,5.842,.229,.554,clay)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*.69
   t.box(x,5.937,z+s*.481,.197,.245,.674,0x764530)
   t.box(x,5.967,z+s*.847,.212,.093,.138,gild)
  }
 }
 eave(p,0,z,6.883,2.64,6.158,1.226,2.028,.037,false,true)
}
function pavilion(p,x,z){
 const m=p.m,k=p.k
 for(let s of [-1,1]){
  for(const j of [-1,1]){
   const a=x+s*1.827,b=z+j*1.836
   m.pole(a,.154,b,.243,.422,0x938475,.2,8)
   m.pole(a,.505,b,.175,2.926,clay,.143,9)
   p.wall(a,b,.44,.44,4.1)
   for(let i=0;i<3;i++)m.box(a,2.936+i*.145,b,.422+i*.125,.151,.425+i*.118,i===1?teal:clay)
   m.tube(a,2.375,b,a-.636*s,3.096,b,.081,clay)
   m.tube(a,2.375,b,a,3.096,b-.636*j,.081,clay)
  }
  m.box(x+s*1.752,.51,z,.441,.192,3.47,0x967046)
  p.wall(x+s*1.752,z,.441,3.47,.62)
  m.box(x+s*1.81,1.098,z,.116,.123,3.65,clay)
  for(let i=-5;i<=5;i++)m.box(x+s*1.808,.828,z+i*.283,.059,.452,.059,clay)
  m.box(x,3.119,z+s*1.84,3.8,.371,.295,teal)
  m.box(x+s*1.84,3.119,z,.295,.371,3.8,teal)
  k.get('beam').face(x,2.966,z+s*2,3.68,.329,s<0?PI:0,white,[0,0,2,1])
 }
 m.box(x,3.438,z,4.493,.218,4.493,walnut)
 eave(p,x,z,5.524,5.524,3.804,1.743,.201,.193,false,false)
 m.pole(x,5.483,z,.179,.764,0x635035,.07,8)
 for(let j=0;j<7;j++)tufts(k,x+1.25+j*.135,4.38+.012*j,z-1.438+j*.129,.429,.41+.12*cos(j*.608),0x7c873b,j*.59)
}
function arcadeSide(p,width=31.91){
 const {m,k}=p
 m.box(0,1.937,-.533,width,4.023,1.062,0x8e7963)
 wallFace(p,0,0,.074,.007,width,3.428,0xcdb9a7)
 p.wall(0,-.533,width,1.066,4.22)
 const n=8,cell=width/n
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*cell
  wallFace(p,2,x,.194,.034,cell-.53,2.627,i%3===1?0x928878:0x726d61)
  m.box(x,1.262,.069,.066,2.41,.152,walnut)
  m.box(x+cell*.5,1.65,.088,.241,3.278,.317,i%2?clay:walnut)
  m.box(x,2.79,.086,cell,.164,.264,walnut)
  k.get('beam').face(x,2.921,.098,cell-.17,.55,0,0xc3ac8c,[0,0,1,1])
  m.box(x,3.538,.281,cell,.145,.817,0x5e3d28)
  m.box(x,.179,.21,cell,.159,.647,0x9c9480)
 }
 k.get('roof').quad([-width/2,3.51,.737],[width/2,3.51,.737],[width/2,4.19,-1.31],[-width/2,4.19,-1.31],0x716e61,[0,0,width*.82,.985])
}
function lane(p){
 const {m,k}=p,r=random(78543)
 gate(p)
 k.get('paving').flat(0,.117,19.5,10.62,44.76,0,0xcebea1,[0,0,2.39,9])
 k.get('paving').flat(.035,.108,62.674,5.487,50.2,0,0xb8b1a4,[0,0,1.17,10])
 for(let j=-5;j<=5;j++)k.get('detail').flat(j*.9,.121,20,.021,42,0,0x988d7d)
 for(let j=0;j<49;j++)k.get('detail').flat(0,.121,j*.876,9.5,.018,0,0x8f887a)
 for(let s of [-1,1]){
  for(let j=0;j<27;j++)tufts(k,s*(3.504+r()*.59),.12,2.54+r()*37.55,.53+r()*.79,.22+r()*.35,0x758139,.86*j)
  m.box(s*3.83,.956,37.7,1.41,1.81,.129,0x897863)
  for(let x=0;x<5;x++)m.pole(s*(3.42+x*.217),1.811,37.7,.093,.169,0x565446,.079,7)
 }
 pavilion(p,0,21.627)
 // Two bollards either side of a pedestrian gap.
 for(const s of [-1,1]){
  m.pole(s*1.48,.11,-.44,.116,.688,0xaaa69a,.097,9)
  m.pole(s*1.48,.572,-.44,.114,.086,0x873d25,.115,9)
  p.wall(s*1.48,-.44,.247,.247,.789)
 }
}
function parkEdge(p){
 const m=p.m,k=p.k
 for(const [x,z,h] of [[36.1,2213.23,10],[83.36,2197.81,8],[110.4,2215.23,10],[138,2201.6,8],[187.6,2204,10.4],[211.5,2222.69,8.7],[239.1,2209.7,8.52],[258.64,2227.44,11],[289.48,2215.79,8],[320.2,2233.69,9.5],[337.4,2219.89,7.96],[391.68,2246.96,8.7]]){
  const a=x-p.x,b=z-p.z
  tree(k,a,.028,b,h,0,2)
  p.wall(a,b,.427,.47,2.1)
  m.pole(a,.105,b,.152,1.028,0xc5bdaa,.146,7)
  m.box(a,.102,b,1.423,.137,1.42,mortar)
  m.box(a,.148,b,1.224,.08,1.208,0x685638)
 }
 // Poles, service cables and patchy shade on the narrower pavement.
 let prev
 for(let x of [20,57,103,148,191,235,260,305,340,375]){
  const z=x<179?2199+x*.071:2211.8+(min(311,x)-179)*.094+max(0,x-311)*.154
  const u=x-p.x,v=z-p.z-6.652,H=7.67+.51*sin(x)
  m.pole(u,.04,v,.122,H,0x939088,.079,8)
  p.wall(u,v,.184,.184,6.7)
  for(const h of [H-.14,H-1.02])m.box(u,h,v,.12,.122,.98,0x424044)
  m.tube(u,H-.65,v,u,H+.11,v+1.24,.047,iron)
  m.box(u,H+.113,v+1.371,.38,.088,.695,graphite)
  k.get('glow').box(u,H+.046,v+1.385,.326,.056,.578,0xfdd08a)
  if(prev)for(let j=0;j<3;j++){
   const pt=f=>[prev[0]+(u-prev[0])*f,prev[2]+(H-prev[2])*f-(j===0?1.08:.083)-sin(f*PI)*(.54+j*.206),prev[1]+(v-prev[1])*f+(j===1?-.33:.21)]
   for(let i=0;i<9;i++)k.get('detail').tube(...pt(i/9),...pt((i+1)/9),.012+j*.002,0x292824,undefined,4)
  }
  prev=[u,v,H]
 }
}
export function oldTown(p){
 for(const q of historicLots){
  const {x,z,d,a}=q
  inFrame(p,x-sin(a)*d*.5,z+cos(a)*d*.5,a,b=>mainBuilding(b,q))
 }
 const {x,z,a}=oldStreet
 inFrame(p,x,z,a,lane)
 for(const s of [-1,1])inFrame(p,...lanePoint(s*4.821,16.582),a+s*PI*.5,arcadeSide)
 const entry=lanePoint(-29.6,-14.9)
 inFrame(p,...entry,.064,b=>{
  b.m.box(0,2.235,0,1.619,.614,.091,0x294d67)
  imprint(b,'雍殿巷',0,1.992,.055,1.37,.496)
  b.m.pole(0,.081,0,.052,2.362,0x787367)
  b.k.get('paving').flat(-3.747,.082,-10.15,5.268,26.44,0,0xaea38e,[0,0,1.27,5.1])
 })
 parkEdge(p)
 conform(p)
}
