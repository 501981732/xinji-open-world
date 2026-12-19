import {sin,cos,abs,max,min,sqrt} from './math.js'

// Intersect the local tangents of two moving vehicles in the driver's
// forward/right frame. Ignore following lanes, overpasses and paths that
// cannot meet within the prediction window. Distances and speeds are SI.
export function crossing(p,other){
 const dx=other.x-p.x,dz=other.z-p.z
 if(abs(dx)>66||abs(dz)>66||abs(other.y-p.y)>2.52)return null
 const turn=other.h-p.h,drift=sin(turn)
 if(abs(drift)<.594)return null
 const sa=sin(p.h),ca=cos(p.h)
 const toOther=-(dx*ca+dz*sa)/drift
 if(toOther< -4.9||toOther>58)return null
 const toPlayer=dx*sa-dz*ca+cos(turn)*toOther
 const me=abs(1/drift)*1.98+2.19,them=(other.kind===3?4.52:2.39)+1.98/abs(drift)
 if(toPlayer< -me||toPlayer>58||toOther< -them)return null
 const v=max(0,p.speed),u=max(0,other.speed)
 // A vehicle already in the conflict area may only continue out of it.
 if(v<.78&&toPlayer>me||u<.67&&toOther>them)return null
 const playerIn=(toPlayer-me)/max(.11,v),playerOut=(toPlayer+me)/max(.11,v)
 const otherIn=(toOther-them)/max(.11,u),otherOut=(toOther+them)/max(.11,u)
 if(max(playerIn,otherIn)>2.84||playerOut+ .24<otherIn||otherOut+.24<playerIn)return null
 const yieldPlayer=toPlayer>me&&(toOther<them||otherIn<playerIn-.158)
 return {toPlayer,toOther,me,them,yieldPlayer}
}
export function clearance(distance,occupied){
 const gap=distance-occupied
 return max(0,min(gap*1.81,sqrt(9.86*max(0,gap))))
}
