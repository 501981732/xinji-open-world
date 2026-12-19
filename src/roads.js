import {PI,cos,sin,abs,atan2,ceil,floor,round,random,hash,rnd,max,min,hypot,choice,clamp,dist2,distanceSq,mix} from './math.js'
import {unbanked} from './channels.js'
import {tint,white} from './mesh.js'
import {roadUV} from './paint.js'
import {tree,lamp,plazaLamp,bench,bush,bollard,tufts} from './flora.js'
import {urban} from './geo.js'
import {aroundSign,ruralDecor} from './verges.js'
import {localLanes} from './countryRoads.js'
import {eastGates} from './citySlabs.js'
import {qingGates} from './qinghe.js'
import {eastVergeX} from './groundTruth.js'

const ivory=0xe9e7d9, amber=0xefb131,grey=0x999c99
function at(s,u,t){return [s.a.x+s.dx*u+s.rx*t,s.a.z+s.dz*u+s.rz*t]}
function yAt(s,geo,u,x,z){
 return geo.height(x,z)+geo.lift(s,clamp(u/s.len))
}
function ribbon(mesh,s,geo,start,end,t1,t2,h,color,texScale=0){
 if(end<=start+.002)return
 const count=ceil((end-start)/(s.canal?5.4:19))
 let a,b
 for(let j=0;j<=count;j++){
  const u=start+(end-start)*j/count
  const [x1,z1]=at(s,u,t1),[x2,z2]=at(s,u,t2)
  const c=[x1,yAt(s,geo,u,x1,z1)+h,z1],d=[x2,yAt(s,geo,u,x2,z2)+h,z2]
  if(j)mesh.quad(a,b,d,c,color,texScale?[t1*texScale,(s.start+u-(end-start)/count)*texScale,t2*texScale,(s.start+u)*texScale]:undefined)
  a=c;b=d
 }
}
function intervals(s,step,offset,fn){
 const end=s.start+s.len
 for(let t=Math.ceil((s.start-offset)/step)*step+offset;t<end-.0001;t+=step)fn(t-s.start,floor((t-offset)/step+.5))
}
function clearance(o,s){
 let pad=.45
 if(o.junction){
  for(const t of o.spokes){
   if(t.r!==s.r&&abs(s.dx*t.dz-s.dz*t.dx)>.33)pad=max(pad,t.r.w*.5+.86)
  }
 }
 return pad
}
// A continuous, separated twin deck above the old service road and railway.
// Lamps bend towards the traffic. The low central rail belongs to the west deck.
function xinBridge(k,g,s,rich){
 const r=s.r,m=k.get('solid'),w=r.w/2,west=s.dz>0,detail=k.get('detail')
 const y=(u)=>{let [x,z]=at(s,u,0);return yAt(s,g,u,x,z)+.109}
 const pt=(u,t,h=0)=>{let [x,z]=at(s,u,t);return [x,y(u)+h,z]}
 for(let j=0,n=Math.ceil(s.len/6.25);j<n;j++){
  const u=j*s.len/n,U=(j+1)*s.len/n
  const mid=pt((u+U)*.5,0),outer=3.86*clamp((117-Math.abs(mid[2]-4081))/53)
  const W=w+outer
  for(const t of [-w,w]){
   if(t>0){
    m.quad(pt(u,w-.29,0),pt(U,w-.29,0),pt(U,w-.29,.89),pt(u,w-.29,.89),0x9b9d99,undefined,0xd1d4d1)
    m.quad(pt(u,w-.29,.89),pt(U,w-.29,.89),pt(U,w+.08,.89),pt(u,w+.08,.89),0xe1dfd8)
    m.tube(...pt(u,w-.14,1.04),...pt(U,w-.14,1.04),.071,0x9ca6ae,.071,5)
    if(outer>.04){
     m.quad(pt(u,w,.1),pt(U,w,.1),pt(U,W,.1),pt(u,W,.1),0xadaba3)
     m.tube(...pt(u,W,.89),...pt(U,W,.89),.086,0x9baaab,.086,5)
     m.tube(...pt(u,W,.1),...pt(u,W,.89),.064,0x96a19f)
    }
   }else if(west){
    m.tube(...pt(u,-w,.72),...pt(U,-w,.72),.112,0xb7bec0,.113,6)
    m.tube(...pt(u,-w,.43),...pt(U,-w,.43),.083,0xb7bfc3,.083,6)
    for(let j=0;j<2;j++){
     const l=mix(u,U,j*.5)
     m.tube(...pt(l,-w),...pt(l,-w,.77),.08,0xee6633,.09,5)
    }
   }
  }
  const d=mid[2]>3730&&mid[2]<4570?1.01:.41
  m.quad(pt(u,-w-.22,-d),pt(U,-w-.22,-d),pt(U,W,-d),pt(u,W,-d),0x7d7b78)
  m.quad(pt(u,W,-d),pt(U,W,-d),pt(U,W,.21),pt(u,W,.21),0xc1beba)
  m.quad(pt(u,w+.08,.21),pt(U,w+.08,.21),pt(U,w+.08,.84),pt(u,w+.08,.84),0xb0b3b1)
 }
 intervals(s,32.5,12,u=>{
  const [x,z]=at(s,u,0),h=g.height(x,z),H=y(u)-h
  if(H<1.84||abs(z-4081)<17||abs(z-3951)<6||abs(z-4193)<6)return
  m.box(x,h+H-1.4,z,10.67,.94,2.35,0x99968e,s.h)
  for(let v of [-2.86,2.86]){
   const [xx,zz]=at(s,u,v)
   m.pole(xx,h-.19,zz,.873,H-1.23,0xbab7ad,.99,10)
  }
 })
 intervals(s,35,10,u=>{
  let a=pt(u,w-.22,.21)
  const p=(d,h)=>pt(u,w-.22-d,h)
  m.tube(...a,...p(0,9.88),.127,0x9fa7ae,.074,7)
  for(let i=0;i<6;i++){
   const v=(d)=>p(1.97*(1-cos(d*PI/12)),9.88+sin(d*PI/12)*1.5)
   m.tube(...v(i),...v(i+1),.07,0x9fa7ae,.065,5)
  }
  m.box(...p(2.28,11.38),1.06,.16,.37,0x3d474e,s.h)
  k.get('light').box(...p(2.31,11.29),.96,.08,.30,0xffffcf,s.h)
  if(rich){
   const [x,Y,z]=p(3,.062)
   k.get('pool').flat(x,Y,z,14.7,19,s.h,0xffdeac)
  }
 })
}
// Split decks over the G307/G230 corridor and the Shijin canal.
// The centre lines are from OSM. Clear spans, barriers and piers are
// estimates. Leave both through carriageways and the waterway unobstructed.
function canalDeck(k,g,s,rich){
 const concrete=k.get('solid'),trim=k.get('detail'),metal=k.get('metal')
 const L=-5.16,R=5.46,l=s.len
 const pt=(u,t,h=0)=>{
  const [x,z]=at(s,u,t)
  return [x,yAt(s,g,u,x,z)+.106+h,z]
 }
 const pitch=rich?3.43:7.5,count=ceil(l/pitch)
 for(let j=0;j<count;j++){
  const a=l*j/count,b=l*(j+1)/count
  const [x,y,z]=pt(.5*(a+b),0)
  const bank=z> -5470||z< -5620
  const skylight=z> -5503||z< -5585
  // Shape the continuous box girder and the recessed shadows below its lip.
  concrete.quad(pt(a,L,-.31),pt(a,R,-.31),pt(b,R,-.31),pt(b,L,-.31),0x787775)
  concrete.quad(pt(a,L+.91,-1.06),pt(a,R-.91,-1.06),pt(b,R-.91,-1.06),pt(b,L+.91,-1.06),0x706d66)
  for(const side of [-1,1]){
   const edge=side<0?L:R,curb=edge-.27*side,lower=edge-.92*side
   const strip=(d0,h0,d1,h1,c,f=c)=>concrete.quad(pt(a,d0,h0),pt(b,d0,h0),pt(b,d1,h1),pt(a,d1,h1),c,undefined,f)
   if(bank)strip(lower,-9.2,lower,-1.04,0x57564f,0xaca691)
   strip(lower,-1.06,edge-.48*side,-.31,0x928e85,0x7a7771)
   strip(edge,-.31,edge,.171,0xaaa598,0xe2dccc)
   strip(edge,.171,.5*side*s.r.w-.05*side,-.02,0xa7a8a0)
   strip(curb-.19*side,.06,curb-.09*side,.78,0xbab7aa,0xdfdbd0)
   strip(curb-.09*side,.78,edge,.78,0xe3ddcf)
   strip(edge,.78,edge,.14,0xe2ddcf,0xb5b09d)
   metal.tube(...pt(a,curb+.03*side,.972),...pt(b,curb+.03*side,.972),.071,0x99a7ad,.071,5)
   if(rich){
    trim.tube(...pt(a,curb+.03*side,.713),...pt(a,curb+.03*side,.99),.047,0x747b7d,.047,5)
    trim.box(...pt(a,curb-.154*side,.611),.058,.13,.104,side===1?0xfaf3ba:0xe79725,s.h)
   }
  }
  if(!bank&&rich){
   for(const dx of [-2.64,0,2.64])concrete.quad(pt(a,dx-.28,-1.108),pt(a,dx+.28,-1.108),pt(b,dx+.28,-1.108),pt(b,dx-.28,-1.108),0x4a4641)
  }
  if(skylight&&!bank&&j%3===0)trim.box(x,y-1.1,z,7.88,.097,.052,0x706d65,s.h)
 }
 const atZ=z=>(z-s.a.z)/s.dz
 for(const z of [-5470,-5503,-5546,-5585,-5620]){
  const u=atZ(z)
  if(u<0||u>=l)continue
  const [x,y]=pt(u,0),ground=g.height(x,z),top=y-1.13
  concrete.box(x,top-.46,z,8.104,.92,1.94,0x938f87,s.h,0xb1afa4)
  for(const d of [-2.41,2.41]){
   const [X]=at(s,u,d)
   concrete.pole(X,ground-.37,z,.73,top-ground-.52,0xaaa69b,.858,12)
   concrete.pole(X,ground-.19,z,.978,.733,0x86867f,1.03,12)
   metal.box(X,top-.04,z,1.13,.184,1.11,0x524e49,s.h)
   k.get('shadow').flat(X,ground+.05,z,4.8,4.8,s.h,0x171816)
  }
 }
 // Paired curved street lamps on the outer shoulders.
 for(let z=-5758;z<=-5314;z+=38){
  const u=atZ(z)
  if(u<0||u>=l)continue
  const X=R-.174,point=(dx,y)=>pt(u,X-dx,y)
  trim.tube(...point(0,.62),...point(0,8.63),.115,0x849297,.076,7)
  for(let j=0;j<5;j++){
   const curve=n=>point(2.29*(1-cos(n*PI*.1)),8.63+sin(n*PI*.1)*1.36)
   trim.tube(...curve(j),...curve(j+1),.073,0x899599,.07,5)
  }
  metal.box(...point(2.47,9.973),.93,.163,.464,0x68747a,s.h)
  k.get('light').box(...point(2.5,9.89),.864,.057,.433,0xffefc5,s.h)
  if(rich)k.get('pool').flat(...point(4.4,.067),13.77,17.77,s.h,0xffdfb2)
 }
}
function bridgeRail(k,g,s,side){
 const b=k.get('solid'),m=k.get('detail'),t=side*(s.r.w*.5-.14)
 const n=ceil(s.len/12)
 let last
 for(let j=0;j<=n;j++){
  const u=s.len*j/n,[x,z]=at(s,u,t),h=yAt(s,g,u,x,z)+.13
  if(last){
   const [X,Y,Z]=last
   b.quad([X,Y-1.16,Z],[x,h-1.16,z],[x,h+.38,z],[X,Y+.38,Z],0x777773,undefined,0xc9c5bb)
   m.tube(X,Y+.82,Z,x,h+.82,z,.065,0xd7d3c9,.065,5)
  }
  if(j<n)m.pole(x,h+.33,z,.055,.51,0x90938f,.055,4,false)
  last=[x,h,z]
 }
}
function eastVerge(k,g,s){
 const zs=max(2452,min(s.a.z,s.b.z)),ze=min(3506,max(s.a.z,s.b.z))
 if(ze-zs<.03)return
 const paving=k.get('paving'),curb=k.get('curb')
 const pts=(z,t,h)=>{const x=eastVergeX(z)+t;return [x,g.height(x,z)+h,z]}
 const count=ceil((ze-zs)/7.95)
 for(let j=0;j<count;j++){
  const a=mix(zs,ze,j/count)-.016,b=mix(zs,ze,(j+1)/count)+.016
  const strip=(m,left,right,y,col,scale)=>m.quad(pts(a,left,y),pts(b,left,y),pts(b,right,y),pts(a,right,y),col,scale?[a*scale,left*scale,b*scale,right*scale]:undefined)
  strip(paving,-2.85,2.86,.070,0xe1d8ce,.267)
  strip(curb,2.73,2.9,.084,0xc3b7aa)
  strip(curb,-2.88,-2.72,.083,0xdfd8ca)
 }
}
export function buildRoad(k,g,s,level){
 const r=s.r,w=r.w*.5,grade=r.grade,bg=r.bridge||s.canal,city=urban(s.x,s.z)
 if(r.review==='arcade')return // The paving follows the arcade and pavilion.
 if(r.id===785433134)eastVerge(k,g,s)
 const dirt=!!(r.flags&16)
 const foot=grade===0&&!dirt
 const major=grade>=2
 const join=min(.52,w*.16)
 let start=0,end=s.len
 // Matching miter joins close the inside of a curve. The top course is drawn above all curbs.
 const color=foot?0xe1d6be:dirt?0xc2ac89:grade===4?0xd7d8d5:grade>=2?0xe4e5e9:0xf1eae3
 const match=r.segs[s.index-1]
 if(!bg&&!foot&&grade>=1){
  const village=!city&&g.surface(s.x,s.z)===50
  const verge=r.name==='大宁线'?.75:village?2.27:localLanes(r)?.83:city&&grade>=2?3.7:city?1.24:grade>=2?1.55:.64
  ribbon(k.get('paving'),s,g,start-.28,end+.28,-w-verge,w+verge,.052,city?0xc2c0ba:village?0xd2dcf1:0xbcad95,.2)
 }
 const surf=k.get(foot||dirt?'path':'road')
 ribbon(surf,s,g,start-join,end+join,-w,w,foot?.114:.106,color,.1667)
 if(match&&abs(match.dx*s.dz-match.dz*s.dx)>.27&&!bg)surf.disc(s.a.x,g.height(s.a.x,s.a.z)+.103,s.a.z,w,w,color,10)
 if(s.canal)canalDeck(k,g,s,level)
 else if(bg&&r.len>25){
  if(r.xinBridge)xinBridge(k,g,s,level)
  else{bridgeRail(k,g,s,-1);bridgeRail(k,g,s,1)}
  intervals(s,29,12,(u)=>{
   const [x,z]=at(s,u,0),h=g.height(x,z),lift=g.lift(s,u/s.len)
   if(!r.xinBridge&&lift>1.6)k.get('solid').box(x,h+(lift-1)*.5,z,w*1.08,lift-1,1.56,0xbebbb1,s.h)
  })
 }
 if(grade<2||s.len<1.5)return
 start+=clearance(s.a,s);end-=clearance(s.b,s)
 const marking=k.get('paint')
 const edge=(t,width,c=ivory)=>ribbon(marking,s,g,start,end,t-width*.5,t+width*.5,.128,c)
 if(end>start){
  if(r.one){
   if(r.xinBridge){edge(-w+.22,.335,amber);edge(-w+.62,.17)}
   else edge(-w+.32,.145,r.flags&4?ivory:amber)
   edge(w-.36,.145)
  }else if(localLanes(r)){
   const offset=r.w>=9?.86:.22
   for(const dir of [-1,1])edge(dir*(w-offset),.118)
   // Solid yellow on approaches, broken yellow between junctions.
   const mark=(a,b)=>ribbon(marking,s,g,a,b,-.073,.073,.127,amber)
   let from=start,to=end
   if(s.a.junction){from=min(end,start+17);mark(start,from)}
   if(s.b.junction){to=max(from,end-17);mark(to,end)}
   for(let t=floor((s.start+from)/9)*9-s.start;t<to;t+=9)mark(max(t,from),min(t+3.44,to))
  }else{
   const inset=r.name==='大宁线'?2.01:.31
   edge(-w+inset,.13);edge(w-inset,.13);edge(-.12,.108,amber);edge(.12,.108,amber)
  }
  let lanes=round(r.w/3.65)
  if(!r.one)lanes=localLanes(r)?2:grade>=3?4:2
  for(let n=1;n<lanes;n++){
   if(!r.one&&n===lanes/2)continue
   const margin=r.name==='大宁线'?2.01:.24
   let t=mix(-w+margin,w-margin,n/lanes)
   const sp=grade===4?14:9.2,sw=n===lanes-1&&lanes>3?.155:.133
   for(let p=floor((s.start+start)/sp)*sp-s.start;p<end;p+=sp){
    let a=max(start,p),b=min(end,p+sp*.42)
    if(b-a>.15)ribbon(marking,s,g,a,b,t-sw*.5,t+sw*.5,.126,ivory)
   }
  }
  if(city&&!bg){
   for(const side of r.one?[1]:[-1,1]){
    let v=w+.16
    ribbon(k.get('curb'),s,g,start,end,side*v-.124,side*v+.124,.142,0xbabbb5)
   }
  }
  if(level)for(const [node,u,dir] of [[s.a,start+1.7,1],[s.b,end-1.7,-1]]){
   if(!node.cross||s.len<18||!city||bg||u<2.2||u>s.len-2.2)continue
   for(let i=-w+.44;i<w-.51;i+=.88)ribbon(marking,s,g,u-1.44,u+1.44,i,i+.48,.132,ivory)
   if(!r.one||dir<0)ribbon(marking,s,g,u+dir*2.24-.13,u+dir*2.24+.13,r.one?-w+.23:0,w-.22,.134,ivory)
  }
 }
}
function free(g,s,x,z,d){
 if(g.solid(x,z,d)||g.nearRail(x,z,d)||g.isWater(x,z)||g.noDecor?.(x,z)||aroundSign(g,x,z,d+1.07))return false
 for(const q of g.streetGrid.at(x,z))if(q!==s&&distanceSq(q,x,z)<(q.r.w*.5+d)**2)return false
 return true
}
function special(x,z){
 // Keep the driveway across the forecourt clear, including the shop sign.
 if(x>7&&x<14.2&&z>1760&&z<1824)return true
 if(x>1105&&x<1134&&abs(z+2013.5)<11)return true
 if(x>1418&&x<1553&&abs(z+473)<13)return true
 if(z> -874&&z<477&&x> -1230&&x<1780&&eastGates.some(([u,v,a])=>abs(u-x)<(abs(cos(a))>.5?15:36)&&abs(v-z)<(abs(cos(a))>.5?39:14)))return true
 if(x< -358&&x> -1260&&z< -1340&&z> -2490&&qingGates.some(([u,v])=>abs(u-x)<13.3&&abs(v-z)<37.2))return true
 if(z> -2372&&z< -2342&&x>1632&&x<1935&&(abs(x-1784)<20||abs(x-1733)<11||abs(x-1834)<11))return true
 if(z> -2374&&z< -2341&&(abs(x-1250)<12.5||abs(x-1421)<18.6))return true
 if(x>1134&&x<1435&&z> -1669&&z< -1644)return true
 if(x>951&&x<993&&z> -1674&&z< -1644)return true
 if(x>1248&&x<1282&&z> -1930&&z< -1896)return true
 if(x>1252&&x<1284&&z> -2162&&z< -2144)return true
 return (x>1444&&x<1483&&z>-2094&&z< -2033)||(x>1483&&x<1964&&z>-2341&&z< -1933)||(x>-1255&&x< -753&&z>-1351&&z< -848)||(x> -43&&x<218&&z> -1343&&z< -1166)||(x> -649&&x< -267&&z>5040&&z<5375)||(x>1133&&x<1443&&z>-2138&&z< -1939)||hypot(x+40,z+114)<31
}
export function roadDecor(k,g,s,rich){
 const r=s.r,w=r.w*.5,grade=r.grade,city=urban(s.x,s.z),main=grade>=2
 if(grade===0||r.flags&4||s.canal)return
 if(grade===1&&((r.flags&8)||r.one&&city))return
 if(!city||s.nameSigns)ruralDecor(k,g,s,rich,urban)
 const bg=r.bridge,hw=grade===4
 const sides=r.one?[1]:[-1,1]
 const seed=hash(r.index,8571),phase=rnd(seed,1)
 for(const side of sides){
  if((main||!city)&&!bg&&!hw){
   const market=(r.id===785433115||r.id===785433114)
   const spacing=main?(city?10.4:13.85):28
   intervals(s,spacing,phase*spacing+side*3.2,(u,j)=>{
    let [x,z]=at(s,u,side*(w+(city?2.20:3.15)))
    if(!free(g,s,x,z,.93)||special(x,z)||abs(x-1480)<24&&abs(z+5527)<28)return
    const boulevard=market&&z>-2410&&z< -1656
    // Keep the commercial entrances visible through the double row.
    if(boulevard&&((abs(z+1893)<24.5&&x<1476)||abs(z+2000)<8||abs(z+2356)<9))return
    const seed1=hash(seed,side*1234+j),q=random(seed1)
    if(!main&&q()<.32)return
    const type=city?0:main?1:Math.floor(2*q())
    const y=g.height(x,z),height=(city?8.2:9.7)+(city?3.22:4.35)*q()
    tree(k,x,y,z,boulevard?.799*height:height,type,rich,seed1)
    if(boulevard&&rich){
     const bed=k.get('curb')
     bed.box(x,y+.118,z,3.39,.187,7.34,0xa29d91,.004,0x798044)
     const rim=k.get('solid')
     for(const dir of [-1,1]){
      rim.box(x+dir*1.677,y+.151,z, .138,.171,7.38,0xafa79a,.004)
      rim.box(x,y+.151,z+dir*3.67,3.44,.171,.142,0xb9b2a7,.004)
     }
     k.get('shadow').flat(x,y+.217,z,3.33,4.991,.004,0x352915)
     if(j%2===0)bush(k,x-.47,y+.24,z+2.244,2.569,.777)
    }
    if(city&&rich){
     k.get('curb').flat(x,y+.087,z,1.45,1.47,s.h,0x656343)
     if(j%5===1&&q()<.6)bench(k,x+s.dx*2.5,y+.1,z+s.dz*2.5,s.h+PI*.5)
    }
   })
  }
  if(!r.xinBridge&&main&&(city||bg||hw||r.grade===3&&!localLanes(r))){
   const pitch=city?34:56
   intervals(s,pitch,(phase+.24)*pitch,(u,j)=>{
    const [x,z]=at(s,u,side*(w+(bg?-.36:1.02)))
    if(!bg&&(!free(g,s,x,z,.58)||special(x,z)||abs(x-1480)<24&&abs(z+5527)<28))return
    const y=yAt(s,g,u,x,z)+.061
    if(rich&&(r.id===785433115||r.id===785433114)&&z> -2410&&z< -1656){
     if(abs(z+1894)>19)plazaLamp(k,x,y,z,atan2(-s.rz*side,-s.rx*side))
    }else if(rich)lamp(k,x,y,z,atan2(-s.rz*side,-s.rx*side),hw?11:9,city&&j%2===0)
    else{
     k.get('detail').pole(x,y,z,.11,9.1,0x91a09e,.066,4,false)
     k.get('light').box(x,y+9.17,z,.9,.16,.31,0xffdf99,s.h)
    }
   })
  }
  if(hw&&!bg&&rich){
   const [x,z]=at(s,0,side*(w+.45)),[xx,zz]=at(s,s.len,side*(w+.45)),y=g.height(x,z),yy=g.height(xx,zz)
   k.get('solid').quad([x,y+.44,z],[xx,yy+.44,zz],[xx,yy+.76,zz],[x,y+.76,z],0xb6bcbd)
   intervals(s,6,2,u=>{const [x,z]=at(s,u,side*(w+.45));k.get('detail').pole(x,g.height(x,z),z,.06,.68,0x868981,.06,4,false)})
  }
  if(!rich||bg)continue
  if(!city){
   intervals(s,main?4.5:7,phase*4,(u,i)=>{
    const r=random(hash(seed*side,i)),a=side*(w+1.59+r()*2.15),[x,z]=at(s,u,a)
    if(!free(g,s,x,z,.25))return
    const y=g.height(x,z)
    if(g.surface(x,z)===50){
     if(r()>.793&&free(g,s,x,z,1.38)){
      const a0=s.h
      k.get('curb').box(x,y+.081,z,1.37,.161,2.83,0xb9b3a5,a0,0x67643e)
      bush(k,x,y+.126,z,1.62,.611+r()*.427)
     }
     return
    }
    if(r()>.86)bush(k,x,y,z,1.55+r()*1.51,.63+r()*.54)
    else tufts(k,x,y,z,2.8,.45+r()*.66,choice([0x8f993c,0x80913e,0xb5a553],r),s.h+1.57)
   })
   }else if(main){
   intervals(s,46,phase*23,(u,i)=>{
    const [x,z]=at(s,u,side*(w+2))
    if(!free(g,s,x,z,1.1)||special(x,z))return
    const b=k.get('solid'),y=g.height(x,z),a=s.h
    b.box(x,y+.51,z,.76,.92,.43,0x36524f,a)
    b.box(x,y+.99,z,.85,.12,.52,0x607a73,a)
    b.box(x,y+.73,z,.8,.064,.47,0xc3bb96,a)
   })
   if(r.name&&s.len>57&&s.index%6===2){
    const [x,z]=at(s,28,side*(w+2.8))
    if(free(g,s,x,z,1.2)&&!special(x,z)){
     const m=k.get('solid'),a=s.h+PI*.5,y=g.height(x,z)
     m.pole(x,y,z,.091,3.86,0x666d70,.068)
     m.box(x,y+3.48,z,3.78,.85,.13,0xf6f5e8,a)
     for(let f of [1,-1]){const q=a+(f<0?PI:0);k.get('street').face(x-cos(s.h)*f*.075,y+3.1,z-sin(s.h)*f*.075,3.66,.75,q,white,roadUV(g,r.name,q))}
    }
   }
  }
 }
}
export function signals(k,g,n){
 if(!n.lights)return
 const c=n.lights
 if(hypot(c.x+40,c.z+114)<38)return
 const y=g.height(c.x,c.z)
 for(let i=0;i<4;i++){
  const a=i*PI/2,co=cos(a),si=sin(a)
  const pt=(x,z)=>[c.x+co*x-si*z,c.z+si*x+co*z], [x,z]=pt(12.2,-12.2)
  const m=k.get('solid'),shade=0x505856
  m.pole(x,y,z,.168,6.15,0x777f7b,.111,7)
  const [xx,zz]=pt(2.36,-12.2)
  m.tube(x,y+5.91,z,xx,y+5.91,zz,.091,0x999b94,.065)
  const [tx,tz]=pt(5,-12.2)
  m.box(tx,y+5.92,tz,2.29,.82,.28,0x252b2d,a)
  for(let j=0;j<3;j++){
   const [u,v]=pt(4.33+j*.67,-12.05)
   const mat=j===1?'detail':(i%2===0)===(j===0)?'go':'stop'
   k.get(mat).ellipsoid(u,y+5.91,v,.241,.242,.052,j===1?0x875921:j===0?0x36ff93:0xff3127,9,5,a)
  }
  const [sx,sz]=pt(9.16,-12.16)
  const road=n.spokes.find(q=>abs(q.dx*co+q.dz*si)>.67&&q.r.name)?.r.name
  if(!road)continue
  m.box(sx,y+5.93,sz,4.1,1.07,.16,0xecf0f0,a)
  k.get('street').face(sx-si*.09,y+5.44,sz+co*.09,3.99,.96,a,white,roadUV(g,road,a))
 }
}
export function rail(k,g,s,rich){
 const m=k.get('solid'),r=s.r
 const high=r.name.includes('石济')||abs(s.z-(.3728*s.x+5538))<19&&s.x> -1660&&s.x<411
 const level=high?7.8:.22
 const [x,z]=[s.x,s.z],h=g.height(x,z)+level
 const n=ceil(s.len/21)
 for(let j=0;j<n;j++){
  const start=j*s.len/n,end=(j+1)*s.len/n
  const [X,Z]=at(s,start,0),[U,V]=at(s,end,0)
  const y=g.height(X,Z)+level,yy=g.height(U,V)+level
  m.box((X+U)*.5,(y+yy)*.5-(high?.75:.17),(Z+V)*.5,high?4.95:3.3,high?1.4:.34,end-start+.2,high?0xbababc:0x786858,s.h)
  for(let side of [-.77,.77]){
   const offset=side
   m.quad([X+s.rx*(offset-.073),y+.21,Z+s.rz*(offset-.073)],[X+s.rx*(offset+.073),y+.21,Z+s.rz*(offset+.073)],[U+s.rx*(offset+.073),yy+.21,V+s.rz*(offset+.073)],[U+s.rx*(offset-.073),yy+.21,V+s.rz*(offset-.073)],0xb5b5b4)
  }
 }
 if(high)intervals(s,30,1,u=>{const [x,z]=at(s,u,0);m.pole(x,g.height(x,z),z,1.2,level-.85,0xacaeaa,1.1,10)})
 if(rich){
  intervals(s,1.45,0,u=>{const [x,z]=at(s,u,0);k.get('detail').box(x,g.height(x,z)+level+.074,z,2.53,.152,.29,0x736b61,s.h)})
  intervals(s,49,11,u=>{const [x,z]=at(s,u,2.25),y=g.height(x,z)+level;m.pole(x,y,z,.11,7.3,0x909191,.087,6);m.tube(x,y+7,z,x-s.rx*3,y+7,z-s.rz*3,.062,0x777775)})
 }
}
export function stream(k,g,s){
 const count=ceil(s.len/5)
 for(let j=0;j<count;j++){
  const a=j*s.len/count,b=(j+1)*s.len/count
  if(unbanked(g,...at(s,(a+b)/2,0)))ribbon(k.get('water'),s,g,a-.176,b+.176,-s.r.w/2,s.r.w/2,.047,0x87b4ac)
 }
}
