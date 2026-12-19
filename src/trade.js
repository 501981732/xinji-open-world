import {PI,cos,sin,round,min,max,random,choice} from './math.js'
import {tint,white} from './mesh.js'
import {letters} from './lettering.js'
import {shopUV} from './tradeWindows.js'
import {signUV} from './paint.js'

// The road grid and roof runs constrain the massing. Trade labels describe
// goods, not verified tenants or numbered addresses.
const plaques=[0x73372a,0x262835,0x732733,0x324e58,0x6f4f41,0x29404b,0x2a4f4c,0x56403b]
export function tradeFront(k,g,b,level){
 const {x,z,w,d,h,ang:a,seed,floors,stores}=b
 const m=k.get(level?'solid':'distant'),rich=level===2,y=g.height(x,z)
 const r=random(seed),aisle=stores===3,tower=!aisle&&floors>8
 const trim=aisle?0xe3ddce:0xd3bfae,dark=aisle?0x85655d:0x786052
 const wall=aisle?0xe6dfd0:0xb49984,stone=aisle?0xc3bdb5:0x847065
 m.box(x,y+h*.5-.185,z,w,h+.37,d,tint(stone,.68),a,trim,false)
 if(!level)return
 const pane=k.get('homes')
 const sign=k.get('sign')
 const ledge=(Y,D,W,depth,c)=>m.box(x,y+Y,z,w+W,D,d+depth,c,a,trim,true)
 ledge(h-.76,.38,.442,.454,dark)
 ledge(h+.033,.2,.33,.33,trim)
 const desk=aisle?4.45:4.23
 const isMain=aisle&&x>1750&&x<1820&&z>-2410
 for(let side=0;side<4;side++){
  const theta=a+side*PI/2,co=cos(theta),si=sin(theta)
  const width=side%2?d:w,face=(side%2?w:d)*.5,half=width*.5
  const X=(u,v)=>x+u*co-v*si,Z=(u,v)=>z+u*si+v*co
  const box=(u,mid,v,W,H,D,c,top=c)=>m.box(X(u,v),y+mid,Z(u,v),W,H,D,c,theta,top,true)
  const open=aisle?side===0||side===2:side===0
  const n=max(2,round(width/(aisle?7.25:8.47))),sw=width/n
  const band=(floor,count,id,bays,W,u=0,c=wall,v=.031)=>{
   if(count<1)return
   const left=id*128+(seed+side*5)%7,top=desk+(floor+count)*(h-.723-desk)/(floors-1)
   const bottom=desk+floor*(h-.723-desk)/(floors-1)
   pane.face(X(u,face+v),y+bottom,Z(u,face+v),W,top-bottom,theta,tint(c,.863),[left,0,left+bays,count],c)
  }
  // The corner towers have a deep five-level base, striped horizontal
  // bands and an upper grid of paired office windows.
  if(aisle){
   band(0,floors-1,open?0:4,open?n*3:round(width/4.3),width)
  }else{
   const span=tower?width-.75:width
   band(0,4,7,round(width/3.18),width,0,stone)
   if(tower){
    band(4,floors-5,0,round(width/2.995),span,0,wall)
    if(rich){
     const cols=round(width/3)
     for(let j=0;j<=cols;j++)box((j/cols-.5)*span,h*.5+9,face+.127,.28,h-19,.257,wall)
     for(let j=5;j<floors;j++){
      const H=desk+(j-1)*(h-.723-desk)/(floors-1)
      box(0,H,face+.13,width+.05,.208,.279,dark,trim)
     }
    }
   }
  }
  m.face(X(0,face+.022),y-.15,Z(0,face+.022),width,desk+.18,theta,tint(stone,.56),undefined,stone)
  if(side%2===0&&rich)for(let j=0;j<=n;j++){
   const u=(j/n-.5)*(width-.34)
   box(u,desk*.5,face+.146,.366,desk,.368,trim)
   if(aisle)box(u,h*.5+desk*.5-.2,face+.101,.293,h-desk,.204,stone)
   if(j%3===0&&j>0&&j<n){
    box(u+.17,h*.46,face+.211,.105,h*.9,.12,0x656058)
    box(u+.17,.233,face+.27,.183,.402,.367,0xa79e97)
   }
  }
  if((open||!aisle&&side===1)&&width>10){
   for(let j=0;j<n;j++){
    const u=(j+.5)*sw-half,tone=choice(plaques,r)
    const stock=74+Math.floor(r()*6),ix=Math.floor(r()*32)
    const supplier=isMain&&side===0&&j===3
    const goods=supplier?74:stock
    const wide=sw-.604
    const shutter=aisle&&r()<.19&&!supplier
    if(shutter){
     box(u,1.571,face+.14,wide,2.78,.07,0x798083)
     if(rich)for(let j=1;j<13;j++)box(u,.207+j*.21,face+.205,wide,.028,.047,0xa2a5a4)
    }else if(aisle){
     k.get('bolts').face(X(u,face+.079),y+.211,Z(u,face+.079),wide,2.91,theta,tint(white,.71+.462*r()),shopUV(goods-74,r))
     box(u,.314,face+.13,wide,.128,.089,0x4d4237)
     if(rich){
      const colour=choice([0x443d37,0x55514e,0x282f32,0x93856d],r)
      for(const u0 of [-.86,0,.86,-wide*.331,wide*.331])box(u+u0,1.62,face+.138,.091,2.83,.107,colour)
      box(u,2.615,face+.148,wide,.092,.137,colour)
      box(u,1.128,face+.172,wide,.072,.033,0x986259)
      for(let direction of [-1,1])box(u+.135*direction,1.455,face+.243,.063,.713,.058,0xe4c899)
      if(r()<.496)addSamples(m,X,Z,u+(j%2===0?1.92:-1.92),face+.836,y,theta,r,j)
      else if(supplier)addSamples(m,X,Z,u-1.94,face+.892,y,theta,random(5508),j)
     }
    }else sign.face(X(u,face+.078),y+.239,Z(u,face+.078),wide,2.93,theta,white,signUV(96+ix))
    box(u,3.619,face+.165,sw-.22,1.123,.405,tone)
    if(aisle){
     letters({k},goods,X(u,face+.394),y+3.163,Z(u,face+.394),min(4.15,sw*.79),.887,theta)
    }else sign.face(X(u,face+.393),y+3.12,Z(u,face+.393),sw-.423,1.04,theta,white,signUV(64+ix))
    if(!rich)continue
    box(u,.116,face+.363,sw-.468,.222,.784,0xaba69b,0xc8c6ba)
    if(r()<.393){
     const awning=choice([0x7f3d2f,0x2b4f53,0x795f44,0x425478],r)
     const point=(u,v,Y)=>[X(u,v),y+Y,Z(u,v)]
     box(u,2.657,face+1.261,wide,.151,.099,awning)
     m.quad(point(u-wide/2,face+1.27,2.71),point(u+wide/2,face+1.27,2.71),point(u+wide/2,face+.22,3.073),point(u-wide/2,face+.22,3.073),awning)
    }
    if(j%3===2)k.get('light').face(X(u,face+.42),y+3.964,Z(u,face+.42),wide,.046,theta,0xffe2b3)
   }
  }else if(width>12){
   const count=round(width/5.23)
   for(let j=0;j<count;j++){
    const u=((j+.5)/count-.5)*width
    box(u,2.29,face+.09,2.76,1.37,.116,0x354b53)
    if(rich)box(u,2.29,face+.17,.081,1.37,.044,trim)
   }
  }
  for(let dir of [-1,1])box(dir*(half-.22),h*.5,face+.163,.46,h,.35,wall,trim)
  if(side===0&&isMain){
   box(0,h+.784,face-.26,26.6,2.861,.32,0x624138)
   letters({k},73,X(0,face+.001),y+h-.283,Z(0,face+.001),19.79,2.509,theta,.088)
  }
 }
 ledge(desk,.237,.911,.83,dark)
 if(!aisle)ledge(min(h-.77,18.522),.512,.99,.95,0x695549)
 if(tower)ledge(h-3.87,.27,.527,.524,stone)
 const cover=k.get('roof')
 cover.flat(x,y+h+.167,z,w-.56,d-.48,a,aisle?0xe5e4e2:0xb8b3ab,[0,0,w*.066,d*.066])
 for(let j=0;j<(aisle?3:1);j++){
  const offset=aisle?(.33*j-.33)*w:0
  const u=x+cos(a)*offset,v=z+sin(a)*offset
  m.box(u,y+h+(tower?1.45:.65),v,tower?9.81:4.52,tower?2.9:1.21,4.12,stone,a,trim)
  m.box(u,y+h+(tower?3:1.37),v,tower?10.39:4.84,.21,4.48,dark,a,trim)
 }
 if(rich)k.get('shadow').flat(x,y+.068,z,w+12,d+12,a,0x413431)
}

const leather=[0x96512d,0x4d2417,0x594238,0x414043,0x754132,0xc29a63,0x885841,0xa78673,0x385144,0x29211c]
function addSamples(m,X,Z,u,v,y,a,r,id){
 const box=(x,h,z,w,d,t,c)=>m.box(X(u+x,v+z),y+h,Z(u+x,v+z),w,t,d,c,a)
 const pole=(x,h,z,d,t,c)=>m.pole(X(u+x,v+z),y+h,Z(u+x,v+z),d,t,c,d,8)
 if(id%4===1){
  for(let i=0;i<4;i++){
   const x=(i%2-.5)*.634,z=i<2?-.255:.255
   const n=r()>.522?2:1
   for(let j=0;j<n;j++){
    const h=.52+j*.543
    box(x,h,z,.605,.481,.526,j?0xb88f54:0xc1915f)
    box(x,h+.011,z,.062,.488,.537,0xd8b078)
    box(x+.149,h+.051,z+.244,.154,.02,.122,0xe1dbc1)
   }
  }
  return
 }
 const steel=0x413b35
 box(0,.349,0,1.664,.628,.136,steel)
 if(id%4===2){
  for(const x of [-.71,.71])pole(x,.39,0,.033,1.492,steel)
  box(0,1.86,0,1.554,.084,.079,steel)
  for(let j=0;j<6;j++){
   const x=-.45+j*.18,z=j*.024-.038
   box(x,1.254,z,.629,.018,1.171,choice(leather,r))
   box(x,1.773,z,.65,.038,.052,0xb79a79)
  }
 }else{
  for(let i=0;i<2;i++)for(let j=-3;j<=3;j++){
   const x=j*.21,z=i*.21-.114,l=.737+r()*.658
   pole(x,.412,z,.098,l,choice(leather,r))
   pole(x,.412+l,z,.069,.009,0xc9a87f)
   pole(x,.422+l,z,.044,.01,0x473526)
  }
  box(0,.663,.296,1.658,.032,.039,steel)
 }
}
