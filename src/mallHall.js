import * as T from 'three'
import {poster} from './storeArt.js'
import {Kit} from './mesh.js'
import {abs,cos,sin,PI,TAU,ease,hypot} from './math.js'
import {pearBooth} from './pearMachine.js'
import {roomView} from './occlusion.js'
import {mallLocal,mallPoint} from './mallSite.js'
import {inMall,mallPortalVisible,mallLevel,plaza,belts,beltRate,oval,projectionOffset} from './mallWalk.js'
import {rail,staircases} from './atrium.js'
import {plazaTag} from './mallArt.js'
import {theatre} from './beiguo.js'
import {mallStores,mallCrowd} from './mallStores.js'

const half=PI/2,ivory=0xf8f0e2,gold=0xc5985a,bronze=0x876446,steel=0xb8b4ad,dark=0x2a2730,white=0xffffff
const {main,rx,rz}=plaza
function vestibule(root,mats,south){
 const frame=new Kit(mats),wall=frame.get('plazaWall'),m=frame.get('metal')
 const glass=frame.get('portal'),light=frame.get('hall'),leaves=[]
 const w=south?6.15:5.38,h=south?4.48:3.94,fl=mallLevel(0)
 const label=south?'south':'east'
 // The inner opening stays centred in both portals. Two narrow glazed
 // panels on each flank overlap the sliding leaves when fully open.
 for(const s of [-1,1]){
  const span=w-2.37,mid=s*(2.37+span*.5)
  for(const u of [2.36,2.37+span/2,w-.06])m.box(u*s,h/2,0,.111,h,.135,steel)
  glass.face(mid,fl,0,span,h-.173,0,0x6693ae)
  wall.box(mid,1.191,.039,span,.122,.067,0xaa252a)
  wall.box(mid,1.071,.033,span,.036,.069,0xead6bf)
  const k=new Kit(mats),st=k.get('metal'),fg=k.get('hall')
  for(const q of [-1,1])st.box(q*1.153,1.795,0,.069,3.31,.111,0xb6b2af)
  for(const y of [.215,3.369])st.box(0,y,0,2.351,.115,.118,steel)
  for(const u of [-.72,.72])st.box(u,1.81,0,.022,3.14,.055,0x858381)
  fg.box(0,1.19,.006,2.31,.127,.083,0xb82d31)
  fg.box(0,1.078,.006,2.31,.027,.084,0xe4cdaf)
  for(let j=-5;j<=5;j++)fg.box(j*.185,1.188,.009,.038,.049,.088,0xf8dcb3)
  k.get('portal').face(0,.218,0,2.233,3.17,0,0x7c9fb4)
  leaves.push(k.make())
 }
 m.box(0,.129,-.218,w*2,.067,1.277,steel)
 for(const r of [-.255,-.123,.002])wall.box(0,.169,r,4.95,.01,.026,dark)
 m.box(0,3.453,0,w*2,.173,.3,0x574d42)
 m.box(0,3.357,.087,.49,.086,.141,dark)
 wall.box(0,(h+3.514)*.5,0,w*2,h-3.514,.184,0x493f36)
 light.box(0,3.555,.12,w*2,.037,.04,0xffdfa9)
 wall.box(0,3.83,-.221,4.317,.68,.13,0x2d4944)
 plazaTag(frame,label,0,3.55,-.298,2.89,.532,PI)
 if(south)plazaTag(frame,'entrance',0,3.66,.135,2.31,.61)
 const vestibule=frame.make()
 vestibule.name=south?'南门':'东门'
 vestibule.position.set(south?-55.293:0,0,south?-148:1.124)
 vestibule.rotation.y=south?-half:0
 const curtain=new Kit(mats)
 curtain.get('plazaWall').face(0,.112,-.55,w*2,4.35,0,0x312c28,undefined,0x725239)
 for(let q=-4;q<=4;q++)curtain.get('hall').box(q,3.041,-.483,.439,.073,.06,0xefbe81)
 const blank=curtain.make()
 vestibule.add(...leaves,blank)
 root.add(vestibule)
 return (u,d,near,p)=>{
  const distance=south?hypot(u+55.29,d-148):hypot(u,d+1.12)
  const fraction=p.mode==='walk'?1-ease(2.66,6.37,distance):0
  blank.visible=!near
  for(let i=0;i<2;i++)leaves[i].position.set((i?1:-1)*(1.172+fraction*2.416),0,-.202)
 }
}
// Geometry follows the same ellipse and belt positions as the walking surface.
// Separate top and underside layers allow the floor to reflect the scene
// without opening spurious windows in the ceiling of the floor below.
const point=(angle,padding=0,y=0)=>[(rx+padding)*cos(angle),y,-main+(rz+padding)*sin(angle)]
const segments=96
function balcony(k,y,level){
 const slab=k.get('plazaWall'),metal=k.get('metal'),lit=k.get('hall'),glass=k.get('railing')
 const roof=level===3
 const perimeter=(i,y1,r=0)=>point(i*TAU/segments,r,y+y1)
 const ribbon=(mat,col,r1,y1,r2,y2)=>{
  for(let i=0;i<segments;i++)mat.quad(perimeter(i,y1,r1),perimeter(i+1,y1,r1),perimeter(i+1,y2,r2),perimeter(i,y2,r2),col)
 }
 ribbon(slab,ivory,1.56,-.704,.53,-.696)
 ribbon(slab,ivory,.53,-.697,0,-.482)
 ribbon(slab,0xfdf7ef,.001,-.484,0,0)
 ribbon(lit,0xffcf86,.488,-.717,.398,-.672)
 ribbon(metal,0xbb8d4d,-.014,-.468,-.014,-.408)
 ribbon(lit,0xffedc3,-.022,-.398,-.022,-.344)
 ribbon(lit,0xffefc7,1.43,-.716,1.381,-.716)
 ribbon(slab,0xccaa7b,1.61,-.704,1.61,-.55)
 if(roof)return
 ribbon(slab,0xebd4ad,.01,-.076,.01,.193)
 ribbon(metal,gold,0,.19,.188,.19)
 ribbon(slab,0xaf8455,.189,.19,.189,-.027)
 ribbon(metal,0xd2a665,-.012,-.087,-.013,.156)
 for(let i=0;i<segments;i++){
  const a=i+.009,b=i+.991
  glass.quad(perimeter(a,.19,.074),perimeter(b,.19,.074),perimeter(b,1.222,.074),perimeter(a,1.222,.074),0x8caeae)
  for(const h of [.286,1.211])metal.tube(...perimeter(i,h,.071),...perimeter(i+1,h,.071),h>.4?.039:.02,bronze,.038,6)
  if(!(i%2))slab.tube(...perimeter(i,.189,.075),...perimeter(i,1.246,.075),.024,0xafa397)
  if(i%4===2)for(const offset of [-.265,0,.265]){
   const [x,yy,z]=perimeter(i+offset,-.531,.143)
   slab.pole(x,yy-.083,z,.07,.162,dark,.092)
   lit.disc(x,yy-.086,z,.048,.048,0xffedc1,7)
  }
 }
}
function slabGeometry(k,level){
 const base=mallLevel(level),roof=level===3
 const f=k.get('plazaFloor'),b=k.get('plazaWall')
 const rim=[[-19.81,16],[19.81,16],[19.81,86],[-19.81,86]].map(([u,d])=>new T.Vector2(u,-d))
 const holes=[]
 if(level>0){
  const hole=[]
  for(let i=0;i<segments;i++){const [u,,z]=point(i*TAU/segments);hole.push(new T.Vector2(u,z))}
  holes.push(hole)
  if(!roof)for(const r of belts){
   const {x,a,b,w}=r
   holes.push([[x-w,a],[x+w,a],[x+w,b],[x-w,b]].map(([u,d])=>new T.Vector2(u,-d)))
  }
  balcony(k,base,level)
 }
 const points=[...rim,...holes.flat()]
 for(const triangle of T.ShapeUtils.triangulateShape(rim,holes)){
  const vertex=y=>triangle.map(i=>[points[i].x,y,points[i].y])
  if(!roof)f.tri(...vertex(base),ivory,undefined,[0,1,0])
  if(level)b.tri(...vertex(base-.578),0xfff5e8,undefined,[0,-1,0])
 }
 if(level&&!roof){
  for(const f of belts){
   for(const s of [-1,1]){
    const u=f.x+s*f.w
    b.box(u,base-.294,-(f.a+f.b)/2,.134,.58,f.b-f.a,0xccc6bb)
    rail(k,u,-f.a,u,-f.b,base)
   }
   if(level===2)rail(k,f.x-f.w,-f.a,f.x+f.w,-f.a,base)
  }
 }
 if(!level)return
 const l=k.get('hall')
 for(let i=-6;i<=6;i++)for(let j=0;j<20;j++){
  const u=i*2.92,d=17.68+j*3.483
  if(oval(u,d,1.87)<1||abs(abs(u)-14.78)<1.19&&d>35.35&&d<49.85)continue
  b.pole(u,base-.615,-d,.127,.045,0x84735e,.151,9)
  l.disc(u,base-.623,-d,.087,.087,0xfff7db,10)
 }
}

function lightwell(k){
 const shell=k.get('plazaWall'),metal=k.get('metal'),lit=k.get('hall')
 const roof=mallLevel(3)
 k.get('skylight').disc(0,19.81,-main,rx+.42,rz+.42,white,segments)
 for(let i=0;i<segments;i++){
  const p=(j,y,r=0)=>point(TAU*(i+j)/segments,r,y)
  shell.quad(p(0,roof),p(1,roof),p(1,19.859),p(0,19.859),ivory)
  lit.quad(p(0,19.37,-.02),p(1,19.37,-.02),p(1,19.44,-.02),p(0,19.44,-.02),0xffe2ac)
 }
 // A diamond grid clipped to the elliptical clerestory.
 for(const a of [0,PI/3,-PI/3]){
  const dx=cos(a),dz=sin(a)
  for(let j=-12;j<=12;j++){
   const x=-dz*j*1.907,z=dx*j*1.907
   const A=(dx/rx)**2+(dz/rz)**2,B=x*dx/(rx*rx)+z*dz/(rz*rz),C=(x/rx)**2+(z/rz)**2-1
   const root=B*B-A*C
   if(root<=0)continue
   const pt=s=>{const t=(-B+s*Math.sqrt(root))/A;return [x+t*dx,19.536,-main+z+t*dz]}
   shell.tube(...pt(-1),...pt(1),j%3?.044:.079,0xece7df,j%3?.044:.079,6)
  }
 }
 for(let i=0;i<11;i++){
  const a=i*2.397,r=5.1+(i%5)*.887,x=r*cos(a),z=-main+1.31*r*sin(a)
  const y=11.1+6.27*(i%7)/7,w=.29+(i%4)*.099
  shell.pole(x,y,z,.012,19.52-y,0x97836d)
  metal.ellipsoid(x,y,z,w,w,w,[0xd7ab65,0xf1d7bd,0xa7d9d8,0xb3d8ed][i%4],16,11)
  lit.ring(x,y,z,w,.017,0xffefc4,24)
 }
 const led=k.get('plazaScreen')
 // The LED artwork is painted in the game. The columns, colours and
 // ornaments suggest the promotional concept and the Spring Festival photos.
 shell.box(0,8.065,-main,5.47,15.785,1.663,0x292230)
 for(let s of [-1,1]){
  led.face(0,.444,-main+s*.852,5.392,15.44,s===1?0:PI)
  led.face(s*2.748,.444,-main,1.684,15.44,-s*half)
 }
 shell.box(0,.273,-main,5.925,.263,2.04,0x7f786c)
 lit.box(0,.287,-main,5.947,.052,2.06,0xffda8b)
 shell.box(0,.211,-main,6.019,.096,2.33,0xb6a38a)
}
function lintel(k,u,y,d,a,id,width=4.4,back='hall'){
 const m=k.get('plazaWall'),h=k.get('hall')
 m.box(u,y,-d,width,.83,.196,0x29262b,a)
 h.box(u,y+.376,-d,width+.012,.026,.204,0xfec888,a)
 for(const i of [-.39,.39])m.pole(u+width*i*cos(a),y,-d+width*i*sin(a),.029,1.43,0x735942)
 plazaTag(k,id,u-.116*sin(a),y-.334,-d+.116*cos(a),width*.894,.631,a)
 plazaTag(k,back,u+.116*sin(a),y-.334,-d-.116*cos(a),width*.891,.631,a+PI,0xffdfa8)
}
function passages(k){
 const w=k.get('plazaWall'),light=k.get('hall'),f=k.get('plazaFloor')
 const ground=mallLevel(0),height=mallLevel(1)
 f.flat(0,ground,-7.193,10.78,17.634,0,ivory)
 w.box(0,5.5,-7.41,10.82,.35,17.396,ivory)
 w.box(0,4.718,.658,10.76,1.823,.341,0xd8c4a4)
 for(const s of [-1,1]){
  w.box(s*5.41,2.86,-7.561,.251,5.738,17.478,0xded2be)
  for(const z of [-3.71,-10.88]){
   w.box(s*5.284,2.564,z,.169,3.754,5.736,0x665346)
   w.box(s*5.178,2.56,z,.077,3.648,5.579,0x5d4841)
   poster(k,s===-1?(z< -5?'home':'silk'):(z< -5?'silk':'home'),s*5.131,.848,z,5.567,3.407,s*half)
   for(const dir of [-1,1])light.box(s*5.203,2.57,z+dir*2.831,.09,3.75,.051,0xffefcb)
  }
  light.box(s*4.88,5.266,-7.45,.175,.15,17.09,0xffeaba)
  for(const u of [1.47,3.83])for(let j=0;j<8;j++)light.disc(s*u,5.285,.33-j*2.118,.095,.095,0xfff3db,9)
  for(const y of [0,1,2]){
   const h=mallLevel(y)+4.311
   lintel(k,s*14.78,h,s<0?33.24:51.61,s<0?0:PI,s<0?(y===2?'return':'up'):(y===0?'east':'down'),3.37,s<0?(y===0?'east':'step'):(y===2?'film':y===0?'south':'down'))
  }
  w.box(s*12.694,2.928,-19.327,14.658,5.881,.266,ivory)
  for(const x of [5.18,19.381]){
   w.box(s*x,9.26,-15.99,.522,18.539,.647,0xefdabe)
   light.box(s*x,8.121,-15.989,.632,14.6,.682,0xf8d897)
  }
 }
 w.box(0,12.337,-19.316,39.75,13.473,.451,0xd8c2a8)
 f.flat(0,ground,-120.072,14.51,68.144,0,ivory)
 f.flat(-31.413,ground,-148,48.316,12.31,0,ivory)
 w.box(0,height-.344,-120.058,14.55,.6,68.43,ivory)
 w.box(-31.334,height-.344,-148,48.291,.6,12.326,ivory)
 w.box(0,4.968,-86.2,14.64,1.681,.416,0xe6d6c1)
 w.box(0,3.04,-154.252,14.831,5.837,.323,0xb99569)
 w.box(-55.05,5.183,-148,.345,1.76,12.329,ivory)
 for(const s of [-1,1]){
  w.box(s*13.545,3.069,-89.52,12.705,6.162,.339,0xdac8ae)
  for(let j=0;j<17;j++){
   const z=-88.1-j*3.869
   light.disc(s*3.3,5.676,z,.129,.129,0xffeec8,10)
   if(j%3===0)light.box(0,5.672,z,11.924,.081,.127,0xffd399)
  }
  for(let j=0;j<12;j++)light.disc(-8.2-j*4.143,5.674,-148+s*2.88,.143,.143,0xffeec2,8)
 }
 lintel(k,0,4.35,122.73,0,'west',4.4,'east')
 lintel(k,0,4.352,7.09,0,'east1',4.39,'east')
 lintel(k,0,4.322,20.43,0,'lift',5.27,'east')
 lintel(k,0,4.348,83.19,0,'south',4.39,'east')
 lintel(k,-29.22,4.373,148,-half,'south',4.39,'back')
 lintel(k,-7.24,mallLevel(1)+4.356,30.13,0,'u3')
 lintel(k,7.74,mallLevel(2)+4.371,54.6,0,'return')
}


export function mallGeometry(mats){
 const k=new Kit(mats)
 for(let level=0;level<4;level++)slabGeometry(k,level)
 passages(k);lightwell(k);mallStores(k)
 const moving=staircases(k,belts,mallLevel,plaza.rise,2,beltRate,'plazaWall')
 return {k,moving}
}
function detailed(root,mats,camera){
 const {k,moving}=mallGeometry(mats)
 const group=k.make(undefined,false,false)
 group.name='万达广场 · 室内模拟'
 group.add(pearBooth(mats))
 const stairs=moving(group),crowd=mallCrowd(group,mats,camera)
 root.add(group)
 return {group,tick(t,p){stairs(t);crowd(t,p)}}
}
export function mallHall(p){
 const {m,k}=p,mats=k.mats,camera=p.owner.world?.env?.camera
 const steel=k.get('metal')
 for(const s of [-1,1])for(const distance of [.84,2.79]){
  for(const [x,z] of [[s*distance,4.056],[-57.856,-148+s*distance]]){
   steel.pole(x,.09,z,.095,.74,0x9a9895,.093,9)
   steel.ellipsoid(x,.83,z,.094,.039,.093,0xaba598,9,5)
   m.pole(x,.63,z,.097,.071,0xa4272a,.097,9)
  }
 }
 m.box(0,.096,1.876,10.77,.113,1.547,0xc3b8a5)
 m.box(-55.931,.096,-148,1.494,.116,12.46,0xb2a594)
 p.effects.push(root=>{
  const east=vestibule(root,mats,false),south=vestibule(root,mats,true)
  const view=roomView(root,[[mallPoint(0,1.124),5.627],[mallPoint(-55.29,-148),6.472]],mallPortalVisible)
  let interior=null,auditorium=null
  return (time,hr,player)=>{
   const {u,v}=mallLocal(player.x,player.z),d=-v
   const near=player.mode!=='fly'&&((abs(u)<26.4&&d>-34&&d<165)||(abs(d-148)<25.1&&u<0&&u> -79))
   east(u,d,near,player);south(u,d,near,player)
   if(!near){
    if(interior)interior.group.visible=false
   }else{
    if(!interior)interior=detailed(root,mats,camera)
    if(inMall(player)&&p.owner.world?.env)p.owner.world.env.room=view
    interior.group.visible=true
    interior.tick(time,player)
   }
   // The film's first camera is in the independently rendered room behind
   // the third-floor lobby. Only construct its seats when a movie starts.
   const showing=player.mode==='fly'&&abs(u)<.43&&abs(d-(49.94+projectionOffset.depth))<.41
   if(showing&&!auditorium){
    const room=new Kit(mats)
    theatre({k:room,m:room.get('solid'),light:room.get('light')})
    auditorium=room.make(undefined,false,false)
    auditorium.position.set(0,projectionOffset.rise,-projectionOffset.depth)
    auditorium.name='万达广场 · 电影放映'
    root.add(auditorium)
   }
   if(auditorium)auditorium.visible=showing
  }
 })
}

