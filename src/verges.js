// Small in-game signs for finding villages, not a survey of municipal assets.
// Keep the name/parent together with the originating gazetteer record.
import {Grid,PI,min,max,abs,cos,sin,clamp,hash,rnd,dist2,hypot} from './math.js'
import {white} from './mesh.js'
const eligible=(g,s)=>!s.canal&&!s.r.bridge&&s.r.grade>0&&s.r.grade<4&&!(s.r.flags&4)&&s.a.comp===g.connected
function pos(s,u,d){
 return {x:s.a.x+s.dx*u+s.rx*d,z:s.a.z+s.dz*u+s.rz*d}
}
function clear(g,x,z,r){
 return !g.solid(x,z,r)&&!g.nearRoad(x,z,r)&&!g.nearRail(x,z,r+.4)&&!g.isWater(x,z)&&!g.nearStream(x,z,r)&&!g.noDecor?.(x,z)
}
export function aroundSign(g,x,z,r){
 for(const q of g.vergeGrid.at(x,z)){
  const dx=q.x-x,dz=q.z-z
  if(abs(dx*q.s.rx+dz*q.s.rz)<q.half+r&&abs(dx*q.s.dx+dz*q.s.dz)<r+.54)return true
 }
 return false
}
export function installMarkers(g,city){
 g.vergeGrid=new Grid(64);g.nameSigns=[]
 const sorted=[...g.towns,...g.villages]
 for(const place of sorted){
  if(city(place.x,place.z)||place.note?.includes('已融入城区'))continue
  const town=place.kind===1
  const half=town?1.95:place.name.length>5?1.8:1.51
  const near=g.snap(place,false,true)
  if(!near||near.d>510)continue
  const opts=[]
  g.streetGrid.query(near.x,near.z,210,s=>{
   if(!eligible(g,s))return
   for(const dir of s.r.one?[1]:[1,-1]){
    const side=(half+s.r.w*.5+.77)*dir
    for(let u=2.5;u<s.len;u+=5.7){
     const p=pos(s,u,side),x=p.x-near.x,z=p.z-near.z
     const fore=dir*(x*s.dx+z*s.dz)
     const d=hypot(x,z)
     if(d<10||d>190||dist2(p,place)>max(270,near.d+102)**2)continue
     const align=dir*(s.dx*near.s.dx+s.dz*near.s.dz)
     // The near sign should be readable on arrival, the other as one
     // drives into the village from the opposite end of the same way.
     const same=s.r===near.s.r?0:38
     if(align>.52&&fore>8&&fore<67){
      opts.push({...p,s,dir,half,out:0,score:same+abs(fore-17.5)+abs(x*near.s.rx+z*near.s.rz-side)*1.4+(1-align)*42})
     }
     if(fore< -36&&d<184)opts.push({...p,s,dir,half,out:1,score:same+abs(d-126)*.5+(1+align)*33+abs(x*s.rx+z*s.rz-side)*.89})
    }
   }
  })
  opts.sort((a,b)=>a.score-b.score)
  let mask=0
  for(const p of opts){
   const bit=p.out?2:1
   if(bit&mask)continue
   const {x,z,s,dir}=p
   if(!clear(g,x,z,half+.13)||g.vergeGrid.at(x,z).some(t=>dist2(t,p)<49**2)||!g.within(x,z))continue
   if(!clear(g,x-s.rx*half,z-s.rz*half,.29)||!clear(g,x+s.rx*half,z+s.rz*half,.29))continue
   p.name=place.name;p.code=place.code;p.parent=place.parent;p.town=town;p.h=s.h+(dir===1?0:PI)
   const margin=50
   g.vergeGrid.add(p,x-margin,z-margin,x+margin,z+margin)
   g.nameSigns.push(p);(s.nameSigns??=[]).push(p);mask|=bit
   if(mask===3)break
  }
 }
}
function plate(k,g,p,rich){
 const body=k.get('solid'),{x,z,h,half,town}=p,y=g.height(x,z)
 const edge=town?2.26:1.88,w=half*2,H=town?1.58:1.34,base=y+edge
 const c=cos(h),s=sin(h),zinc=0x9b9f9b
 for(const i of [-1,1]){
  const u=x+i*c*half*.68+s*.1,v=z+i*s*half*.68-c*.1
  body.pole(u,y-.1,v,.068,edge+H-.03,zinc,.059,rich?8:4,false)
  if(!rich)continue
  body.pole(u,y-.067,v,.133,.405,0x88847d,.106,7)
  for(let j=0;j<4;j++)body.pole(u,y+.333+j*.156,v,.074,.154,j%2?0xe7e4cb:0xbc4837,.074,6,false)
 }
 // Face normal points towards approaching traffic.
 body.box(x-s*.01,base+H*.5,z+c*.01,w+.035,H+.035,.099,0x9da6a8,h)
 k.get('street').face(x-s*.068,base,z+c*.068,w,H,h,white,g.settlementUV.get(p.code))
 if(rich){
  for(const l of [.22,.77])body.box(x+s*.065,base+H*l,z-c*.065,w-.27,.07,.074,zinc,h)
  k.get('shadow').flat(x,y+.066,z,w+.75,1.36,h,0x322a28)
 }
}
function wireSite(g,s,u,side,j,key){
 if(!eligible(g,s))return null
 const t=side*(s.r.w*.5+1.69)
 const {x,z}=pos(s,u,t)
 if(!clear(g,x,z,.48)||aroundSign(g,x,z,3.26))return null
 const rural=s.r.grade>1
 const h=(rural?10.25:8.58)+rnd(key,2)*.58,y=g.height(x,z)
 return {x,z,h,y,s,side,power:rural,j,key}
}
// Continuous chainages across OSM vertices. Do not create a span if
// either support was rejected or the straight chord cuts through a house.
function plant(g,r,city){
 r.wired=true
 const side=rnd(r.id,230)<.5?1:-1
 const step=r.grade>=2?46.4:38.65
 let i=0,last
 const advance=16+rnd(r.id,104)*14
 for(let j=0;j*step+advance<r.len-7;j++){
  const d=j*step+advance
  while(i+1<r.segs.length&&r.segs[i].start+r.segs[i].len<d)i++
  const s=r.segs[i]
  if(city(s.x,s.z)){last=null;continue}
  const pole=wireSite(g,s,d-s.start,side,j,hash(r.id,j))
  if(!pole){last=null;continue}
  ;(s.poles??=[]).push(pole)
  if(last&&last.s.dx*s.dx+last.s.dz*s.dz>.865&&dist2(pole,last)<(step+4)**2){
   let ok=true
   for(let k=1;k<13;k++){
    const t=k/13,x=last.x+(pole.x-last.x)*t,z=last.z+(pole.z-last.z)*t
    if(g.solid(x,z,1.27,min(last.h,pole.h)-1.65)||g.nearRail(x,z,1.14)||g.nearRoad(x,z,-.19)){ok=false;break}
   }
   if(ok)last.next=pole
  }
  last=pole
 }
}
function drawPole(k,p,rich){
 const m=k.get('detail'),{x,z,y,h,side,power,j,key}=p,ax=p.s.rx,az=p.s.rz,a=p.s.h
 const height=y+h,steel=0x5b615e,concrete=0xaaa8a2,ceramic=0x5d5349
 m.pole(x,y-.07,z,.153,h+.02,concrete,.09,rich?7:5,false)
 m.box(x,height-.43,z,2.27,.112,.131,steel,a)
 if(rich){
  m.pole(x,y,z,.168,1.31,0xe0dbce,.151,7)
  for(let j=0;j<3;j++)m.pole(x,y+1.04+j*.087,z,.157,.086,j%2?0x3b3633:0xdab044,.157,7,false)
  for(const q of [-1,1]){
   m.tube(x,height-1.11,z,x+ax*q*.88,height-.46,z+az*q*.88,.033,steel,.033,4)
  }
  if(!power&&j%3===1){
   m.tube(x,height-2.63,z,x-ax*side*1.17,height-2.16,z-az*side*1.17,.049,steel,.035,5)
   k.get('light').box(x-ax*side*1.32,height-2.19,z-az*side*1.32,.53,.083,.2,0xffe5a8,a)
  }
  if(rnd(key,9)<.16){
   m.box(x-ax*side*.23,y+2.42,z-az*side*.23,.24,.593,.419,0x5c666b,a)
   m.tube(x-ax*side*.154,y+2.6,z-az*side*.154,x-ax*side*.121,y+4.1,z-az*side*.121,.026,steel)
  }
 }
 const b=p.next
 const drape=.48+rnd(key,5)*.487
 for(let n of [-1,0,1]){
  const d=n*.933
  if(rich){
   m.pole(x+ax*d,height-.417,z+az*d,.058,.257,ceramic,.067,6)
   m.pole(x+ax*d,height-.283,z+az*d,.099,.055,0x928a7c,.051,6)
  }
  if(!b||!rich&&n!==0)continue
  const count=rich?6:3
  const point=t=>[(x+d*ax)*(1-t)+(b.x+d*b.s.rx)*t,height+(b.y+b.h-height)*t-.183-drape*4*t*(1-t),(z+d*az)*(1-t)+(b.z+d*b.s.rz)*t]
  const rad=rich?.0185:.026
  for(let l=0;l<count;l++)m.tube(...point(l/count),...point((l+1)/count),rad,0x302e2b,rad,3)
 }
}
export function ruralDecor(k,g,s,rich,city){
 if(s.nameSigns)for(const q of s.nameSigns)plate(k,g,q,rich)
 const r=s.r
 if(r.one||r.flags&8||r.len<64||r.grade===4||r.bridge||r.name==='大宁线')return
 if(!r.wired)plant(g,r,city)
 if(s.poles)for(const p of s.poles)drawPole(k,p,rich)
}

