import {cos,sin,abs,PI,random,rect,clamp,hypot} from './math.js'

// A small *scene*, not a parcel or a record of an entrance. Festival
// directions put the trees north of Liuqian Road, about 5 km past the turn.
// A partly wooded band seen in several seasons is used for the walk.
// Local u goes across the rows. Positive d moves into the grove.
export const GROVE={x:9353.2,z:-1781.33,a:.203}
export const pearStory='https://www.thepaper.cn/newsDetail_forward_6851675'
export const pearHistory='https://country.cnr.cn/focus/20150530/t20150530_518690232.shtml'
export const pearRoute='https://www.thepaper.cn/newsDetail_forward_3260804'
const C=cos(GROVE.a),S=sin(GROVE.a)
export const grovePoint=(u,d)=>({x:GROVE.x+C*u+S*d,z:GROVE.z+S*u-C*d})
export const groveUV=(x,z)=>[(x-GROVE.x)*C+(z-GROVE.z)*S,(x-GROVE.x)*S-(z-GROVE.z)*C]
export const pearLane=d=>.014*d+2.8*sin((d-13)*.042)+1.26*sin((d-2)*.094)
const tangent=d=>.014+.1176*cos((d-13)*.042)+.11844*cos((d-2)*.094)
export const laneHeading=d=>GROVE.a+Math.atan(tangent(d))
export const mainHalf=d=>1.05+.56*clamp((43-d)*.061)
export const groveWalk={...grovePoint(pearLane(6.35),6.35),h:laneHeading(6.35),view:laneHeading(7)}
export const groveStop={x:9351.48,z:-1774.99,h:-PI/2+.00654}
export const groveCenter=grovePoint(1,103)
export const archD=15.8,archU=pearLane(archD)
export const spread=30.5,depth=251
const sides=[[-1,57,139],[1,91,196]]
export const trails=[
 {path:Array.from({length:130},(_,j)=>{
  const d=-2.4+j*1.95
  return [pearLane(d),d,mainHalf(d)]
 }),tint:0xffdbbc},
 ...sides.map(([s,a,b])=>{
  const path=[]
  for(let i=0;i<=64;i++){
   const t=i/64,e=clamp(Math.min(t,1-t)*6),d=a+(b-a)*(.25*t+.75*(1-cos(t*PI))*.5)
   const u=(1-e)*pearLane(d)+e*(s*(18+2.21*sin(t*PI*3.9))+1.41*sin(10*t))
   path.push([u,d,.75])
  }
  return {path,tint:s<0?0xffdcac:0xf8b79b}
 })
]
export const trailLines=trails.map(({path})=>path.flatMap(([u,d])=>{
 const {x,z}=grovePoint(u,d)
 return [x,z]
}))
export const groveZone=[[-5,-.48],[5,-.48],[spread,9],[spread,depth],[-spread,depth],[-spread,6]].flatMap(([u,d])=>{
 const p=grovePoint(u,d)
 return [p.x,p.z]
})
export const aroundGrove=(x,z)=>x>9250&&x<9507&&z> -2090&&z< -1741
export const groveClear=(x,z)=>{
 if(x<9318||x>9444||z< -2042||z> -1774)return false
 const [u,d]=groveUV(x,z)
 return d<depth+1.4&&d> -5&&(abs(u)<4.15||d>3&&abs(u)<spread+1.3)
}
export function nearPath(u,d,extra=0){
 if(abs(u-pearLane(d))<=mainHalf(d)+extra&&d> -2.7&&d<250.7)return true
 for(let j=1;j<trails.length;j++){
  const {path}=trails[j]
  if(d<path[0][1]-extra-1||d>path.at(-1)[1]+extra+1)continue
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z
   const a=clamp(((u-x)*dx+(d-z)*dz)/(dx*dx+dz*dz))
   if(hypot(u-x-a*dx,d-z-a*dz)<.75+extra)return true
  }
 }
 return false
}
export function pearDeck(x,z){
 if(!groveClear(x,z))return
 const [u,d]=groveUV(x,z)
 if(nearPath(u,d))return .101
}
export const groveRows=[]
const r=random(73292811)
for(let row=0;row<10;row++)for(let j=0;j<40;j++){
 const a=(row-4.5)*6.05+(r()-.5)*1.9,d=9.65+j*6.07+(row%2)*2.74+(r()-.5)*2.16
 const u=d<16&&a> -4.5&&a< -2&&d>12?a-2.65:a
 if(d<20&&abs(u-pearLane(d))<3.6||nearPath(u,d,1.07))continue
 const size=.82+r()*.27
 groveRows.push({u,d,size,t:r()*PI*2,variant:Math.floor(r()*3),...grovePoint(u,d)})
}
export const gatePoles=[-2.46,2.46].map(shift=>grovePoint(archU+shift,archD))
export const fences=[-1,1].map(side=>Array.from({length:8},(_,i)=>{
 const d=2.2+i*1.8
 return [pearLane(d)+side*2.76,d]
}))
export function groveCollisions(g){
 for(const p of groveRows)g.addCollider(rect(p.x,p.z,.46*p.size,.44*p.size,p.t,2.3,'梨树'))
 for(const p of gatePoles)g.addCollider(rect(p.x,p.z,.298,.299,GROVE.a,4.7,'梨园木门'))
 for(const line of fences)for(let i=1;i<line.length;i++){
  const [u,d]=line[i-1],[a,b]=line[i],p=grovePoint((u+a)*.5,(d+b)*.5)
  g.addCollider(rect(p.x,p.z,.146,hypot(a-u,b-d)+.065,GROVE.a+Math.atan2(a-u,b-d),1.12,'篱笆'))
 }
}
