import * as T from 'three'
import {PI,TAU,cos,sin,abs,clamp,smooth,wrap,damp} from './math.js'
import {Kit,tex,canvas,lineShape} from './mesh.js'
import {Human} from './human.js'

// Original 8.6 m low-entry coach. The paint, two door positions and saddle
// upholstery follow the operator's launch photographs. Dimensions are estimated.
const jade=0xb3e373,mint=0x98d975,ink=0x171e22,soft=0x30363b,rubber=0x1b1f24,trim=0xababaa,ivory=0xe6e1d5
const floor=.434,doorCenters=[-3.426,.51]
const font=' "PingFang SC","Microsoft Yahei",sans-serif'
const signage=(m,lit=false)=>new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:m,vertexColors:true,side:T.FrontSide,toneMapped:!lit,alphaTest:.45})
function livery(city=false){
 const map=tex(canvas(1024,1024,c=>{
  const text=(s,x,y,color,size,w)=>{
   c.textAlign='center';c.fillStyle=color;c.textBaseline='middle'
   c.font='800 '+size+'px'+font;c.fillText(s,x,y,w)
  }
  c.fillStyle='#e2efe9';c.fillRect(0,0,1024,256)
  c.fillStyle='#fdf6d1';c.fillRect(0,0,1024,125)
  text(city?'2 路':'503 路',122,64,'#b8272a',72,216)
  text(city?'辛集高铁站   ⇌   范家庄':'辛集高铁站   ⇌   深泽汽车站',629,65,'#b42e28',58,750)
  c.fillStyle='#287965';c.fillRect(16,152,993,6)
  ;(city?['高铁站','辛集中学','火车站','信誉楼','润泽湖','市政府','皮革城','澳森','范家庄']:['高铁站','辛集中学','辛中公园','皮革城 · 万达','新垒头','马兰','位伯','小章村','深泽']).forEach((s,i)=>{
   const x=(city?[60,184,311,421,533,642,757,859,958]:[60,174,296,449,586,678,764,857,959])[i]
   c.fillStyle='#fefefe';c.beginPath();c.arc(x,156,10,0,TAU);c.fill()
   c.strokeStyle='#287965';c.lineWidth=4;c.stroke()
   text(s,x,207,'#18483e',24,169)
  })
  c.fillStyle='#11472e';c.fillRect(0,256,512,192);c.fillStyle='#4aa352';c.fillRect(6,262,500,180)
  text(city?'冀 A·XJ002':'冀 A·XJ503',256,353,'#0e271d',86,458)
  text('辛 集 公 交',768,321,'#244a33',84,470)
  text('X I N J I   T R A N S I T',768,400,'#244a33',39,469)
  text('辛 集 公 交',250,532,'#ffcf6e',75,474)
  text('请 拉 好 扶 手',769,532,'#9e2a27',70,464)
  c.fillStyle='#131a1a';c.fillRect(0,630,1024,196)
  text(city?'2':'503',138,737,'#ffac42',145,244)
  text(city?'高铁站   ⇌   范家庄':'高铁站   ⇌   深泽',636,734,'#f1a84f',96,706)
  text('上  车',128,924,'#de3f34',81,213)
  text('下  车',384,924,'#bd211a',81,213)
  text('安 全 出 口',768,925,'#b42d21',68,444)
 }))
 return signage(map)
}
const badge=(x,y,w,h)=>[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024]
function shell(k){
 const b=k.get(),d=k.get('detail'),l=k.get('light'),m=k.get('metal'),a=k.get('badge'),w=k.get('window')
 b.box(0,.312,0,2.11,.185,8.272,ink)
 b.box(0,.387,0,2.437,.092,8.4,0x545357)
 b.box(0,2.949,0,2.323,.142,8.364,ivory)
 b.box(0,3.037,.518,1.872,.132,5.157,0xc2c7ba)
 b.box(0,3.1,.51,1.816,.037,5.063,0xe2e4d8)
 for(const z of [-1.38,2.3])for(const x of [-.461,.461]){
  b.pole(x,3.105,z,.37,.04,0x9ea599,.361,32)
  b.disc(x,3.146,z,.313,.313,0x3f4949,30)
  for(let i=-4;i<=4;i++)d.box(x,3.153,z+i*.059,.593-abs(i)*.054,.015,.012,trim)
 }
 for(const s of [-1,1]){
  const x=1.194*s
  b.box(x,2.887,0,.086,.169,8.296,jade)
  b.box(x,2.703,0,.085,.215,8.316,ink)
  b.box(x,2.56,0,.088,.064,8.307,soft)
  b.box(x,2.95,0,.1,.066,8.264,ivory)
  b.box(x,1.496,4.107,.093,2.565,.131,jade)
  b.box(x,1.536,-4.112,.094,2.39,.084,ink)
  const hole=z=>s===1&&doorCenters.some(door=>abs(z-door)<.575)
  const dividers=s===1?[-4.066,-2.796,-1.516,-.12,1.136,2.66,4.051]:[-4.066,-2.635,-1.462,-.18,1.23,2.665,4.051]
  for(let i=1;i<dividers.length;i++){
   const z=(dividers[i]+dividers[i-1])/2,len=dividers[i]-dividers[i-1]
   if(hole(z))continue
   b.box(x,.787,z,.083,1.064,len,jade)
   b.box(x,1.315,z,.088,.108,len,ink)
   b.box(x,1.348,z,.097,.027,len,soft)
   b.box(s*1.142,.997,z,.024,.689,len,ivory)
   b.box(s*1.128,.546,z,.041,.184,len,0x93928d)
   b.box(s*1.146,1.314,z,.06,.066,len,trim)
   w.face(s*1.188,1.36,z,len,1.194,-s*PI/2,0x648490)
   b.box(x,2.391,z,.076,.031,len,ink)
   if(i%2===0)d.box(x,2.469,z,.06,.179,.019,soft)
   m.tube(s*1.094,1.397,z-len*.5,s*1.094,1.397,z+len*.5,.016,trim,.016,7)
   if(i%2===1){
    d.box(s*1.103,1.484,z-len*.5+.089,.028,.168,.061,0xba3223)
    d.box(s*1.09,1.571,z-len*.5+.089,.033,.039,.125,0xdd3f2f)
   }
   b.box(s*1.239,.351,z,.021,.037,len,mint)
   for(const r of [0,.135])b.box(s*1.238,.924+r,z-len*.5+.226,.012,.016,.138,0x96af79)
  }
  for(const z of dividers){
   b.box(x,1.925,z,.082,1.313,.083,ink)
   b.box(s*1.132,1.928,z,.057,1.342,.067,ivory)
  }
  for(const z of [-2.228,2.444]){
   // Black arch and thin body-coloured lip just beyond the side wall.
   for(let i=0;i<20;i++){
    const pt=(n,r)=>[s*1.244,.462+r*sin(n*PI/20),z+r*cos(n*PI/20)]
    d.quad(pt(i,.001),pt(i+1,.001),pt(i+1,.518),pt(i,.518),ink)
    d.tube(...pt(i,.524),...pt(i+1,.524),.018,0x779864)
   }
   d.box(s*1.244,.339,z,.01,.239,1.044,rubber)
   b.box(s*1.009, .708,z,.33,.547,1.023,0x888985)
   b.box(s*.958, .964,z,.427,.059,1.029,0xafa99c)
  }
  for(const z of [3.76,-1.344]){
   b.box(s*1.247,.686,z,.013,.099,.182,0x73726b)
   l.box(s*1.257,.686,z,.015,.046,.138,0xffb129)
  }
  for(let i=0;i<9;i++)b.box(s*1.239,.51+i*.049,3.43,.01,.024,.701,0x5a7547)
  for(const z of [3.36,-3.32]){
   if(s===1&&z<0)continue
   a.face(s*1.246,.983,z,.623,.215,-s*PI/2,0xffffff,badge(512,256,512,192))
  }
  a.face(s*1.247,.556,s<0?.12:-1.184,s<0?3.322:1.953,s<0?.683:.471,-s*PI/2,0xffffff,badge(0,0,1024,256))
  const arm=[[s*1.15,2.526,-4.09],[s*1.409,2.492,-4.351],[s*1.507,2.421,-4.595],[s*1.496,2.141,-4.608]]
  lineShape(b,arm,.043,soft,9)
  b.box(s*1.49,2.013,-4.576,.227,.438,.097,ink,-s*.31)
  k.get('glass').box(s*1.47,2.019,-4.528,.202,.381,.021,0x79949c,-s*.31)
  b.box(s*1.426,1.703,-4.567,.174,.126,.086,soft,-s*.29)
 }
 for(const s of [-1,1]){
  const rear=s>0,z=s*4.234,plate=rear?.582:.434
  b.box(0,.749,z,2.274,.951,.127,jade)
  b.box(0,1.01,z,2.276,.39,.134,rear?jade:ink)
  b.box(0,2.682,z,2.252,.383,.147,ink)
  b.box(0,2.896,z,2.139,.095,.111,ivory)
  for(const j of [-1,1]){
   b.box(j*1.146,1.616,s*4.153,.161,2.58,.162,rear?jade:ink,-s*j*.733)
   b.box(j*1.154,.589,s*4.151,.154,.67,.157,jade,-s*j*.733)
   b.box(j*.951,.728,s*4.297,.31,rear?.661:.211,.073,soft)
   const lamps=k.get(rear?'brakes':'on')
   for(let i=0;i<2;i++)lamps.tube(j*(rear?.956:.924+i*.102),rear?.617+i*.16:.737,s*4.321,j*(rear?.956:.924+i*.102),rear?.617+i*.16:.737,s*4.354,rear?.072:.04,rear?0xf53616:0xfff6dd,rear?.072:.04,15,true)
   lamps.box(j*.951,rear?.957:.81,s*4.342,.249,.024,.027,rear?0xef1217:0xf8f2e1)
   l.box(j*.951,rear?1.012:.658,s*4.342,.177,.031,.02,0xff982c)
   if(!rear){
    b.tube(.865*j,1.228,-4.331,j*.011,1.283,-4.336,.016,ink)
    b.tube(.826*j,1.164,-4.325,j*.577,1.263,-4.326,.017,soft)
   }
  }
  for(let i=0;i<4;i++)b.box(0,(rear?.815:.619)+.046*i,s*4.303,1.383,.023,.023,0x44504a)
  b.box(0,plate,s*4.308,.569,.207,.042,ink)
  a.face(0,plate-.086,s*4.337,.527,.175,rear?0:PI,0xffffff,badge(0,256,512,192))
  k.get('led').face(0,2.526,s*4.318,1.672,.293,rear?0:PI,0xffffff,badge(0,630,1024,196))
  w.face(0,1.177,s*4.238,2.207,1.344,rear?0:PI,0x819599)
  if(rear){
   b.box(0,1.211,z,2.283,.149,.107,ink)
   k.get('brakes').box(0,2.867,4.307,.735,.037,.024,0xff221a)
  }
 }
 k.get('shadow').flat(0,.029,0,4.09,11.66,0,0x070c11)
 k.get('shadow').flat(0,.031,0,3.96,10.44,0,0x080e14)
}

// The rise of the rear aisle is modelled separately from the two seat
// platforms. Both doorways have clear floor all the way to the kerb.
function saloon(k){
 const d=k.get('interior'),st=k.get('leather'),b=k.get(),m=k.get('metal'),a=k.get('badge'),l=k.get('light')
 const pipe=(x,y,z,u,v,w,r=.017,c=0xc4c2b9)=>m.tube(x,y,z,u,v,w,r,c,r,10,true)
 d.box(0,.428,0,2.342,.049,8.39,0x888782)
 d.box(0,.457,-.795,.812,.008,6.57,0x65676c)
 for(const z of [-1.59,.061,1.231,3.546])d.box(0,.465,z,.785,.006,.014,0xa49f96)
 for(let i=0;i<3;i++){
  const h=.622+i*.157,edge=1.316+.371*i
  d.box(0,(h+floor)/2,(4.176+edge)/2,2.309,h-floor,4.176-edge,0x53555a)
  d.box(0,h,(4.176+edge)/2,2.307,.018,4.176-edge,0x737378)
  d.box(0,h,edge,.874,.033,.038,0xebcf72)
 }
 d.box(0,2.831,0,2.351,.087,8.356,ivory)
 for(const s of [-1,1]){
  const x=s*.724
  d.box(x,2.709,0,.84,.31,8.28,0xe0dace)
  d.box(s*.741,2.556,0,.442,.021,8.27,0xf3e9da)
  d.box(s*.323,2.643,0,.044,.211,8.266,0xb9b7b4)
  d.box(s*.417,2.56,0,.144,.035,8.267,0xb7b3ab)
  d.box(s*.976,2.515,0,.108,.056,8.238,trim)
  l.box(s*.969,2.486,0,.083,.014,8.18,0xfff4d5)
  pipe(s*.399,2.266,-2.731,s*.399,2.266,3.64,.021)
  for(const z of [-2.72,-1.351,-.06,1.237,2.575,3.646]){
   d.box(s*.711,2.542,z,.831,.027,.016,trim)
   pipe(s*.399,2.249,z,s*.399,2.591,z)
   m.pole(s*.399,2.484,z,.037,.066,0xa5a4a1)
   m.pole(s*.399,2.236,z,.033,.077,0x777977)
   d.pole(x,2.506,z+.212,.046,.039,0xaba8a3)
   d.disc(x,2.504,z+.212,.034,.034,0x767575)
  }
  for(const z of [-1.92,-.88,.114,.998,1.882]){
   d.box(s*.399,2.162,z,.026,.21,.042,0x3e4543)
   lineShape(d,[[s*.399,2.075,z],[s*.399,1.979,z-.076],[s*.399,1.959,z-.07],[s*.399,1.959,z+.07],[s*.399,1.979,z+.076],[s*.399,2.075,z]],.013,0xe69b38,7)
  }
 }
 for(const z of [-2.08,.46,2.96]){
  d.box(0,2.764,z,.576,.055,.932,0xa9a8a6)
  d.box(0,2.728,z,.535,.039,.898,0xe8e2d5)
  for(let i=-6;i<=6;i++)d.box(0,2.705,z+i*.042,.352,.013,.012,0xbdb8ad)
 }
 const seat=(x,z,y,driver=false)=>{
  const leather=driver?0x4c5555:0xb4734f,sand=driver?0x343e43:0xd0bc9e
  d.pole(x,y,z,.052,.404,0x6c7273)
  d.box(x,y+.362,z,.418,.082,.406,0x383c3c)
  st.box(x,y+.431,z,.407,.108,.413,sand)
  st.ellipsoid(x,y+.46,z-.021,.196,.051,.228,leather,12,5)
  for(const s of [-1,1]){
   st.ellipsoid(x+s*.182,y+.441,z,.043,.056,.234,sand,8,4)
   st.ellipsoid(x+s*.162,y+.797,z+.194,.066,.364,.066,sand,10,6)
   st.ellipsoid(x+s*.127,y+1.065,z+.209,.076,.176,.076,sand,10,6)
  }
  st.box(x,y+.788,z+.212,.343,.665,.091,sand)
  st.box(x,y+.777,z+.175,.281,.553,.082,leather)
  st.ellipsoid(x,y+1.125,z+.196,.174,.128,.083,leather,16,8)
  st.box(x,y+1.093,z+.162,.254,.222,.067,leather)
  st.box(x,y+1.188,z+.178,.204,.096,.081,leather)
  if(!driver){
   a.face(x,y+1.042,z+.124,.212,.073,PI,0xffffff,badge(0,448,512,162))
   d.box(x,y+.776,z+.264,.293,.208,.021,0xaaa599)
   d.box(x,y+.867,z+.279,.281,.025,.025,trim)
   a.face(x,y+.736,z+.281,.247,.081,0,0xffffff,badge(512,448,512,162))
   d.box(x-.219,y+.53,z+.026,.029,.066,.062,0xad2727)
   d.box(x-.219,y+.493,z+.026,.023,.103,.056,soft)
  }
 }
 for(const x of [-.908,-.462,.462,.908]){
  for(const z of [1.973,2.844,3.693])seat(x,z,.949)
  if(x<0)for(const z of [-1.027,-.145,.734])seat(x,z,.46)
  else seat(x,-.771,.46)
 }
 // Raised single seats above the front wheel wells.
 for(const s of [-1,1]){
  d.box(s*.837,.733,-2.102,.595,.497,.807,0x99948c)
  seat(s*.821,-2.145,.985)
  d.box(s*.839,.799,-1.699,.586,.357,.021,0x727370)
  pipe(s*.511,.449,-1.697,s*.511,2.59,-1.697,.019)
  pipe(s*.399,.436,1.223,s*.399,2.59,1.223,.019)
  pipe(s*.399,1.402,1.223,s*1.135,1.402,1.223)
  d.box(s*.777,.934,1.222,.692,.649,.028,0xb5b4ac)
  d.box(s*.777,1.262,1.222,.692,.044,.049,0xe0dacb)
  pipe(s*.398,.78,1.606,s*.398,2.283,1.606)
  d.box(s*.389,1.46,1.223,.052,.135,.097,0xd9a838)
  d.box(s*.358,1.473,1.221,.016,.079,.066,0xde4439)
 }
 pipe(.306,.442,-.158,.306,2.584,-.158,.018)
 pipe(.305,1.268,-.158,1.142,1.268,-.158)
 pipe(.505,1.148,-2.741,.505,2.581,-2.741,.019)
 pipe(.505,1.336,-2.741,1.14,1.336,-2.741)
 for(const z of doorCenters){
  d.box(1.032,.466,z,.361,.017,1.141,0xc7bd88)
  for(let i=0;i<7;i++)m.box(.91+.041*i,.477,z,.007,.01,1.109,0xdad1a7)
  for(const side of [-1,1])pipe(1.028,.475,z+side*.603,1.028,2.575,z+side*.603,.019)
 }
 d.box(0,2.531,4.065,2.269,.461,.109,ivory)
 a.face(0,2.346,3.995,.644,.193,PI,0xffffff,badge(512,826,512,198))
 d.box(0,.85,4.104,2.317,.936,.093,ivory)
 // Driver, grab rail, instrument hood, ticket reader and demister vents.
 d.box(-.688,.552,-3.476,.914,.215,1.419,0x636365)
 seat(-.656,-3.185,.671,true)
 d.box(-.644,.927,-3.996,1.041,.437,.362,ink)
 d.box(.51,.938,-4.082,1.226,.435,.204,0xa5a198)
 d.box(0,1.175,-4.108,2.229,.092,.214,soft)
 d.box(-.676,1.203,-3.96,.593,.154,.216,0x2b3033)
 for(let j=-3;j<=3;j++){
  d.box(-.679+j*.073,1.183,-3.847,.057,.076,.014,0x151b20)
  l.box(-.679+j*.073,1.195,-3.836,.039,.009,.009,j===-1?0xff7e3b:0xc4edff)
 }
 b.tube(-.659,.758,-3.83,-.659,1.336,-3.635,.054,soft,.041,12)
 const wheel=a=>[-.659+cos(a)*.197,1.333+sin(a)*.072,-3.636-sin(a)*.178]
 for(let j=0;j<28;j++){
  b.tube(...wheel(j*TAU/28),...wheel((j+1)*TAU/28),.019,rubber,.019,8)
  if(j%7===0)b.tube(...wheel(j*TAU/28),-.659,1.333,-3.636,.022,rubber,.019,8)
 }
 d.ellipsoid(-.659,1.337,-3.634,.076,.024,.068,soft,14,5)
 pipe(-.344,.456,-3.823,-.344,2.598,-3.823,.023)
 pipe(-.344,.451,-2.792,-.344,2.592,-2.792,.023)
 for(const y of [.578,1.225,2.12]){
  pipe(-.344,y,-3.826,-.344,y,-2.791)
  pipe(-.344,y,-2.792,-1.15,y,-2.792)
 }
 d.box(-.338,.906,-3.298,.034,.629,1.03,0x747577)
 d.box(-.746,.907,-2.792,.804,.631,.033,0x78797a)
 d.box(-.229,1.43,-3.764,.232,.245,.158,0x434649)
 d.box(-.109,1.437,-3.764,.018,.136,.137,0x1c292b)
 l.box(-.098,1.458,-3.764,.007,.035,.082,0x9ae9d3)
 d.box(.351,2.459,-4.004,1.403,.32,.142,ink)
 k.get('display').face(.351,2.33,-3.929,1.331,.256,0,0xffffff)
}
function tire(mats,s){
 const k=new Kit(mats),b=k.get(),m=k.get('metal')
 const ax=(r,a,z,c)=>b.tube(a*s,0,0,z*s,0,0,r,c,r,32,true)
 ax(.459,-.14,.113,rubber);ax(.432,.109,.139,soft);ax(.402,.138,.143,0x1c2024)
 ax(.285,.142,.151,trim);ax(.247,.15,.154,0x454949);ax(.191,.154,.17,trim);ax(.127,.17,.196,0xb1aeaa)
 for(let i=0;i<10;i++){
  const q=i*TAU/10,y=cos(q),z=sin(q)
  m.tube(.152*s,.222*y,.222*z,.174*s,.222*y,.222*z,.022,trim,.024,6,true)
  b.tube(.171*s,.15*y,.15*z,.193*s,.15*y,.15*z,.013,0x4e5254,.014,6,true)
 }
 return k.make()
}
function leaf(mats,front,side){
 const k=new Kit(mats),d=k.get(),m=k.get('metal'),w=k.get('window')
 for(const z of [-.272,.272])d.box(0,1.482,z,.075,2.146,.064,ink)
 for(const [y,h] of [[.452,.162],[1.159,.077],[2.436,.176]])d.box(0,y,0,.074,h,.547,ink)
 m.tube(-.046,1.308,-.248,-.046,1.308,.248,.014,trim,.014,8)
 w.face(.017,.465,0,.497,1.957,-PI/2,0xaab4bc)
 d.box(-.038,1.086,.192*side,.033,.161,.072,0xc94a2c)
 k.get('badge').face(.038,1.458,0,.455,.212,-PI/2,0xffffff,badge(front?0:256,826,256,198))
 k.get('badge').face(-.053,1.458,0,.455,.212,PI/2,0xffffff,badge(front?0:256,826,256,198))
 return k.make()
}

function sit(h,driver,t,turn){
 h.animate(0,0,'walk',t,driver?-turn*.25:sin(h.seed+t*.191)*.32)
 h.hips.position.y=.551+.0014*sin(t*2+h.seed)
 h.spine.rotation.x=driver?-.079:-.03
 h.spine.rotation.z=driver?turn*.023:sin(t*.76+h.seed)*.019
 h.head.rotation.x=driver?.104:.152+sin(t*.53+h.seed)*.127
 for(const side of ['L','R']){
  h['thigh'+side].rotation.x=1.535
  h['shin'+side].rotation.x=-1.471
  h['foot'+side].rotation.x=-.061
  h['arm'+side].rotation.x=driver?.654+(side==='R'?1:-1)*turn*.133:.296
  h['fore'+side].rotation.x=driver?.589:.878
  if(driver)h['arm'+side].rotation.z=(side==='R'?1:-1)*(.197-h.p.arm)*2.57
 }
}
export class Coach{
 constructor(env){
  this.env=env
  const root=this.root=new T.Group()
  root.visible=false;env.scene.add(root)
  const display=tex(canvas(1024,176))
  const badge=livery()
  this.plates={503:badge.map}
  const mats=this.mats={...env.mats,badge,led:signage(badge.map,true),display:signage(display,true),
   window:new T.MeshStandardMaterial({transparent:true,opacity:.42,vertexColors:true,roughness:.132,metalness:.51,depthWrite:false,envMapIntensity:1.21}),
   interior:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x2d2924}),
   leather:new T.MeshStandardMaterial({vertexColors:true,roughness:.54,envMapIntensity:.284,emissive:0x251908}),
   brakes:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  }
  mats.window.userData.noCast=true
  const k=new Kit(mats)
  shell(k);saloon(k);k.make(root)
  this.wheels=[];this.doors=[];this.riders=[]
  for(const s of [-1,1]){
   for(const z of [-2.228,2.444]){
    const wh=tire(mats,s)
    wh.position.set(s*1.139,.459,z)
    root.add(wh);this.wheels.push(wh)
   }
   for(const z of doorCenters){
    const part=leaf(mats,z<0,s)
    root.add(part);this.doors.push({part,s,z})
   }
  }
  for(const [x,y,z,seed] of [[-.656,.671,-3.185,75],[-.908,.46,.734,412],[.908,.46,-.771,36],[.908,.949,2.844,219],[-.908,.949,3.693,433],[-.908,.46,-1.027,137],[-.462,.949,1.973,649],[.462,.949,3.693,443]]){
   const person=new Human(env.mats.fiber,seed,false,true)
   person.detail(true)
   person.mesh.position.set(x,y,z-.038)
   root.add(person.mesh);this.riders.push(person)
  }
  this.roll=0;this.sway=0;this.lastH=0
 }
 service(code){
  const map=this.plates[code]??(this.plates[code]=livery(true).map)
  this.mats.led.map=this.mats.badge.map=map
 }
 sign(text){
  if(this.text===text)return
  this.text=text
  const m=this.mats.display.map,c=m.image.getContext('2d')
  c.fillStyle='#151812';c.fillRect(0,0,1024,176)
  c.textBaseline='middle';c.font='800 92px'+font
  c.fillStyle='#f3a732';c.fillText(text,25,93,971)
  c.lineWidth=1.51;c.strokeStyle='#1518128a'
  c.beginPath()
  for(let i=0;i<1024;i+=6){c.moveTo(i,0);c.lineTo(i,176)}
  for(let j=0;j<176;j+=6){c.moveTo(0,j);c.lineTo(1024,j)}
  c.stroke()
  m.needsUpdate=true
 }
 update(run,dt,inside){
  const {root,mats}=this,t=run.elapsed,p=run.pose
  const steer=dt&&run.v>.1?clamp(wrap(p.h-this.lastH)/dt,-.69,.69):0
  this.lastH=p.h
  const shake=clamp(run.v*.125)
  this.sway=damp(this.sway,steer*run.v*.0052,3.58,dt)
  this.roll=damp(this.roll,clamp(run.a*.0037,-.023,.01),4.56,dt)
  root.position.set(p.x,p.y+.0048*sin(t*9)*shake,p.z)
  root.rotation.set(p.pitch+this.roll,-p.h,this.sway,'YXZ')
  root.visible=true
  mats.window.opacity=inside?.127:.49
  mats.brakes.color.setScalar(run.a<-.439||run.v<.15?1.99:.321)
  mats.interior.emissive.setScalar(.028+this.env.night*.093)
  mats.leather.emissive.setRGB(.017+.071*this.env.night,.013+.047*this.env.night,.009+.034*this.env.night)
  for(const w of this.wheels)w.rotation.set(-run.travel/.459,w.position.z<0?-steer*.638:0,0,'YXZ')
  for(const [i,h] of this.riders.entries())sit(h,i===0,t,steer)
  for(const {part,s,z} of this.doors){
   const t=smooth(run.door)*1.472
   part.position.set(1.178-.302*sin(t),1e-4,z+s*(.604-.302*cos(t)))
   part.rotation.y=s*t
  }
  this.sign(!run.next?'本段终点  '+run.current.name:run.wait>0?'本站  '+run.current.name:'下一站  '+run.next.name)
 }
}
