// Game metres. The towers are estimated from seasonal shade, the opening
// photograph and the roofline seen from Yong'an Street. The OSM retail
// parcel is kept intact for address lookups. It is not a single building.
export const MALL={x:1385.8,z:-2015.3,a:.012-Math.PI/2}
export const towerSites=[
 [-22.95,-13.6,33,20.8,98.4,888],
 [23.85,-13.6,33,20.8,98.4,10251]
]
export const mallPhoto='https://www.wanda.cn/magazine/pc/148/4050_info.html?id=4099'
const c=Math.cos(MALL.a),s=Math.sin(MALL.a)
export const mallPoint=(u,v)=>({x:MALL.x+c*u-s*v,z:MALL.z+s*u+c*v})
export const mallLocal=(x,z)=>({u:c*(x-MALL.x)+s*(z-MALL.z),v:-s*(x-MALL.x)+c*(z-MALL.z)})
const outline=p=>p.flatMap(([u,v])=>{const {x,z}=mallPoint(u,v);return [x,z]})
export const mallPlans=[
 outline([[-53.5,-218.6],[50.9,-218.6],[50.9,0],[9.16,0],[9.16,4.39],[-9.16,4.39],[-9.16,0],[-53.5,0]]),
 outline([[66.3,-215.3],[87.5,-215.3],[87.5,-107.8],[66.3,-107.8]]),
 outline([[66.3,-98.4],[87.5,-98.4],[87.5,-7.1],[66.3,-7.1]])
]
