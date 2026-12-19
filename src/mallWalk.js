import {auditoriumFloor} from './pictureHouse.js'
import {MALL,mallPoint,mallLocal,towerSites} from './mallSite.js'
import {abs,clamp,round,max,rect,PI} from './math.js'

// The atrium, galleries and vestibules are an interpretation of public photos.
// Local u points north, d west. Vertical coordinates use the one level datum
// at the door instead of sampling the gently sloping DEM under each foot.
export const plaza={base:.168,ground:3.44,rise:6.18,half:19.65,start:16,end:86,main:51,rx:12.09,rz:17.85,south:148}
export const belts=[{x:-14.78,ride:1},{x:14.78,ride:-1}].map(f=>({...f,a:35.7,b:49.4,w:1.018,steps:36}))
export const beltRate=1.04
export const mallLevel=i=>plaza.base+i*plaza.rise
export const projectionOffset={depth:68.5,rise:mallLevel(2)-auditoriumFloor}
export const mallFloor=y=>clamp(round((y-plaza.base)/plaza.rise),0,2)
export const mallSpot=(u,d,h=0,i=0)=>({...mallPoint(u,-d),h:MALL.a+h,hall:mallLevel(i)})
export const arcadePoint={u:-18.796,d:52.366}
export const arcadeArrival=mallSpot(-15.125,arcadePoint.d,-PI/2,1)
export const arcadeBlock=(u,d,r=0)=>u<arcadePoint.u+.738+r&&abs(d-arcadePoint.d)<2.635+r
export function nearArcade(g){
 if(g.restricted||g.p.mode!=='walk'||!inMall(g.p))return false
 const {u,d,level,belt}=mallLanding(g.p)
 return level===1&&!belt&&u< -12.31&&abs(d-arcadePoint.d)<4.155
}
export const mallEntry=mallSpot(0,-11.57)
export const southEntry=mallSpot(-63.3,148,PI/2)
export const oval=(u,d,pad=0)=>(u/(plaza.rx+pad))**2+((d-plaza.main)/(plaza.rz+pad))**2
export const cinemaFurniture=[
 // u, d, half-width, half-depth, height
 [0,82.2,1.8,1.72,5.89],[-6.18,83.95,1.89,1.41,1.12],[6.56,84.38,1.57,1.25,1.17],
 [-9.64,79.56,2.12,1.4,1.03],[10.5,79.92,2.56,1.34,1.22]
]
const near=(x,z)=>x>1213&&x<1399&&z> -2042&&z< -1950
const rooms=(u,d)=>{
 const w=abs(u)
 return w<5.39&&d> -1.12&&d<16||w<19.69&&d>=16&&d<86||
   w<7.26&&d>=86&&d<154.17||d>141.83&&d<154.17&&u<0&&u> -55.29
}
export function inMall(p){
 if(!p||p.mode==='fly'||!near(p.x,p.z))return false
 const {u,v}=mallLocal(p.x,p.z)
 return rooms(u,-v)
}
export function mallRoof(x,z){
 if(x<1156||x>1400||z< -2078||z> -1950)return 0
 const {u,v}=mallLocal(x,z)
 if(u< -60||u>57.2||v< -225||v>10.6)return 0
 for(const [X,Z,w,d,h] of towerSites)if(abs(u-X)<w*.5+6.21&&abs(v-Z)<d*.5+6.21)return h+1.65
 return abs(u)<15.61&&v> -11?28.97:23.8
}
export function mallColliders(g){
 const wall=(x1,x2,d1,d2,h=20.78,kind='辛集万达广场')=>{
  const q=mallPoint((x1+x2)/2,-(d1+d2)/2)
  g.addCollider(rect(q.x,q.z,x2-x1,d2-d1,MALL.a,h,kind))
 }
 wall(-53.5,-5.38,0,16);wall(5.38,50.9,0,16)
 wall(-53.5,-19.65,16,86);wall(19.65,50.9,16,86)
 wall(-53.5,-7.24,86,141.86);wall(7.24,50.9,86,154.14)
 wall(-53.5,50.9,154.14,218.6)
 wall(-55.23,-53.5,139.8,141.86);wall(-55.23,-53.5,154.14,156.2)
 wall(-2.77,2.77,50.14,51.86,16.57,'中庭屏幕')
 for(const sign of [-1,1]){
  wall(sign*3.87-1.51,sign*3.87+1.51,-1.23,-.78,4.13,'东门玻璃')
  wall(-55.38,-54.93,148+sign*4.25-1.89,148+sign*4.25+1.89,4.48,'南门玻璃')
  for(const s of [.84,2.79]){
   wall(sign*s-.093,sign*s+.093,-4.15,-3.964,.805,'路桩')
   wall(-57.948,-57.762,148+sign*s-.093,148+sign*s+.093,.805,'路桩')
  }
 }
}
export function mallBelt(u,d){
 return belts.find(r=>d>=r.a-.062&&d<=r.b+.062&&abs(u-r.x)<r.w-.219)
}
export function mallLanding(p){
 const {u,v}=mallLocal(p.x,p.z),d=-v,y=p.y-plaza.ground-(p.zJump||0)
 return {u,d,y,level:mallFloor(y),belt:mallBelt(u,d)}
}
export function nearScreen(game){
 if(game.restricted||game.p.mode!=='walk'||!inMall(game.p))return false
 const {level,d}=mallLanding(game.p)
 return level===2&&d>73.3
}
export function mallLocation(p){
 const {level,d,y,belt}=mallLanding(p)
 const h=(y-plaza.base)/plaza.rise
 const part=level===2?d>73?'万达影城':'餐饮与影城':level===1?'玩具与礼品':d>86?'南门连廊':d<16?'东门 · 教育路':'中庭'
 return (belt&&abs(round(h)-h)>.027?(belt.ride>0?'上行':'下行')+'扶梯':(level+1)+'F · '+part)+' · 室内模拟'
}
// Respect connectivity on both sides of an escalator. The vertical distance
// to the inclined plane determines which of the two stacked flights is valid.
export function mallSurface(u,d,ref=plaza.base){
 if(!Number.isFinite(ref))return
 const absU=abs(u),level=mallFloor(ref)
 if(level&&!(absU<19.27&&d>16.42&&d<(level===2?84.93:85.59)))return
 if(!level){
  if(!(absU<5.01&&d>=-1.79&&d<16.42||absU<19.27&&d>=16.42&&d<85.6||
       absU<6.84&&d>=85.6&&d<153.71||u<0&&u>=-56.1&&abs(d-148)<5.7))return
  if(d<-.33&&absU>2.07||u< -54.72&&abs(d-148)>2.07)return
 }
 if(level===1&&arcadeBlock(u,d,.281))return
 if(level===2){
  for(const [x,z,w,b] of cinemaFurniture)if(abs(u-x)<w+.38&&abs(d-z)<b+.38)return
 }
 if(level>0&&oval(u,d,.318)<1)return
 if(!level&&absU<3.1&&abs(d-51)<1.27)return
 for(const r of belts){
  if(d<r.a-.322||d>r.b+.322||abs(u-r.x)>r.w+.316)continue
  if(abs(u-r.x)>r.w-.225)return
  const h=plaza.rise*clamp((d-r.a)/(r.b-r.a))
  const rise=clamp(round((ref-plaza.base-h)/plaza.rise),0,1)
  const y=mallLevel(rise)+h
  return abs(y-ref)<.322?y:undefined
 }
 const y=mallLevel(level)
 return abs(y-ref)<.322?y:undefined
}
export function stepMall(p,from,dt){
 if(p.mode==='fly'||!near(p.x,p.z))return
 const was=inMall(from),inside=inMall(p)
 if(!was&&!inside)return
 if(p.mode!=='walk'){
  p.x=from.x;p.z=from.z;p.speed=0;p.side=0
  return
 }
 const start=mallLocal(from.x,from.z),current=mallLocal(p.x,p.z)
 const u0=start.u,d0=-start.v,ref=was?from.y-plaza.ground-(from.jump||0):plaza.base
 const belt=mallBelt(u0,d0)
 let u=current.u,d=-current.v
 if(belt){
  const n=round((ref-plaza.base)/plaza.rise-clamp((d0-belt.a)/(belt.b-belt.a)))
  if(n>=0&&n<2){
   const travel=dt*beltRate*belt.ride
   d+=travel
   from.beltX=travel*Math.sin(MALL.a)
   from.beltZ=-travel*Math.cos(MALL.a)
  }
 }
 function follow(x,z){
  const y=mallSurface(x,z,ref)
  return y==null?null:{...mallPoint(x,-z),y}
 }
 const go=follow(u,d)||follow(u0,d)||follow(u,d0)
 p.x=go?.x??from.x;p.z=go?.z??from.z
 return plaza.ground+(go?.y??ref)
}
export function mallEye(p,s,c,co,si,elev,target,radius){
 if(!inMall(p))return radius
 const {y,level,belt}=mallLanding(p),top=mallLevel(level+1)-.92
 for(let i=.29;i<radius;i+=.183){
  const {u,v}=mallLocal(target.x-s*i*co,target.z+c*i*co)
  const d=-v,H=elev+si*i-plaza.ground
  const inside=oval(u,d,-.11)<1
  const stair=mallBelt(u,d)
  const ceiling=inside?19.3:top
  if(belt&&i>(abs(si)>.21?2.43:3.55)||!belt&&stair&&i>1.56)return max(.391,i-.205)
  if(!belt&&H>ceiling&&y<ceiling-1||!inside&&H<mallLevel(level)+.18&&!belt)return max(.37,i-.199)
  if(level&&(d<16.29||d>85.69)||!level&&d<1.15&&H>3.79||u< -54.33&&H>4.07)return max(.41,i-.17)
  if(level===1&&H<mallLevel(1)+2.787&&arcadeBlock(u,d,.166))return max(.439,i-.192)
  if(level===2)for(const [x,z,w,b,h] of cinemaFurniture)if(abs(u-x)<w+.16&&abs(d-z)<b+.16&&H<mallLevel(2)+h+.124)return max(.414,i-.181)
 }
 return radius
}


// Sight lines from the camera to both sides of a portal must also pass
// through the neck of its corridor. This rejects the south exit around the
// corner even when its world-space projection is inside the camera frustum.
export function mallPortalVisible(eye,south){
 const {u,v}=mallLocal(eye.x,eye.z),d=-v
 if(south){
  if(u<=-7.24)return d>141.1
  const t=(u+7.24)/(u+55.29)
  return d+(154.35-d)*t>141.48
 }
 if(d<=16.1)return true
 if(d>86){
  const t=(d-86)/(d+1.124)
  if(abs(u)*(1-t)-5.45*t>7.44)return false
 }
 const t=(d-16)/(d+1.124)
 return abs(u)*(1-t)-5.45*t<5.61
}
