import {PI,abs,max,cos,sin,random,choice} from './math.js'
import {letters} from './lettering.js'
import {arc,tint,tex,canvas} from './mesh.js'
import {tree,bench,bush,bollard,lamp} from './flora.js'
import {parkedLot} from './fleet.js'

const white=0xeceadf,shell=0xe3d9c7,steel=0x929b9d,slate=0x48565c,burgundy=0x9b3938
const blue=0x20537c,rail=0xe3dfd2,black=0x313738,half=PI*.5
// Small tile and paving textures, generated once and shared.
export function stationCeramic(brick=false){
 const r=random(brick?8576:10177)
 return tex(canvas(512,512,c=>{
  const w=brick?64:32,d=32
  c.fillStyle=brick?'#d9c4af':'#817f76';c.fillRect(0,0,512,512)
  for(let i=0;i<16;i++)for(let j=-1;j<=512/w;j++){
   const x=w*(j+(brick&&i%2?.5:0)),y=i*d
   c.fillStyle=brick?choice(['#dea996','#cf9b86','#e2b2a4','#dea094','#d99687'],r):choice(['#fffefc','#fbf8f3','#efeee9','#f7f6ef'],r)
   c.fillRect(x+.76,y+.85,w-1.46,d-1.53)
   c.fillStyle='#fff6';c.fillRect(x+1.26,y+1.16,w-2.46,1.5)
   c.fillStyle='#4f443518';c.fillRect(x+w-1.77,y+1.13,1.51,d-1.86)
  }
  for(let j=0;j<(brick?38000:8300);j++){
   c.fillStyle=j%2?'#fff2':'#34221819';c.fillRect(r()*512,r()*512,1.642,1.31)
  }
 }),true)
}
function glazing(p,x,y,z,w,h,n,a=0,tone=0x2d4555,top=0x658595){
 const {m,glass}=p,c=cos(a),s=sin(a),gap=w/n
 glass.face(x,y,z,w,h,a,tone,undefined,top)
 m.box(x-s*.05,y+h*.741,z+c*.05,w,.068,.094,steel,a)
 for(let i=0;i<=n;i++){
  const l=gap*(i-n/2)
  m.box(x+l*c-s*.05,y+h*.5,z+l*s+c*.05,.061,h,.102,steel,a)
 }
}
function luggage(p,x,y,z,a,r){
 const {m}=p,dark=0x26292a,c=choice([0x825547,0x293f55,0x844040,0x3b5554,0xa49571],r)
 const w=.38+.13*r(),h=.53+.21*r(),d=.215+.082*r()
 const box=(u,v,q,W,H,D,col=c)=>m.box(x+u*cos(a)-q*sin(a),y+v,z+u*sin(a)+q*cos(a),W,H,D,col,a)
 box(0,h*.5+.088,0,w,h,d)
 box(0,h*.5+.082,.01,w+.014,.034,d+.033,dark)
 for(let s of [-1,1]){
  box(s*w*.333,.056,0,.064,.103,d*.63,dark)
  box(s*.084,h+.18,.025,.026,.227,.028,steel)
  box(s*w*.22,h*.5+.093,.5*d,.046,h*.836,.022,tint(c,.84))
 }
 box(0,h+.313,.023,.21,.049,.046,dark)
}
export function coachTerminal(p){
 const {m,k}=p
 // Rectangular east hall, short north kiosk and the south return.
 // Approximate exterior. The service lane behind the hall is kept open.
 p.platform(-4.1,.43,54.2,35.89,0xd4cec0,.068)
 k.get('paving').draped([-29,12.86,24.9,12.86,24.9,20.4,-29,29.37],()=>.074,0xddc6b2,.149)
 k.get('paving').draped([-28.68,-28,14,-29.71,25,-28,27.3,-8,19.8,-8,19.8,1,-28.6,1],()=>.069,0xbdbbb5,.141)
 m.box(0,3.31,0,38.74,6.731,28.1,shell)
 m.box(0,6.916,0,39.255,.571,28.7,white,0,0x727879)
 for(let s of [-1,1])m.box(s*19.421,6.12,0,.639,2.36,28.92,white)
 p.wall(0,0,38.745,28.1,7.19)
 p.block(-24.78,-7.59,6.82,39.3,6.42,0xcebba4,1,1)
 p.block(21,3.12,3.44,19.5,5.77,0xcbb9a6,1,3)
 // Light industrial seams on the roof with a short skylight.
 for(let i=-21;i<=21;i++)m.box(i*.893,7.216,0,.033,.073,27.6,0x929393)
 m.box(0,7.591,0,21.2,.838,6.41,steel)
 for(let j=-4;j<5;j++){
  m.box(j*2.25,8.021,0,2.091,.151,6.22,0x5b7685)
  for(const s of [-1,1])glazing(p,j*2.25,7.405,s*3.236,2.091,.463,2,s>0?0:PI)
 }
 for(let s of [-1,1]){
  m.box(s*17.62,7.971,-6.77,2.26,1.653,4.23,steel)
  for(let i=0;i<8;i++)m.box(s*17.62,8.804,-8.27+.42*i,2.136,.036,.142,slate)
 }
 // Clerestory, route sign and ticket windows are original interpretations.
 for(const side of [-1,1]){
  const z=14.052*side,a=side<0?PI:0
  for(let i=-4;i<=4;i++){
   const x=i*4.2,inner=abs(i)<2
   m.box(x-2.1,3.227,z,.323,6.37,.568,white)
   m.box(x-2.1,.489,z,.423,.91,.662,slate)
   glazing(p,x,4.064,z+side*.074,3.872,1.557,3,a)
   if(inner){
    for(let j of [-1,1]){
     const u=x+j*.948
     glazing(p,u,.33,z+side*.102,1.81,3.31,2,a)
     m.box(u,1.361,z+side*.181,1.786,.144,.054,0xc64c3b)
     for(let v of [-1,1])m.pole(u+v*.128,1.02,z+side*.23,.026,.812,steel)
    }
   }else{
    glazing(p,x,.923,z+side*.082,3.868,2.51,3,a,0x2e474d)
    m.box(x,.81,z+side*.242,3.906,.118,.67,0xb8b3a8)
   }
  }
  m.box(18.9,3.227,z,.323,6.37,.568,white)
  m.box(0,6.422,z,39.514,1.482,.69,white)
  m.box(0,5.84,z+.362*side,39.526,.161,.081,blue)
  m.box(0,7.182,z+.24*side,39.731,.24,.431,slate)
  const span=side<0?33.4:24.32
  m.box(0,4.073,z+side*2.05,span,.324,4.419,0xa09e92)
  m.box(0,4.279,z+side*4.231,span+.221,.753,.29,blue)
  m.box(0,4.62,z+side*4.231,span+.342,.083,.432,white)
  for(let i=-2;i<=2;i++)k.get('pane').box(i*4.5,3.871,z+side*1.96,2.18,.073,.498,0xfceed6)
  for(const s of [-1,1]){
   m.box(s*10.53,2.042,z+side*3.323,.331,4.17,.468,steel)
   m.tube(s*10.53,3.16,z+side*3.323,s*10.53,3.88,z+side*2.329,.071,steel)
   p.wall(s*10.53,z+side*3.323,.41,.51,4.17)
  }
  if(side>0){
   letters(p,96,0,3.986,z+4.411,2.61,.586,0,.015)
   letters(p,98,-7.005,3.986,z+4.411,3.31,.586,0,.015)
   letters(p,99,7.105,3.986,z+4.411,2.49,.586,0,.015)
  }else letters(p,97,0,3.989,z-4.408,3.018,.582,PI,.017)
 }
 // The visible sign faces east. A small group line sits on the parapet.
 m.box(0,7.001,14.08,22.522,2.716,1.197,0xe9e5db)
 m.box(0,8.449,14.123,22.883,.19,1.24,slate)
 letters(p,19,0,6.168,14.81,14.8,1.909,0,.125)
 letters(p,95,-15.22,6.207,14.495,5.79,.826,0,.044)
 for(let i=0;i<3;i++)m.box(0,.151+.113*i,15.443-.467*i,13.08,.166,.54,0xc1beb6)
 for(let i=0;i<7;i++){
  const x=-14.8+5.481*i
  m.flat(x,.087,-23.442,.096,8.56,0,0xf4e3ac)
 }
 const coaches=[[-12.12,-22.68,0,7],[-6.56,-22.82,.043,7],[4.33,-22.68,0,7],[9.93,-22.62,-.053,7]]
 parkedLot(k,coaches,919165)
 for(const [x,z,a] of coaches)p.wall(x,z,2.47,10.18,3.61,a)
 for(let s of [-1,1]){
  const x=15.45*s
  bench(k,x,.084,16.331,0)
  m.box(x,.545,19.77,5.43,.917,1.18,0x8d7360)
  m.box(x,1.017,19.77,5.69,.15,1.29,0xddd2bd)
  p.wall(x,19.77,5.49,1.18,1.136)
  bush(k,x,1.054,19.77,5.212,.806)
  tree(k,x,1.02,19.77,6.92,0,1)
  if(s<0)lamp(k,x-6.51,.081,23.12,half,8.26)
  for(let i=0;i<3;i++)bollard(k,(4.49+i*2.48)*s,.081,21.04)
 }
 const r=random(32231)
 for(let i=0;i<3;i++)luggage(p,-10.013+.474*i,.092,16.59+r()*.47,i*.16,r)
 for(let i=0;i<4;i++){
  m.pole(-7.15+i*1.269,.084,18.866,.048,1.067,steel)
  if(i<3)m.box(-6.516+i*1.269,1.074,18.863,1.25,.086,.054,0xb6362e)
 }
}

// Pale square tiles, repeated paired arches with red reveals, narrow gray
// stripes in the paving and broad red steps are visible in the hotel's
// exterior photo. Floor count, placements and the smaller shops are inferred.
export function railShops(p){
 const {m,k,glass}=p,r=random(67493),Z=7.012
 const clay=0xc6a592,red=0xbc2e42,faience=0xe4e0d9
 k.get('redPavers').flat(0,.091,10,29.25,6.57,.002,0xfffbef,[0,0,9.5,2.09])
 for(let i=-3;i<=3;i++){
  m.flat(3.887*i,.104,10,.49,6.103,0,0x898580)
  m.flat(3.887*i+.38,.106,10,.181,6.111,0,0xd3ab71)
 }
 const h=17.713
 m.box(0,h*.5-.05,0,28.2,h+.246,13.98,faience)
 for(let s of [-1,1]){
  k.get('ceramic').face(0,5.379,s*6.994,28.211,h-5.36,s<0?PI:0,white,[0,0,11.311,4.922])
  k.get('ceramic').face(s*14.109,0,0,13.98,h,-s*half,white,[0,0,5.62,7.09])
 }
 m.box(0,h+.16,0,28.467,.537,14.21,white,0,0xaaaca8)
 p.wall(0,0,28.24,14.01,h+.34)
 m.box(-8.21,h+1.489,-2.43,6.362,2.45,4.26,0xb9b3ad)
 m.box(-8.21,h+2.83,-2.43,6.633,.284,4.712,white)
 m.box(4.935,h+.96,.088,4.577,1.556,2.437,0x888b83)
 for(let s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=-12.327+3.521*i
   for(let j=0;j<4;j++){
    const y=5.994+3.01*j
    if(s===-1)glazing(p,x,y,-Z,1.96,1.693,2,PI,0x33434a,0x647371)
    else if(i===0||i===1||i===5){
     if(i===5&&j===0){
      // Half-round lintel above the middle shop.
      m.box(x,y+.215,Z+.283,3.639,2.542,.652,faience)
      glazing(p,x,y-.119,Z+.661,2.921,1.228,4,0)
      for(let j=0;j<14;j++){
       const a0=PI*j/14,a1=PI*(j+1)/14
       const q=u=>[x+1.468*cos(u),y+1.11+.96*sin(u),Z+.677]
       glass.tri([x,y+1.11,Z+.677],q(a0),q(a1),0x567179)
      }
      arc(m,x,y+1.067,Z+.703,1.581,1.1,.113,burgundy,0,PI,15)
     }else{
      const v=i===5?.663:0
      if(i===5)m.box(x,y+.717,Z+.308,3.636,3.294,.674,faience)
      glazing(p,x,y,Z+v+.016,1.925,1.772,2,0,0x354852,0x87a4b0)
     }
    }else{
     // Paired arches and alternating wall-mounted air conditioners.
     for(let a of [-1,1]){
      const u=x+a*.615
      glazing(p,u,y,Z+.032,.937,1.317,1,0,0x3b4d55,0x8d9faa)
      for(let j=0;j<7;j++){
       const q=t=>[u+.467*cos(t),y+1.307+.437*sin(t),Z+.031]
       glass.tri([u,y+1.307,Z+.032],q(PI*j/7),q(PI*(j+1)/7),0x6b808b)
      }
      arc(m,u,y+1.31,Z+.065,.557,.529,.101,burgundy,0,PI,10)
      m.box(u,y+1.313,Z+.074,1.011,.072,.068,0xcac5bd)
      m.box(u,y-.051,Z+.062,1.068,.078,.198,white)
     }
    }
    if(s===1&&i!==5&&i!==7&&r()<.78){
     const u=x+1.5
     m.box(u,y+.341,Z+.322,.796,.563,.401,0xbab8ad)
     m.face(u,y+.135,Z+.535,.652,.421,0,0x777d75)
     for(let j=-3;j<=3;j++)m.box(u,y+.351+j*.054,Z+.573,.684,.021,.045,0xd6d0c4)
     for(let s of [-1,1])m.box(u+s*.292,y+.053,Z+.254,.052,.064,.631,slate)
    }
   }
  }
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)glazing(p,14.126*s,5.847+3.027*j,i*4.05,1.867,1.798,2,-s*half)
  for(let i=0;i<=4;i++)m.box(0,5.51+3.017*i,s*(Z+.003),28.31,.066,.069,0xbeb9ad)
 }
 for(let i=-6;i<=6;i++){
  m.box(i*2.128,h+.669,Z-.247,.072,.759,.078,steel)
  if(i%3===1)m.box(i*2.128,h+.847,Z-.13,.083,1.143,.114,steel)
 }
 m.box(0,h+.972,Z-.233,26.133,.075,.072,steel)
 for(const t of [-1,1]){
  const x=t>0?-.44:-8.332
  m.pole(x,5.17,Z+.229,.047,12.57,t<0?0xb3554b:0xb2a28e)
  m.pole(x+.153,5.17,Z+.229,.037,12.57,slate)
 }
 const fronts=[
  [-11.98,4.195,93,0xb7312c],[-5.7,8.27,90,red],[1.381,5.83,91,0x672b26],
  [6.989,5.26,92,0xc54237],[11.86,4.278,94,0x403433]
 ]
 for(const [x,w,i,colour] of fronts){
  const hotel=i===90
  m.box(x,2.62,Z+.244,w,.807,.185,slate)
  glazing(p,x,.92,Z+.494,w-.21,3.034,hotel?4:3,0,hotel?0x3d3c3a:0x2d363a,hotel?0x784845:0x4c4742)
  m.box(x,4.879,Z+.513,w,1.837,1.196,colour)
  m.box(x,5.864,Z+.536,w+.057,.123,1.354,steel)
  if(!hotel)for(let j=0;j<9;j++)m.box(x,4.092+j*.192,Z+1.128,w-.03,.034,.057,tint(colour,.86))
  letters(p,i,x,4.336,Z+1.262,w*.933,1.113,0,.067)
  for(let s of [-1,1]){
   m.box(x+s*(w*.5-.073),2.471,Z+.396,.171,3.173,.641,hotel?red:0x504746)
   if(hotel){
    const u=x+s*2.01
    m.pole(u,3.673,Z+.912,.021,.431,black)
    m.ellipsoid(u,3.559,Z+.925,.294,.279,.301,0xc92420,12,6)
    m.pole(u,3.211,Z+.925,.041,.103,0xdfa855)
   }
  }
  for(let s of [-1,1])m.box(x+s*.108,2.24,Z+.625,.052,.694,.081,steel)
  for(let j=0;j<6;j++)m.box(x,.156+j*.135,Z+3.277-.324*j,w,.161,.365,hotel?red:0xb79f87)
  m.box(x,.461,Z+.783,w,.882,1.42,hotel?red:0xaa9c8d)
  p.wall(x,Z+1.11,w,2.43,1.17)
  if(i===91||i===92){
   for(let s of [-1,1]){
    const u=x+s*(w*.5-.826)
    m.box(u,2.205,Z+.732,1.407,2.589,.253,0x383533)
    for(let v=0;v<3;v++){
     const y=v*.842+.931
     m.box(u,y,Z+1.021,1.431,.068,.547,0xc0ad8e)
     for(let j=0;j<3;j++){
      const t=u+(j-1)*.443,c=choice([0xb6733a,0x384649,0x574138,0x762b28,0xa8946d],r)
      m.box(t,y+.298,Z+1.044,.371,.46,.361,c)
      m.box(t,y+.377,Z+1.269,.351,.047,.051,tint(c,.46))
      arc(m,t,y+.534,Z+1.021,.101,.084,.017,black,0,PI,5)
     }
    }
   }
   for(let j=0;j<3;j++)luggage(p,x+.776+j*.604,.946,Z+1.419,j*.16,r)
  }
 }
 for(let i=0;i<4;i++){
  const x=-6.36+i*2.738
  m.flat(x,.109,11.797,.128,1.392,0,0xebe4c5)
 }
 for(let i=0;i<2;i++){
  const x=13.46-i*26.29
  tree(k,x,.074,10.81,5.63+i*.64,0,1)
 }
}

