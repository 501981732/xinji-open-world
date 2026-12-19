import {PI,TAU,atan2,orientDistance,cos,sin,hypot,max,min,abs,round,floor,clamp,rnd,random,choice} from './math.js'
import {tint,white} from './mesh.js'
import {residence} from './residences.js'
import {signUV} from './paint.js'
import {hamletShop,yardStyle,yardSkin,yardFront,heater} from './hamlet.js'
import {bush} from './flora.js'

const warm=[0xede5da,0xd8cec2,0xfcf6ea,0xfff5eb,0xe9dfd0,0xfffbf3,0xf6f3e9]
// Colour groups from Copernicus TCI, not a photographic texture. Small roofs
// inherit a neighbourhood tone when fewer than two pixels fall inside.
const observed=[0,0x615d59,0x79736b,0x908980,0xa49e95,0x795e54,0x987366,0xa65946,0xba4a3e,
 0x637685,0x8899a7,0x577ba1,0x3c70a3,0xb5b3ad,0xd0d1ca]
const rooftops=[0x73665d,0x83685b,0x815c4b,0x6c6b65,0x695c56,0x976c55,0x686c70,0x80786e]
const workshop=[0x507ca4,0x7292ab,0x8f9896,0x98a9a8,0x437493,0x9e5b4a,0x879099]
const tileFades=[0xbaa491,0x9b9788,0xd0bca3,0xa68871,0xae8978,0xcdbda5,0xbcaea0]
const profileColors=[0xa9b7b8,0x999d9f,0x637d8e,0x506977]
export function building(kit,g,b,level){
 if(b.scheme)return residence(kit,g,b,level)
 const {x,z,w,d,h,co,si,ang,seed,type}=b
 const y=g.height(x,z),top=y+h,rand=random(seed)
 const yard=!!b.hamlet
 const fallback=choice(type===2&&!yard?workshop:rooftops,rand)
 // Village photo shows a blue roof immediately north of the west pool.
 const poolShed=abs(x-3272.9)<.27&&abs(z+2916.2)<.27
 const roofColor=b.roof?tint(poolShed?0x66abd0:observed[b.roof],.946+((seed>>>11)%120)*.00092):fallback
 if(level===0&&!(h>=18.6&&type>=3)){
  const c=yard?choice([0xa59d92,0xc1b8ac,0xd5cec2,0xbcb4aa],rand):type===2?0xa3a6a5:type===4?choice(profileColors,rand):choice(tileFades,rand)
  const m=kit.get('distant')
  if(b.rings){
   for(const r of b.rings)for(let i=0;i<r.length;i+=2){
    const j=(i+2)%r.length
    m.quad([r[i],y-.57,r[i+1]],[r[j],y-.57,r[j+1]],[r[j],top,r[j+1]],[r[i],top,r[i+1]],tint(c,.704),undefined,tint(c,.98))
   }
   m.footprint(b,top+.017,b.roof||type<3?roofColor:0x948f82)
   return
  }
  m.box(x,y+h/2-.23,z,w,h+.46,d,tint(c,.71),ang,tint(c,.98),false)
  if(b.roof||type<3)m.flat(x,top+.05,z,w+.3,d+.3,ang,roofColor)
  return
 }
 const industrial=type===2&&!yard,tall=type>2,rural=type===0||yard
 const pitched=yard?w*d<540&&(b.roof===7||b.roof===8||rnd(seed,288)<.34):industrial||rural&&w*d<740||(!tall&&h<6&&rand()<.39)
 const vernacular=yard?yardStyle(b):0
 const style=industrial?choice([8,9],rand):rural?choice([2,3,3,0,15,11],rand):type===4?choice([4,5,6,7,10,13,14],rand):tall?choice([1,4,5,6,7,12,14],rand):choice([0,1,3,5,7,11,12,15],rand)
 const wall=kit.get('walls'),base=kit.get('solid'),roof=kit.get('roof')
 const color=choice(warm,rand)
 const x1=x-w*co*.5-d*si*.5,z1=z-w*si*.5+d*co*.5,x2=x+w*co*.5-d*si*.5,z2=z+w*si*.5+d*co*.5
 const x3=x+w*co*.5+d*si*.5,z3=z+w*si*.5-d*co*.5,x4=x-w*co*.5+d*si*.5,z4=z-w*si*.5-d*co*.5
 const corners=b.rings?.[0]||[x1,z1,x2,z2,x3,z3,x4,z4]
 const floors=yard?h<4.94?1:h<8.36?2:3:industrial?max(2,round(h/3)):max(1,round(h/3.2))
 const rich=level===2
 let frontage=null,shop=false
 if(rich&&w>4&&d>3&&!industrial){
  const road=g.nearest(x,z,max(w,d)*.52+24,s=>s.r.grade>=1)
  if(road){
   const vx=road.x-x,vz=road.z-z,u=(vx*co+vz*si)/w,v=(vz*co-vx*si)/d
   if(!b.rings)frontage=abs(u)>abs(v)?(u>0?2:6):(v>0?0:4)
   else{
    let best=-Infinity
    for(let n=0;n<corners.length;n+=2){
     const j=(n+2)%corners.length,ax=corners[n],az=corners[n+1],dx=corners[j]-ax,dz=corners[j+1]-az
     const len=hypot(dx,dz)
     if(len<4)continue
     const ox=road.x-(ax+dx*.5),oz=road.z-(az+dz*.5),distance=hypot(ox,oz)
     const face=(oz*dx-ox*dz)/(len*distance||1)
     if(face<.31)continue
     const score=18*face+min(len,38)*.29-distance
     if(score>best){best=score;frontage=n}
    }
   }
   shop=yard?hamletShop(b,road):(road.s.r.grade>=2||!rural&&rand()<.51||rural&&rand()<.11)&&(h>3.25)
  }
 }
 const us=floor(rand()*4)*.25,vs=floor(rand()*4)*.25
 for(const ring of b.rings||[corners])for(let i=0;i<ring.length;i+=2){
  const j=(i+2)%ring.length,a=[ring[i],ring[i+1]],c=[ring[j],ring[j+1]],width=hypot(c[0]-a[0],c[1]-a[1])
  if(width<.048)continue
  if(yard){
   const front=ring===corners&&i===frontage
   yardSkin(kit,b,vernacular,seed+i,a,c,y,h,floors,width,front,rich,shop)
   if(rich&&front&&width>4.16&&h>2.76){
    const dx=(c[0]-a[0])/width,dz=(c[1]-a[1])/width
    const info={dx,dz,x:(a[0]+c[0])*.5,z:(a[1]+c[1])*.5,y,width,angle:atan2(dz,dx)}
    if(!g.nearRoad(info.x-dz*1.04,info.z+dx*1.04,.06))yardFront(kit,g,b,vernacular,info,shop)
   }
   continue
  }
  const count=max(1,round(width/(industrial?5.8:rural?3.48:3.09)))
  const begin=us+128*style
  const low=y-.53,fade=tint(color,tall?.71:.57),light=tint(color,1.02)
  wall.quad([a[0],low,a[1]],[c[0],low,c[1]],[c[0],top,c[1]],[a[0],top,a[1]],fade,[begin,vs-.035,begin+count/4,vs+floors*.25],light)
  if(!rich)continue
  const dx=(c[0]-a[0])/width,dz=(c[1]-a[1])/width,ox=-dz,oz=dx
  const angle=atan2(dz,dx),cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2
  if((tall||industrial)&&width>9&&h>5){
   base.face(cx+ox*.04,y-.3,cz+oz*.04,width,1.08,angle,0x716459)
  }
  if(ring===corners&&i===frontage&&width>4){
   if(shop){
    const n=clamp(round(width/(rural?11:8.4)),1,7)
    for(let j=0;j<n;j++){
     const q=(j+.5)*width/n-width*.5,w1=width/n-.18,sx=cx+q*dx,sz=cz+q*dz
     const m=kit.get('sign'),id=floor(rand()*32)
     m.face(sx+ox*.08,y+.15,sz+oz*.08,w1,2.51,angle,white,signUV(96+id))
     base.box(sx+ox*.32,y+2.84,sz+oz*.32,w1+.11,.93,.65,0x343b3a,angle)
     m.face(sx+ox*.66,y+2.42,sz+oz*.66,w1,.862,angle,white,signUV(64+id))
     if(rand()<.43){
      const c=choice([0x992d20,0x346550,0xaa4e2d,0x48647e,0xb37a2d],rand)
      const pt=(u,v,h)=>[sx+u*dx+ox*v,y+h,sz+u*dz+oz*v]
      base.quad(pt(-w1*.49,1.63,2.15),pt(w1*.49,1.63,2.15),pt(w1*.49,.24,2.52),pt(-w1*.49,.24,2.52),c)
      base.face(sx+ox*1.63,y+1.98,sz+oz*1.63,w1*.98,.19,angle,c)
     }
     base.box(sx+ox*.33,y+.15,sz+oz*.33,w1,.29,.72,0xb1aaa0,angle)
    }
   }else{
    base.box(cx+ox*.08,y+1.24,cz+oz*.08,2.45,2.62,.2,0x3d4743,angle)
    base.box(cx+ox*.34,y+2.6,cz+oz*.34,2.94,.22,.89,rural?0x744735:0xa09a89,angle)
    base.box(cx+ox*.23,y+.12,cz+oz*.23,2.73,.24,.72,0x9d9784,angle)
    for(let j of [-1,1])base.face(cx+dx*j*.6+ox*.2,y+.18,cz+dz*j*.6+oz*.2,1.12,2.26,angle,rural?0x883327:0x334453)
   }
  }
  if(tall&&width>10&&width<92&&ring===corners){
   base.box(cx+ox*.086,y+3.48,cz+oz*.086,width+.27,.22,.43,0xbba588,angle)
   if(h>14)for(let j of [-1,1]){
    const q=j*(width*.5-.68)
    base.box(cx+dx*q+ox*.14,y+h*.5,cz+dz*q+oz*.14,1.18,h+.28,.47,0xbfaf98,angle)
   }
  }
 }
 if(b.rings){
  const c=b.roof||industrial?roofColor:rural?tint(roofColor,.88):0x9e9a93
  roof.footprint(b,top+.038,c,.152)
  if(rich){
   for(const loop of b.rings)for(let i=0;i<loop.length;i+=2){
    const j=(i+2)%loop.length,dx=loop[j]-loop[i],dz=loop[j+1]-loop[i+1],span=hypot(dx,dz)
    if(span<.21)continue
    const a=atan2(dz,dx),u=loop[i]+dx*.5,v=loop[i+1]+dz*.5
    if(span>1.42)base.box(u,top+(tall?.162:.069),v,span+.047,tall?.448:.221,.183,tall?0xc2b7a9:tint(c,1.199),a)
    if(span>3.1)kit.get('shadow').flat(u,g.height(u,v)+.052,v,span*1.7,3.57,a,0x463320)
   }
   if(!industrial&&tall&&w>6&&d>5){
    // Never put a lift shaft over a courtyard or outside a concavity.
    for(const [u,v] of [[0,0],[.22,0],[-.22,0],[0,.22],[0,-.22]]){
     const X=x+co*w*u-si*d*v,Z=z+si*w*u+co*d*v
     if(orientDistance(b,X,Z)>-3.54)continue
     base.box(X,top+.92,Z,4.91,1.807,3.06,0xbbb1a0,ang)
     base.box(X,top+1.884,Z,5.19,.194,3.26,0x8b847d,ang)
     break
    }
   }
  }
 }else if(pitched){
  const dh=clamp(min(w,d)*.147,.58,industrial?2.42:1.69),long=w>=d,W=long?w:d,D=long?d:w
  const a=long?ang:ang+PI/2,s=sin(a),c=cos(a)
  const pt=(u,v,h)=>[x+c*u-s*v,top+h,z+s*u+c*v]
  for(const t of [1,-1]){
   const length=W*.5+.24,deep=D*.5+.31
   roof.quad(pt(-length*t,deep*t,.02),pt(length*t,deep*t,.02),pt(length*t,0,dh),pt(-length*t,0,dh),roofColor,[0,0,W/6,D/12])
   base.tri(pt(W*.5*t,D*.5*t,0),pt(W*.5*t,-D*.5*t,0),pt(W*.5*t,0,dh),tint(color,.7))
  }
  if(rich&&!industrial)base.box(x,top+dh,z,W+.63,.16,.21,0x494846,a)
 }else{
  base.flat(x,top+.02,z,w,d,ang,b.roof?roofColor:0x908b81)
  if(rich){
   for(const i of [-1,1]){
    base.box(x+i*co*(w*.5-.1),top+.24,z+i*si*(w*.5-.1),.23,.54,d+.12,0xbeb3a2,ang)
    base.box(x-i*si*(d*.5-.1),top+.24,z+i*co*(d*.5-.1),w+.1,.54,.23,0xbeb3a2,ang)
   }
   if(!yard&&w>6&&d>5){
    base.box(x,top+.91,z,min(6,w*.43),1.79,min(4,d*.43),0xbdb4a6,ang)
    base.box(x,top+1.87,z,min(6.4,w*.48),.19,min(4.3,d*.47),0x90918d,ang)
   }
  }
 }
 if(rich){
  if(yard&&(b.rings||!pitched))heater(kit,b,top)
  if(!b.rings)kit.get('shadow').flat(x,y+.046,z,w*1.51+4,d*1.51+4,ang,0x1c1918)
  if(w*d>210&&rnd(seed,7)>.61){
   const x0=x1-co*.95,z0=z1-si*.95
   if(!g.nearRoad(x0,z0,1.1))bush(kit,x0,y,z0,3.2,1.36)
  }
 }
}
