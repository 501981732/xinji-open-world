import * as T from 'three'
import {levelGoal,rightLevel} from './roadNames.js'
import {PI,TAU,abs,min,max,sin,cos,floor,clamp,damp,turn,yaw,dist,wrap,mod,mix,ahead,bearing,asDist} from './math.js'
import {walkPath,approach,stopAtRoad,activePath} from './footpaths.js'
import {RINGS} from './places.js'

export const stopDistance=p=>p.radius||(p.kind===0?105:p.kind===1?136:p.kind===4?Math.min(82,p.r*.78):28)
const autoName='自动领航'
export class Navigation{
 constructor(game){
  this.game=game
  this.clear()
  this.guides=new Guides(game.env.scene);game.env.guide=this.guides.root
 }
 clear(){
  this.dest=this.route=null;this.auto=false;this.needWalk=false;this.along=0;this.cursor=0;this.cool=0;this.remain=0;this.arrived=false;this.hint='';this.turn='forward';this.lateral=0
 }
 set(dest,auto=false,silent=false){
  const game=this.game,p=game.motion.p
  this.clear()
  if(!dest)return
  this.dest=dest;this.cool=1.7
  const direct=dist(p,dest),stop=stopAtRoad(game.geo,dest,stopDistance(dest))
  if(!game.active)this.route=activePath(game.geo,p,dest)
  if(!this.route&&p.mode!=='fly'&&(direct>stop||!rightLevel(game.geo,p,dest))){
   const route=game.geo.plan(p,dest)
   if(route&&route.len>1)this.route=game.active?route:approach(game.geo,route)
  }
  if(!this.route&&direct>stop&&p.mode==='car'&&!game.active){
   this.route=walkPath(game.geo,p,dest)
   this.needWalk=!!this.route
  }
  this.calc(p)
  if(auto&&this.route&&!this.route.walk&&p.mode==='car'){
   this.auto=true;this.autoOffset=0;this.autoSide=0
   p.boosting=false;p.side=0;p.skid=0
   this.lead={x:p.x,z:p.z,h:p.h,d:dist(p,this.route.from)}
   if(this.lead.d<2.3)this.lead=null
   this.obstacleWait=0
  }
  if(!silent)game.ui.toast(this.needWalk?'请下车，步行约 '+asDist(this.route.len):this.auto?'领航已启用  ·  操作方向或刹车可接管':this.remain<stop?'已在目的地附近':'导航至 '+dest.name+'  ·  '+asDist(this.remain))
 }
 toggle(){
  const game=this.game,p=game.motion.p
  if(game.restricted){game.ui.toast(game.active.type==='ride'?'请手动驾驶 · 靠近乘客时可以辅助刹车':'计时挑战需手动完成');return}
  if(this.auto){this.auto=false;game.ui.toast('已接管方向盘');return}
  if(!this.dest){game.open('map');return}
  if(this.needWalk){game.ui.toast('已到路边，请下车跟随步行指引');return}
  if(p.mode!=='car'){game.ui.toast('上车后可以使用自动领航');return}
  this.set(this.dest,true,true)
  game.ui.toast(this.auto?'自动领航开启  ·  随时可以接管':'已在目的地附近，请自行前往')
 }
 calc(p){
  const route=this.route,dest=this.dest,game=this.game
  this.direct=dist(p,dest)
  this.remain=this.direct;this.hint=dest.name;this.turn='flag';this.turnAt=this.direct
  if(p.mode==='fly'){
   if(dest.alt!=null){
    const gap=dest.alt-p.alt
    this.hint=abs(gap)<18?'高度合适':(gap<0?'下降 ':'爬升 ')+asDist(abs(gap))
   }
   this.turn='plane';return
  }
  if(!route)return
  const hit=route.project(p,this.cursor)
  if(!this.auto)this.along=hit.along
  this.cursor=hit.s.index;this.lateral=hit.d
  this.remain=max(0,route.len-this.along)+hit.d+(route.walk||levelGoal(dest)?0:route.trail?.len??route.to.d)
  if(this.needWalk){
   this.turn='walk';this.hint='下车步行至'+dest.name
   this.turnAt=this.remain
   return
  }
  if(route.walk){
   const next=route.segs[this.cursor+1],dd=(next?.start??route.len)-this.along
   const what=route.cycle?'骑行':'步行'
   this.turn=route.cycle?'bike':'walk';this.turnAt=this.remain;this.hint=what+'至'+dest.name
   if(next&&dd<(route.cycle?58:22)){
    const angle=wrap(next.h-hit.s.h)
    if(abs(angle)>.26){
     this.turnAt=dd;this.turn=angle>0?'right':'left';this.hint=(angle>0?'向右':'向左')+what
    }
   }
   return
  }
  this.turnAt=this.remain
  if(!this.auto&&hit.d>29){
   this.turn='pin';this.turnAt=hit.d;this.hint='回到导航路线';return
  }
  if(this.along>route.len-28&&route.trail){
   this.turnAt=max(0,route.len-this.along)
   this.turn='walk';this.hint='前方下车 · 步行 '+asDist(route.trail.len)
   return
  }
  if(this.along>route.len-12)return
  const now=route.at(this.along+1.5)
  if(!this.auto&&abs(wrap(p.h-now.h))>2.45&&p.mode!=='walk'&&this.remain>45){
   this.turnAt=0;this.hint='在前方掉头';this.turn='uturn';return
  }
  let prev=now.h
  for(let j=now.index+1;j<route.segs.length;j++){
   const s=route.segs[j],dd=s.start-this.along
   if(dd>2150)break
   const angle=wrap(s.h-prev)
   if(abs(angle)>.49&&route.len-s.start>9){
    this.turn=abs(angle)>2.48?'uturn':angle>0?'right':'left'
    this.hint=(this.turn==='uturn'?'掉头':this.turn==='right'?'右转':'左转')+(s.s.r.name?'进入'+s.s.r.name:'')
    this.turnAt=dd
    return
   }
   if(s.len>32||abs(angle)<.21)prev=s.h
  }
  if(this.remain>250){
   this.turn='forward'
   this.hint=now.s.s.r.name||'沿当前道路前行'
  }
 }
 update(p,dt){
  const game=this.game,dest=this.dest
  if(!dest){this.guides.hide();return}
  this.cool-=dt;this.calc(p)
  const stop=stopDistance(dest)
  const rt=this.route
  const rad=rt?.walk?max(4.6,rt.to.d+1.25):rt?.trail?7.6:this.auto&&dest.kind===4&&rt?min(stop,max(6.7,Math.hypot(rt.to.d,4)+2)):stop
  if(!this.auto&&rt?.trail&&rt.len-this.along<4.7&&this.lateral<6&&!this.needWalk){
   if(p.mode==='walk')this.set(dest,false,true)
   else this.needWalk=true
  }
  if(this.direct<=rad&&game.active?.type!=='air'&&(rightLevel(game.geo,p,dest)||p.mode==='fly')){
   if(!game.active){
    if(this.auto){
     p.speed=0;p.braking=true
     if((dest.kind===4||dest.kind===7)&&dest.view!=null&&game.motion.camera.mode===0)game.faceView(dest.id==='bridge'&&rt?{...dest,view:rt.at(rt.len).h}:dest)
    }
    game.ui.toast('已到达  ·  '+dest.name)
    game.audio.chime('ok')
    this.clear();this.guides.hide();return
   }
  }
  if(this.route&&!this.auto&&this.cool<0&&p.mode!=='fly'&&this.direct>rad+4&&this.lateral>(this.route.walk?(this.route.street?12:this.route.cycle?7:4.5):max(33,this.route.from.d+15))){
   this.set(dest,false,true)
  }
  this.guides.update(game,this)
 }
 drive(dt){
  const {game,route}=this,p=game.motion.p
  if(!route){this.auto=false;return}
  const look=route.at(this.along+3.5)
  const road=look.s.s.r
  const rem=route.len-this.along
  let cruise=[6.5,13,19,24.5,33][road.grade]
  if(game.fastCruise)cruise*=1.56
  const at=route.at(this.along)
  for(let j=at.index+1;j<route.segs.length;j++){
   const s=route.segs[j],m=s.start-this.along
   if(m>145)break
   const absTurn=abs(wrap(s.h-at.h))
   if(absTurn>.18)cruise=min(cruise,Math.sqrt((5.4+2.4/absTurn)**2+m*14))
  }
  const speed=abs(p.speed)
  let desired=min(cruise,Math.sqrt(max(0,rem-1)*13))
  let desiredSide=road.one?(road.w>7?-1.45:0):min(1.48,road.w*.201)
  if(abs(wrap(at.h-look.h))>.43)desiredSide*=.35
  let avoid=false
  for(const c of game.traffic.cars){
   if(!c.live||abs(c.y-p.y)>2.7)continue
   const dx=c.x-p.x,dz=c.z-p.z,along=dx*sin(p.h)-dz*cos(p.h),side=dx*cos(p.h)+dz*sin(p.h)
   if(along<.4||along>50||abs(side)>2.55)continue
   if(road.w>=7.5&&road.one&&abs(side)>.8)continue
   const sep=along-(c.kind===3?8.6:5.5)
   if(this.obstacleWait<3.1){desired=min(desired,Math.sqrt(max(0,sep)*13));avoid=true}
   else desiredSide=road.w>=6?(desiredSide>0?-1.25:1.35):-1
  }
  if(avoid&&speed<1)this.obstacleWait+=dt
  else if(speed>5)this.obstacleWait=0
  if(this.lead)desired=min(desired,8.9)
  p.speed=clamp(desired,max(0,speed-dt*12),speed+dt*7.7)
  p.braking=p.speed<speed-.04
  p.rpm=.23+mod(p.speed,9.8)*.056;p.gear=1+floor(p.speed/9.8)
  p.squat=damp(p.squat,0,9,dt)
  const delta=p.speed*dt
  let target,hd
  if(this.lead){
   const d=dist(p,route.from)
   if(d<delta+.31)this.lead=null
   hd=bearing(p,route.from)
   target=ahead(p,hd,min(d,delta))
  }else{
   this.along=min(this.along+delta,route.len)
   const a=route.at(this.along),b=route.at(this.along+max(4,speed*.34)),c=route.at(this.along-3)
   hd=bearing(c,b)
   this.autoSide=damp(this.autoSide,desiredSide,3.1,dt)
   target=ahead(a,hd,0,this.autoSide)
   if(game.geo.solid(target.x,target.z,1.14))target=a
   if(game.geo.solid(target.x,target.z,.84)){
    const q=[2.2,-2.2,3.5,-3.5].map(u=>ahead(a,hd,0,u)).find(t=>!game.geo.solid(t.x,t.z,1.13))
    if(q)target=q
   }
  }
  const diff=wrap(hd-p.h)
  p.roll=damp(p.roll,-clamp(diff,-.45,.45)*.074,5.2,dt)
  p.steer=damp(p.steer,clamp(diff,-.5,.5),8,dt)
  p.h=turn(p.h,hd,8.7,dt)
  p.x=target.x;p.z=target.z
  if(rem<1.24){
   p.speed=0;p.braking=true
   this.auto=false
   if(route.trail){
    this.needWalk=true
    game.ui.toast('已到路边 · 下车后步行 '+asDist(route.trail.len),5)
   }else if(this.direct>stopDistance(this.dest))game.ui.toast('已到路边 · 目标直线距离 '+asDist(this.direct))
  }
 }
}

function markerGeo(){
 const m=new T.BufferGeometry(),v=[]
 for(const s of [-1,1]){
  const a=[0,0,-.94],b=[s*1.12,0,.14],c=[s*1.12,0,.71],d=[0,0,-.37]
  v.push(...a,...b,...c,...a,...c,...d)
 }
 m.setAttribute('position',new T.Float32BufferAttribute(v,3))
 return m
}
const lit=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,toneMapped:false})
class Guides{
 constructor(scene){
  const root=this.root=new T.Group()
  this.arrows=new T.InstancedMesh(markerGeo(),lit(0xffcc43,.89),28)
  this.arrows.frustumCulled=false
  root.add(this.arrows)
  this.pin=new T.Group()
  const pole=new T.Mesh(new T.CylinderGeometry(2.3,3.7,49,26,1,true),lit(0xffc333,.22))
  pole.position.y=24.5;this.pin.add(pole)
  const layer=new T.Mesh(new T.RingGeometry(6.9,7.4,54),lit(0xffd65d,.95))
  layer.rotation.x=-PI/2;layer.position.y=.18;this.pin.add(layer)
  const dot=new T.Mesh(new T.OctahedronGeometry(1.72),lit(0xffcf33,.98))
  this.gem=dot;this.pin.add(dot)
  this.rings=new T.Group()
  this.gates=[]
  for(let i=0;i<7;i++){
   const group=new T.Group(),geo=new T.TorusGeometry(38,1.14,9,68)
   const ring=new T.Mesh(geo,lit(i?0xe4fafa:0xffc335))
   const fringe=new T.Mesh(new T.TorusGeometry(38,3.9,9,68),lit(0xffc837,.2))
   group.add(ring,fringe)
   this.gates.push({group,ring,fringe});this.rings.add(group)
  }
  root.add(this.pin,this.rings);scene.add(root)
  this.temp=new T.Object3D()
  this.hide()
 }
 hide(){this.root.visible=false}
 update(game,n){
  this.root.visible=true
  const p=game.motion.p,t=game.env.time,g=game.geo,r=n.route,dest=n.dest
  const air=game.active?.type==='air',fly=p.mode==='fly'
  this.rings.visible=air;this.pin.visible=!air&&game.active?.type!=='ride'&&n.direct<960
  this.arrows.visible=!!r&&!n.needWalk&&!fly&&n.lateral<76
  if(air){
   const idx=game.active.stage
   for(let i=0;i<RINGS.length;i++){
    const v=this.gates[i],q=RINGS[i],last=RINGS[i-1]||game.active.start,next=RINGS[i+1]||q
    v.group.visible=i>=idx&&i<=idx+3
    v.group.position.set(q.x,q.alt+g.height(q.x,q.z),q.z);v.group.rotation.y=-bearing(last,next)
    v.ring.material.color.setHex(i===idx?0xffcc32:0xb6ede7);v.ring.material.opacity=i===idx?1:.53
    v.fringe.visible=i===idx;v.fringe.material.opacity=.2+.086*sin(t*4.3)
   }
  }
  if(this.pin.visible){
   const goal=levelGoal(dest)&&r?r.to:dest
   this.pin.position.set(goal.x,g.ground(goal.x,goal.z),goal.z)
   this.gem.position.y=6.7+.52*sin(t*3.1);this.gem.rotation.y=t*1.55
  }
  if(!this.arrows.visible)return
  const step=p.mode==='walk'?(r.walk?2.95:5):clamp(9+p.speed*.29,8,22)
  let i=0
  const start=Math.ceil((n.along+4)/step)*step
  const temp=this.temp
  for(let d=start;i<28&&d<r.len-1;d+=step){
   const a=r.at(d),b=r.at(d+1.2),c=r.at(d-1.2),height=!a.s.s.a?g.ground(a.x,a.z):g.height(a.x,a.z)+.105+g.lift(a.s.s,clamp(((a.x-a.s.s.a.x)*a.s.s.dx+(a.z-a.s.s.a.z)*a.s.s.dz)/a.s.s.len)),slant=(g.support(b.x,b.z,height)-g.support(c.x,c.z,height))/2.4
   temp.position.set(a.x,height+.122,a.z)
   temp.rotation.set(Math.atan(slant),-a.h,0,'YXZ')
   const scale=(r.walk?(r.cycle?.78:.55):min(1.41,a.s.s.r.w*.155))*(1+.075*sin(t*5-d*.062))
   temp.scale.setScalar(scale);temp.updateMatrix();this.arrows.setMatrixAt(i++,temp.matrix)
  }
  this.arrows.count=i;this.arrows.instanceMatrix.needsUpdate=true
 }
}
