import {PI,abs,sin,cos,hypot,clamp,min,max,rnd,hash,round,floor,orientDistance} from './math.js'
import {tint,white} from './mesh.js'

// Occupancy and facade are approximations. Preserve the original footprint,
// all internal holes, collision and height regardless of visual classification.
// A single extracted roof may represent several abutting homes.
const farmRange={village:630,town:420}
export function classifyHamlets(g,city){
 let houses=0,rows=0,stalls=0
 for(const t of g.tiles.values()){
  if(!t.buildings.length)continue
  const first=t.buildings[0]
  const cluster=g.places.filter(p=>p.kind<2&&(p.x-first.x)**2+(p.z-first.z)**2<1010**2)
  for(const b of t.buildings){
   const {x,z,w,d,type,h,roof}=b
   if(b.scheme||type>2||type===1||city(x,z)||h>10.1||w*d>3300)continue
   let center=false,village=false
   for(const v of cluster){
    const d=(v.x-x)**2+(v.z-z)**2
    if(v.kind){if(d<farmRange.town**2)center=true}
    else if(d<farmRange.village**2)village=true
   }
   if(!village&&!center&&type===2)continue
   const land=g.zone(x,z,'land')?.sub
   if(land&&land!=='residential'&&land!=='commercial')continue
   if(type===2){
    if(h>7.12||max(w,d)>96||min(w,d)>50||roof===11||roof===12)continue
    if(w*d>2180&&(!b.rings||b.rings[0].length<13))continue
    // A family of small roofs in the same block makes an industrial shed
    // less likely. Sparse compounds and isolated workshops stay industrial.
    let nearby=0
    for(const t of g.staticGrid.at(x,z))if(t!==b&&t.type===0&&t.h<6.25)nearby++
    if(nearby<2){
     let n=0
     g.staticGrid.query(x,z,85,t=>{if(t.type===0&&t.h<6.25&&(t.x-x)**2+(t.z-z)**2<85**2)n++})
     if(n<6&&!center)continue
    }
    rows++
   }
   if(center)stalls++
   b.hamlet=center?2:1;houses++
  }
 }
 return {houses,rows,stalls}
}
export function hamletShop(b,road){
 const q=rnd(b.seed,389)
 const town=b.hamlet===2,main=road.s.r.grade>=2
 if(b.h<3.17||road.d>max(b.w,b.d)*.63+16.7)return false
 return q<(main?(town?.685:.23):(town?.17:.055))
}
const cold=[0x8b847b,0xc2b5a9,0xa4755d,0xabbbb7]
const pale=[0xf7f4ef,0xeee8db,0xf5eee8,0xeadfce]
const tile=[0x454746,0x63534b,0x824a3b,0x495153]
const sandstone=0xbdb7a7,cement=0x8f8980,zinc=0x969da1
export function yardStyle(b){
 const r=rnd(b.seed,51)
 return r<.338?0:r<.683?1:r<.878?2:3
}
export function yardSkin(k,b,style,seed,a,c,y,h,floors,width,front,rich,street){
 const dx=(c[0]-a[0])/width,dz=(c[1]-a[1])/width
 const u=(a[0]+c[0])*.5,v=(a[1]+c[1])*.5
 const small=h<4.45
 const wall=k.get('yards')
 // North and east/west walls have fewer openings. This also keeps a
 // ground-level street gate clear of the nearest window.
 const closed=front?small&&rnd(seed,14)<.52:dx<-.44||width<3.1||dx<.58&&rnd(seed,335)<.74
 const lo=128*(style+(closed?4:0))+floor(rnd(seed,436)*3)/3
 const count=clamp(round(width/(closed?3.02:3.34)),1,39)
 const shade=pale[style]
 const low=y-.14,top=y+h
 wall.quad([a[0],low,a[1]],[c[0],low,c[1]],[c[0],top,c[1]],[a[0],top,a[1]],tint(shade,.64),[lo,.0005,lo+count/3,floors*.5-.001],tint(shade,1.094))
 if(!rich||width<2.8)return
 const m=k.get('solid'),d=k.get('detail')
 const angle=Math.atan2(dz,dx)
 // White masonry cornice and a narrow coping strip.
 if(width>4.3&&(front||rnd(seed,359)>.52)){
  m.box(u-dz*.071,top-.087,v+dx*.071,width+.078,.166,.263,cold[style],angle,0xcfc8b7,false)
  if(front||street)d.box(u-dz*.132,top-.197,v+dx*.132,width,.042,.139,0x524c42,angle)
 }
 if(!front||width<5)return
 const p=(x,r,z)=>[u+dx*x-dz*z,y+r,v+dz*x+dx*z]
 if(rnd(seed,345)>.49&&width>6.6){
  const x=(width*.5-.314)*(rnd(seed,434)<.5?-1:1)
  d.pole(...p(x,.14,.169),.054,h-.14,0xd8d4c7,.051,5)
  for(const t of [.57,.83])d.pole(...p(x,h*t,.169),.063,.049,0x6b6861,.061,6,false)
  d.tube(...p(x,.22,.172),...p(x,.142,.45),.054,0xd8d5c6,.054,6,false)
 }
 if(!street&&width>9&&h>3&&rnd(seed,27)<.31){
  const x=(width*.5-1.26)*(rnd(seed,823)>.5?1:-1)
  const y0=1.68
  d.box(...p(x,y0,.253),.814,.619,.398,0xd3c9b2,angle)
  d.tube(...p(x-.094,y0,.45),...p(x-.094,y0,.468),.222,0x4e5757,.222,9,true)
  for(let j=0;j<5;j++)d.box(...p(x-.094,y0+(j-2)*.08,.476),.456,.013,.018,0x9b9e91,angle)
  d.tube(...p(x+.31,y0-.07,.228),...p(x+.46,.08,.149),.023,0xdedacc)
 }
}
export function yardFront(k,g,b,style,front,store){
 const {dx,dz,angle,x,y,z,width}=front
 const m=k.get('solid'),d=k.get('detail'),skin=k.get('yards')
 const p=(u,v,f)=>[x+u*dx-f*dz,y+v,z+u*dz+f*dx]
 const box=(u,v,f,w,h,l,c,mesh=m)=>mesh.box(...p(u,v,f),w,h,l,c,angle)
 const seed=b.seed,storey=b.h>4.84?b.h*.5:b.h
 const open=max(1.93,min(3.37,storey-.375))
 const span=store?round(width/8.7):width>29?round(width/15.8):1
 const n=clamp(span,1,store?8:5)
 const step=width/n
 for(let i=0;i<n;i++){
  const key=hash(seed,i)
  const side=rnd(key,68)>.5?1:-1
  const mid=step*(i+.5)-width*.5
  const u=mid+(store?0:side*min(2.77,max(0,step*.5-2.837))*.778)
  if(i&&step>=7){
   box(mid-step*.5,b.h*.5,.11,.286,b.h,.285,cold[style],d)
   box(mid-step*.5,b.h,.11,.39,.128,.373,0xcac3b2,d)
  }
  if(store){
   const id=floor(rnd(key,63)*8)
   const t=128*(12+id%4),w=step-.241
   const v=id<4?.501:.001
   box(mid,open*.5+.11,.097,w,open,.19,0x3c3a33)
   skin.face(...p(mid,.11,.207),w,open,angle,white,[t+.002,v,t+.998,v+.498])
   box(mid,open+.177,.441,w+.094,.17,1.01,0xd6c9b9)
   box(mid,.129,.42,w-.28,.25,.921,0x9f9991,d)
   if(rnd(key,79)<.49&&b.h>3.22&&!g.nearRoad(...xz(p(mid,0,1.266)),.57)){
    const Y=.16+open*.747
    const hue=[0xac3823,0x2d5d71,0xd4833a,0x826445][id%4]
    const l=w*.48
    m.quad(p(mid-l,Y-.249,1.616),p(mid+l,Y-.249,1.616),p(mid+l,Y,.24),p(mid-l,Y,.24),hue)
    m.face(...p(mid,Y-.394,1.61),w*.96,.166,angle,hue)
    for(const j of [-1,1]){
     d.tube(...p(mid+j*l,Y-.82,.235),...p(mid+j*l,Y-.28,1.575),.025,zinc,.025,4)
    }
   }
   continue
  }
  const w=min(step-1.021,2.649+rnd(key,411)*.63)
  if(w<1.51)continue
  const h=min(2.927,max(2.17,storey-.584)),type=floor(4*rnd(key,30))
  const off=(8+type)*128
  const lintel=type===0||type===3?0x5b5147:0xb7946f
  // Side piers, set-back double gates and a pitched tile canopy.
  box(u,h*.5+.05,.094,w+.612,h+.1,.213,0x453933)
  skin.face(...p(u,.159,.213),w,h,angle,white,[off+.001,.003,off+.999,.997])
  box(u,.127,.36,w+.51,.254,.836,sandstone)
  for(let j of [-1,1]){
   const q=u+j*(w*.5+.113)
   box(q,h*.5+.169,.195,.238,h+.07,.487,cold[style])
   box(q,.325,.22,.358,.551,.573,cement,d)
   box(q,.613,.22,.381,.071,.586,sandstone,d)
   box(q,h+.099,.203,.427,.214,.575,sandstone,d)
  }
  box(u,h+.242,.313,w+.921,.249,.863,lintel)
  const ridge=h+.488,tileColor=tile[style],v=w*.5+.601
  const lip=h+.313
  m.quad(p(u-v,lip,1.021),p(u+v,lip,1.021),p(u+v,ridge,.025),p(u-v,ridge,.025),tileColor)
  box(u,lip,.961,w+1.217,.097,.145,tileColor,d)
  box(u,ridge,.046,w+1.28,.105,.141,0x625e59,d)
  if(type!==1&&width>5.55){
   const bars=round((2*v-.3)/.233)
   for(let j=0;j<=bars;j++){
    const q=u+(j/bars-.5)*(2*v-.3)
    d.tube(...p(q,ridge+.016,.036),...p(q,lip+.012,1.04),.047,tileColor,.046,4,true)
   }
  }
  if(rnd(key,93)<.344){
   const h2=h-.046
   for(const j of [-1,1]){
    const x=u+j*w*.411
    d.pole(...p(x,h2-.514,.739),.027,.683,0xa53219,.026,5)
    k.get('light').ellipsoid(...p(x,h2-.097,.739),.205,.222,.205,0xdf3415,9,6)
    for(const q of [h2-.299,h2+.083])d.pole(...p(x,q,.739),.091,.041,0xe5b44e,.096,8)
   }
  }
  if(rnd(key,99)>.63&&step>7.1){
   const x=u-side*(w*.5+.651)
   box(x,1.53,.059,.291,.369,.116,0x416347,d)
   box(x,1.628,.127,.219,.029,.026,0x17241b,d)
  }
 }
}
function xz(p){return [p[0],p[2]]}
export function heater(kit,b,H){
 const seed=b.seed,heat=rnd(seed,3655)
 if(heat>.41||b.w*b.d<64||b.h>8||b.w<4.01||b.d<4.01)return
 const m=kit.get('detail'),metal=0xb3b4ae,leg=0x525a59
 let x=b.x,z=b.z
 for(const [u,v] of [[.284,.2],[-.24,.243],[0,0],[0,-.19]]){
  x=b.x+u*b.w*b.co-v*b.d*b.si
  z=b.z+u*b.w*b.si+v*b.d*b.co
  if(orientDistance(b,x,z)<-1.58)break
 }
 if(orientDistance(b,x,z)>-1.46)return
 const y=H+.084
 if(heat<.105){
  m.pole(x,y-.13,z,.048,2.87,0x797c72,.027,5)
  const a=rnd(seed,144)*PI,c=cos(a),s=sin(a)
  m.box(x,y+2.65,z,1.34,.034,.032,leg,a)
  for(let j=-2;j<=2;j++)m.box(x+c*j*.3,y+2.69,z+j*.3*s,.032,.031,.89-j*.093,metal,a)
  return
 }
 // Evacuated-tube collector faces south (positive z).
 for(const dir of [-1,1]){
  const X=x+dir*.671
  m.tube(X,y-.13,z-.42,X,y+1.28,z-.527,.032,leg,.032,4)
  m.tube(X,y+.052,z+.65,X,y+1.21,z-.515,.033,leg,.033,4)
  m.tube(X,y-.119,z+.69,X,y+.083,z+.647,.042,leg,.042,4)
  m.tube(X,y+.092,z+.63,X,y+.122,z-.49,.031,leg,.031,4)
 }
 m.tube(x-.894,y+1.27,z-.495,x+.894,y+1.27,z-.495,.204,0xd9d9cc,.204,10,true)
 for(const dir of [-1,1])m.tube(x+.87*dir,y+1.27,z-.495,x+.916*dir,y+1.27,z-.495,.215,0x415f82,.214,10,true)
 for(let i=-6;i<=6;i++){
  const u=x+i*.114
  kit.get('solar').tube(u,y+.117,z+.619,u,y+1.224,z-.438,.052,i%3?0x294154:0x304b6b,.053,5)
 }
 m.box(x,y+.128,z+.668,1.69,.112,.074,metal)
}

