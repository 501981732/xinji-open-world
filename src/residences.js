import {PI,abs,sin,cos,round,floor,ceil,min,max,random,choice,clamp} from './math.js'
import {canvas,tex,tint,blend,white} from './mesh.js'
import {signUV} from './paint.js'
import {bush,tree,bench} from './flora.js'
import {fubeiYards,fubeiRoof,planted} from './fubeiYards.js'
import {tradeFront} from './trade.js'
import {inEast} from './citySlabs.js'
import {inQing,qingCourt} from './qinghe.js'
import {farmCourts} from './nongmao.js'
import {inRevision} from './homeBlocks.js'

// A bay comprises a strip of wall, a recessed window and a lower parapet.
// Room light and sky reflections are driven by the blue channel excess of
// the glass, independently of the warm brick and limestone vertex colours.
function apartmentSheet(){
 const r=random(74)
 return tex(canvas(2048,1536,c=>{
  const fill=(s,x,y,w,h)=>{c.fillStyle=s;c.fillRect(x,y,w,h)}
  const vert=(start,end,...cols)=>{
   const g=c.createLinearGradient(0,start,0,end)
   cols.forEach((u,i)=>g.addColorStop(i/(cols.length-1),u))
   return g
  }
  for(let type=0;type<8;type++){
   const loggia=type===1||type===3||type===6,grille=type===5,small=type===4
   const outer=small?37:loggia?4:type===2?31:grille?21:18
   const wy=loggia?12:small?24:20,ww=128-2*outer,wh=loggia?101:small?59:64
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    c.save();c.translate(type%4*512+i*128,(type>>2)*768+j*128)
    c.beginPath();c.rect(0,0,128,128);c.clip()
    fill(vert(0,128,'#d2d2cf','#f4f2f0','#f9f9f7','#ededeb'),0,0,128,128)
    const courses=type===2||type===7?16:4
    for(let v=0;v<courses;v++){
     const h=128/courses,y=v*h,dx=type===2||type===7?28:63
     fill('#2c1d1216',0,y,128,1.1)
     for(let x=(v%2?-dx*.5:0);x<128;x+=dx){
      fill('#1f140d12',x,y,1.05,h);fill(r()<.51?'#ffffff0b':'#27160508',x+1,y+1,dx-1,h-1)
     }
    }
    const frame=type===2||type===7?'#c1c1ba':'#414348'
    const floorline=type===1||type===6
    if(floorline){
     fill('#71716f',0,1,128,6)
     fill('#36353255',0,8,128,3)
    }
    fill('#3d332555',outer-3,wy-2,ww+6,wh+8)
    fill('#dddcd8',outer-3,wy-3,ww+5,wh+5)
    fill('#373634',outer-1,wy-1,ww+2,wh+2)
    fill(vert(wy,wy+wh,choice(['#5e7c88','#496276','#7593a1','#718590','#8799a6'],r),'#354958','#243342'),outer,wy,ww,wh)
    const n=type===3?5:small?2:loggia?4:3
    const bars=ww/n
    for(let k=0;k<n;k++){
     const x=outer+bars*k
     if(r()<.34){
      const curtain=choice(['#b9b3a7','#b4aba0','#857770','#a19b93','#70726b','#9e8e84'],r)
      const h=r()<.65?wh:wh*(.22+r()*.71)
      fill(curtain,x,wy,bars,h)
      for(let l=1;l<bars;l+=3.3)fill('#1b131331',x+l,wy,1.9,h)
     }else if(r()<.16)fill('#1c252e',x,wy+wh*.26,bars,wh*.74)
     if(k>0)fill(frame,x-1.05,wy,2.1,wh)
    }
    fill(vert(wy,wy+wh*.21,'#18131280','#1c1f2200'),outer,wy,ww,wh*.22)
    fill(frame,outer,wy+wh*(loggia?.68:.26),ww,2.2)
    if(loggia){
     fill('#31302b87',outer,wy+wh*.71,ww,wh*.29)
     if(type===6){
      for(let x=outer;x<128-outer;x+=5)fill('#454440',x,wy+wh*.72,1.7,wh*.29)
      fill('#292927',outer,wy+wh*.72,ww,2.1)
     }
     if(r()<.23){
      for(let j=0;j<4;j++){
       const x=outer+8+r()*86,y=wy+wh*.69
       fill('#37271f66',x+3,y-13,8,12)
       fill(choice(['#904641','#47513e','#99917f','#805932'],r),x,y-10,10,10)
       fill('#616646',x-1,y-15,12,6)
      }
     }
    }
    const y=wy+wh+2
    fill('#ebe9dd',outer-3,y,ww+6,2.6)
    fill(vert(y+3,y+9,'#14121270','#46454300'),outer-6,y+3,ww+11,7)
    if(grille||!small&&!loggia&&r()<.63){
     const l=grille?outer-4:outer+ww-29,t=y+7
     fill('#0807013a',l+3,t+3,32,18);fill('#d2d2c9',l,t,32,18)
     c.fillStyle='#4f514d';c.beginPath();c.arc(l+10,t+9,7.4,0,PI*2);c.fill()
     for(let f=1;f<8;f++)fill('#aeada7',l+2,t+1+f*2,16,.91)
     fill('#b1583f',l+22,t+3,7,2)
    }
    if(type===5){
     fill('#575650',0,0,14,128)
     for(let i=1;i<128;i+=4)fill('#aca799',0,i,14,2)
    }
    for(let i=0;i<227;i++)fill(r()>.5?'#f8ecd90d':'#2812040e',r()*128,r()*128,1,1.8)
    c.restore()
   }
  }
 }))
}
export function homeMaterial(paint,diffuse,U){
 return paint(diffuse({map:apartmentSheet()}),'lodgings',U,{
  map:`
   float idx=floor(vMapUv.x/128.);
   vec2 room=vec2(vMapUv.x-idx*128.,vMapUv.y);
   vec2 square=vec2(.25,.16666667)*room;
   vec2 offset=vec2(mod(idx,4.),1.-floor(idx*.25));
   vec2 k=vec2(.25,.5);
   vec4 decal=textureGrad(map,k*(offset+fract(square)*.995+.0025),dFdx(square)*k,dFdy(square)*k);
   float glass=smoothstep(.012,.059,decal.b-decal.r);
   vec2 id=floor(room)+vec2(11.*idx,3.5*floor(xjWorld.y*.007));
   float pick=xjHash(id);
   vec3 faceTint=mix(vec3(1.),vec3(1.11+.61*pick)/max(vColor.rgb,vec3(.001)),glass);
   diffuseColor.rgb=decal.rgb*faceTint;
  `,
  light:`
   vec3 dir=reflect(normalize(-vViewPosition),normal);
   vec3 refl=(vec4(dir,0.)*viewMatrix).xyz;
   float sheen=smoothstep(-.21,.44,refl.y);
   float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
   float open=smoothstep(.62,.74,pick)*glass;
   vec3 illum=mix(vec3(1.,.572,.244),vec3(.547,.753,1.),smoothstep(.858,.88,pick));
   outgoingLight+=glass*(.1+.32*sheen+.26*edge)*xjSky*(1.-xjNight);
   outgoingLight+=(decal.b*2.3+.13)*open*xjNight*illum;
  `,head:true})
}

const styles=[
 [],
 [0xe1c6a5,0xab7050,0x916044,0xf1dfc8,0x69635e,1],
 [0xf1e7d5,0xc9ae90,0x8a7564,0xfaeedb,0x5b5a58,3],
 [0xc27c5b,0x935944,0x794535,0xf1dac1,0x766259,6],
 [0xe0ddd5,0x9a9084,0x75675c,0xeee8dc,0x525764,3],
 [0xe1d0b2,0xba997a,0x7c6958,0xf6e2ca,0x67615c,1],
 [0xdcd8cc,0xa19d97,0x766f63,0xebe5d8,0x675e58,3],
 [0xe5d6b9,0xb59981,0x946452,0xf3e7d7,0x685953,2],
 [], // material market uses tradeFront
 [0xe0b6a6,0x9f5146,0x864135,0xf9d9d2,0x704349,6],
 [0xe6cca1,0xa79179,0x774c42,0xe8d6c1,0x604646,3],
 [0xddd0b0,0xa88b6c,0x805943,0xf8edcd,0x766358,1],
 [0xe9d7bc,0xb49275,0x966949,0xf6e2cb,0x5c4541,3],
 [0xe2d1b7,0xb0866d,0x915c49,0xf6eace,0x965341,1],
 [0xedd7b7,0x9a7858,0x846148,0xf2dbc1,0x795343,1],
 [0xd7bca0,0xb3866c,0x875a48,0xecd7be,0x875f4d,3],
 [0xe8cfa2,0xbd9777,0x875e50,0xeedabd,0x774e45,1],
 [0xe3d3bb,0xb89c88,0x786453,0xf2e2d3,0x685757,3],
 [0xe9d5af,0xbb9d78,0x826953,0xf0dfbd,0x534541,1],
 [0xe6cea4,0xc09c71,0x766044,0xf3e5c7,0x5e493f,3],
 [0xe3cbb5,0xb68770,0x7f5644,0xf6e7d4,0x634e4a,3],
 [0xe2d5be,0xbba287,0x8b7256,0xeedfca,0x63605c,1],
 [0xe1ccb7,0x967365,0x80503d,0xefe3d3,0x664944,6],
 [0xe0ceb9,0xaa9080,0x795443,0xf1e3d1,0x635450,1],
 [0xe8d9bd,0xc4a281,0x91624c,0xf4dec1,0x805347,3],
 [0xe0d3bf,0xaba394,0x665446,0xf1e8d8,0x51545a,3],
 [0xd9c5ac,0xa97860,0x8d6050,0xf2dfcb,0x936655,1],
 [0xe2d0bb,0xb8a390,0x947464,0xf7e6d5,0x827560,6],
 [0xe7c78b,0xd6ad75,0x733b38,0xefdbaf,0x977152,2],
 [0xd6c2ad,0xa48c7a,0x73625e,0xe9ded3,0x615c5a,6],
 [0xe2c39b,0xb3896e,0x825045,0xeed5ba,0x836754,1],
 [0xd9c7b0,0xb19582,0x7c6554,0xeee2cc,0x615248,3]
]
export function residence(k,g,b,level){
 const {x,z,w,d,h,ang,si,co,floors,step,scheme,seed,stores}=b
 if(stores===3||stores===2)return tradeFront(k,g,b,level)
 const y=g.height(x,z),a=ang,m=k.get(level?'solid':'distant'),R=random(seed),rich=level===2
 const [wall,accent,base,ivory,cap,balcony]=scheme===5&&x<1026?
  [0xd3bda4,0x846355,0x7e6050,0xe5d6bb,0x584a46,1]:styles[scheme]
 const blockRed=scheme===9&&floors>=18,band=scheme===10&&!stores
 const ochre=scheme===28
 const front=d*.5,edge=w*.5,roof=ochre?0xa7998c:fubeiRoof(scheme,floors,stores,seed)
 const X=(u,v)=>x+co*u-si*v,Z=(u,v)=>z+si*u+co*v
 function box(u,l,v,du,dh,dv,c,t=c,bottom=false){
  m.box(X(u,v),y+l,Z(u,v),du,dh,dv,c,a,t,bottom)
 }
 if(band||blockRed){
  // Dark high cornices and broad corner strips are visible from the
  // market forecourt even when the houses are in the distant LOD.
  const brick=blockRed?0x934a40:0x765055,lo=band?4.8:2.13
  for(const s of [-1,1]){
   const pos=(edge+.166)*s
   box(pos,h-lo*.5+.77,-.14,.62,lo+.67,d+.07,base,brick)
   box(pos,h-lo+.08,-.21,.94,.322,d+.32,accent,base)
   box(pos,h+1.094,-.23,.891,.33,d+.1,cap,base)
   if(blockRed){
    for(const t of [-1,1])box(pos,h*.5,t*(front-2.59),.96,h,5.23,tint(base,.76),accent)
    box(pos,h*.5,1.94,.78,h,6.968,accent,wall)
   }
  }
  if(level===0)box(0,h-lo*.48+.69,0,w+.33,lo+.55,d+.449,base,brick)
 }
 if(level===0){
  if(floors<4)box(0,h*.5-.18,0,w,h+.36,d,tint(accent,.72),blend(wall,cap,.38))
  else{
   // Four quads at skyline distance. Keep the same windows and night
   // lighting when a distant tile hands over to the detailed balconies.
   const pane=k.get('homes'),sill=tint(accent,.76),high=tint(wall,1.01)
   for(let j=0;j<4;j++){
    const ang=a+j*PI/2,width=j%2?d:w,axis=j%2?edge:front
    const leftward=j===0?balcony:j===2?5:4
    const dx=(seed%4)+leftward*128,dy=(seed>>>4)%6
    pane.face(x-sin(ang)*axis,y-.336,z+cos(ang)*axis,width,h+.35,ang,sill,[dx,dy,dx+max(2,round(width/(j%2?5.4:3.52))),dy+floors],high)
   }
   if(floors>=10)box(0,h-.8,0,w+.223,1.66,d+.38,base,accent)
  }
  m.flat(x,y+h+.04,z,w,d,a,roof)
  if(floors>10){
   const n=max(1,round(w/(floors>15?29.6:23.3)))
   for(let i=0;i<n;i++)box(((i+.5)/n-.5)*w,h+1.62,-front*.6,min(9.31,w/n*.34),3.95,6.09,wall,cap)
  }
  if(blockRed||band)for(const t of [-1,1])box(t*(edge-3.91),h+1.91,-front+2.8,7.8,4.53,6.18,accent,base)
  return
 }
 const surface=k.get('homes')
 const left=(seed%4),first=(seed>>4)%6
 const bay=(id,u,H,v,width,num,c,theta=a,n=floors,v0=0)=>{
  const start=id*128+left
  if(ochre&&n===floors&&!v0){
   const baseFloors=floors<10?2:3,bottom=baseFloors*H/n
   surface.face(X(u,v),y,Z(u,v),width,bottom,theta,tint(base,.75),[start,first,start+num,first+baseFloors],base)
   v0+=bottom;H-=bottom;n-=baseFloors
  }
  surface.face(X(u,v),y+v0,Z(u,v),width,H,theta,tint(c,.68),[start,first,start+num,first+n],c)
 }
 const noise=R()*.1+.94
 const light=tint(wall,noise)
 const dark=tint(accent,noise)
 const units=max(1,round(w/(floors>15?29.6:23.3))),span=w/units
 const cornice=floors>=15?.72:.46,body=h-.42
 box(0,.16,0,w+.03,1.34,d+.04,tint(base,.56),base)
 // Stepped lift and stair cores make the two sides visibly different.
 for(let j=0;j<units;j++){
  const u=(j+.5)*span-edge,bays=max(4,round(span/3.41)),uw=span/bays
  bay(scheme===3?7:ochre?2:0,u,body,front-.14,span,bays,light)
  bay(scheme===3||ochre?2:5,u,body,-front+.33,span,bays,light,a+PI)
  const count=bays>=7?2:1
  for(let t=0;t<count;t++){
   const pos=u+(count===1?0:t===0?-1:1)*uw*(bays/2-1.4)
   const sw=uw*(count===1?2.2:1.91)
   const face=front+.75
   box(pos,body/2,face-.52,sw+.23,body,1,tint(dark,.56),dark)
   bay(balcony,pos,body,face,sw,2,ochre?wall:ivory)
   if(rich){
    for(let i=1;i<floors;i++){
     const yf=i*body/floors
     const f=k.get('detail')
     f.face(X(pos,face+.05),y+yf-.108,Z(pos,face+.05),sw+.21,.173,a,scheme===3?ivory:cap)
     if(i%4===0||i<floors*.3)f.flat(X(pos,face-.012),y+yf+.058,Z(pos,face-.012),sw+.32,.44,a,ivory)
    }
    for(const s of [-1,1])box(pos+s*(sw*.5+.115),body/2,face-.41,.29,body,1.28,dark,ivory)
   }
   box(pos,h-.29,front+.18,sw+.64,.64,1.59,cap,ivory)
  }
  const core=clamp(span*.235,4.1,7.61)
  box(u,body*.5,-front-.245,core+.6,body,1.29,tint(base,.67),dark)
  bay(4,u,body,-front-.93,core*.83,2,ivory,a+PI)
  // Roof lift houses, fascias and service doors are visible from the glider.
  const shaft=floors>14?4.74:floors>7?3.45:2.29
  box(u,h+shaft*.5-.22,-front+1.89,core+.6,shaft,5.71,dark,light)
  box(u,h+shaft-.16,-front+1.89,core+1.34,.34,6.07,cap,ivory)
  if((scheme===1||scheme===2||scheme===5)&&!stores&&floors>12){
   const facing=scheme===2?ivory:base
   const recess=scheme===2?.52:1.21
   const blade=scheme===2?2.34:1.56
   box(u,h+shaft-.047,-front+2.56,core+3.46,.43,8.05,dark,roof)
   box(u,h+shaft+.141,-front+2.56,core+3.73,.21,8.29,cap,facing)
   box(u,h+.42,front-.38,span,.921,.51,base,ivory)
   for(const end of [-1,1]){
    const px=u+end*(span*.5-1.24)
    box(px,h+1.02,front*.33,blade,2.36,front+.81,facing,ivory)
    box(px,h+2.29,front*.33,blade+.25,.37,front+1.24,dark,roof)
    box(px,body*.5,front-.427,1.37,body,recess,dark,ivory)
   }
   for(const level of [step*2+.63,h-step*2.27]){
    box(u,level,front+.62,span,.351,.71,base,ivory)
    box(u,level+.263,front+.724,span,.113,.98,accent,facing)
   }
  }
  if(scheme>=9&&scheme<14&&floors>=16){
   const color=blockRed?0x9e5042:band?0x774646:base
   box(u,h+.22,-front-.1,span+.08,1.263,.84,color,accent)
   box(u,h+1.45,-front+.41,core*1.7,3.46,4.42,color,wall)
   box(u,h+3.31,-front+.41,core*1.82,.43,5.25,accent,base)
   box(u,h+.31,front-.32,span,1.1,.67,base,accent)
   for(const s of [-1,1]){
    const c=u+s*(span*.5-2.585)
    box(c,h+1.8,-front+3.78,5.06,3.88,7.3,color,accent)
    box(c,h+3.88,-front+3.78,5.44,.4,7.59,base,ivory)
    if(blockRed){
     box(c,body*.501,-front-.49,5,body,.65,tint(base,.71),accent)
     bay(4,c,body,-front-.856,2.86,1,wall,a+PI)
    }
   }
  }
  if(ochre){
   // Photo reference: solid oxblood base, pale ochre walls and straight
   // pairs of stair housings just above the horizontal cornice.
   const skirt=step*(floors<10?2:3)
   for(const dir of [-1,1]){
    box(u,skirt,dir*(front+.218),span,.282,1.631,base,accent)
    box(u,h-.092,dir*(front+.044),span+.31,.489,1.986,accent,ivory)
    for(const side of [-1,1])box(u+side*(span*.5-.3),skirt*.5,dir*front,.69,skirt,.861,base)
   }
   box(u,h+shaft+.142,-front+1.94,core+1.96,.51,6.869,accent,ivory)
   if(floors>10)for(const t of [-1,1]){
    box(u+t*core*.5,h*.54,-front-1.074,.54,h*.94,.62,accent,ivory)
   }
  }else if(scheme>=14&&floors>=14){
   // Warm glazed bays, brown four-storey base and paired lift caps.
   const hi=scheme===16||scheme===18||scheme===19,hat=hi?0x504c54:0x806054
   const baseH=step*(hi?3:4)
   for(const dir of [-1,1]){
    const v=dir*(front+1.075)
    box(u,baseH+.22,v,span,.49,.52,base,accent)
    box(u,baseH-.1,v,span+.1,.17,.59,cap,base)
    box(u,h-3.5,v,span,.354,.55,cap,accent)
    box(u,h+.15,v,span+.4,.57,.73,base,ivory)
    box(u,h+.52,v,span+.55,.18,.92,cap,base)
    for(const side of [-1,1]){
     const pos=u+side*(span*.5-.65)
     box(pos,baseH*.49,v+.01,1.15,baseH,.64,tint(base,.8),accent)
     box(pos,body*.51,v,.65,body*.978,.42,tint(accent,.72),accent)
    }
   }
   const v=-front+2.1
   if(hi){
    box(u,h+shaft*.51,v,core+1.45,shaft+1,7.3,accent,wall)
    for(let i=0;i<=6;i++)box(u,h+shaft+.71+.368*i,v,core+2.1-.84*i,.41,8.16-.84*i,tint(hat,.69),hat)
    if(rich)for(const j of [-1,0,1])box(u+j*2.07,h+shaft+3.93,v,.086,3.58-abs(j),.086,0x6a6255)
   }else box(u,h+shaft+.04,v,core+2,.5,6.66,hat,ivory)
  }
  box(u,h+shaft+.18,-front+1.89,core*.81,.41,4.31,tint(base,.85),roof)
  if(rich){
   box(u,h+1.09,-front+4.78,1.23,2.19,.075,cap)
   for(let s of [-1,1]){
    box(u+s*core*.388,h+shaft*.55,-front+4.79,1.1,.86,.1,0x4a4b47)
    box(u+s*core*.56,body*.5,-front-.94,.41,body,.44,base,ivory)
   }
   for(let i=0;i<3;i++){
    const v=u-span*.395+span*.263*i
    box(v,h+.36,front*.46,1.22,1.23,.94,0x969592,0xcccac0)
    box(v,h+.86,front*.46,1.39,.23,1.09,cap,ivory)
   }
  }
  if(!stores){
   const gate=-front-1.01
   box(u,1.92,gate,4.76,3.93,.77,base)
   box(u,1.65,gate-.47,2.44,3.21,.11,0x24383c)
   box(u,1.82,gate-.53,.06,3.01,.15,0xc3b596)
   box(u,3.55,gate-.95,5.21,.35,2.94,ivory,cap,true)
   for(const s of [-1,1]){
    box(u+s*2,1.74,gate-.96,.52,3.31,1.86,base,accent)
    if(rich)k.get('light').face(X(u+s*2,gate-1.93),y+1.87,Z(u+s*2,gate-1.93),.15,.71,a+PI,0xffdc9d)
   }
   box(u,.13,gate-1.05,5.51,.33,3.4,base,0xb1a79a)
  }
 }
 for(const s of [-1,1]){
  const u=edge*s,theta=a-s*PI/2
  m.face(X(u,0),y-.21,Z(u,0),d-.23,h+.21,theta,tint(dark,.54),light)
  bay(4,u+s*.062,body,-front*.35,d*.196,1,dark,theta)
  for(const t of [-1,1])box(u-s*.25,h/2,t*(front-.36),.75,h,.94,tint(accent,.65),ivory)
  if(ochre){
   box(u+s*.055,step*(floors<10?1:1.5),0,.15,step*(floors<10?2:3),d,base)
   bay(4,u+s*.137,body,front*.268,d*.196,1,wall,theta)
   if(rich)for(let i=1;i<floors;i++)if(((i+seed)>>>0)%5<2){
    box(u+s*.51,i*body/floors+.726,front*.34,.61,.591,.95,0xaba599,0xd8d2c5)
   }
  }
  if(rich){
   box(u+s*.22,body/2,front*.5,.42,body,1.44,tint(base,.86),dark)
   box(u+s*.18,body/2,-front*.74,.49,body,.67,dark,ivory)
  }
 }
 // Flat top with light strata. Avoid glowing roofs in the night view.
 m.flat(x,y+h-.057,z,w,d,a,roof)
 for(const s of [-1,1]){
  box(s*(edge-.085),h+.14,0,.22,.53,d,accent,ivory)
  box(0,h+.16,s*(front-.075),w+.09,.55,.28,accent,ivory)
 }
 for(let l of [body-2*step,stores?3.57:2*step,body+.09]){
  if(l<3.2)continue
  box(0,l,0,w+cornice,.237,d+cornice,cap,ivory,true)
 }
 if(floors>16){
  for(const s of [-1,1]){
   const u=s*(edge-1.31)
   box(u,h+.66,-.52,2.66,1.83,d+.34,accent,ivory)
   box(u,h+1.62,-.52,3.38,.28,d+.84,base,ivory)
  }
 }
 if(stores){
  const n=round(w/7.8),tw=w/n
  for(let i=0;i<n;i++){
   const u=(i+.5)*tw-edge,idx=floor(R()*32)
   box(u,2.05,front+.56,tw-.13,4.19,.61,tint(base,.67),base)
   k.get('sign').face(X(u,front+.888),y+.22,Z(u,front+.888),tw-.4,2.63,a,white,signUV(96+idx))
   box(u,3.57,front+1.02,tw-.12,1.17,.52,0x282e2f,0x726b60,true)
   k.get('sign').face(X(u,front+1.296),y+3.036,Z(u,front+1.296),tw-.29,1.054,a,white,signUV(64+idx))
   if(rich){
    for(let t of [-1,1])box(u+t*(tw/2-.09),2.07,front+.95,.2,4.04,.4,ivory)
    box(u,.117,front+1.35,tw,.242,1.35,0x9c9991,0xbfb9ad)
   }
  }
 }
 if(rich)k.get('shadow').flat(x,y+.053,z,w*1.32+6,d*1.72+6,ang,0x181815)
}


// Ground follows the same elevation field as walking and driving. Gardens
// deliberately stay separate from the route graph: private lanes are scenery.
const beds=[
 ...[3397,3608].flatMap(x=>[544,594,640,680,714,753,787,815,865,896,925].map(z=>[x-(z-530)*.012,z,45,11])),
 [3468,556,49,16],[3547,556,52,16],
 ...[3462,3541].flatMap(x=>[603,639,677,714,863,897].map(z=>[x-(z-530)*.012,z,41,11])),
 [3462,925,44,10],
 [1681,-2603,72,14],[1776,-2602,85,12],[1866,-2601,58,14],[1681,-2653,72,15],[1776,-2652,85,15],[1866,-2651,58,15],
 [1199,-2463,62,25],[1330,-2461,59,28],[1260,-2435,30,30],
 [1189,-2537,58,46],[1262,-2535,47,45],[1336,-2534,56,48],
 [1194,-2632,62,42],[1261,-2637,39,48],[1338,-2626,54,46],
 [724,-1867,43,21],[725,-1811,47,13],[726,-1771,48,12],[727,-1733,47,12],
 [741,-1620.6,62,7],[739,-1588,62,8],[739,-1556,68,9],[739,-1522,63,9],[738,-1490,62,7],
 [868,-1616,41,8],[950,-1612,45,12],[1051,-1615,61,11],[1041,-1581,65,8],
 [860,-1535,38,10],[931,-1860,31,46],[979,-1856,54,29],[1018,-1853,16,33],
 [931,-1806,38,9],[988,-1806,47,10],[942,-1765,40,19],[992,-1765,40,17],
 [944,-1716,38,19],[995,-1713,34,26],
 [876,-1865,44,12],[876,-1808,42,16],[870,-1759,38,16],[867,-1713,35,10],
 [1075,-1835,44,22],[1078,-1767,39,19],[1076,-1712,36,11],
 [1188,-1828,58,46],[1261,-1841,53,24],[1260,-1797,47,14],[1340,-1824,62,43],
 [1184,-1746,46,14],[1260,-1745,48,14],[1341,-1744,53,14],
 [1185,-1704,37,6],[1253,-1704,44,6],[1343,-1703,45,6],
 [1190,-1596,61,30],[1273,-1596,60,33],[1374,-1598,47,17],
 [1196,-1523,46,12],[1282,-1522,54,12],[1373,-1521,49,12],
 [1197,-2329,67,23],[1312,-2327,82,24],[1267,-2269,17,56],
 [1195,-2259,71,17],[1321,-2255,72,17],[1186,-2202,51,12],[1323,-2202,78,12],
 [900,-2069,46,12],[982,-2069,56,12],[949,-2031,69,11],[959,-1989,87,10],
 [1079,-2065,40,25],[1075,-1999,39,24]
]
function plane(m,g,x,z,w,d,h,c,a=0,scale=.125){
 const nx=ceil(w/17),nz=ceil(d/21),co=cos(a),si=sin(a)
 const pt=(i,j)=>{
  const u=(i/nx-.5)*w,v=(j/nz-.5)*d
  const X=x+u*co-v*si,Z=z+v*co+u*si
  return [X,g.height(X,Z)+h,Z]
 }
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const k=w/nx*scale,l=d/nz*scale
  m.quad(pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),c,[k*i,l*j,k*(i+1),l*(j+1)])
 }
}
const paths=[
 [3503,492,298,8.48],[3650,673,6.871,346],[3358,716,5.61,459],
 [3503.5,675,4.51,146],[3430.6,716,4.55,443],[3576.64,721,5.84,454],
 [3502.41,529,279.15,5.141],[3499.51,751,270,4.87],[3496.21,959,257,4.56],
 [1783,-2462,286.1,163.98],[1782,-2552,293,19.63],[1728,-2622,7.4,146],[1824,-2622,6.68,145],[1784,-2614,265.54,5.47],[1784,-2662,265.54,5.47],
 [1250,-2405,15.5,32],[1265,-2380,226,31.4],[1148,-2551,5.1,288],
 [1232,-2581,4.8,180],[1298,-2580,4.78,182],[1374,-2553,4.8,274],
 [1267,-2444,212,3.9],[1255,-2564,222,4.35],[1256,-2660,223,4],
 [1417,-2575,21.5,175],
 [775,-1783,4,201],[723,-1879,64,4.1],[721,-1819,63,4.2],
 [786,-1556,3.57,179],[883,-1612,3.7,13],[999,-1595,5,86],[981,-1616,103,3.5],
 [831,-1783,5.37,222],[908.1,-1782,4.24,196],[1040,-1782,5,217],
 [953,-1845,244,4.02],[955,-1798,244,4.15],[953,-1751,249,4.2],[953,-1703,245,3.98],
 [972,-1693,6.8,49],[966,-1717,102,3.05],
 [1146,-1788,5.1,195],[1222.4,-1793,4.1,185],[1299,-1784,4.8,198],[1380,-1783,6.4,194],
 [1263,-1883,234,4.7],[1275,-1812,259,5.2],[1263,-1734,233,3.5],[1267,-1676,238,4.3],
 [1260,-1889,5,13],[1260,-1794,4.7,23],[1391,-1802,25,5.3],
 [1277,-1575,269,4.2],[1231,-1588,4,61],[1328,-1557,4.8,136],
 [1266,-2253,238,4.1],[1268,-2202,235,4.5],[1269,-2239,4.4,139],
 [903,-2028,4.3,142],[1031,-2038,5.3,179],[983,-1989,199,4.4],[981,-2077,171,4.4],
 [963,-1969,12.8,58],[1085,-2013.5,56,10.7],
 [779,-1588.4,23,10.8],[778,-1812.5,22,10.8],[972,-1674,22,13.3],
 [970,-2035,4.61,99],[1066,-2013.5,88,4.76],
 [1418,-1790,12.2,235],[1416,-1542,14.5,24],[1417,-2256,18.8,176],
 [1106,-1794,21,12],[972,-1680,24,22],[1262,-1901,30,28]
]
function withinCell(x,z,i,j){return floor(x/256)===i&&floor(z/256)===j}
export function courtyard(k,g,tx,tz,rich){
 if(tx>=2&&tx<=5&&tz>=9&&tz<=11)return farmCourts(k,g,tx,tz,rich,plane)
 if(tx<0||tx>=4&&tx<=8&&tz>=-3&&tz<=4)return qingCourt(k,g,tx,tz,rich,plane)
 if((tx<2||tx>7||tz< -11||tz> -6)&&(tx<13||tx>14||tz<1||tz>3))return
 if(tz<=-6&&tz>=-10)fubeiYards(k,g,tx,tz,rich,plane)
 for(const [x,z,w,d] of paths)if(withinCell(x,z,tx,tz)){
  plane(k.get('paving'),g,x,z,w,d,.077,0xcdd3d6,.012)
 }
 for(const [x,z,w,d] of beds){
  if(!withinCell(x,z,tx,tz))continue
  const r=random(x-z*822)
  const local=x>680&&x<1420&&z>-2330&&z< -1468
  if(local&&w>15&&d>6)plane(k.get('paving'),g,x,z,w+.53,d+.54,.047,0xaaa49a,.012)
  plane(k.get('park'),g,x,z,w,d,local?.057:.039,choice([0x9aa95c,0x91ae5e,0xa4b665,0x92b95e],r),.012)
  const count=min(24,max(5,round(w*d/103)))
  for(let i=0;i<count;i++){
   const u=x+(r()-.5)*(w-4),v=z+(r()-.5)*(d-2),y=g.height(u,v)
   if(planted(u,v)||g.solid(u,v,2.13)||g.nearRoad(u,v,2.31))continue
   if(paths.some(([P,Q,W,D])=>Math.abs(u-P)<W*.5+.9&&Math.abs(v-Q)<D*.5+.9))continue
   tree(k,u,y,v,3.9+r()*5.7,r()<.3?1:0,rich&&i%3===1)
   if(rich&&i%2===0)bush(k,u+1.2,y,v,2.7+r()*1.6,1.24)
  }
  if(!rich)continue
  for(let i=-1;i<2;i+=2){
   const u=x+i*w*.31,v=z-d*.5+.94,y=g.height(u,v)
   if(g.solid(u,v,2.1))continue
   bush(k,u,y,v,6+r()*2,.76)
  }
  if(d>17){
   const u=x+w*.27,v=z+d*.5-1.5
   if(!g.solid(u,v,1.42))bench(k,u,g.height(u,v)+.077,v,.012)
  }
 }
}
export const privateGarden=(x,z)=>inQing(x,z)||inEast(x,z)||inRevision(x,z)&&x>=690&&x<=1414&&(z> -2351||z< -2384)

