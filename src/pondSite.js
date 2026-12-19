import {PI,cos,sin,abs,bound,inPoly} from './math.js'

// Aerial photograph published 2022-09-14. The short axis of the pools and
// the bridge are below Sentinel resolution. The candidate location follows
// repeated green/NIR minima and a gap between GBA roofs and road 785432578.
export const BAY={x:3283.4,z:-2898.4,a:.097}
const c=cos(BAY.a),s=sin(BAY.a)
export const poolToWorld=(u,v)=>({x:BAY.x+c*u-s*v,z:BAY.z+c*v+s*u})
export const poolLocal=(x,z)=>[(x-BAY.x)*c+(z-BAY.z)*s,(z-BAY.z)*c-(x-BAY.x)*s]
export const poolStart={...poolToWorld(0,14.36),h:BAY.a}
export const baySpan=12.4,bayWidth=4.1,bayHeight=.631,pathY=.125
export const bayRise=v=>pathY+cos(v*PI/baySpan)*bayHeight

// Paired rim and toe points in the village street frame, clockwise on a map.
const half=[
 [-35,0,-31.31,0],[-34.82,-3.6,-31.13,-2.7],[-34.08,-6.14,-30.33,-4.59],[-32.70,-8.03,-28.95,-5.84],
 [-30.74,-9.42,-27.43,-6.59],[-27.68,-10.19,-25,-6.93],[-24,-10.51,-23,-7.20],[-12,-10.51,-13,-7.2],
 [-9.82,-10.35,-11.3,-6.99],[-8.11,-9.76,-9.3,-6.42],[-6.51,-8.81,-7.75,-5.48],[-4.61,-7.41,-5.5,-4.28],
 [-3.25,-6.55,-3.76,-3.38],[-2.05,-6.2,-2.05,-3.03],[2.05,-6.2,2.05,-3.03],
 [3.69,-6.78,4.18,-3.6],[5.58,-8.07,6.09,-4.68],[7.47,-9.08,8.06,-5.74],[9.58,-9.71,10.44,-6.42],
 [12.1,-9.93,13.1,-6.61],[24.5,-9.93,24.5,-6.61],[27.95,-9.57,26.31,-6.36],[30.85,-8.56,27.93,-5.51],
 [32.59,-6.85,29.31,-4.1],[33.58,-4.88,29.88,-2.99],[33.98,-2.71,30.32,-1.49],[34.1,0,30.44,0]
]
export const rim=[...half,...half.slice(1,-1).reverse().map(([u,v,x,z])=>[u,-v,x,-z])]
export const pavingRing=[-38.6,-12.36,37.73,-12.36,37.73,16.32,-38.6,16.32]
export const waterY=-2.075
export const pondRing=rim.flatMap(([u,v])=>[u,v])
function project(poly){
 const pts=[]
 for(let j=0;j<poly.length;j+=2){const p=poolToWorld(poly[j],poly[j+1]);pts.push(p.x,p.z)}
 return pts
}
export const parkBoundary=project(pavingRing),bayPool=project(pondRing)
export const bayCrossing=project([0,-baySpan/2,0,baySpan/2])
export function registerBay(g){
 g.ponds.push({p:bayPool,...bound(bayPool)})
 g.footbridges.push({...BAY,a:BAY.a+PI*.5,w:bayWidth,len:baySpan,lift:bayHeight,stone:true,p:bayCrossing})
}
export function bayFloor(x,z){
 const [u,v]=poolLocal(x,z)
 if(abs(u)<=bayWidth*.5+.032&&abs(v)<=baySpan*.5)return bayRise(v)
 if(u>=-38.6&&u<=37.73&&v>=-12.36&&v<=16.32&&!inPoly(pondRing,u,v))return pathY
}

// Cut only beneath the paved frame, and only inside the landmark load radius.
export const bayCut=`if(range<1740. && abs(p.x-${BAY.x})<42. && abs(p.y+${-BAY.z})<18.) {
 vec2 delta=p-vec2(${BAY.x},${BAY.z});
 vec2 pool=mat2(${c},${-s},${s},${c})*delta;
 if(abs(pool.x)<36.2 && abs(pool.y)<11.4) discard;
}`
