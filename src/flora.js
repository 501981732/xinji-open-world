import {plant} from './canopy.js'
import {PI,cos,sin,random,hash,min,round,choice} from './math.js'
import {tint,faceUV} from './mesh.js'

const foliage=[0x769348,0x65903b,0x5b802b,0x718c38,0x88a333,0x679444,0x96ac4f,0x637e2e]
const leaves=[4,6,7].map(i=>faceUV(i%4,i>>2,4,2,.005))
export function tree(kit,x,y,z,h=9,form=0,level=1,seed=hash(round(x*11),round(z*11))){
 plant(kit,x,y,z,h,form,level,seed)
}
export function bush(kit,x,y,z,w=2,h=1,seed=hash(round(x),round(z))){
 const r=random(seed),m=kit.get('leaves'),a=r()*PI,c=choice(foliage,r)
 const footprint=w*(.34+r()*.13)
 for(let i=0;i<6;i++){
  const t=a+i*2.399,q=cos(t),p=sin(t)
  const rad=i===0?0:(.41+r()*.24)*footprint
  const H=h*(i===0?1.29:.94+.24*r()),b=w*(.26+r()*.141)
  const A=x+rad*q,B=z+rad*p
  const X=A+q*footprint*.195,Z=B+p*footprint*.195
  m.quad([A-b*p,y-.16,B+b*q],[A+b*p,y-.16,B-b*q],[X+b*p,y+H,Z-b*q],[X-b*p,y+H,Z+b*q],tint(c,.404),leaves[i%3],tint(c,1.56),[q*.67,.74,p*.67])
 }
 for(let i=0;i<2;i++){
  const t=a+i*1.3,w2=footprint*.98
  const u=cos(t)*w2,v=sin(t)*w2,y1=y+h*.63
  m.quad([x-u-v,y1-h*.4,z-v+u],[x+u-v,y1-h*.4,z+v+u],[x+u+v,y1+h*.41,z+v-u],[x-u+v,y1+h*.41,z-v-u],tint(c,.82),leaves[i],tint(c,1.43),[.12,.94,.18])
 }
 kit.get('shadow').flat(x,y+.14,z,w*1.3,w*1.18,a,0x26301e)
}
export function tufts(kit,x,y,z,w,h,color,a=0){
 const m=kit.get('grass')
 m.face(x,y-.06,z,w,h,a,tint(color,.51),undefined,tint(color,1.28))
 m.face(x,y-.06,z,w*.94,h*.94,a+1.38,tint(color,.5),undefined,tint(color,1.1))
}
export function bench(k,x,y,z,a=0){
 const m=k.get('solid'),c=cos(a),s=sin(a)
 for(let i of [-1,1]){
  m.box(x+i*.69*c,y+.24,z+i*.69*s,.11,.48,.54,0x313b37,a)
  m.box(x+i*.69*c+.22*s,y+.58,z+i*.69*s-.22*c,.064,.68,.07,0x384137,a)
 }
 for(let i=-1;i<2;i++){
  m.box(x-.164*i*s,y+.487,z+.164*i*c,1.84,.062,.152,0x995c36,a)
  m.box(x+.22*s,y+.776+.116*i,z-.22*c,1.84,.105,.075,0x955a35,a)
 }
}
export function lamp(kit,x,y,z,ang,high=9,red=false,twin=false){
 const solid=kit.get('solid'),glow=kit.get('glow'),light=kit.get('light'),ca=cos(ang),sa=sin(ang)
 const c=0x8a9596
 solid.pole(x,y-.08,z,.15,high,c,.073,7)
 solid.pole(x,y,z,.235,.78,0x4a5355,.17,7)
 for(const dir of twin?[1,-1]:[1]){
  const d=dir*min(2.66,high*.281),s=sa*d,u=ca*d
  solid.tube(x,y+high-.47,z,x+u*.67,y+high+.16,z+s*.67,.086,c,.056)
  solid.tube(x+u*.67,y+high+.16,z+s*.67,x+u,y+high+.21,z+s,.064,c,.051)
  solid.box(x+u,y+high+.22,z+s,1.14,.17,.43,0x59696a,ang)
  light.box(x+u,y+high+.123,z+s,.94,.045,.36,0xffe8ad,ang)
  for(let k=0;k<2;k++)glow.face(x+u,y+high-2.4,z+s,5.2,5,ang+PI/2*k,0xffda8a)
  kit.get('pool').flat(x+u,y+.175,z+s,16,18,ang,0xffdf90)
 }
 if(red){
  const a=ang+PI/2
  for(const d of [-1,1]){
   const xx=x-.79*sa*d,zz=z+.79*ca*d
   solid.tube(x,y+high*.69,z,xx,y+high*.69,zz,.038,c)
   solid.tube(xx,y+high*.69,zz,xx,y+high*.69-.57,zz,.022,0x773312)
   solid.ellipsoid(xx,y+high*.69-.77,zz,.334,.44,.334,0xcd1b0e,9,5)
   light.pole(xx,y+high*.69-1.21,zz,.155,.084,0xffba4d,.155,7)
   solid.pole(xx,y+high*.69-1.61,zz,.025,.416,0xc62f10,.067,5)
   glow.face(xx,y+high*.69-1.65,zz,1.85,1.85,a,0xff5623)
  }
 }
}
export function bollard(k,x,y,z,r=.12){
 const m=k.get('solid')
 m.pole(x,y,z,r,.69,0x545d5d,r*.94,8);m.pole(x,y+.51,z,r*1.01,.075,0xf0c56b,r,8)
}

// Globes and gold-coloured arms visible in evening views of Jiaoyu Road.
// The light curves, planting and spacing are modelled for the game.
export function plazaLamp(k,x,y,z,a){
 const m=k.get('solid'),light=k.get('light'),glow=k.get('glow'),brass=0xc79242,paint=0xc6b99b
 const globes=(u,t,v,scale)=>{
  m.pole(u,t-.14*scale,v,.124*scale,.181*scale,brass,.252*scale,8)
  light.ellipsoid(u,t+.27*scale,v,.28*scale,.302*scale,.28*scale,0xfff5bf,8,5)
  for(const b of [a,a+PI/2])glow.face(u,t-.894*scale,v,2.45*scale,2.45*scale,b,0xffdf86)
 }
 m.pole(x,y,z,.299,.734,0x393c3b,.239,8)
 m.pole(x,y+.69,z,.209,7.92,paint,.087,8)
 for(const t of [.743,1.138,5.26,7.59,8.16])m.pole(x,y+t,z,t>5?.163:.233,.153,brass,t>5?.189:.217,9)
 for(let j=0;j<6;j++){
  const ang=a+j*PI/3,c=cos(ang),s=sin(ang),d=j%2?.673:1.14
  const u=x+c*d,t=y+(j%2?8.287:7.811),v=z+s*d
  m.tube(x,y+7.04,z,u,t-.37,v,.061,brass,.061,6)
  m.pole(u,t-.37,v,.066,.38,brass,.103,7)
  globes(u,t,v,.846)
 }
 globes(x,y+8.646,z,1.197)
 for(const sign of [-1,1]){
  const X=x+.73*sin(a)*sign,Z=z-.73*cos(a)*sign
  m.tube(x,y+6.16,z,X,y+6.115,Z,.054,brass,.053,6)
  m.tube(X,y+6.115,Z,X,y+5.82,Z,.021,brass)
  light.ellipsoid(X,y+5.454,Z,.291,.4,.291,0xde3820,9,5)
  m.pole(X,y+4.681,Z,.022,.444,0xb73e11,.053,6)
  m.pole(X,y+5.013,Z,.119,.09,brass,.183,6)
  glow.face(X,y+4.81,Z,1.38,1.36,a+PI/2,0xff6622)
 }
 k.get('pool').flat(x,y+.16,z,20,17,a,0xffe3a6)
}
