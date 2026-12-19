import {GROVE,groveClear,pearDeck} from './orchardSite.js'
import {orchard} from './orchard.js'
import {MALL,mallLocal} from './mallSite.js'
import {XY,xyDeck} from './xinyuSite.js'
import {xinyulou} from './xinyu.js'
import {STORE,shopFloor} from './pictureHouse.js'
import {departmentStore} from './beiguo.js'
import {oldTown} from './oldTown.js'
import {oldStreet,arcade} from './oldTownSite.js'
import {shopRange,stationBase,platformTop} from './stationArea.js'
import {COACH,INN,railsideBlocks} from './coachSite.js'
import {coachTerminal,railShops} from './coach.js'
import {peixinzhuang,peixinNorth} from './localSchool.js'
import {shulu,eastCampus} from './hospitals.js'
import {EAST,WEST} from './medicalSites.js'
import {magnotel} from './soho.js'
import {express} from './boulevard.js'
import {QL,temple,templeGround,templePool} from './temple.js'
import {XZ} from './parkSport.js'
import {xinzhongPark,xzFloor} from './xinzhong.js'
import {ART,artHall,galleryFloor} from './gallery.js'
import {STAG,goldenDeer} from './stag.js'
import {streetZ} from './blossom.js'
import {YIZHONG,academy,academyDeck} from './academy.js'
import {RINK,iceHall} from './ice.js'
import {square,memorial,greenBelt} from './civic.js'
import {school,yiji,jinlu} from './landmarkLife.js'
import {OLD,SOUTH,oldStation,southStation} from './terminals.js'
import {BAY,registerBay,bayFloor} from './pondSite.js'
import {twinPonds} from './twinPonds.js'
import {PARKS,parkGeo,lakePark,marsh,brookGarden} from './parks.js'
import {GYM,FIELD,athletics} from './athletics.js'
import {byEntrance} from './concourse.js'
import {wanda,market,pidu} from './commerce.js'
import {parkedLot} from './traffic.js'
import {Kit,Batch,tint,col,white,arc,lineShape,release} from './mesh.js'
import {PI,TAU,sin,cos,abs,atan2,hypot,clamp,hash,rnd,random,floor,min,max,mix,rect,bound,inPoly,dist2,choice} from './math.js'
import {tree,bush,bench,lamp,bollard,tufts} from './flora.js'
import {signUV} from './paint.js'
import {onVerge} from './groundTruth.js'

const half=PI/2,stone=0xd9d2bf,steel=0x8a989f,cyan=0x296783,blue=0x264967,yellow=0xeeb641
// A local frame with +x across a facade and +z towards the visitors.
export class Place{
 constructor(owner,x,z,angle=0){
  this.owner=owner;this.g=owner.g;this.x=x;this.z=z;this.co=cos(angle);this.si=sin(angle);this.a=angle;this.y=this.g.height(x,z)
  this.effects=[];this.k=new Kit(owner.m);this.m=this.k.get('solid');this.light=this.k.get('light');this.glass=this.k.get('glass')
 }
 pt(x,z){return [this.x+x*this.co-z*this.si,this.z+x*this.si+z*this.co]}
 wall(x,z,w,d,h=50,a=0){
  const [X,Z]=this.pt(x,z)
  this.owner.collide(rect(X,Z,w,d,this.a+a,h,'地标'))
 }
 tree(x,z,h,t=0,rich=1){tree(this.k,x,.06,z,h,t,rich)}
 sign(i,x,y,z,w,h,a=0,c=white){this.k.get('sign').face(x,y,z,w,h,a,c,signUV(i))}
 block(x,z,w,d,h,c=0xbdb19e,style=1,seed=1){
  const walls=this.k.get('walls'),y=-.22,top=h
  for(let i=0;i<4;i++){
   const a=i*half,width=i%2?d:w,t=(i%2?w:d)*.5,u=style*128+seed%4*.25
   walls.face(x-sin(a)*t,y,z+cos(a)*t,width,h+.22,a,tint(c,.61),[u,0,u+max(1,round(width/3.4))*.25,max(1,round(h/3.2))*.25],c)
  }
  this.m.box(x,h+.19,z,w+.42,.54,d+.42,0xbdbab1)
  this.m.box(x,h+1.32,z,w*.38,2,d*.32,0xafa397)
  this.wall(x,z,w,d,h)
 }
 platform(x,z,w,d,c=0xf5f3ef,h=.049,a=0){
  this.k.get('paving').flat(x,h,z,w,d,a,c,[0,0,w*.18,d*.18])
 }
 turf(x,z,w,d,c=0x97be66,h=.053){
  this.k.get('park').flat(x,h,z,w,d,0,c,[0,0,w*.093,d*.093])
 }
 group(){
  const group=this.k.make()
  if(this.effects.length){
   const acts=this.effects.map(fn=>fn(group))
   group.userData.tick=(...arg)=>acts.forEach(fn=>fn(...arg))
  }
  group.position.set(this.x,this.y,this.z);group.rotation.y=-this.a
  group.updateMatrix();group.matrixAutoUpdate=false
  return group
 }
}
const round=Math.round
function office(p){
 const {m,k,light,glass}=p
 p.platform(0,3,230,229,0xeee7dd)
 p.wall(0,-42,154,47,26)
 m.box(0,11.7,-42,154,23.4,47,0xd7cec2)
 for(let i=-2;i<=2;i++){
  m.box(0,5.8+(i+2)*4.1,-18,153,.65,2.1,0xd9d3bf)
  for(let j=-19;j<=19;j++){
   glass.box(j*3.8,4.14+(i+2)*4.1,-18.45,2.93,2.86,.51,0x426174)
  }
 }
 m.box(0,24,-42,159,1.45,51,0xe0d6bb);m.box(0,26.5,-44,78,4.1,27,0xb8ac9b)
 m.box(0,21,-11,59,1.5,16,0xe0d6c7)
 for(let i=-5;i<=5;i++)m.pole(i*5.1,.3,-5,.8,20.35,0xe7e0ce,.72,12)
 p.sign(5,0,17.66,-3.12,26,2.71)
 for(let i=0;i<4;i++)m.box(0,.12+i*.2,-.5-i*.77,67,.23,1,0xbbada1)
 for(let s of [-1,1]){
  for(let j=0;j<9;j++)p.tree(98*s,-82+j*19,9.8,1)
  p.turf(s*64,58,78,64)
  for(let j=0;j<6;j++)p.tree(s*(34+j*12),62,7,0)
 }
}
function tower(p){
 const {m,k,light}=p
 // Four flared lattice legs leave the real through lanes open.
 const levels=[0,8,15,23,31,39,48,57,67,77,87,98,109,120,131,136]
 const radii=[12.08,11.16,10.14,9.05,8.14,7.4,6.6,5.91,5.26,4.71,4.1,3.49,3,2.57,2.19,1.76]
 const colors=[0xe5cba1,0xc66d45,0xe5d6bf,0xe2dabf]
 for(let i=0;i<levels.length-1;i++){
  const r=radii[i],r2=radii[i+1],y=levels[i],Y=levels[i+1],a=.225-i*.007
  for(let side=0;side<4;side++){
   const sx=side<2?1:-1,sz=side===0||side===3?1:-1
   const point=(u,j)=>{const t=j?r2:r;return side%2?[sx*u*t,j?Y:y,sz*t]:[sx*t,j?Y:y,sz*u*t]}
   const c=colors[floor(i/3)%4]
   m.tube(sx*r,y,sz*r,sx*r2,Y,sz*r2,a*1.8,c,a*1.72,7)
   m.tube(...point(1,0),...point(-1,1),a*.66,c,a*.66,5)
   m.tube(...point(-1,0),...point(1,1),a*.66,c,a*.66,5)
   m.tube(...point(-1,1),...point(1,1),a,c,a,5)
   light.tube(sx*(r+.25),y,sz*(r+.25),sx*(r2+.25),Y,sz*(r2+.25),.071,0xffbb51,.063,5)
   if(!i){
    m.box(sx*r,1.22,sz*r,2.6,2.46,2.6,0x8d8375)
    p.wall(sx*r,sz*r,2.6,2.6,9)
   }
  }
 }
 m.pole(0,9,0,1.64,127,0xc8c7bb,.86,10)
 for(const [y,r] of [[20,11.5],[60,7.15],[105,6.94],[109,6.1],[131,4.22]]){
  m.pole(0,y,0,r*.76,2.9,0xc88544,r,14)
  light.pole(0,y+2.91,0,r,.49,0xffb740,r,14)
  m.pole(0,y+3.42,0,r,.59,0xbfc4c1,r*.91,14)
  if(y===105)m.pole(0,109,0,5.43,4.8,0x54757b,5.32,16)
 }
 for(let i=0;i<9;i++)light.pole(0,136+i*2.88,0,max(.1,.8-i*.084),2.88,i%2===0?0xc6493b:0xe6e6d6,max(.08,.74-i*.084))
 for(let y of [31,60,99,136,161]){
  const g=k.get('glow');g.face(0,y-7.5,0,15,15,0,0xff7b32);g.face(0,y-7.5,0,15,15,half,0xff7b32)
 }
 for(let i=0;i<4;i++){
  const a=i*half
  m.box(-sin(a)*10.5,15.24,cos(a)*10.5,15.4,7,.89,0x312e2b,a)
  p.sign(i%2?10:6,-sin(a)*10.98,12.63,cos(a)*10.98,14.65,5.48,a)
 }
}
function village(p){
 const {m,k}=p
 m.box(0,2.1,0,20,4.2,.56,0xe2cca6)
 p.wall(0,0,20,.56,4.2)
 for(let j of [-1,1]){
  k.get('art').face(0,.26,j*.304,18,3.84,j>0?0:PI)
  m.box(0,4.28,.26*j,21,.22,.83,0x4a514d)
  lamp(k,12*j,0,1,half,6,true)
 }
 for(let j=-1;j<=1;j++)bench(k,j*6,.06,1.38,0)
}
export class Landmarks{
 constructor(world){
  this.world=world;this.g=world.g;this.m=world.m
  this.items=[];parkGeo(this.g);registerBay(this.g);this.decks=this.g.footbridges
  this.add('东巴营村小游园',BAY.x,BAY.z,BAY.a,twinPonds,1910)
  this.add('辛集滑冰馆',RINK.x,RINK.z,0,iceHall,1580)
  this.add('辛集国际皮革城',1591,-2126,half,market,2350)
  this.add('辛集万达广场',MALL.x,MALL.z,MALL.a,wanda,2010)
  this.add('白玉兰酒店',1395,-2400,.01,magnotel,1920)
  this.add('辛集中心智选假日酒店',1401,-1886,-half+.009,express,2130)
  this.add('皮都国际酒店',1570,-1883,half+.009,pidu,2810)
  this.add('辛集电视塔',-40.31,-114.12,.015,tower,4200)
  this.add('和平公园',-185,0,0,memorial,953)
  this.add('清河湾公园',-995,-2814,0,greenBelt,984)
  this.add('市府广场',81,-1254,.011,square,1220)
  this.add('辛集市政府',147,-1491,.01,office,1590)
  this.add('润泽湖公园',PARKS.lake.x,PARKS.lake.z,0,lakePark,1510)
  this.add('辛集市第一医院',WEST.x,WEST.z,WEST.a,shulu,1430)
  this.add('裴辛庄新民居',3505.9,493.4,Math.PI+.012,peixinNorth,723)
  this.add('辛集镇第十二小学',3501,821,.012,peixinzhuang,1100)
  this.add('市一院新院区',EAST.x,EAST.z,EAST.a,eastCampus,1963)
  this.add('辛集客运站',COACH.x,COACH.z,COACH.a,coachTerminal,1180)
  this.add('都市118（辛集火车站店）',INN.x,INN.z,INN.a,railShops,850)
  for(const [i,b] of railsideBlocks.entries())this.add('车站街沿线 '+i,b[0],b[1],b[2],p=>shopRange(p,b,i),970)
  this.add('站前广场',0,2780,0,stationBase,1020)
  this.add('辛集站',OLD.x,OLD.z,OLD.a,oldStation,1760)
  this.add('辛集南站',SOUTH.x,SOUTH.z,SOUTH.a,southStation,2080)
  this.add('锦绣湿地',PARKS.wet.x,PARKS.wet.z,0,marsh,1570)
  this.add('澳森全民健身中心',GYM.x,GYM.z,GYM.a,athletics,1640)
  this.add('浣溪园',PARKS.garden.x,PARKS.garden.z,0,brookGarden,1180)
  this.add('辛集市第一中学',YIZHONG.x,YIZHONG.z,YIZHONG.a,academy,1410)
  templePool(this.g)
  this.add('清利寺',QL.x,QL.z,QL.a,temple,1490)
  this.add('辛中公园',XZ.x,XZ.z,XZ.a,xinzhongPark,1260)
  this.add('河北辛集中学',1490.2,3651.8,half-.001,school,1000)
  this.add('苗家营百年梨园',GROVE.x,GROVE.z,GROVE.a,orchard,1055)
  this.add('信誉楼商厦',XY.x,XY.z,XY.a,xinyulou,1210)
  this.add('北国商城',STORE.x,STORE.z,STORE.a,departmentStore,1340)
  this.add('商场街',oldStreet.x,oldStreet.z,0,oldTown,800)
  this.add('河北一集市场',-310.2,1371.04,.0191,yiji,1660)
  this.add('赵望云艺术馆',ART.x,ART.z,ART.a,artHall,1430)
  this.add('金鹿腾飞',STAG.x,STAG.z,STAG.a,goldenDeer,1260)
  this.add('金鹿公园',-319,1518,0,jinlu,1230)
  const v=this.g.snap({x:17536,z:-12464},false,true)
  if(v)this.add('农民画长廊',v.x+v.s.rx*8,v.z+v.s.rz*8,v.s.h-half,village,1040)
  this.g.noDecor=(x,z)=>{
   if(groveClear(x,z))return true
   if(x>9.9&&x<73&&z>1733&&z<1819)return true
   if(x> -137&&x< -50&&z>221&&z<315)return true
   if(x>12&&x<400&&z>2171&&z<2275)return true
   if(x> -18&&x<18&&z>2661&&z<2688)return true
   if(x> -86&&x< -15&&z>2612&&z<2709)return true
   if(x> -209&&x< -49&&z>451&&z<588||x>3110&&x<3392&&z> -33&&z<446)return true
   if(x>3432&&x<3568&&z>=757&&z<823)return true
   if(x>3211&&x<3271&&z>445&&z<469||x> -133&&x< -100&&z>429&&z<466)return true
   if(x>1626&&x<1935&&z>=-2703&&z< -2370)return true
   if(onVerge(x,z,1)||x>3666.5&&x<3693&&z>=-1047&&z< -1030)return true
   if(x>1467&&x<1764&&z>=2372&&z<2563||x>1443&&x<=1467&&z>=2434&&z<2459)return true
   if(x>=1534&&x<1964&&z>=-1639&&z< -1356)return true
   for(const q of this.items)if(abs(q.x-x)<q.w&&abs(q.z-z)<q.d)return true
   return false
  }
  this.g.noWater=(x,z)=>abs(x+1006)<245&&abs(z+1104)<245||abs(x-4670)<455&&abs(z+1563)<255
  this.g.deck=(x,z)=>{
   if(x>9318&&x<9444&&z> -2042&&z< -1774)return pearDeck(x,z)
   if(x>1157&&x<1430&&z> -2139&&z< -1948){
    const {u,v}=mallLocal(x,z)
    if((u> -65.6&&u<100.4&&v<44.28&&v> -221.7))return this.g.height(MALL.x,MALL.z)-this.g.height(x,z)+.107
   }
   if(x>10&&x<83&&z>1728&&z<1821)return xyDeck(x,z)
   if(x< -51&&x> -90&&z>223&&z<314)return shopFloor(x,z)
   if(arcade(x,z))return .113
   if(abs(x-BAY.x)<41&&abs(z-BAY.z)<21)return bayFloor(x,z)
   if(x> -197&&x<14&&z>2775&&z<2980){const q=platformTop(x,z);if(q!=null)return q}
   if(x>1585&&x<1651&&abs(z+2126)<15.64)return byEntrance(x,z)
   if(x>3640&&x<3710&&z> -1230&&z< -1033)return templeGround(x,z)
   if(onVerge(x,z))return .079
   if(x>=1466&&x<1767&&z>2365&&z<2567)return xzFloor(x,z)
   if(abs(x-ART.x)<32&&abs(z-ART.z)<38)return galleryFloor(x,z)
   if(x>=1140&&x<=1424.8&&z> -1671&&z< -1643){
    const d=abs(z-streetZ(x))
    if(d>5.33&&d<11.123)return d<7.744||d>8.158?.166:.192
   }
   if(x>=1534&&x<1964&&z>=-1639&&z< -1356)return academyDeck(x,z)
   if(abs(x-GYM.x)<217&&abs(z-GYM.z)<107){
    const u=(x-GYM.x)*cos(GYM.a)+(z-GYM.z)*sin(GYM.a),v=-(x-GYM.x)*sin(GYM.a)+(z-GYM.z)*cos(GYM.a)
    if(v>=54&&v<75.87&&abs(u)<23.4)return .124+clamp((75.48-v)/15.23)*5.73
    if(abs(u+153)<47&&abs(v)<89)return .136
   }
   if(abs(x+1006)>265&&abs(x-4670)>470&&abs(x-2192)>205)return
   for(const d of this.decks){
    const u=(x-d.x)*cos(d.a)+(z-d.z)*sin(d.a),v=(z-d.z)*cos(d.a)-(x-d.x)*sin(d.a)
    if(abs(u)<=d.len*.5&&abs(v)<d.w*.5+.2)return .158+cos(u/d.len*PI)*d.lift
   }
  }
 }
 add(name,x,z,a,make,range){
  const [w,d]=({'苗家营百年梨园':[0,0],'东巴营村小游园':[41,19],'清利寺':[30,116],'赵望云艺术馆':[59,101],'辛集市第一中学':[18,12],'辛集滑冰馆':[36,54],'和平公园':[50,52],'清河湾公园':[227,104],'河北辛集中学':[84,60],'河北一集市场':[137,28],'金鹿公园':[116,94],'辛集国际皮革城':[122,203],'皮都国际酒店':[62,40],'辛集中心智选假日酒店':[42,32],'白玉兰酒店':[54,49],'辛集万达广场':[52,76],'润泽湖公园':[243,245],'锦绣湿地':[413,286],'市府广场':[125,76],'辛集市政府':[115,112],'辛集站':[103,109],'辛集南站':[148,219],'澳森全民健身中心':[246,187],'浣溪园':[99,117]})[name]||[18,18]
  this.items.push({name,x,z,a,make,range,w,d})
 }
 collide(b){if(!this.known)this.g.addCollider(b)}
 refresh(x,z,h){
  for(const it of this.items){
   const d=hypot(it.x-x,it.z-z)
   if(!it.obj&&d<it.range+min(950,h)){
    this.known=it.seen
    const l=new Place(this,it.x,it.z,it.a)
    it.make(l)
    it.obj=l.group();it.seen=true
    it.obj.name=it.name;this.world.scenery.add(it.obj)
   }else if(it.obj&&d>it.range+min(950,h)+300){release(it.obj);it.obj=null}
  }
 }
 step(t,p){for(const it of this.items)if(it.obj?.userData.tick&&abs(it.x-p.x)<460&&abs(it.z-p.z)<460)it.obj.userData.tick(t,this.world.env.hour,p)}
}
