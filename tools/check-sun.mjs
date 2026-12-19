import assert from 'node:assert/strict'
import {position,daylight,timeSlot,SEASONS} from '../src/sun.js'
const p={},deg=180/Math.PI
for(let i=0;i<4;i++){
 const sun=daylight(i)
 assert(sun.rise>4&&sun.set<20&&sun.noon>12&&sun.noon<12.6)
 assert.deepEqual(sun.presets.map(h=>timeSlot(h,sun)),[0,1,2,3])
 const altitude=t=>Math.asin(position(p,i,t))*deg
 assert(Math.abs(altitude(sun.rise)+.833)<.0001&&p.x>0)
 assert(Math.abs(altitude(sun.set)+.833)<.0001&&p.x<0)
 assert(altitude(sun.noon)>27&&p.z>0&&Math.abs(p.x)<.001)
 for(let j=0;j<1440;j++){
  altitude(j/60)
  assert(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-8)
 }
 const hm=t=>new Date(Math.round(t*60)*60000).toISOString().slice(11,16)
 console.log(SEASONS[i].iso,hm(sun.rise),hm(sun.noon),hm(sun.set))
}
// Earth Search Sentinel-2 L2A, tile 50SLH. The view:sun fields are
// means for an entire granule. Compare at its WGS84 bounding-box centre.
for(const [i,t,az,el] of [[0,'03:17:15.948',135.341110459659,69.91953147536],[2,'03:17:17.257',167.074111351947,32.976457674198]]){
 const hour=Date.parse(SEASONS[i].iso+'T'+t+'Z')%86400000/3600000+8
 position(p,i,hour,115.3353665,38.340939)
 const da=Math.atan2(p.x,-p.z)*deg-az,de=Math.asin(p.y)*deg-el
 console.log(SEASONS[i].iso,'Δ azimuth',da.toFixed(4),'Δ elevation',de.toFixed(4))
 assert(Math.abs(da)<.25&&Math.abs(de)<.25)
}
