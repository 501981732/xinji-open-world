import {PI,cos,sin,abs,rect} from './math.js'

// East wall, GBA footprint. X/Y on the sign elevation follow local metres
// north and up. A positive depth points out towards Xinghua Road.
export const STORE={x:-65.55,z:268.4,a:-PI/2-.0017963268}
const c=cos(STORE.a),s=sin(STORE.a)
export const fromShop=(u,v,h=0)=>({x:STORE.x+u*c-v*s,z:STORE.z+u*s+v*c,h:STORE.a+h})
export function inShop(x,z){
 const a=x-STORE.x,b=z-STORE.z
 return [a*c+b*s,b*c-a*s]
}
const outline=[[-133.43,225.86],[-133.31,291.04],[-121.79,291.02],[-121.75,310.64],
 [-62.82,310.54],[-61.92,308.8],[-61.78,305.4],[-62.83,303.42],[-65.49,303.42],
 [-65.61,233.44],[-63.52,233.44],[-62.68,231.2],[-62.83,228.06],[-63.53,225.74]]
export const shopFootprint=outline.flat()
export const shopStop={x:-48.2,z:268.15,h:3.0943}
export const entrance=fromShop(.067,9.9)
export const auditoriumFloor=16.86
export const storeReplacement=(x,z)=>abs(x+97.6)<.1&&abs(z-268.2)<.1
export function shopFloor(x,z){
 if(x< -86||x> -52||z<224||z>313)return
 const [u,v]=inShop(x,z)
 if(abs(u)<10.94&&v>-18.7&&v<6.85)return v<3.2?.222:.222-(v-3.2)*.037
 if(abs(u)<42.4&&v>0&&v<10.3)return .086
}
export function inFoyer(p){
 if(!p||p.mode==='fly'||p.x< -111||p.x> -63||abs(p.z-268.4)>20)return false
 const [u,v]=inShop(p.x,p.z)
 return abs(u)<11.1&&v>-19.01&&v<.42
}
export const nearBoxOffice=(game)=>{
 if(game.restricted||game.p.mode!=='walk'||!inFoyer(game.p))return false
 const [u,v]=inShop(game.p.x,game.p.z)
 return v< -3.05&&abs(u)<10.2
}
// Central walkway and counter are accessible. The fifth floor is the
// theatre camera only. The stair arrangements are deliberately fictional.
export function shopColliders(g){
 const wall=(u,v,w,d,h,kind='商场')=>{
  const p=fromShop(u,v)
  g.addCollider(rect(p.x,p.z,w,d,STORE.a,h,kind))
 }
 wall(5.1,-43.02,55.62,49.52,21.73)
 wall(-32.46,-37.05,19.4,37.98,16.9)
 wall(37.71,-43.03,9.48,49.5,16.95)
 for(const dir of [-1,1]){
  wall(dir*26.67,-9.16,31.44,18.41,16.91)
  wall(dir*38.81,.89,7.01,5.15,18.7)
  wall(dir*7.026,.015,7.99,.32,4.8)
  wall(dir*6.83,-8.617,1.04,1.06,4.8,'厅柱')
  wall(dir*10.43,-5.08,.96,6.66,4.4,'展柜')
  for(const j of [15.438,31.35])for(const v of [1.66,2.8])wall(dir*j,v,.392,.39,4.67,'檐柱')
  wall(dir*3.71,2.411,.357,.41,1.1,'路桩')
  wall(dir*.86,1.748,.176,.185,.93,'路桩')
 }
 wall(0,-13.76,9.14,1.21,1.12,'售票台')
 wall(-9.664,-13.164,2.45,3.38,2.34,'零食柜')
 wall(8.88,-14.26,3.46,2.26,1.08,'候座')
 // Approaching vehicles cannot slip in under the pedestrian canopy.
 for(const u of [-2.322,2.322])wall(u,1.738,.141,.164,.94,'路桩')
}

