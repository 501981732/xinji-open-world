import {letters} from './lettering.js'
import {PI,cos,sin,random} from './math.js'
import {poster} from './storeArt.js'
import {auditoriumFloor} from './pictureHouse.js'

const half=PI/2,dark=0x25222a,ebony=0x211928,brick=0xa32824,oak=0x804736,
 bronze=0xb98147,metal=0x56524a,pearl=0xdcc8b0,granite=0x8f8176
// 14-point footprint, aligned to the east face. The department-store
// elevation and concourse are a contemporary interpretation.
function shell(p){
 const {k,m}=p,r=random(51086)
 const long=67.82
 m.box(9.92,7.86,-42.82,65.28,16.787,49.96,pearl)
 m.box(-32.519,7.86,-37.085,19.51,16.787,38.024,pearl)
 m.box(0,10.491,-9.117,84.56,11.779,18.22,pearl)
 for(const t of [1,-1])m.box(26.699*t,2.093,-9.14,31.506,4.966,18.3,pearl)
 m.box(9.92,16.56,-long*.5,65.28,.633,long,0x887875,0,0xb8aaa1)
 m.box(-32.519,16.568,-28.084,19.51,.643,56.168,0x887875,0,0xc7b7a8)
 for(const t of [-1,1]){
  const n=t>0?long:56.1
  const x=t*42.383
  m.box(x,16.998,-n*.5,.32,1.09,n,granite)
  for(let j=1;j<n-1;j+=4.055){
   m.box(x,8.084,-j,.49,16.6,.122,granite)
   if(j===1)continue
   for(const y of [3,7.8,11.97,15.12]){
    m.box(x, y,-j+1.787,.542,1.429,3.02,metal)
    p.glass.box(x,y,-j+1.787,.596,1.259,2.81,y===3?0x5f696a:0x517687)
    m.box(x,y-.7,-j+1.787,.752,.147,3.17,granite)
   }
  }
  for(const y of [4.46,9.57,13.62,16.26])m.box(x,y,-n*.5,.684,.31,n,0xa7a198)
  for(const x of [-7,7])for(const n of [0,1])m.box(t*28+.29*x,16.97,-9-5*n,3.6,.29,3.41,0x606466)
 }
 for(const [x,z,w] of [[9.92,-67.737,65.32],[-32.519,-56.02,19.54]]){
  m.box(x,16.64,z,w,1.66,.336,pearl)
  for(let j=0;j<Math.floor(w/3.9);j++){
   const b=x-w/2+.6+j*3.94
   m.box(b,8.456,z,.387,16.318,.81,granite)
   for(let h of [3.17,7.45,11.4,14.37])m.box(b+1.85,h,z,2.76,1.64,.403,0x4b565e)
  }
 }
 m.box(-22.65,16.68,-61.915,.392,1.69,11.65,granite)
 // Rooftop equipment with extractor grilles and piping.
 for(let t of [1,-1])for(let j=0;j<4;j++){
  const u=t*(14+r()*5.1),v=-15-r()*33
  m.box(u,17.131,v,3.338,.634,2.77,0xb1a7a2)
  for(let s of [-1,1]){
   m.pole(u+s*.833,17.415,v,.755,.148,0x938f8e,.67,15)
   m.pole(u+s*.833,17.538,v,.582,.06,metal,.584,16)
   for(let i=-2;i<=2;i++)m.box(u+s*.833+i*.198,17.615,v,.04,.055,1.088,granite)
  }
 }
 for(const [x,z,w,h] of [[29,-40,11.72,5.36],[-29,-15,7.49,2.87],[-14,-43,2,2.2]]){
  m.box(x,16.84+h*.5,z,w,h,11,0xa99c92)
  m.box(x,16.84+h,z,w+.5,.405,11.537,0x807776)
  m.box(x,17.835,z+5.52,w*.626,1.765,.14,0x525158)
 }
}
function front(p){
 const {m,k,light:lit,glass}=p
 m.box(0,-.112,5.12,84.55,.403,10.38,0xc2b9af,0,0xdcd3be)
 for(let j=-17;j<=17;j++)m.box(2.47*j,.096,5.081,.019,.004,10.042,0x938576)
 for(let i=0;i<6;i++)m.box(0,.098,i*1.83+1.061,84.559,.004,.019,0xa1988c)
 for(let i=0;i<6;i++)m.box(0,.181-i*.019,3.347+i*.563,21.989,.054,.565,granite,0,0xe3d9c7)
 for(let i=-4;i<=4;i++)m.box(i*2.49,.225,2.672,.024,.01,1.036,0x857867)
 for(let t of [-1,1]){
  for(let i=0;i<9;i++){
   const x=t*(4.83+3.584*i)
   m.box(x,2.43,.061,3.557,4.166,.155,metal)
   if(i>1){
    glass.box(x,2.274,.203,3.457,3.617,.236,0x304a56)
    for(let j=0;j<6;j++)m.box(x-1.136+j*.466,3.737,.358,.075,.526,.108,bronze)
   }else{
    glass.box(x,2.334,.155,3.43,3.938,.222,0x41535a)
    poster(k,i===0?(t===1?'rail':'pear'):t===1?'bus':'letter',x,.692,.317,2.037,3.129)
   }
   m.box(x+1.761*t,2.316,.291,.207,4.496,.504,0x674e40)
   m.box(x,.407,.26,3.62,.42,.411,0x352d2e)
  }
  // Red-clad projecting bays at the two corners.
  const u=t*38.824
  m.box(u,8.933,1.368,7.104,18.557,3.166,brick)
  m.box(u,2.044,2.978,6.364,4.138,.391,0x2f363a)
  glass.box(u,2.123,3.243,6.072,3.669,.267,0x345161)
  for(let y of [4.31,16.709,18.161])m.box(u,y,1.388,7.31,.219,3.492,bronze)
  for(let j=-3;j<=3;j++)m.box(u+.983*j,10.517,2.987,.056,11.532,.129,0x771827)
  m.box(u,10.637,3.142,5.791,8.623,.256,dark)
  poster(k,t===1?'pear':'rail',u,6.486,3.309,5.463,8.335)
  lit.box(u,5.181,3.162,5.386,.088,.24,0xffd98d)
  // Long aluminium spandrels and two illuminated lightboxes.
  m.box(t*23.18,10.676,.123,24.383,11.739,.442,0xb4a18a)
  for(let j=0;j<14;j++){
   const x=t*(12.109+1.699*j)
   m.box(x,10.729,.386,1.653,11.671,.16,j%3?0xebddc8:0xe2d0b6)
   for(let y of [6.085,14.631]){
    glass.box(x,y,.442,1.541,1.678,.144,0x5d777e)
    m.box(x,y-.804,.54,1.669,.09,.195,bronze)
   }
  }
  m.box(t*23.396,10.346,.565,13.844,6.568,.242,0x604638)
  poster(k,t>0?'silk':'home',t*23.396,7.245,.76,13.377,6.216)
  for(let j of [15.438,31.35])for(let z of [1.66,2.8]){
   m.pole(j*t,.13,z,.076,4.535,metal,.094,8)
   m.pole(j*t,.11,z,.204,.86,granite,.167,10)
  }
  for(let j of [3.21,10.92]){
   m.box(t*j,2.282,.251,.414,4.323,.436,bronze)
   lit.box(t*j,2.726,.497,.087,2.61,.058,0xffe5ac)
  }
  for(let j of [.86,2.322,3.71]){
   const z=j===3.71?2.411:1.745,w=j===3.71?.176:.094
   m.pole(t*j,.221,z,w,.842,metal,w*.91,10)
   lit.pole(t*j,.872,z,w*1.027,.106,0xffd38a,w*1.02,10)
   m.pole(t*j,.225,z,w*1.42,.134,metal,w*1.31,10)
  }
 }
 for(let y of [4.54,16.35,17.106])m.box(0,y,.094,71.13,.514,1.463,0x897466)
 m.box(0,4.627,1.583,70.635,.456,3.187,0x695043)
 lit.box(0,4.473,3.181,70.671,.098,.096,0xffcb86)
 m.box(0,11.698,.336,22.607,12.716,1.04,0x8f8374)
 // Central crown, glass curtain and gilded finials.
 for(let j=-7;j<=7;j++){
  const x=1.48*j
  glass.box(x,11.624,.897,1.399,11.948,.143,0x34546a)
  m.box(x+.746,11.624,1.006,.09,12.509,.19,bronze)
 }
 for(let y of [6.02,8.916,11.757,14.598,17.435])m.box(0,y,1.025,22.172,.084,.206,metal)
 for(let t of [1,-1]){
  m.box(11.588*t,11.196,.766,.918,13.356,1.32,brick)
  for(const d of [-1,1])lit.box(11.581*t+d*.398,11.026,1.459,.06,13.566,.098,0xffd8a0)
 }
 m.box(0,14.202,1.218,18.844,4.89,.44,0xeee3cc)
 m.box(0,14.202,1.481,18.342,4.438,.152,0xfff8dc)
 letters(p,124,0,12.088,1.818,15.45,4.022,0,.214)
 m.box(0,6.275,1.325,14.486,2.821,.627,0x311f22)
 poster(k,'marquee',0,5.021,1.676,13.931,2.493)
 m.box(0,4.483,2.544,23.841,.441,5.764,bronze)
 m.box(0,4.533,5.384,23.937,.521,.128,brick)
 lit.box(0,4.322,5.464,23.959,.068,.056,0xffeeca)
 for(let j=-6;j<=6;j++)for(let z of [1.1,3.962])lit.pole(1.72*j,4.187,z,.142,.085,0xffecc7,.149,8)
}
function foyer(p){
 const {m,k,light:lit}=p,r=random(1258)
 // Wall returns, polished tiled floor, canopy and the short ticket hall.
 m.box(0,.017,-7.609,22.091,.389,21.609,0xcdaa7f,0,0xdac7af)
 for(let i=-8;i<=8;i++){
  m.box(1.22*i,.2165,-7.62,.017,.006,21.623,0x8f806e)
  m.box(0,.217,-7.62+1.23*i,21.956,.008,.017,0x8b7f6b)
 }
 m.box(0,4.545,-9.081,22.27,.358,18.392,0x795b46)
 for(let j=0;j<8;j++){
  const z=-1.36-j*2.12
  m.box(0,4.341,z,21.7,.093,.162,0x463630)
  for(const d of [-1,1])for(const t of [1.53,5.53,8.69]){
   m.pole(t*d,4.257,z,.223,.089,bronze,.172,10)
   lit.pole(t*d,4.243,z,.149,.028,0xffe6b0,.172,10)
  }
 }
 for(let j=-3;j<=3;j++){
  m.box(j*3.116,4.326,-9.883,.278,.171,15.781,0x9a7855)
  lit.box(j*3.116,4.218,-9.881,.029,.031,15.812,0xffde9c)
 }
 for(const d of [-1,1]){
  const s=6.83*d
  m.box(s,2.174,-8.617,1.04,4.422,1.06,oak)
  m.box(s,.463,-8.617,1.112,.562,1.126,dark)
  for(const y of [.749,3.906,4.136])m.box(s,y,-8.617,1.172,.048,1.161,0xc6a05e)
  lit.box(s,2.679,-8.067,.116,1.81,.067,0xffdc86)
  for(let i=0;i<3;i++){
   const z=-2.722-2.393*i,side=half*d
   m.box(d*10.561,2.17,z,.794,3.972,2.346,dark)
   m.box(d*10.089,2.17,z,.148,3.13,2.07,bronze)
   poster(k,(d<0?['pear','bus','letter']:['rail','letter','bus'])[i],d*9.97,.695,z,1.88,2.87,side)
   lit.box(d*9.96,3.775,z,.08,.083,2.116,0xffdc91)
  }
  for(let j=0;j<5;j++)m.box(d*(6.29+j),2.14,-18.052,.948,4.362,.146,oak)
 }
 // Ticket desk and destination board.
 m.box(0,2.144,-17.991,12.715,4.486,.587,0x4b2925)
 for(let i=-32;i<=32;i++)m.box(i*.178,2.22,-17.61,.097,4.256,.186,0x79473b)
 m.box(0,3.059,-17.462,8.087,2.524,.212,bronze)
 poster(k,'office',0,1.887,-17.337,7.876,2.349)
 m.box(0,.68,-13.76,9.05,1.056,1.192,0x88362b)
 m.box(0,1.2,-13.76,9.31,.134,1.329,0x42332b)
 for(let j=-31;j<=31;j++)m.box(j*.143,.69,-13.14,.084,.908,.079,0x904836)
 poster(k,'ticket',0,.382,-13.065,3.403,.605)
 lit.box(0,1.076,-13.106,9.174,.057,.032,0xffc686)
 for(const x of [-2.9,0,2.9]){
  m.box(x,1.359,-13.84,.13,.38,.136,metal)
  m.box(x,1.57,-13.78,.596,.452,.066,dark)
  lit.box(x,1.64,-13.735,.299,.057,.051,0xffc575)
  m.box(x+.506,1.31,-13.53,.25,.094,.196,0xcecec2)
  m.box(x+.506,1.36,-13.53,.22,.015,.14,0x233139)
  for(let i=0;i<4;i++)m.box(x-.6+i*.07,1.377,-13.47,.03,.224,.19,i===1?0xd6af68:0x922c22)
 }
 poster(k,'lift',5.874,1.456,-17.426,1.07,1.737)
 poster(k,'directory',8.571,1.506,-17.801,3.477,2.336)
 m.box(8.87,.546,-14.23,3.49,.563,2.318,0x7b2a29)
 m.box(8.93,1.023,-14.996,3.614,.662,.718,0x9e3c37)
 for(let i=0;i<4;i++)m.box(7.62+.851*i,.764,-13.938,.832,.214,1.287,0xa64638)
 m.box(-9.664,.717,-13.164,2.41,1.02,3.38,0x9c3027)
 for(const v of [-14.727,-11.601])for(const x of [-10.79,-8.549])m.box(x,1.95,v,.129,1.59,.13,bronze)
 m.box(-9.664,2.719,-13.164,2.447,.595,3.46,dark)
 poster(k,'food',-9.66,2.481,-11.397,2.254,.481)
 poster(k,'food',-8.411,2.43,-13.168,3.199,.519,-half)
 for(let j=0;j<111;j++){
  const x=-10.6+r()*1.839,z=-14.56+r()*2.724
  m.pole(x,1.197,z,.124,.11+r()*.3,r()>.34?0xf1cc76:0xffdc86,.116,5)
 }
 for(const x of [-6,0,6])k.get('pool').flat(x,.244,-9,11.2,20,0,0xffd195)
}
export function theatre(p){
 const {k,m,light:lit}=p,y=auditoriumFloor
 // The shell is on top of the four-storey eaves. Its spectator camera
 // is active during the opening transition only.
 const screen=-49.96
 m.box(0,y+6.59,-36.437,21.97,.376,28.81,0x241c23,0,0xb99b91)
 m.box(0,y+3.21,-50.621,22.14,6.82,.878,ebony)
 m.box(0,y+3.21,-22.405,22.14,6.82,.693,ebony)
 m.box(0,y+.104,-36.437,22.14,.274,28.81,dark)
 for(const t of [-1,1]){
  m.box(t*10.851,y+3.264,-36.43,.45,6.698,28.81,ebony)
  for(let j=0;j<10;j++){
   const z=-24.32-j*2.553
   m.box(t*10.43,y+3.3,z,.34,6.603,2.5,j%2?0x4a1a21:0x361e25)
   lit.box(t*10.23,y+3.73,z,.103,.347,.082,0xb77645)
  }
  for(let j=0;j<40;j++){
   const x=t*(5.87+j*.123)
   m.pole(x,y+.166,screen+.179+.112*cos(j*1.6),.141,6.181,0x701e27,.114,6)
  }
  poster(k,'exit',t*8.08,y+1.886,screen+.494,1.041,.457)
 }
 m.box(0,y+3.586,screen-.083,11.574,5.768,.14,0x131015)
 poster(k,'home',0,y+.835,screen+.023,11.208,5.511)
 for(let row=0;row<10;row++){
  const z=-42.27+row*1.758,H=y+row*.196+.242
  m.box(0,(H+y)*.5-.011,z,21.22,H-y,1.762,0x362031)
  for(const t of [-1,1]){
   lit.box(t*6.52,H+.027,z-.791,.373,.045,.051,0xc88045)
   for(let j=0;j<10;j++){
    const x=t*(j<6?.91+j*.924:7.057+(j-6)*.919)
    m.box(x,H+.294,z,.813,.429,.74,0x692229)
    m.box(x,H+.803,z+.304,.851,.784,.237,0x72242c)
    m.box(x,H+1.196,z+.316,.71,.148,.237,0x822532)
    m.box(x+t*.415,H+.613,z,.077,.095,.848,0x341424)
   }
  }
 }
}
export function departmentStore(p){
 front(p);shell(p);foyer(p);theatre(p)
}
