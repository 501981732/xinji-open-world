import {PI,sin,cos,rect,abs} from './math.js'

// Long GBA elevation rotated 3.15° from north. u goes to the south along
// the shop front, v goes out to Xinghua Road. Keep the stop on the far
// side of Shuncheng Street separate from the entrance and the roof label.
export const XY={x:41.34,z:1771.055,a:PI/2+.055}
const c=cos(XY.a),s=sin(XY.a)
export const xyPoint=(u,v,h=0)=>({x:XY.x+u*c-v*s,z:XY.z+u*s+v*c,h:XY.a+h})
export const xyLocal=(x,z)=>[(x-XY.x)*c+(z-XY.z)*s,(z-XY.z)*c-(x-XY.x)*s]
export const xyBounds=[43.5,1732.2,70.6,1733.7,66.3,1811.4,42.45,1809.61,39.5,1805.03,39.86,1781,36.4,1774,29.6,1773.7,30.1,1767.1,40.91,1767.69]
export const xyArrival={x:7.96,z:1804.84,h:.01259}
export const xyRef='https://www.xinyulou.cn/index/about/developmentHistory.html'
export const xyAddr='https://www.xinyulou.cn/index/contact/contact.html'
export const xyPhoto='https://www.xinyulou.cn/public/uploads/20261020/94617fb1b62e7a98af41a5f2bf98add8.jpg'
export function inXY(p){
 if(!p||p.mode==='fly'||p.z<1760||p.z>1784||p.x<40||p.x>59)return false
 const [u,v]=xyLocal(p.x,p.z)
 return abs(u)<8.41&&v<.381&&v> -16.04
}
export function xyReplace(x,z){
 if(x<26||x>80||z<1720||z>1818)return false
 return abs(x-54.9)<.21&&abs(z-1771.8)<.21||abs(x-33)<.21&&abs(z-1772.8)<.21||abs(x-72.9)<.21&&abs(z-1777.7)<.21
}
export const xyCars=[[-29.2,23.12,PI,1],[-26.4,23.12,PI,0],[-20.8,23.12,0,5],[-18,23.12,PI,1],[-15.2,23.12,PI,0],[29.2,21.07,PI,0],[32,21.07,0,6],[34.8,21.07,PI,1]]
export const xyProps=[[-31.48,3.4,1.36,.74,1.12],[-17.41,3.55,2.33,.76,.94],[13.1,3.34,1.36,.74,1.12],[23.83,3.25,2.33,.76,.94]]
export function xyDeck(x,z){
 if(x<11||x>93||z<1728||z>1819)return
 const [u,v]=xyLocal(x,z)
 if(u<=-38.8||u>=40.5||v>27.3||v< -25.7)return
 return abs(u+.33)<8.86&&v<6.32?.171-Math.max(0,v-3.6)*.031:.083
}
export function xyColliders(g){
 const wall=(u,v,w,d,h=22.4,kind='信誉楼商厦',a=0)=>{
  const q=xyPoint(u,v)
  g.addCollider(rect(q.x,q.z,w,d,XY.a+a,h,kind))
 }
 // A recessed ground-floor entrance and small, explorable concourse.
 wall(0,-21.51,77.68,11.21)
 wall(-23.61,-7.87,30.5,16.61)
 wall(18.73,-7.87,20.75,16.61)
 wall(33.95,-12.568,9.807,6.813)
 wall(33.98,-4.42,13.747,.385,4.26,'转角玻璃',-.7854)
 wall(-.35,-14.6,6,1.62,1.18,'柜台')
 for(const dir of [-1,1]){
  wall(dir*5.398,.42,6.227,.52,4.53,'门窗')
  wall(dir*8.026,1.67,.74,2.65,5.12,'外柱')
  wall(dir*5.466,-7.81,3.4,8.16,1.62,'陈列台')
  wall(dir*1.226,3.69,.17,.17,.76,'隔车桩')
 }
 for(const [x,z,a] of xyCars)wall(x,z,1.9,4.88,1.67,'停放车辆',a)
 for(const [x,z,w,d,h] of xyProps)wall(x,z,w,d,h,'街边设施')
}

