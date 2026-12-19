import {abs,clamp,max,dist,cos,sin,turn,wrap,damp,bearing} from './math.js'
import {streetStart,memoryStops} from './oldTownSite.js'

// All arrival points are reachable by physically walking. Move the avatar
// through the regular collision controller. Never interpolate through walls.
// Retain the destination across the detour back out of the covered arcade.
const bend=(x,z,h=null)=>({x,z,h})
const [a,b,c,d,e,f,general]=memoryStops
const itinerary=[
 a,bend(83.38,2211.05),b,bend(136,2213.86),c,d,
 bend(176.42,2220.79),e,bend(174.1,2241.95),bend(174.01,2245.4),
 bend(174.71,2240.52),bend(176.47,2219.62),bend(176.77,2216.94),
 bend(242.4,2222.78),f,bend(312,2229.03),bend(337.65,2232.79),general
]
const pitch=[.263,.079,.187,.345,.203,.212,.278]
// A short optional guided walk. Manual movement always takes precedence.
export class StreetWalk{
 constructor(game){
  this.g=game;this.close()
 }
 begin(index=-1){
  const g=this.g
  if(g.restricted)return
  const stop=memoryStops[index]
  this.close()
  g.travel({id:'shangchang',name:'商场街 · 旧址推定',...(stop||streetStart)},'walk',true)
  this.cursor=stop?itinerary.indexOf(stop):0
  this.current=stop?index:-1;this.active=true;this.halted=false;this.pauseTime=0
  this.wait=0;this.near=1e6;this.look=0;this.end=0
  g.ui.hideTip('已抵达')
  g.motion.camera.hold=0
  this.update(0,{gas:0,lr:0})
  g.ui.update(0,true)
 }
 close(){
  if(this.active){
   this.g.motion.camera.open=0
   this.g.motion.camera.feature=0;this.g.motion.camera.angle=.315
   this.g.motion.camera.hold=0
  }
  this.active=false;this.goal=null;this.halted=false;this.wait=0
  this.pauseTime=0;this.current=-1
 }
 toggle(){
  if(!this.active)return
  if(this.end){this.close();return}
  this.halted=!this.halted
  if(!this.halted)this.look=0
 }
 reach(q){
  const i=memoryStops.indexOf(q)
  this.cursor++;this.wait=0;this.near=1e6
  if(i<0)return
  const g=this.g
  this.current=i;this.pauseTime=7.75
  if(i===6)this.end=1
  g.profile.journal|=1<<i
  g.audio.chime('ok')
  g.save()
 }
 update(dt,input){
  const g=this.g,p=g.p,cam=g.motion.camera
  if(!this.active)return input
  if(g.restricted||p.mode!=='walk'||p.skating||p.x<8||p.x>410||p.z<2152||p.z>2290||abs(input.gas)>.09||abs(input.lr)>.09||input.stop||g.navigation.auto||g.navigation.dest&&!g.target){
   this.close();return input
  }
  if(input.rx||input.ry||cam.dragging)this.look=3.28
  this.look=max(0,this.look-dt)
  if(this.halted||g.buddy?.locked)return input
  const q=itinerary[this.cursor]
  if(this.pauseTime>0){
   this.pauseTime=max(0,this.pauseTime-dt)
   if(this.pauseTime<=0&&this.end){this.close();return input}
  }
  if(q&&!this.pauseTime&&dist(p,q)<.295)this.reach(q)
  const next=itinerary[this.cursor],view=this.pauseTime>0&&memoryStops[this.current]
  const goal=view||next
  if(!goal){this.close();return input}
  this.goal=goal
  const h=view?view.h:bearing(p,goal)
  if(!this.look){
   cam.yaw=turn(cam.yaw,h,view?3.36:4.36,dt)
   const extra=view?pitch[this.current]:-.047
   cam.extraPitch=damp(cam.extraPitch,view?(cam.mode===2?-extra:-.146):cam.mode===2?.006:-.154,3.11,dt)
   if(cam.mode===0){
    cam.open=view?1:0
    cam.feature=damp(cam.feature,view?.695:0,3.7,dt)
    cam.angle=view?extra:0
    cam.wide=.07;cam.lift=.39
   }
   if(view)p.h=turn(p.h,h,3.17,dt)
  }
  if(view)return input
  const d=dist(p,goal)
  if(this.near>d+.075){this.near=d;this.wait=0}else this.wait+=dt
  if(this.wait>3.5){
   this.close();g.ui.toast('前面被挡住了，已切换为自由步行');return input
  }
  // Ease away from the view. Short bends are continuous. Only start moving
  // when the camera faces the path or the player is looking around freely.
  const diff=wrap(h-cam.yaw)
  const power=clamp(d*1.1,.32,1)*(this.look?1:clamp(1.7-abs(diff)*.77,.029,1))
  return {...input,gas:power*cos(diff),lr:power*sin(diff),fast:!!input.fast}
 }
 get info(){
  if(!this.active||!this.goal)return null
  const reading=(this.pauseTime>0||this.end)&&this.current>=0
  const i=this.current,q=reading?memoryStops[i]:memoryStops[i+1]
  const cue=this.halted?'继续':this.end?'完成':'停一停'
  const heading=reading?q.name:this.halted?'暂停漫步':i<0?'向东逛老街':i===4&&this.g.p.z>2220?'回到商场街':'去看'+q.name
  const line=reading?q.text:this.halted?'再按回车继续。移动可退出导览。':i<0?'沿街走过七处旧景。店铺和旧址按资料推定。':'自动步行中 · 按住 Shift 加速，移动可退出'
  return {cue,heading,line,count:max(0,i+1),reading}
 }
}
