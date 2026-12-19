import {Saloon} from './saloon.js'
import {VehicleProbe} from './optics.js'
import {Cabin} from './cabin.js'
import * as T from 'three'
import {PI,TAU,sin,cos,atan2,sqrt,hypot,clamp,mix,abs,min,max,random,choice,hash,rad} from './math.js'
import {Batch,Kit,tex,canvas,col,tint,lineShape,white} from './mesh.js'
import {label,signUV} from './paint.js'
const half=PI*.5,black=0x111720,brushed=0xa7adb3,chrome=0xced4d8,rubber=0x131518
export const FINISHES=[
 ['丹霞橙',0xe94d06],['梨花白',0xfff6df],['湖水蓝',0x1584b4],['月光银',0xaab7c2],['石榴红',0xb81829],['松柏绿',0x087060],['鎏金黄',0xe4a52a],['曜石黑',0x191f2c],['冰川青',0x44c7cf]
]
function surface(m,rows,color=white,smooth=true){
 const offset=m.p.length/3,n=rows[0].length
 const q=col(color)
 for(let i=0;i<rows.length;i++){
  for(let j=0;j<n;j++){
   m.vertex(rows[i][j],[0,0,0],q,j/(n-1),i/(rows.length-1))
   let k=offset+i*n+j
   if(i&&j)m.index.push(k-n-1,k-1,k,k-n-1,k,k-n)
  }
 }
}
function smoothBody(mesh){
 const geo=mesh.geometry;geo.computeVertexNormals()
}
function rings(rows,steps=5){
 const v=rows.map(a=>a.map(c=>new T.Vector3(...c)))
 const columns=v[0].map((pt,j)=>new T.CatmullRomCurve3(v.map(a=>a[j]),false,'catmullrom',.43))
 const layers=(v.length-1)*steps
 return Array.from({length:layers+1},(_,i)=>columns.map(c=>c.getPoint(i/layers).toArray()))
}
function plateTexture(){
 return tex(canvas(512,150,c=>{
  c.fillStyle='#f4f4ec';c.fillRect(0,0,512,150);c.fillStyle='#11479e';c.fillRect(5,5,502,140)
  c.strokeStyle='#adc6e4';c.lineWidth=3;c.strokeRect(11,11,490,128)
  label(c,'冀A·XJ960',256,79,458,107,'#ffffff',700)
  for(let i of [85,427])for(let j of [10,140]){c.fillStyle='#aaa';c.beginPath();c.arc(i,j,4,0,TAU);c.fill()}
 }))
}
function wheelSet(mats,sport=true){
 const group=new T.Group(),k=new Kit(mats),f=k.get('trim'),m=k.get('alloy'),c=k.get('shell')
 const radius=sport?.358:.335
 const tread=(h,r,t)=>{for(let j=0;j<40;j++){
  const a=j*TAU/40,b=(j+1)*TAU/40
  const pt=(x,d,a)=>[x,d*cos(a),d*sin(a)]
  f.quad(pt(h,r,a),pt(h,r,b),pt(h+t,r,b),pt(h+t,r,a),j%2?0x15191c:0x1e2225)
 }}
 f.tube(-.139,0,0,.139,0,0,radius-.016,0x111418,radius-.016,48,true)
 tread(-.123,radius,.246)
 for(let x of [-.082,-.02,.02,.082])tread(x-.004,radius+.002,.008)
 function ring(x,r,t,color,n=40){
  for(let j=0;j<n;j++){
   const a=j*TAU/n,b=(j+1)*TAU/n
   m.quad([x,r*cos(a),r*sin(a)],[x,(r+t)*cos(a),(r+t)*sin(a)],[x,(r+t)*cos(b),(r+t)*sin(b)],[x,r*cos(b),r*sin(b)],color)
  }
 }
 ring(.142,radius-.122,.062,0x171c22)
 ring(.146,radius-.084,.013,0x30343a)
 ring(.147,radius-.1,.019,brushed)
 f.tube(.141,0,0,.148,0,0,radius-.099,0x191d21,radius-.099,42,true)
 m.tube(.146,0,0,.151,0,0,radius-.14,0x52575d,radius-.14,42,true)
 ring(.151,.151,.018,0x777e84)
 c.box(.164,.046,.17,.033,.18,.059,0xc93522)
 for(let j=0;j<10;j++){
  const a=TAU*j/10,pt=(x,r,t)=>[x,r*cos(t),r*sin(t)]
  const X=radius-.093
  m.quad(pt(.172,.053,a-.27),pt(.16,X,a-.02),pt(.16,X,a+.13),pt(.172,.053,a+.18),j%2?0x90959b:0x414951)
  m.tube(...pt(.165,.08,a-.08),...pt(.16,X,a-.22),.011,0x939a9e,.008,4)
  for(let i=0;i<3;i++){
   const t=a+.16*i
   f.tube(...pt(.15,.18,t),...pt(.153,.18,t),.007,0x343639,.007,5,true)
  }
 }
 m.tube(.16,0,0,.183,0,0,.073,0x3c4146,.066,24,true)
 ring(.185,.047,.005,0x989da1,24)
 for(let j=0;j<5;j++){const t=j*TAU/5;m.ellipsoid(.187,.052*cos(t),.052*sin(t),.006,.012,.012,chrome,5,3)}
 k.make(group);return group
}
function carShell(k){
 const m=k.get('body'),dark=k.get('trim'),glass=k.get('autoGlass'),bright=k.get('alloy'),body=k.get('shell'),emit=k.get('running'),rear=k.get('rear'),brake=k.get('brake')
 const sections=[
  [-2.405,.64,.555,.491,.35,.18],[-2.365,.819,.609,.54,.382,.161],[-2.20,.975,.698,.654,.41,.16],
  [-1.86,1.022,.774,.827,.48,.161],[-1.48,1.027,.818,.866,.59,.17],[-1.11,.991,.842,.832,.61,.164],
  [-.73,.971,.881,.819,.58,.168],[-.11,.975,.894,.839,.54,.17],[.44,.981,.888,.866,.52,.17],
  [.93,1.016,.894,.887,.565,.16],[1.41,1.047,.926,.946,.61,.17],[1.85,1.025,.935,.909,.565,.155],
  [2.141,.986,.927,.899,.524,.18],[2.25,.911,.914,.88,.507,.2],[2.315,.736,.889,.84,.49,.2]
 ]
 const profile=sections.map(([z,w,mid,h,crease,b])=>{
  const half=[[0,mid,z],[.46*w,mid-.012,z],[.72*w,mix(mid,h,.61),z],[.87*w,h,z],[.948*w,h-.027,z],[w*.988,h-.085,z],[w,crease,z],[w*.968,crease-.079,z],[w*.952,b+.102,z],[w*.953,b,z],[w*.834,b-.018,z],[0,b,z]]
  return [...half.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z]),...half]
 })
 const grid=rings(profile,5)
 // Carve the underside outward around each wheel instead of drawing tyres over doors.
 for(const row of grid){
  for(const p of row){
   const d=min(abs(p[2]-1.436),abs(p[2]+1.488))
   if(d<.415&&abs(p[0])>.733){
    const arch=.36+sqrt(.415**2-d*d)
    if(p[1]<arch){p[0]=Math.sign(p[0])*(.78+max(0,p[1]-.39)*.29);p[1]=min(arch-.015,p[1])}
   }
  }
 }
 surface(m,grid)
 for(let side of [-1,1]){
  const P=(x,y,z)=>[side*x,y,z]
  const flank=[[.944,.166,-1.028],[.938,.17,-.41],[.944,.173,.44],[.982,.166,.974]]
  lineShape(dark,flank.map(p=>P(...p)),.051,0x111718,7)
  lineShape(body,flank.map(([x,y,z])=>P(x+.012,y+.061,z)),.022,white,6)
  for(const [z,w] of [[-1.488,1.015],[1.436,1.039]]){
   const row=[]
   for(let i=0;i<=32;i++){
    const t=-.31+(PI+.62)*i/32,d=cos(t),u=sin(t)
    let x=w-.039*(1-u)
    row.push([P(x-.054,.355+.454*u,z+.432*d),P(x-.001,.358+.415*u,z+.414*d),P(x-.018,.357+.394*u,z+.391*d),P(.778,.352+.387*u,z+.39*d)])
   }
   surface(body,row)
   lineShape(dark,row.map(r=>r[2]),.012,0x161b22)
   for(let i=0;i<32;i++)dark.quad(row[i][2],row[i][3],row[i+1][3],row[i+1][2],0x15181d)
  }
 }
 // Tinted panoramic cabin, roof rails and window seals.
 const cabin=[[-1.03,.877,.837,.879],[-.8,.845,.859,1.057],[-.49,.788,.874,1.26],[-.24,.751,.899,1.371],[.11,.748,.912,1.414],[.587,.766,.925,1.396],[.886,.809,.933,1.329],[1.28,.874,.926,1.152],[1.678,.887,.926,.958]]
 const prow=cabin.map(([z,w,h,y])=>[[-w-.046,h,z],[-w+.027,y-(y-h)*.245,z],[-w*.792,y-(y-h)*.067,z],[0,y,z],[w*.792,y-(y-h)*.067,z],[w-.027,y-(y-h)*.245,z],[w+.046,h,z]])
 surface(glass,rings(prow,5),0x748aa1)
 const rr=cabin.slice(3,7).map(([z,w,h,y])=>[[-w+.01,y-.087,z],[-w*.82,y-.019,z],[0,y+.015,z],[w*.82,y-.019,z],[w-.01,y-.087,z]])
 surface(m,rings(rr,4))
 for(const side of [-1,1]){
  const P=(x,y,z)=>[side*x,y,z]
  const roof=cabin.map(([z,w,h,y])=>P(w-.024,y-(y-h)*.18+.02,z))
  lineShape(body,roof,.044,white,8)
  lineShape(dark,cabin.map(([z,w,h,y])=>P(w+.055,h+.012,z)),.025,0x151b21,6)
  lineShape(bright,cabin.map(([z,w,h,y])=>P(w+.068,h+.024,z)),.007,brushed,5)
  const flank=[P(.957,.825,-.81),P(.973,.902,-.37),P(.943,.961,.33),P(.958,.972,.968),P(.998,.929,1.57)]
  lineShape(body,flank,.062,white,6)
  dark.quad(P(.861,.907,.229),P(.849,.912,.317),P(.73,1.316,.346),P(.727,1.323,.234),0x1f252b)
  body.tri(P(.93,.923,.893),P(.945,.928,1.68),P(.769,1.285,.903),white)
  lineShape(dark,[P(.972,.811,-.8),P(.963,.536,-.828),P(.945,.278,-.75),P(.951,.25,.699),P(.992,.541,.838),P(.992,.826,.82)],.006,0x353537,4)
  dark.tube(...P(.967,.795,.49),...P(.984,.791,.754),.022,0x272b2f,.021,6)
  bright.tube(...P(.982,.8,.514),...P(.991,.8,.73),.012,brushed,.009)
  dark.tube(...P(.851,.943,-.638),...P(1.03,1.025,-.63),.042,0x1b2024,.034)
  body.ellipsoid(...P(1.102,1.052,-.643),.162,.076,.109,white,13,7)
  dark.ellipsoid(...P(1.107,1.042,-.596),.145,.061,.087,0x202328,12,6)
  bright.ellipsoid(...P(1.107,1.048,-.547),.12,.044,.045,0x7f97ab,12,5)
  emit.tube(...P(1.13,1.051,-.742),...P(1.25,1.052,-.7),.008,0xffefbb)
  lineShape(body,[P(.43,.629,-2.31),P(.48,.758,-1.92),P(.559,.824,-1.41),P(.615,.852,-1.02)],.016,white)
 }
 // Sculpted front fascia, split daytime running lamps, intake and splitter.
 body.box(0,.363,-2.338,1.52,.333,.15,white)
 dark.box(0,.306,-2.426,1.41,.232,.033,0x12171a)
 dark.box(0,.159,-2.328,1.89,.066,.211,0x192027)
 for(let j=-6;j<=6;j++)dark.box(j*.103,.297,-2.449,.015,.214,.026,0x393c3d)
 for(const s of [-1,1]){
  const P=(x,y,z)=>[s*x,y,z]
  const line=[P(.26,.563,-2.407),P(.59,.594,-2.376),P(.83,.649,-2.274),P(.967,.692,-2.089)]
  lineShape(dark,line,.062,0x141c22,8)
  lineShape(emit,line.map(([x,y,z])=>[x*1.024,y+.025,z-.04]),.018,0xe4faff,7)
  dark.box(s*.816,.333,-2.31,.217,.241,.16,0x14191d,.29*s)
  lineShape(emit,[P(.829,.601,-2.39),P(.849,.471,-2.412),P(.826,.376,-2.414)],.017,white)
 }
 // Floating tail bar, small boot lip, inset plate and fins.
 body.box(0,.611,2.259,1.603,.525,.135,white)
 dark.box(0,.706,2.329,1.58,.174,.065,0x111820)
 dark.box(0,.333,2.271,1.797,.312,.191,0x13181e)
 dark.box(0,.453,2.347,.636,.216,.046,0x20252b)
 k.get('plate').face(0,.376,2.375,.518,.151,0)
 k.get('plate').face(0,.238,-2.47,.471,.137,PI)
 body.box(0,.908,2.18,1.74,.047,.254,white)
 dark.box(0,.933,2.236,1.75,.026,.131,0x212831)
 for(const s of [-1,1]){
  const P=(x,y,z)=>[s*x,y,z],red=0xff2314
  let curve=[P(.0,.762,2.372),P(.48,.778,2.365),P(.753,.791,2.333),P(.933,.799,2.245),P(.981,.815,2.138)]
  lineShape(dark,curve,.067,0x111a22,9)
  let fire=curve.map(([x,y,z],i)=>[x*(1+max(i-1,0)*.013),y+.011,z+.061])
  lineShape(rear,fire,.017,0xff1b0e,7)
  lineShape(brake,[P(.392,.733,2.437),P(.65,.74,2.418),P(.858,.763,2.347)],.019,red,7)
  for(let j=0;j<4;j++)brake.tube(...P(.581+j*.065,.73,2.426-j*.012),...P(.62+j*.065,.793,2.414-j*.012),.009,0xff3a21,.009,4)
  dark.box(s*.887,.52,2.207,.135,.314,.055,0x1a1c20,-.43*s)
  rear.box(s*.76,.367,2.364,.197,.028,.017,0xc11810)
  for(let j=0;j<2;j++){
   const x=.593+j*.157
   bright.tube(...P(x,.241,2.31),...P(x, .247,2.397),.076,0xb7b8b8,.076,18,true)
   dark.tube(...P(x,.247,2.39),...P(x,.247,2.4),.06,0x161817,.06,16,true)
  }
  bright.tube(...P(0,.592,2.363),...P(.096,.63,2.363),.008,chrome,.012)
  bright.tube(...P(0,.623,2.363),...P(.065,.652,2.363),.007,chrome,.011)
 }
 for(let q=-2;q<=2;q++)dark.box(q*.174,.205,2.31,.029,.127,.183,0x25282b)
 brake.box(0,1.303,.937,.552,.036,.037,0xf82715)
}
export function garageMats(env){
 const m=env.mats,vc={vertexColors:true,side:T.DoubleSide}
 const auto=(metalness,roughness,intensity=1)=>new T.MeshStandardMaterial({...vc,roughness,metalness,envMapIntensity:intensity})
 const body=new T.MeshPhysicalMaterial({...vc,roughness:.245,metalness:.52,clearcoat:.87,clearcoatRoughness:.135,envMapIntensity:.355})
 const basic=()=>new T.MeshBasicMaterial({...vc,toneMapped:false})
 return {...m,trim:auto(.11,.62,.3),alloy:auto(.71,.29,1.03),autoGlass:auto(.86,.123,.38),body,shell:body,plate:new T.MeshLambertMaterial({...vc,map:plateTexture()}),running:basic(),rear:basic(),brake:basic()}
}
export class SportsCar{
 constructor(env){
  this.env=env;this.mats=garageMats(env)
  const k=new Kit(this.mats);carShell(k)
  const shell=k.make();shell.traverse(o=>{if(['body','autoGlass'].includes(o.name))smoothBody(o)})
  const root=this.root=new T.Group();this.shell=shell;root.add(shell)
  const wheel=wheelSet(this.mats),wheels=this.wheels=[]
  for(let s of [-1,1])for(let j of [-1,1]){
   const g=new T.Group(),rim=wheel.clone()
   rim.rotation.y=s>0?0:PI;g.add(rim)
   g.position.set(s*(j<0?.88:.902),.355,j===-1?-1.488:1.436)
   wheels.push({s,j,g,rim});root.add(g)
  }
  const under=new Kit(this.mats),shadow=under.get('shadow')
  shadow.flat(0,.055,0,3.28,6.39,0,0x140f10)
  shadow.flat(0,.036,0,2.65,5.66,0,0x080912)
  for(let s of [-1,1])for(let j of [-1.488,1.436])shadow.flat(s*.894,.039,j,.87,1.29,0,0x0a0805)
  root.add(under.make(null,false,false))
  this.lamps=new T.Group();root.add(this.lamps)
  this.rear=[];this.front=[];this.fire=[]
  for(let s of [-1,1]){
   const make=(x,y,z,size,color)=>{
    const obj=new T.Sprite(new T.SpriteMaterial({map:env.mats.glow.map,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
    obj.scale.setScalar(size);obj.position.set(x,y,z);this.lamps.add(obj);return obj
   }
   this.rear.push(make(s*.692,.765,2.468,1.15,0xff2514))
   this.front.push(make(s*.74,.59,-2.435,1.51,0xe0f5ff))
   this.fire.push(make(s*.685,.244,2.504,.8,0x51caff))
  }
  this.cockpit=new Cabin(env,this.mats)
  this.probe=new VehicleProbe(env,root,this.mats);env.cabin=this.cockpit.g
  this.cockpit.g.visible=false;env.camera.add(this.cockpit.g);env.scene.add(env.camera)
  this.color(0)
  env.scene.add(root)
  this.angle=0
 }
 color(id){this.paint=id;this.mats.body.color.setHex(FINISHES[this.service?2:id][1])}
 useSaloon(touring,service=false){
  this.service=!!(touring&&service)
  if(touring&&!this.sedan){
   this.sedan=new Saloon(this.mats,this.env)
   this.root.add(this.sedan.root)
  }
  this.touring=!!touring
  this.shell.visible=!touring
  if(this.sedan){
   this.sedan.root.visible=!!touring;this.sedan.close()
   this.sedan.sign.visible=this.service
  }
  for(const {s,j,g} of this.wheels){
   g.position.set(...(touring?[s*.812,.331,j<0?-1.453:1.399]:[s*(j<0?.88:.902),.355,j<0?-1.488:1.436]))
   g.scale.setScalar(touring?.93:1)
  }
  for(let i=0;i<2;i++){
   const s=i===0?-1:1
   this.rear[i].position.set(...(touring?[s*.587,.892,2.472]:[s*.692,.765,2.468]))
   this.front[i].position.set(...(touring?[s*.563,.629,-2.496]:[s*.74,.59,-2.435]))
  }
  this.color(this.paint)
 }
 update(p,dt,inside=false){
  const parked=p.parked,brake=!!p.braking,night=this.env.night
  this.root.position.set(p.x,p.y+.028,p.z)
  this.root.rotation.set(p.pitch||0,-p.h,p.bank||0,'YXZ')
  this.root.visible=!inside
  this.cockpit.update(p,this.game,inside)
  this.shell.rotation.z=(p.roll||0)
  this.shell.rotation.x=p.squat||0
  if(this.touring){
   this.sedan.root.rotation.copy(this.shell.rotation)
   this.sedan.update(p,dt,this.service)
  }
  this.angle-=p.speed*dt/(this.touring?.331:.357)
  for(const {s,j,g,rim} of this.wheels){g.rotation.y=j===-1?-(p.steer||0):0;rim.rotation.x=this.angle;rim.rotation.order='XYZ'}
  this.mats.brake.color.setScalar(brake?2.8:parked?.18:.58)
  this.mats.rear.color.setScalar(parked?.22:1.1+night*.64)
  this.mats.running.color.setScalar(parked?.35:1.36)
  for(const o of this.rear)o.material.opacity=parked?0:(brake?.91:.28)+night*.37
  for(const o of this.front)o.material.opacity=parked?0:night*.9+.068
  for(const o of this.fire){o.visible=!!p.boosting&&!this.touring;o.material.opacity=.88+sin(this.env.time*78)*.31}
 }
}
