import * as T from 'three'
import {Batch,col,white,tint,blend,lineShape} from './mesh.js'
import {random,choice,PI,TAU,sin,cos,atan2,hypot,clamp,abs,mix,damp,smooth,max,min,hash} from './math.js'

// Original articulated figures. A single contiguous sleeve blends across the
// elbow, the same garment can be worn on foot, on the pedals or on the ice.
const jackets=[0x345975,0x34565c,0xbc593e,0xb89476,0x3d5f4e,0x774734,0xf2e4d3,0x2a3958,0x972d36,0x244d5e,0xb7bcb2,0x375576,0xe6c390,0x726875,0xd2e5e6,0x59816d,0xbb865e,0xefece7,0x717c94]
const jeans=[0x272a31,0x2a3c53,0x314c67,0x45423d,0x514f51,0x272933,0x7f8076,0x2c3641,0x3e4450,0xa79884]
const skins=[0xcb916c,0xd5a080,0xe4a781,0xd99773,0xe9b38d,0xdba789,0xedb897]
const hair=[0x201f21,0x2b2021,0x272322,0x211e21,0x352824,0x1c1d1e]
const dark=0x161b23,cream=0xf8ebcf,sides=[-1,1]
const sideId=s=>s<0?'L':'R'
const A=.408,B=.405,shoulder=.425
const profiles=new Map()
function wardrobe(seed,hero){
 const r=random(hash(seed+13,507))
 const woman=!hero&&r()<.483,old=!hero&&r()<.153,build=hero?1:mix(.91,1.137,r())
 const arm=(woman?.179:.2)*build,waist=(woman?.144:.158)*build
 const outer=hero?0x214759:jackets[hash(seed*3,71)%jackets.length],shirt=hero?0xf3d9a9:choice([cream,dark,0xb6b6a5,0xe4ece9,0x404c5a],r)
 const legs=hero?0x293647:choice(jeans,r),skin=hero?0xd3976f:choice(skins,r)
 const haircut=old?choice([0x575658,0x6c6964,0x45403d],r):choice(hair,r),boots=hero?0xe1d9c6:choice([0x22292d,0xe0d7c7,0x5a4233,0xf1ece6,0x354457],r)
 const cap=hero?0xd84420:r()<.126?choice(jackets,r):0,style=hero?0:r()<.4?1:r()<.52?2:3
 const parcel=!hero&&r()<.32?choice([0xf2e9d4,0xb55737,0x31514d,0xd9b173,0x4b5365],r):0
 const pack=hero?0x96542a:!parcel&&r()<.21?choice([0x5b473e,0x232932,0x49544b],r):0
 const glasses=!hero&&!cap&&(old?r()<.63:r()<.24),hairStyle=woman?(r()<.33?2:r()<.5?1:3):(r()<.45?0:4)
 const height=hero?1:mix(woman?.89:.947,woman?.987:1.054,r())
 return {seed,hero,woman,old,arm,waist,outer,shirt,legs,skin,haircut,boots,cap,style,parcel,pack,glasses,hairStyle,height,build}
}
function rig(owner,p){
 const bones=[],offsets=[],lookup={}
 const bone=(name,parent,x,y,z)=>{
  const b=owner[name]=new T.Bone()
  b.name=name;b.position.set(x,y,z)
  const i=bones.length;bones.push(b);lookup[name]=i
  offsets.push(b.position.clone().add(parent?offsets[lookup[parent]]:new T.Vector3()))
  if(parent)owner[parent].add(b)
 }
 bone('hips',null,0,.91,0)
 bone('spine','hips',0,.068,0)
 bone('head','spine',0,.539,-.024)
 for(let s of sides){
  const key=sideId(s)
  bone('arm'+key,'spine',s*p.arm,shoulder,0)
  bone('fore'+key,'arm'+key,0,-.306,0)
  bone('hand'+key,'fore'+key,0,-.245,0)
  bone('thigh'+key,'hips',s*(p.woman?.092:.097),0,0)
  bone('shin'+key,'thigh'+key,0,-A,0)
  bone('foot'+key,'shin'+key,0,-B,0)
 }
 return {bones,offsets,lookup}
}

class Tailor extends Batch{
 constructor(body,p,hi){
  super()
  this.joints=body;this.preset=p;this.hi=hi
  this.ids=[];this.weights=[];this.N=hi?16:7
 }
 on(name,secondary,weight){
  this.idx=this.joints.lookup[name]
  this.v=this.joints.offsets[this.idx]
  this.other=this.joints.lookup[secondary]||0;this.weight=weight
  return this
 }
 vertex([x,y,z],n,c,u,v){
  const k=this.weight?this.weight(x,y,z):0
  this.ids.push(this.idx,this.other,0,0);this.weights.push(1-k,k,0,0)
  super.vertex([x+this.v.x,y+this.v.y,z+this.v.z],n,c,u,v)
 }
 // Each section is height, half-width, depth, centre z, ambient factor, x-origin.
 // With a squarish profile a jacket or sole keeps a sewn edge instead of tubing.
 cloth(rows,color,n=this.N,shape=1,adapt){
  const offset=this.p.length/3
  const chop=x=>Math.sign(x)*Math.pow(abs(x),shape)
  for(let i=0;i<rows.length;i++){
   const [y,w,d,z=0,s=1,x=0]=rows[i]
   for(let j=0;j<n;j++){
    const a=j*TAU/n,f=sin(a),h=-cos(a)
    const p=[x+w*chop(f),y,z+d*chop(h)]
    let base=tint(typeof color==='function'?color(i,j,f,h):color,s*(.942+.058*cos(a*2)))
    if(adapt)adapt(p,base,i,f,h)
    const k=offset+i*n+j,next=offset+i*n+(j+1)%n
    this.vertex(p,[f,0,h],base,j/n,i/(rows.length-1))
    if(i)this.index.push(k-n,k,next,next,next-n,k-n)
    if(!i&&j>1)this.index.push(offset,k-1,k)
    if(i===rows.length-1&&j>1)this.index.push(k-j,k,k-1)
   }
  }
 }
 finish(){
  const g=this.build()
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.ids,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.weights,4))
  g.computeVertexNormals()
  return g
 }
}

function head(m,p){
 const {cap,haircut,skin,woman,old,glasses,hairStyle}=p
 const high=m.hi,N=high?24:9
 m.on('head')
 const narrow=woman?.923:1
 const face=[
  [-.009,.031,.038,-.045,.664],[.006,.052,.073,-.029,.903],[.043,.078,.091,-.013,.97],
  [.079,.087,.099,-.004,.988],[.098,.088,.101,.001,.992],[.112,.088,.101,.006,.864],
  [.131,.089,.105,.003,1.03],[.174,.088,.103,.008,.992],[.202,.078,.086,.011,.881],
  [.227,.044,.058,.012,.77],[.232,.012,.022,.016,.682]
 ]
 // Shape the jaw and eye sockets without separate cheek primitives.
 m.cloth(high?face:[face[0],face[2],face[4],face[7],face[9]],skin,N,.956,(q,c,i,t,f)=>{
  q[0]*=narrow
  if(high&&i>=3&&i<=6&&f<-.35){
   const a=Math.exp(-((abs(t)-.371)**2)/.043)
   q[2]+=a*(i===5?.003:i===3?-.005:-.003)
  }
 })
 const lip=blend(skin,0x751f25,woman?.56:.47)
 if(high){
  m.cloth([[.054,.009,.007,-.104,.65],[.063,.016,.012,-.109,.86],[.071,.013,.013,-.111,1.06],[.093,.009,.009,-.099,1.09],[.129,.008,.006,-.096,.895]],skin,11)
  for(let s of sides){
   const x=s*.033*narrow
   m.ellipsoid(x,.104,-.092,.017,.0053,.0045,0xe5d0be,10,5,.271*s)
   m.ellipsoid(x,.104,-.0965,.0053,.0051,.003,0x30231f,8,4)
   m.ellipsoid(x+.001,.1054,-.099,.00141,.00143,.0006,0xf9e6ce,5,3)
   const line=(p1,p2,r,c)=>m.tube(...p1,...p2,r,c,r*.69,5)
   line([x-s*.016,.104,-.098],[x-s*.004,.109,-.098],.0018,haircut)
   line([x-s*.004,.109,-.098],[x+s*.021,.106,-.088],.0019,haircut)
   m.tube(x-s*.019,.122,-.102,x+s*.005,.128,-.096,.0037,haircut,.0042,5)
   m.tube(x+s*.005,.128,-.096,x+s*.023,.125,-.086,.0038,haircut,.0014,5)
   m.ellipsoid(s*.011,.061,-.112,.006,.003,.005,blend(skin,0x441819,.51),7,3)
   m.ellipsoid(s*.084*narrow,.082,.003,.0137,.028,.017,tint(skin,.88),9,6)
   m.ellipsoid(s*.092*narrow,.082,.003,.0067,.018,.012,tint(skin,.61),8,5)
   m.tube(0,.032,-.105,s*.021,.035,-.101,.0036,lip,.0015,6)
   m.tube(0,.035,-.106,s*.022,.035,-.101,.00185,blend(skin,0x521823,.665),.001,6)
   if(woman&&hairStyle===2)m.ellipsoid(s*.088,.059,.002,.004,.006,.005,0xc78a39,7,4)
   if(glasses){
    const lens=j=>[x+.03*cos(j*TAU/12),.103+.019*sin(j*TAU/12),-.107+.004*s*cos(j*TAU/12)]
    for(let j=0;j<12;j++)m.tube(...lens(j),...lens(j+1),.0019,dark,.0019,5)
    m.tube(s*.063,.108,-.103,s*.091,.099,.005,.002,dark,.003,5)
    m.tube(0,.107,-.113,s*.006,.107,-.107,.0019,dark,.002,4)
   }
  }
 }else{
  for(let s of sides)m.ellipsoid(s*.036,.107,-.094,.015,.004,.003,haircut,5,3)
  m.tube(-.016,.029,-.102,.016,.029,-.102,.002,lip,.003,4)
 }
 // Fitted scalp with a lower nape, temple and a swept fringe.
 const hairRows=[[.0,.092,.109,.013,.68],[.144,.099,.116,.013,.882],[.187,.097,.115,.014,1.041],[.219,.078,.097,.019,1.14],[.243,.047,.062,.014,.963],[.249,.01,.012,.013,.931]]
 m.cloth(hairRows,haircut,N,.94,(q,c,i,t,f)=>{
  q[0]*=narrow
  const edge=.063+(cap?.072:.103)*clamp(-f*1.14)**2.11+(hairStyle===4?.026*abs(t)*clamp(-f*2):0)
  if(i===0)q[1]=edge+.009*cos(t*9)+.011*t
  else if(i===1)q[1]=mix(edge,.197,.37)
  if(i<4&&i>0)q[0]-=.009*clamp(-f)
  if(f<-.29&&i<=2)q[2]-=cap?.003:.011
  if(cap){q[0]*=.936;q[2]*=.938;q[1]-=.018}
  if(!cap&&i>2&&hairStyle===4)q[1]+=.023
 })
 if(high&&!cap){
  for(let v=0;v<8;v++){
   const a=-.067+v*.017
   m.tube(a,.186,-.086+abs(a)*.304,a-.021,.177-.009*cos(1.39*v),-.105+.401*abs(a),.014,tint(haircut,1.1+.044*v),.003,7)
  }
  for(let s of sides)m.ellipsoid(s*.085*narrow,.131,-.026,.012,.044,.039,haircut,9,5)
 }
 if(woman){
  if(hairStyle===2){
   m.ellipsoid(0,.164,.118,.058,.057,.054,tint(haircut,1.133),N,7)
   m.tube(0,.136,.137,0,.167,.138,.047,0x9e5046,.038,8)
   m.cloth([[-.176,.031,.031,.192,.661],[-.117,.056,.05,.162,.926],[.017,.043,.036,.143,1.01],[.138,.029,.024,.137,.89]],haircut,10)
  }else{
   m.cloth([[hairStyle===1?-.104:.011,.092,.046,.104,.781],[.069,.101,.079,.068,.907],[.153,.093,.073,.051,1.098]],haircut,12)
   for(let s of sides)m.ellipsoid(s*.082,.083,.042,.033,.092,.066,haircut,9,5)
  }
 }
 if(cap){
  const cream=p.hero?0xffedc9:0xccccbb
  m.cloth([[.157,.101,.122,.009,.68],[.166,.104,.127,.009,.936],[.213,.095,.112,.011,1.13],[.248,.061,.075,.01,1.09],[.259,.023,.035,.014,1.187]],cap,N,.91)
  m.ellipsoid(0,.149,-.119,.096,.0084,.078,cap,N,5)
  if(high){
   m.ellipsoid(0,.264,.013,.01,.006,.011,tint(cap,.744),8,4)
   for(let s of sides){
    m.tube(s*.043,.165,.122,s*.016,.249,.086,.0019,tint(cap,.526),.0014,4)
    m.ellipsoid(s*.034,.209,.11,.0031,.003,.003,tint(cap,.29),7,4)
    m.tube(s*.008-.012,.19,-.115,s*.008+.003,.208,-.115,.0038,cream,.0038,6)
   }
   m.box(0,.161,.134,.058,.014,.006,dark)
   m.box(.021,.161,.138,.013,.014,.006,0xaf9869)
  }
 }
}


function backpack(m,p){
 const {pack:c,hero}=p
 const edge=tint(c,.481),thread=blend(c,0xfae0af,.283),strap=hero?0x50362a:tint(c,.41)
 const stud=hero?0xbba075:0x9e9c90
 m.cloth([[.025,.108,.049,.174,.46],[.041,.136,.071,.176,.864],[.122,.142,.078,.181,.958],[.267,.133,.084,.181,1],[.361,.132,.072,.172,1.136],[.403,.112,.065,.172,1],[.418,.091,.046,.169,.859]],c,hero?28:14,.48)
 if(m.hi){
  m.cloth([[.044,.122,.027,.251,.662],[.065,.125,.039,.251,.904],[.164,.115,.034,.254,.99],[.183,.104,.031,.252,.916]],tint(c,.836),12,.479)
  m.cloth([[.218,.119,.031,.244,.784],[.241,.134,.026,.247,1.03],[.361,.136,.06,.21,1.089],[.387,.128,.058,.191,1.01],[.409,.114,.058,.175,.929]],tint(c,1.143),hero?28:14,.512)
  if(hero){
   const seam=blend(thread,0xf8d5a1,.279),border=tint(c,.785)
   lineShape(m,[[-.125,.248,.263],[-.112,.226,.27],[-.094,.217,.272],[.094,.217,.272],[.112,.226,.27],[.125,.248,.263]],.0024,border,6)
   for(let i=-11;i<12;i++){
    const x=i*.00841
    m.box(x,.224,.274,.0044,.00132,.0015,seam)
    m.box(x,.153,.291,.0031,.0045,.002,stud,.029)
   }
   for(let s of sides){
    const x=.086*s
    lineShape(m,[[s*.128,.24,.252],[s*.134,.35,.231],[s*.119,.393,.213],[s*.094,.407,.207],[s*.046,.409,.204],[0,.409,.204]],.003,edge,6)
    lineShape(m,[[x,.291,.271],[s*.084,.354,.268],[s*.081,.385,.25],[s*.075,.406,.218],[s*.073,.413,.189],[s*.071,.421,.148]],.0094,strap,8)
    for(let n=0;n<11;n++)for(let k of sides)m.box(x+k*.008,.19+n*.0115,.2851,.00092,.005,.001,seam)
    m.tube(x,.197,.286,x,.183,.281,.009,strap,.008,7)
   }
  }else for(let v of [.218,.223])m.tube(-.097,v,.273,.097,v,.273,.0016,thread,.0016,4)
  m.tube(-.107,.152,.287,.107,.152,.287,.004,edge,.003,5)
  m.box(-.085,.14,.295,.009,.027,.008,stud)
  m.tube(-.051,.436,.147,.051,.436,.147,.009,strap,.009,7)
  for(let s of sides){
   const X=.086*s
   lineShape(m,[[s*.051,.436,.147],[s*.071,.421,.142],[s*.082,.39,.141]],.009,strap,6)
   m.box(X,.252,.271,.023,.153,.018,strap)
   m.box(X,.249,.282,.019,.141,.005,tint(strap,1.26))
   const loop=[[X-.014,.215,.29],[X+.014,.215,.29],[X+.014,.24,.29],[X-.014,.24,.29],[X-.014,.215,.29]]
   lineShape(m,loop,.0031,stud,6)
   for(let y of [.193,.251,.271])m.ellipsoid(X,y,.289,.0028,.0028,.003,y===.193?stud:dark,6,3)
   m.tube(s*.135,.067,.196,s*.135,.313,.196,.006,edge,.006,5)
   for(let z of [.16,.22])m.box(s*.145,.134,z,.012,.166,.017,strap)
  }
  m.box(0,.307,.273,.082,.042,.008,edge)
  if(hero){
   for(let s of sides)m.tube(s*.009-.01,.298,.279,s*.009+.007,.316,.279,.004,0xf4c16d,.004,6)
  }
 }else m.box(0,.277,.253,.232,.123,.031,tint(c,1.1))
 for(let s of sides){
  const path=[[s*.124,.257,.212],[s*.123,.442,.091],[s*.132,.493,.003],[s*.126,.451,-.108],[s*.104,.336,-.146],[s*.124,.155,-.108],[s*.153,.103,.035],[s*.143,.103,.183]]
  for(let j=1;j<path.length;j++)m.tube(...path[j-1],...path[j],.019,strap,.02,6)
  if(m.hi)m.box(s*.118,.233,-.135,.043,.029,.021,stud)
 }
}
function outfit(m,p){
 const {style,waist,woman,legs,arm,skin,outer,shirt,pack,hero,old}=p,hi=m.hi,N=m.N
 m.on('hips')
 m.cloth([[-.089,.132,.074,.023,.689],[-.049,waist+.029,.131,.011,.79],[.056,waist+.022,.116,.003,.93],[.083,waist+.018,.11,.0,.74]],legs,N,.897)
 m.on('spine','hips',(x,y)=>.49*smooth((.113-y)/.167))
 const collar=tint(outer,.615)
 const layers=[
  [-.037,waist+.016,.126,0,.56],[-.009,waist+.024,.129,.0,.779],[.018,waist+.016,.126,.0,.921],[.032,waist+.022,.136,.003,1.099],
  [.058,waist+.017,.134,.003,.975],[.097,waist+.009,.118,.002,.893],[.139,waist+.019,.124,.0,.977],
  [.198,waist+.012,.119,.0,1.041],[.294,arm-.018,.147,-.009,.979],[.345,arm-.006,.15,-.009,1.091],
  [.407,arm+.016,.126,.0,.984],[.442,arm+.013,.106,.0,1.09],[.473,arm-.013,.097,.0,1.081],
  [.5,.113,.099,-.009,.855],[.518,.07,.073,-.015,.55]
 ]
 const opened=style===0||style===2
 const clothes=hi?layers:layers.filter((v,i)=>[0,3,6,9,11,13,14].includes(i))
 m.cloth(clothes,(i,j,f,h)=>h<-.84&&abs(f)<.201&&opened?shirt:i===0?collar:outer,hi?24:9,.883,(q,c,i,t,f)=>{
  if(i>1&&i<clothes.length-3){
   let wave=sin(17*t+13*f+i*2.961)*.005
   q[2]+=f*wave;q[0]+=t*wave
   if(f>0&&p.pack)c.forEach((v,k)=>c[k]=v*(1-.32*f))
   if(abs(t)>.52)c.forEach((v,k)=>c[k]=v*(1-.27*abs(t)**4))
  }
  if(i===clothes.length-3)q[1]-=.021*t*t
 })
 m.on('spine')
 m.cloth([[.451,.068,.069,-.015,.644],[.489,.062,.055,-.011,.61],[.525,.054,.046,-.011,.738],[.599,.061,.059,-.019,.76]],skin,N)
 if(style===1){
  m.cloth([[.437,.096,.094,-.012,.743],[.467,.113,.1,-.012,1.099],[.478,.083,.069,-.019,.923],[.499,.078,.067,-.021,.841]],tint(outer,.721),N)
  m.ellipsoid(0,.414,.108,.147,.115,.091,tint(outer,.874),N,6)
 }else{
  m.cloth([[.452,.103,.088,-.006,.682],[.482,.101,.091,-.011,.836],[.498,.086,.081,-.015,1.12],[.512,.074,.073,-.017,.975]],style===3?collar:shirt,N)
 }
 if(hi){
  for(let s of sides){
   if(opened){
    const zip=clothes.map(([y,w,d,z],i)=>[s*(.033+.021*clamp(y/.49)),y,z-d-.0045])
    lineShape(m,zip,.0044,collar,5)
    lineShape(m,zip.map(([x,y,z])=>[x-s*.003,y,z-.003]),.0017,hero?0x9c917a:0x959391,4)
    m.quad([s*.038,.386,-.16],[s*.104,.443,-.101],[s*.093,.492,-.091],[s*.061,.492,-.107],tint(outer,.842))
   }
   if(style===1){
    m.tube(.027*s,.467,-.113,.038*s,.301,-.163,.003,cream,.002,5)
    m.tube(.038*s,.315,-.163,.038*s,.298,-.163,.0037,0x676a6b,.004,5)
   }
   if(style!==3){
    m.tube(.089*s,.081,-.117,s*.127,.167,-.096,.006,collar,.006,5)
    m.tube(.091*s,.082,-.123,s*.127,.166,-.1,.003,tint(outer,1.21),.003,4)
   }
  }
  if(style===3)for(let j=0;j<4;j++)m.ellipsoid(0,.111+j*.084,j<2?-.127:-.164,.0047,.0047,.0047,cream,7,4)
  if(hero){
   m.box(.075,.372,-.16,.029,.021,.005,0xcba35b)
   m.box(.075,.373,-.164,.024,.006,.003,0x9e4328)
  }
 }
 if(p.seed===787&&hi){
  const hide=0x874e2f,welt=0x623922,thread=0xd7ad74
  m.cloth([[-.094,.162,.03,-.117,.59],[-.056,.183,.034,-.126,.87],[.087,.162,.029,-.137,.844],[.187,.119,.032,-.15,.952],[.262,.102,.034,-.16,1],[.357,.094,.031,-.151,1.07]],hide,18,.562)
  for(const s of sides){
   lineShape(m,[[s*.076,.338,-.178],[s*.121,.438,-.124],[s*.124,.501,-.061],[s*.124,.501,.08],[s*.104,.251,.164]],.012,welt,6)
   m.ellipsoid(s*.067,.328,-.183,.007,.007,.007,thread,8,5)
  }
  m.box(0,.186,-.182,.134,.087,.014,0x703e25)
  m.box(0,.225,-.19,.128,.004,.004,thread)
  m.box(.032,.263,-.197,.063,.023,.005,welt)
  m.box(.032,.263,-.201,.041,.005,.003,thread)
 }
 if(pack)backpack(m,p)
}
function arms(m,p,s){
 const {hero,skin,outer,woman,parcel,style}=p,key=sideId(s),h=m.hi,r=(woman?.818:.923)*p.build
 const R=h?14:7
 m.on('arm'+key,'fore'+key,(x,y,z)=>smooth((-y-.224)/.163))
 const bands=[
  [-.547,.045,.048,0,.718],[-.502,.047,.05,.0,.832],[-.495,.056,.059,.0,.991],[-.473,.061,.062,.0,1.131],
  [-.408,.066,.068,-.004,.957],[-.351,.068,.071,.0,.932],[-.312,.068,.072,.002,.782],
  [-.292,.074,.076,-.002,1.051],[-.265,.067,.073,-.005,.898],[-.186,.077,.08,.002,.997],
  [-.123,.081,.084,.0,.98],[-.08,.08,.088,.0,1.08],[-.057,.079,.094,.0,.994],
  [-.028,.083,.094,.0,.966],[.014,.068,.078,.0,1.079],[.029,.036,.049,.0,1.04],[.032,.007,.011,0,.998]
 ]
 const sleeves=h?bands:bands.filter((v,i)=>[0,2,5,7,9,12,14,15].includes(i))
 m.cloth(sleeves.map(([y,w,d,...a])=>[y,w*r,d*r,...a]),(i,j,f)=>tint(outer,i<=1?.681:f*s<-.5?.711:1),R,.978,(v,c,i,f,u)=>{
  if(i>2&&i<sleeves.length-2){
   v[1]+=f*.01*sin(u*2.78+i*1.13)
   v[0]+=.004*sin(u*3.41+i)*s
  }
 })
 if(h){
  if(hero){
   for(let [y,c,len] of [[-.132,0xf6e6bf,.021],[-.149,0xcf4c2b,.013]]){
    m.cloth([[y,.083,.086],[y+len,.087,.089]],c,R)
   }
   if(s>0)m.ellipsoid(s*.082,-.197,0,.008,.027,.026,0xebcd92,8,6)
  }
  if(style===3||hero){
   m.tube(0,-.539,0,0,-.515,0,.05,0x191e26,.049,11)
   if(s<0){
    m.tube(-.047,-.525,0,-.059,-.525,0,.024,0x9d9d96,.023,10,true)
    m.tube(-.058,-.525,0,-.061,-.525,0,.019,0x354248,.019,11,true)
   }
  }
 }
 m.on('hand'+key)
 if(h){
  m.cloth([[-.112,.019,.039,-.012,.944],[-.083,.029,.042,-.007,.998],[-.062,.026,.039,0,1.02],[-.016,.025,.029,0,1.008],[.017,.034,.037,0,.631]],skin,10,.831)
  m.tube(-s*.019,-.043,-.028,-s*.039,-.093,-.047,.016,tint(skin,.94),.012,7,true)
  for(let k=0;k<4;k++){
   const z=-.041+k*.019,y=-.145+.006*abs(k-1)
   m.tube(0,-.084,z,-s*.008,y,z,.012,tint(skin,.979),.009,7)
   m.tube(-s*.008,y,z,-s*.031,y-.012,z-.004,.01,tint(skin,.856),.008,6,true)
  }
 }else m.ellipsoid(0,-.066,0,.037,.077,.05,skin,7,4)
 if(h&&p.seed===787&&s===1){
  m.tube(.011,-.072,-.097,.011,-.072,.034,.011,0x864824,.017,11,true)
  m.ellipsoid(.011,-.072,-.086,.022,.023,.027,0x5b301e,10,5)
  m.tube(.011,-.072,.024,.011,-.072,.052,.018,0xc49953,.024,12,true)
 }
 if(parcel&&s>0){
  for(let v of sides){
   m.tube(-.026,-.101,.0,.047,-.264,v*.107,.006,dark,.005,5)
   m.tube(-.024,-.11,.0,-.067,-.265,v*.107,.005,dark,.005,5)
  }
  m.box(-.009,-.413,0,.145,.325,.302,parcel,0,tint(parcel,.81))
  m.face(.066,-.522,0,.237,.222,-PI/2,tint(parcel,.853))
  m.face(.069,-.433,0,.117,.014,-PI/2,cream)
  m.face(.069,-.458,0,.073,.006,-PI/2,cream)
 }
}


function legs(m,p,s){
 const key=sideId(s),{legs,woman,boots,hero}=p,h=m.hi,R=h?14:7
 m.on('thigh'+key,'shin'+key,(x,y,z)=>smooth((-y-.336)/.157))
 const scale=(woman?.892:1)*p.build
 const rows=[
  [-.749,.055,.059,0,.656],[-.706,.059,.063,.001,.717],[-.697,.067,.068,-.001,1.222],
  [-.66,.063,.066,.006,.911],[-.556,.069,.076,.013,1.019],[-.491,.075,.079,.01,.97],
  [-.457,.07,.079,-.001,.808],[-.432,.073,.081,-.004,1.14],[-.416,.072,.083,-.004,.921],
  [-.39,.073,.085,-.004,1.167],[-.368,.07,.084,-.006,.877],[-.319,.079,.094,-.006,1.003],
  [-.205,.089,.103,-.003,1.139],[-.086,.096,.114,.014,.952],[.011,.095,.106,.013,.89],[.049,.079,.093,.006,.771]
 ]
 const sections=h?rows:rows.filter((v,i)=>[0,2,5,8,11,13,15].includes(i))
 m.cloth(sections.map(([y,w,d,...a])=>[y,w*scale,d*scale,...a]),(i,j,f,d)=>tint(legs,s*f<-.44?.65:1),R,.95,(q,c,i,f,u)=>{
  q[1]+=.012*cos(1.842*i+u*4.62)*f
  if(i>1&&i<sections.length-2)q[0]+=.0041*sin(i*.841+u*2.72)*s
 })
 if(h){
  m.tube(s*.093,-.118,-.023,s*.076,-.306,-.011,.0021,tint(legs,1.39),.002,4)
  m.tube(s*.075,-.465,.007,s*.061,-.697,.007,.002,tint(legs,1.39),.002,4)
  if(hero)m.box(.092*s,-.191,.009,.009,.142,.117,tint(legs,.796))
 }
 m.on('foot'+key)
 if(h){
  m.cloth([[-.099,.052,.128,-.063,.58],[-.092,.058,.135,-.064,.832],[-.079,.061,.141,-.061,1.053]],0x1b2126,15,.699)
  m.cloth([[-.083,.061,.143,-.06,.83],[-.064,.062,.145,-.06,.95],[-.057,.06,.142,-.061,1.02]],0xe0d8c8,15,.719)
  m.cloth([[-.058,.058,.14,-.062,.829],[-.044,.057,.139,-.059,.948],[-.026,.055,.112,-.038,1.096],[.019,.052,.082,-.014,1.107],[.061,.046,.056,.002,.979],[.084,.042,.049,.011,.72]],boots,16,.768)
  const icon=hero?0xc74a29:tint(boots,.61)
  m.box(0,-.008,.067,.069,.056,.028,icon)
  for(let k=0;k<4;k++)m.tube(-.031,.028-.013*k,-.092-.015*k,.031,.028-.013*k,-.092-.015*k,.003,0xf6ede3,.003,5)
  for(let j of [-1,1])m.tube(j*.058,-.048,-.073,j*.057,-.015,-.015,.009,icon,.007,6)
 }else{
  m.ellipsoid(0,-.023,-.054,.068,.074,.143,boots,7,5)
 }
}
function outfitGeometry(rig,p,hi){
 const id=p.hero?'hero:'+p.seed+':'+Number(hi)+':'+p.pack:p.seed*4+Number(hi)*2
 let g=profiles.get(id)
 if(g)return g
 const m=new Tailor(rig,p,hi)
 outfit(m,p)
 for(const s of sides){arms(m,p,s);legs(m,p,s)}
 head(m,p)
 g=m.finish()
 profiles.set(id,g)
 return g
}

const acos=t=>Math.acos(clamp(t,-1,1))
export function reach(x,y){
 const d=clamp(hypot(x,y),.036,A+B-.0002)
 const knee=-acos((d*d-A*A-B*B)/(2*A*B))
 return [atan2(x,y)+acos((A*A+d*d-B*B)/(2*A*d)),knee]
}
const mod=x=>x-Math.floor(x)
// The support part of each stride moves backwards by the distance travelled.
// The free leg swings clear, heel first, with a shorter contact phase at speed.
function pivot(pitch){
 const z=pitch>0?.061:-.186
 return [-.099*sin(pitch)+z*(cos(pitch)-1),.099*cos(pitch)+z*sin(pitch)+.003]
}
function stride(u,stance,width,run){
 const t=u<stance?u/stance:(u-stance)/(1-stance)
 if(u<stance){
  const push=smooth((t-.699)/.301),heel=smooth((.167-t)/.167)
  const angle=.158*heel-(.508+.26*run)*push
  const [roll,height]=pivot(angle)
  return [width*(.5-t)+roll,height,angle]
 }
 const free=sin(t*PI)
 const x=-width*.5*cos(t*PI)-(.081+.16*run)*sin(t*TAU)
 const lift=(.115+.348*run)*free**1.51*(1.04+.51*cos(t*PI))
 const freeAngle=-(.508+.26*run)*cos(t*PI)-.333*free*run-(.35+.26*run)*t
 const [roll,height]=pivot(freeAngle)
 return [x+roll*(1-free),height+lift,freeAngle]
}
export class Human{
 constructor(material,seed=1,hero=false,riding=false){
  this.seed=seed;this.hero=hero
  const p=this.p=wardrobe(seed,hero)
  if(!hero&&seed===787)Object.assign(p,{parcel:0,height:.96,old:true,woman:false,cap:0,glasses:true,style:3,pack:0,outer:0x284760,haircut:0x605855,hairStyle:0,arm:.2,waist:.156})
  if(riding){p.parcel=0;p.height=1;if(hero)p.pack=0}
  const r=this.rig=rig(this,p)
  this.mesh=new T.SkinnedMesh(outfitGeometry(r,p,hero),material)
  this.hi=hero
  this.mesh.add(this.hips);this.mesh.castShadow=true;this.mesh.receiveShadow=true
  this.mesh.bind(new T.Skeleton(r.bones))
  this.mesh.scale.setScalar(p.height)
  this.mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.927,0),1.33)
  this.phase=(seed*1.628)%TAU
  this.walk=0;this.run=0;this.cycle=0;this.t=0
 }
 packColor(color){
  if(!this.hero||color===this.p.pack)return
  this.p.pack=color
  this.mesh.geometry=outfitGeometry(this.rig,this.p,this.hi)
 }
 detail(close){
  if(close!==this.hi){
   this.hi=close;this.mesh.geometry=outfitGeometry(this.rig,this.p,close)
  }
 }
 seatBlades(surfaceY){
  const mesh=this.mesh
  mesh.position.y=0
  let lowest=Infinity
  for(const node of [this.footL,this.footR]){
   node.updateWorldMatrix(true,false)
   const t=node.matrixWorld.elements
   for(const z of [-.2285,.1145])lowest=min(lowest,t[13]-.1855*t[5]+z*t[9])
  }
  mesh.position.y=(surfaceY-lowest)/max(.6,mesh.parent?.matrixWorld.elements[5]??1)
 }
 // A brief gather, knee extension and wrist follow-through. The palm
 // position is also the launch reference for the independent rigid ball.
 shotPose(t,load,lift,flick,recover,dribble){
  const curl=load*(1-lift),jump=Math.max(0,lift)
  const bend=.13+curl*.56+.08*dribble
  const reach=1-recover
  this.hips.position.set(0,.911-.813*(1-cos(bend)),.055*curl)
  this.spine.rotation.x=-.04-.143*curl+.086*lift
  this.spine.rotation.y=.067*reach
  this.head.rotation.x=.214+.144*curl-.077*lift
  this.head.rotation.y=-.063*reach
  for(let s of [-1,1]){
   const side=s>0?'R':'L',right=s>0
   const leg=this['thigh'+side],upper=this['arm'+side]
   leg.rotation.set(bend+.043*s,-s*.055,.134*s,'YXZ')
   this['shin'+side].rotation.x=-2*bend
   this['foot'+side].rotation.x=bend-.05*s-.296*jump
   const down=right?.565+.34*dribble:.019
   const gather=.785
   const follow=right?2.38:2.169
   const extending=clamp(lift+(1-lift)*flick)
   const ang=mix(mix(down,gather,load),follow,extending)
   const bent=mix(mix(right?.472+.239*dribble:.16,1.29,load),right?.075:.132,extending)
   const spread=mix(right?.293:-.196,right?-.276:.087,clamp(load+lift))
   upper.rotation.set(ang,0,spread,'XZY')
   this['fore'+side].rotation.x=bent
   this['hand'+side].rotation.x=right?-.217+.716*curl-1.09*flick:-.21
   this['hand'+side].rotation.z=right?.11:-.229
  }
 }
 animate(dt,speed=0,mode='walk',time=0,extra=0){
  const p=this.p,skate=mode==='skate',bike=mode==='bike',flight=mode==='fly',jump=mode==='jump'
  const v=abs(speed)/p.height,go=clamp(v*1.61)
  const run=this.run=damp(this.run,smooth((v-1.6)/2.13),13,dt)
  const a=this.walk=damp(this.walk,go,17,dt)
  const strideLength=mix(.693+min(v,2.52)*.496,1.056+min(v,6.4)*.352,run)
  const stance=mix(.615,.296,run)
  const width=min(strideLength*stance,.964)
  const step=skate?2.61+abs(speed)*.47:bike?clamp(abs(speed)*.917,0,11.2):(TAU*v/strideLength)
  this.phase=(this.phase+dt*step*Math.sign(speed)+TAU)%TAU
  const ph=this.phase,progress=ph/TAU,hip=this.hips
  const float=sin(time*2.3+this.seed)
  const phase=ph-stance*PI
  const swing=sin(phase)
  const shift=cos(phase)
  hip.position.y=.904+float*.002
  hip.position.x=.014*sin(time*1.05+this.seed)*(1-a)
  hip.position.z=bike?.077:0
  hip.rotation.z=0;hip.rotation.y=0
  this.spine.rotation.y=0;this.spine.rotation.z=0
  this.spine.rotation.x=bike?-.502:flight?.206:jump?-.18:-.039-run*.219-a*.029-(p.old?.087:0)
  this.head.rotation.x=bike?.41:flight?-.139:.045+a*.012*cos(phase*2)+run*.17
  this.head.rotation.y=extra+.117*sin(time*.831+this.seed*.13)*(1-a)
  if(skate){
   hip.position.y=.894-a*.134+.042*a*cos(2*ph)
   hip.position.x=.101*a*sin(ph)
   hip.rotation.z=sin(ph)*.129*a;hip.rotation.y=a*.192*cos(ph)
   this.spine.rotation.x=-.268-.417*a
   this.spine.rotation.y=-hip.rotation.y*1.436
   this.head.rotation.x=.243+a*.298
  }else if(bike){hip.position.y=.983+.006*sin(2*ph)}
  else if(flight)hip.position.y=.746
  else if(jump)hip.position.y=.923
  else{
   const walkY=.856+.034*cos(phase*2),runY=.808-.055*cos(phase*2)
   hip.position.y=mix(hip.position.y,mix(walkY,runY,run),a)
   hip.position.x-=shift*.024*a
   hip.rotation.z=shift*a*.034
   hip.rotation.y=swing*a*(.124+.067*run)
   this.spine.rotation.z=-hip.rotation.z*1.362
   this.spine.rotation.y=-hip.rotation.y*1.892
   this.head.rotation.y+=hip.rotation.y*.77
  }
  for(let i=0;i<2;i++){
   const s=i?'R':'L',side=i?1:-1,q=ph+i*PI
   const rightBag=!!p.parcel&&i
   let arm=side*-swing*a*(.359+.452*run)-.118,fore=.235+.131*a+run*1.024
   let spread=side*(.114+.055*run),out=.018
   let thigh=0,knee=0,heel=0,twist=0
   if(jump){thigh=i?.909:.107;knee=i?-.94:-1.12;arm=i?-.963:.902;fore=.659;heel=.18}
   else if(bike){
    const forward=.077+.095+.167*sin(q)-.063,drop=hip.position.y-(.336+.167*cos(q)+.118)
    ;[thigh,knee]=reach(forward,drop)
    heel=-thigh-knee-.071
    arm=1.099;fore=.54;spread=side*.181;out=.052
   }else if(flight){thigh=1.37;heel=-.43;knee=-.95;arm=2.51;fore=.44;spread=side*.48}
   else if(skate){
    const kick=max(0,-sin(q))*a
    knee=-.452-a*.516+.432*kick
    thigh=.269+.273*a-.679*kick
    heel=-thigh-knee-.19*kick
    arm=.437+.536*cos(q)*a;fore=.49+.33*a;out=.071+kick*.46
    spread=side*(.388+.51*kick)
   }else{
    const [front,up,pitch]=stride(mod(progress+i*.5),stance,width,run,a)
    const rest=side*(.031+(.021*(this.seed%3)))
    const forward=mix(rest,front,a)-side*.088*sin(hip.rotation.y)
    const drop=hip.position.y+side*.093*sin(hip.rotation.z)-mix(.096,up,a)
    ;[thigh,knee]=reach(forward,drop)
    heel=-thigh-knee+a*pitch
    twist=-hip.rotation.y*.793-side*(1-a)*.126
    out=.035*(1-a)-a*.026
    if(rightBag){arm=arm*.217-.081;fore=.173;spread=.161}
   }
   const upper=this['arm'+s],leg=this['thigh'+s]
   leg.rotation.set(thigh,twist,side*out,'YXZ')
   this['shin'+s].rotation.x=knee;this['foot'+s].rotation.x=heel
   upper.rotation.set(arm,0,spread,'XZY')
   this['fore'+s].rotation.x=fore
   this['hand'+s].rotation.x=rightBag?-(arm+fore+this.spine.rotation.x):bike?-.411:flight?.51:-.087
   this['hand'+s].rotation.z=rightBag?-spread:0
  }
 }
}

