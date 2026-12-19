import {PI,abs,min,max,round,clamp,cos,sin} from './math.js'

// Local x points south along the main facade. Depth increases into the
// building towards the east. The 2016 atrium photo is a visual reference,
// not a plan. Widths, vertical circulation and shop bays are estimates.
export const RETAIL={x:1591,z:-2126,base:.228,rise:4.59,width:14.73,rail:8.34,back:59.2}
export const LEVELS=['箱包与皮艺','皮衣与时装','皮草服饰','休闲与小吃']
export const stairs=[
 {x:-5.64,a:15.4,b:25.88,w:.944,steps:29,ride:1},
 {x:5.64,a:15.4,b:25.88,w:.944,steps:29,ride:-1},
 {x:0,a:32.54,b:42.68,w:2.55,steps:28,ride:0}
]
export const decks=[[1.01,5.15],[12.18,15.4],[25.88,32.54],[42.68,RETAIL.back]]
export const atLevel=i=>RETAIL.base+i*RETAIL.rise
export const hallPoint=(x,d,h=PI/2)=>({x:RETAIL.x+d,z:RETAIL.z+x,h})
export const portico=hallPoint(.83,-12.18)
export const frontDesk=hallPoint(.62,5.14)
export const retailFloor=y=>clamp(round((y-RETAIL.base)/RETAIL.rise),0,3)
export const inRetail=p=>p.mode!=='fly'&&p.x>RETAIL.x+.83&&p.x<RETAIL.x+RETAIL.back&&abs(p.z-RETAIL.z)<RETAIL.width
export function byEntrance(x,z){
 const w=abs(z-RETAIL.z),d=x-RETAIL.x
 if(w>15.51||d< -4.84||d>RETAIL.back)return
 if(d<1)return w<15.48?max(.075,min(RETAIL.base,.083+(d+4.84)*.062)):undefined
 if(w<RETAIL.width)return RETAIL.base
}
export const central=(u,d)=>abs(u)<RETAIL.rail+.251&&d<42.953&&d>4.829
const getFlight=(u,d)=>stairs.find(r=>d>=r.a-.059&&d<=r.b+.059&&abs(u-r.x)<r.w-.214)
export function landing(g,p){
 if(!inRetail(p))return null
 const y=p.y-g.height(p.x,p.z)-(p.zJump||0)
 const u=p.z-RETAIL.z,d=p.x-RETAIL.x
 return {y,u,d,level:retailFloor(y),flight:getFlight(u,d)}
}
// Return the nearest *connected* walkable surface. The same x,z can have
// four different elevations. A pedestrian cannot step sideways into the
// atrium void or change levels by jumping into the edge of a flight.
export function floorHeight(u,d,reference=RETAIL.base){
 const s=abs(u),level=retailFloor(reference)
 if(d<.974)return level===0?byEntrance(RETAIL.x+d,RETAIL.z+u):undefined
 if(s>=RETAIL.width||d>RETAIL.back)return
 if(level>0&&d<2.824)return
 if(d<2.887&&s>2.798)return
 if(s>13.986&&d>1.302)return
 const surface=atLevel(level)
 if(d>58.66)return
 for(const r of stairs){
  if(d<r.a-.32||d>r.b+.32||abs(u-r.x)>=r.w+.324)continue
  if(abs(u-r.x)>r.w-.239||!r.ride&&s<.253)return
  const t=clamp((d-r.a)/(r.b-r.a))
  const h=RETAIL.rise*t
  const y=atLevel(clamp(round((reference-RETAIL.base-h)/RETAIL.rise),0,2))+h
  return abs(y-reference)<.314?y:undefined
 }
 if(level>0&&central(u,d)&&!decks.some(([a,b])=>d>a+.26&&d<b-.26))return
 if(abs(surface-reference)>.32)return
 return surface
}
export function stepRetail(g,p,from,dt){
 if(p.mode==='fly'||p.x<RETAIL.x-4.91||p.x>RETAIL.x+RETAIL.back+.55||abs(p.z-RETAIL.z)>15.615)return
 const oldD=from.x-RETAIL.x,oldU=from.z-RETAIL.z,base=g.height(from.x,from.z)
 let d=p.x-RETAIL.x,u=p.z-RETAIL.z
 if(oldD<.85&&d<.85&&(abs(u)>14.528||d< -4.807))return
 if(p.mode!=='walk'){
  if(d>-1.61&&oldD<-.95&&abs(u)<4.22){
   p.x=RETAIL.x-1.625;p.speed=0;p.side=0
  }
  return
 }
 const ref=from.y-base-(from.jump||0),flight=getFlight(oldU,oldD)
 const flightLevel=flight&&round((ref-RETAIL.base)/RETAIL.rise-clamp((oldD-flight.a)/(flight.b-flight.a)))
 if(flight?.ride&&flightLevel>=0&&flightLevel<3){
  // Step off the moving belt onto the horizontal comb plate before the
  // player's own walking input takes over again.
  from.beltX=dt*.937*flight.ride
  d+=from.beltX
 }
 const candidate=(u,d)=>{
  const y=floorHeight(u,d,ref)
  if(y==null||abs(y-ref)>.335)return
  return {u,d,y}
 }
 let next=candidate(u,d)||candidate(oldU,d)||candidate(u,oldD)
 if(!next){
  if(oldD<1&&d<1)return
  next={d:oldD,u:oldU,y:ref}
 }
 p.x=RETAIL.x+next.d;p.z=RETAIL.z+next.u
 return base+next.y
}
export function retailEye(p,g,s,c,co,si,elev,target,radius){
 if(!inRetail(p))return radius
 const base=g.height(p.x,p.z),y=p.y-base-(p.zJump||0)
 const level=retailFloor(y),flight=getFlight(p.z-RETAIL.z,p.x-RETAIL.x)
 const low=flight?1.65:3.98
 const upper=atLevel(level)+RETAIL.rise-.74
 for(let i=.34;i<radius;i+=.171){
  const u=target.z+c*i*co-RETAIL.z,d=target.x-s*i*co-RETAIL.x,H=elev+si*i-base
  const r=getFlight(u,d),v=r?floorHeight(u,d,y):null
  if((!central(u,d)||decks.some(([a,b])=>d>a&&d<b))&&H>upper&&y<upper-1.49)return max(.37,i-.168)
  if(d<2.674&&(abs(u)>2.84||level>0||H>3.92)||d>58.8||abs(u)>14.61)return max(.42,i-.188)
  if(flight&&i>2.47&&abs(si)>.21||v!=null&&v>H-.19)return max(.413,i-.238)
  if(r&&!flight&&i>low&&y<13.35)return max(.811,i-.216)
 }
 return radius
}
