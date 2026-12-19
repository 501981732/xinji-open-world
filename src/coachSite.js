// Local x points along the facade, local z toward Xinghua Road.
import {PI,cos,sin} from './math.js'
// OpenStreetMap way 785439009, rounded to 0.1 m on the game grid.
// This is the station parcel, not the bay footprint or active service area.
export const coachParcel=[-92.8,2638.2,-115.1,2674.2,-95.8,2685.9,-84.8,2688.3,-86.5,2696.5,-38.3,2707.4,-27.5,2652.3,-49.9,2647.3,-81.2,2621.8,-92.8,2638.2]
export const OLD={x:-82.4,z:2854.7,a:PI+.724}
export const COACH={x:-47.1,z:2672.1,a:-PI/2+.19}
export const INN={x:-33.34,z:2633.4,a:-PI/2+.114}
// Compare GBA roof projections, the CMAB return and the public street
// photograph. The three hall volumes and storefront are estimates.
function loop(ref,x,z,w,d){
 const {a}=ref
 return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>{
  const u=x+i*w*.5,v=z+j*d*.5
  return [ref.x+u*cos(a)-v*sin(a),ref.z+u*sin(a)+v*cos(a)]
 })
}
export const innPerimeter=loop(INN,0,0,28.2,13.98)
export const forecourtPlan=[loop(COACH,0,0,38.74,28.1),loop(COACH,-24.78,-7.59,6.82,39.3),loop(COACH,21,3.12,3.44,19.5),innPerimeter]
export function isOldStationBox(x,z){
 // Only remove the corresponding outdated boxes. Keep the service road
 // behind the station and the independent blocks west of its centreline.
 return x< -22&&x> -70&&z>2619&&z<2704&&(
   Math.abs(x+28.8)<.15||Math.abs(x+47.1)<.15||Math.abs(x+40.1)<.15||Math.abs(x+59.3)<.15)
}
// Two bent runs of buildings were lost to the original rectangular
// plaza exclusion. Restore their separate wings along either side of
// the approach. GlobalBuildingAtlas shapes, checked against CMAB and
// red roof bands in the November Sentinel-2 image, simplified for play.
export const railsideBlocks=[
 [-75.08,2743.71,-PI*.5,37.75,12.04,4,0],
 [-93.53,2784.4,-.859,59.9,11.86,4,0],
 [24.3,2799.37,PI*.5-.009,134.1,9.09,3,1],
 [40.128,2743.88,PI+.273,22.83,14.66,3,1]
]
export const stationForecourt=[-155,2817,-131,2809,-110,2814,-84,2789,-65,2767,-65,2722,-25,2714,14,2719,16,2860,-46,2922]
for(const [x,z,a,w,d] of railsideBlocks)forecourtPlan.push(loop({x,z,a},0,0,w,d))
