// Frames are relative to the survey anchors, in local east/up/south metres.
// Shooting one November day keeps the sun, shadows and leaves consistent.
import {MALL,mallPoint} from './mallSite.js'
import {plaza,projectionOffset} from './mallWalk.js'
import {VISTAS} from './vistas.js'
import {STORE,auditoriumFloor} from './pictureHouse.js'
import {clamp,cos,sin,max,min,mix,rad,ease} from './math.js'
const view=Object.fromEntries(VISTAS.map(v=>[v.id,v]))
const scene=(vista,name,hour,fov,from,end,to,close,spec={})=>{
 const v=view[vista]
 return {vista,site:v.place||v.id,ref:v.ref,name,hour,from,end,to,close,fov,size:v.size,...spec}
}
export const REEL=[
 scene('beiguo','北国商城 · 五楼影厅',14.1,37.3,[1.62,21.32,-24.07],[0,auditoriumFloor+3.59,-37.98],[0,20.38,-49.937],[0,20.45,-49.936],{ref:[STORE.x,STORE.z,STORE.a],endFov:28.03,screen:true}),
 scene('station-side','石德铁路',6.998,34.57,[-34,11.29,46],[1,7.7,51],[-103,4.08,0],[-24.1,3.55,0],{ref:[-106.414,2882.006,.72139],size:163,train:true}),
 scene('station','辛集站',7.44,43.64,[67,85,-95],[-26,59,-87],[-3,4,119],[-18,5,130],{size:231}),
 scene('area-172','京州幸福城',8.14,43.9,[-12,2.52,30.1],[-.81,1.85,19.3],[-.7,4.47,.16],[.3,4.99,-.47]),
 scene('shangchang','商古巷',8.945,46.6,[4.69,1.63,-16.083],[-2.649,2.18,-13.084],[1.15,3.264,1.5],[-.84,3.795,.52]),
 scene('yiji','河北一集',9.41,58.63,[11.32,12.67,42.63],[-10.76,8.27,39.42],[1.14,15.44,-1.38],[-2.179,16.23,-2.1]),
 scene('sakura','府北街',9.937,44.74,[-7.8,1.874,-7.16],[9,1.748,-7.4],[47.8,3.98,-8.24],[67,5.1,-8.29]),
 scene('mall','教育路 · 万达与皮革城',10.57,51,[-26,227,398],[32,149,304],[-23,3,19],[36,18,-25],{size:408}),
 scene('leather-front','辛集国际皮革城',11.36,49.6,[9.18,55.06,71],[26.5,25.77,-36],[276,23,39],[265,21,-26],{size:381}),
 scene('area-furs','原辅料市场',12.45,47.91,[-49,2.84,1.86],[-34,1.895,.51],[-14,3.27,-4.5],[-6.51,3,-4.31]),
 scene('area-baying','东巴营村',13.22,41.9,[-49.2,15.61,-13.9],[-43.3,9.8,10.05],[-16.09,1.46,1.46],[-15.473,1.654,-.39]),
 scene('area-qingli','清利寺',14.045,43.92,[.14,2.12,64.4],[-.07,3.49,43.4],[0,6.54,-.3],[0,6.71,-2.92]),
 scene('aosen','澳森全民健身中心',15.344,43.86,[234,132,158],[129,88.44,265],[-41,10.53,-23],[-92,7.8,7]),
 scene('lake','润泽湖',16.54,49.38,[244,73.33,-154],[141,32.8,-132],[-76,11.7,86],[-37,6.52,48]),
 scene('tower','兴华路 · 电视塔',17.174,57.48,[31,36.51,208],[-21,69.23,199],[2,73,-8],[0,85,-.57]),
 scene('beiguo','北国商城',17.713,55.9,[-1.46,2.49,21.865],[2.139,2.25,20.965],[-.56,8.94,0],[.35,8.657,-.22]),
 scene('express','永安街口',18.32,37.7,[93.7,38.5,82.23],[51.6,29.277,108.74],[-29,22.41,2],[-34,19.86,0]),
 scene('mall','教育路夜色',19.124,48.9,[4,58,217],[-7.09,168,381],[-9,16,12],[-1,34,13],{size:394,endFov:54})
]
export const cut=5,filmLength=cut*REEL.length
const booth=mallPoint(0,-projectionOffset.depth)
const mallOpening={...REEL[0],name:'辛集万达广场 · 三楼影城',site:'mall',vista:'mall',ref:[booth.x,booth.z,MALL.a]}
export function frame(t,geo,aspect=16/9,atMall=false){
 const sec=clamp(t,0,filmLength),i=Math.min(REEL.length-1,Math.floor(sec/cut)),s=i===0&&atMall?mallOpening:REEL[i],u=clamp((sec-i*cut)/cut)
 const f=s.screen?u*(.403+.597*u):mix(u,ease(0,1,u),.143)
 const [x,z,a]=s.ref,y=s===mallOpening?plaza.ground+projectionOffset.rise:geo.height(x,z)
 const tween=([i,j,k],[l,m,n])=>{
  const X=mix(i,l,f),D=mix(k,n,f)
  return {x:x+X*cos(a)-D*sin(a),y:y+mix(j,m,f),z:z+X*sin(a)+D*cos(a)}
 }
 const eye=tween(s.from,s.end),target=tween(s.to,s.close)
 const base=mix(s.fov,s.endFov||s.fov,f)
 const widen=clamp((s.screen?1.826:1.427)/aspect,1,s.screen?2.801:2.34)
 const fov=min(94,2*Math.atan(Math.tan(base*rad*.5)*widen)/rad)
 const hour=s.hour+(s.screen?0:i===1||i===14?.082*f:.126*f)
 const fade=i===REEL.length-1?ease(.61,1,u)*.944:max(i===0?1-ease(0,.106,u):0,i===0?ease(.946,1,u):0,i===1?1-ease(0,.12,u):0)
 return {s,i,u,fov,hour,eye,target,fade}
}

