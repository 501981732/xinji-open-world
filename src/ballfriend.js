import * as T from 'three'
import {Pup} from './pup.js'
import {Trail,companySpot,indoor,straight,throwPlan,atTime,ballRadius} from './dogPath.js'
import {abs,min,max,clamp,smooth,damp,turn,wrap,mix,sin,cos,ease,ahead,bearing,dist,dist2} from './math.js'
import {Kit} from './mesh.js'
import {reach} from './human.js'

const down=new T.Vector3(0,-1,0)
const wrist=new T.Vector3(),goal=new T.Vector3()

function toy(){
 const mesh=new T.Group()
 const skin=new T.Mesh(new T.SphereGeometry(ballRadius,20,14),new T.MeshStandardMaterial({color:0xe2ee45,roughness:.86}))
 skin.castShadow=skin.receiveShadow=true
 mesh.add(skin)
 const pts=[]
 for(let i=0;i<80;i++){
  const a=i*Math.PI/40,h=.64*sin(a*2)
  pts.push(new T.Vector3(ballRadius*cos(h)*sin(a),ballRadius*sin(h),ballRadius*cos(h)*cos(a)))
 }
 const seams=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),76,.0017,5,true),new T.MeshStandardMaterial({color:0xfffcdf}))
 mesh.add(seams)
 return mesh
}
function shade(m,w,d){
 const kit=new Kit(m)
 kit.get('shadow').flat(0,.031,0,w,d,0,0x212226)
 return kit.make(null,false,false)
}

function windUp(man,u){
 const ready=ease(0,.22,u),fire=ease(.22,.44,u),cool=ease(.44,.777,u)
 const curl=ready-cool,fold=ready-fire,forward=fire-cool
 man.spine.rotation.x+=fold*.15-forward*.327
 man.spine.rotation.y-=fold*.54-forward*.32
 man.armR.rotation.set(-.12-.70*ready+2.22*fire-1.5*cool,.025,.31*curl+.68*fold,'XZY')
 man.foreR.rotation.x=.20+1.33*fold+.25*forward
 man.handR.rotation.x=-.085-.31*forward
 man.armL.rotation.x+=.86*fold-.39*forward
 man.foreL.rotation.x=.25+.53*curl
 man.head.rotation.x+=.11*forward
 man.head.rotation.y+=.31*fold-.215*forward
 // The same hand position is used by the drawable ball and the physics.
 return man.handR.localToWorld(wrist.set(0,-.087,-.049))
}

function rubHead(man,dog,t){
 const a=ease(.0,.49,t)*(1-ease(1.53,1.99,t))
 const wave=sin(t*12.6)
 man.hips.position.y-=.395*a
 man.hips.position.z+=.125*a
 man.spine.rotation.x-=.875*a
 man.head.rotation.x+=.269*a
 man.head.rotation.y-=.16*a
 for(let s of ['L','R']){
  const [hip,knee]=reach(.125*a,man.hips.position.y-.099)
  man['thigh'+s].rotation.x=hip
  man['shin'+s].rotation.x=knee
  man['foot'+s].rotation.x=-hip-knee
 }
 man.armL.rotation.x+=.639*a
 man.foreL.rotation.x+=.168*a
 // Solve the upper arm and forearm against an actual moving point on the head.
 dog.head.localToWorld(goal.set(.003,.134+.004*wave,.012+.036*wave))
 man.spine.worldToLocal(goal)
 const arm=man.armR,fore=man.foreR
 const to=goal.clone().sub(arm.position)
 const d=clamp(to.length(),.11,.626),u=to.normalize()
 const ca=clamp((.306**2+d*d-.321**2)/(.612*d),-1,1)
 const pole=new T.Vector3(1,.07,.41)
 pole.addScaledVector(u,-u.dot(pole)).normalize()
 const elbow=u.clone().multiplyScalar(ca).addScaledVector(pole,Math.sqrt(max(0,1-ca*ca)))
 const q=new T.Quaternion().setFromUnitVectors(down,elbow)
 arm.quaternion.slerp(q,a)
 const second=u.clone().multiplyScalar(d).addScaledVector(elbow,-.306).normalize()
 fore.quaternion.slerp(new T.Quaternion().setFromUnitVectors(down,second.applyQuaternion(q.invert())),a)
 man.handR.rotation.x=mix(man.handR.rotation.x,-.204,a)
}

export class BallFriend{
 constructor(g){
  this.g=g;this.trail=new Trail(g.geo)
  this.group=new T.Group()
  g.traffic.group.add(this.group)
  this.group.visible=false
  this.reset()
 }
 get enabled(){return this.g.profile.pup}
 get outside(){
  const g=this.g
  return g.p.mode==='walk'&&!g.restricted&&!g.p.skating&&!indoor(g.p)
 }
 get available(){return this.enabled&&this.outside}
 get locked(){return this.available&&(this.pat>0||this.wind>0&&this.wind<.44)}
 get actionTitle(){
  if(!this.live)return '呼唤'
  if(this.pat>0)return '摸摸头'
  if(this.phase!=='heel'||dist(this.g.p,this.d)>2.39)return '唤回'
  return '摸一摸'
 }
 get status(){return this.pat?'摇尾巴':this.wind&&this.wind<.42?'抛球':({pickup:'叼球',chase:'追球',bring:'回来了',give:'接住了',approach:'过来'})[this.phase]||'乖乖'}
 init(){
  if(this.pup)return
  const m=this.g.env.mats
  this.pup=new Pup(m.pelt)
  this.shadow=shade(m,.65,.86)
  this.toy=toy()
  this.dot=shade(m,.176,.152)
  this.toy.visible=this.dot.visible=false
  this.group.add(this.pup.mesh,this.toy,this.shadow,this.dot)
 }
 setPhase(key){
  if(this.phase===key)return
  this.phase=key;this.since=0;this.trail.path=[];this.trail.retry=0;this.target=null
  this.stuck=0
 }
 reset(){
  this.live=false;this.welcome=false;this.group.visible=false
  this.phase='heel';this.since=this.wind=this.pat=this.stuck=this.cool=this.wait=0
  this.shot=null;this.carry=false;this.retry=0;this.trail.clear()
  this.tags=0;this.prevPlan=0;this.time=0;this.target=null;this.focus=null;this.follow=null;this.manual=false
 }
 toggle(welcome=false){
  const g=this.g
  if(this.enabled&&!welcome){
   g.profile.pup=false;this.reset()
   g.ui.toast('乖乖先回家了');g.save();return
  }
  if(g.restricted||indoor(g.p)){g.ui.toast('自由漫步时，在室外唤乖乖出来');return}
  if(g.p.mode!=='walk')g.motion.change('walk')
  if(!this.outside)return
  if(g.motion.parked&&dist2(g.motion.parked,g.p)<14){
   g.motion.camera.snap(g.p)
   g.motion.camera.yaw=g.p.h=g.motion.parked.h
  }
  g.profile.pup=true
  this.reset()
  this.recall(false)
  this.welcome=true
  g.ui.toast(g.ui.touch?'乖乖来啦  ·  点击扔球，一起玩接球':'乖乖来啦  ·  X 扔球    H 摸头或唤回    5 送它回家',3.4)
  g.save()
 }
 recall(ask=true){
  const g=this.g,p=g.p
  if(!this.available||this.locked)return
  this.welcome=false
  this.shot=null;this.carry=false;this.wind=0
  if(ask&&this.live&&this.phase==='heel'&&dist(p,this.d)<2.39&&p.speed<1.9&&!p.zJump){
   const h=g.motion.camera.yaw
   const a=ahead(p,h,.682,.275)
   if(straight(g.geo,g.motion.parked,p,a,.242)){
    this.manual=false;this.setPhase('approach')
    this.patPoint=a;this.patHeading=h
    this.patFrom={...p}
    return
   }
  }
  if(!this.live||dist(p,this.d)>24)this.reset()
  else this.setPhase('heel')
  this.cool=2.2
  g.audio.note(1530,.186,.041,'sine',2367)
  g.audio.note(2076,.257,.038,'sine',1654,.10)
 }
 toss(){
  if(!this.available||this.phase!=='heel'||this.wind||this.locked)return
  const g=this.g,p=g.p
  if(p.zJump||!this.live){g.ui.toast('站稳后，等乖乖过来再扔球');return}
  const h=g.motion.camera.yaw
  // Beside a door there may be no space for a right-handed throw straight
  // ahead. Turn the whole stance before releasing, never spawn inside a car.
  let probe
  for(const turn of [0,-.33,.33,-.56,.56]){
   const start={...ahead(p,h+turn,.458,.35),y:p.y+1.37}
   probe=throwPlan(g.geo,g.motion.parked,start,h+turn,g.env.weather===2)
   if(probe)break
  }
  if(!probe){g.ui.toast('前面不好接，转向一片空地再试试');return}
  p.h=probe.h;p.speed=0;this.manual=false;this.welcome=false
  this.fireAt=probe.h;this.wind=.0001;this.cool=2
  if(g.motion.camera.mode===1)g.motion.camera.mode=0
 }
 launch(hand){
  const g=this.g
  this.shot=throwPlan(g.geo,g.motion.parked,hand,this.fireAt,g.env.weather===2)
  if(!this.shot){g.ui.toast('换个方向，往空地上扔');this.wind=0;return}
  this.setPhase('chase')
  g.ui.hideTip('乖乖来啦')
  g.audio.pup('call')
  g.audio.burst(860,.17,.102)
  this.bounce=0
  this.toy.rotation.set(0,0,0)
 }
 enter(){
  const g=this.g,p=g.p
  const q=companySpot(g.geo,g.motion.parked,p,p.h,true)
  if(!q){this.retry=.369;return false}
  this.init()
  this.d={...q,h:bearing(q,p),speed:0,look:0}
  this.live=true;this.since=this.time=0
  this.pup.seat=this.pup.gait=this.pup.run=this.pup.sniff=this.pup.low=0
  this.group.visible=true;this.cool=1.96
  this.trail.clear();this.wait=0;this.target=null
  return true
 }
 endGame(){
  this.wind=0;this.shot=null;this.carry=false
  this.setPhase('heel');this.cool=2.2
 }
 plan(dt){
  const g=this.g,p=g.p,d=this.d,state=this.phase
  const car=g.motion.parked,distToPlayer=dist(d,p)
  const stopped=p.speed<.6
  let mark,face,pace=5.45
  if(state==='heel'){
   const h=p.h
   this.cool-=dt
   if(this.focus&&dist2(p,this.focus)<.42&&stopped&&distToPlayer<1.95&&distToPlayer>.79&&this.cool<=.03){
    mark={...d};face=p
   }else{
    if(this.cool>.03||!stopped||!this.focus||dist2(p,this.focus)>.42)this.focus={...p}
    mark=companySpot(g.geo,car,p,h)||{x:p.x,z:p.z,y:p.y-p.zJump}
    if(distToPlayer<.78&&dist2(d,mark)<.15)mark=ahead(p,h,1.15,.8)
    if(stopped&&dist(d,mark)<.37)face=p
   }
   pace=clamp(1.24+1.09*p.speed+dist(d,mark)*1.31,.74,8.67)
  }else if(state==='approach'){
   if(!stopped||this.since>3.76||dist2(this.patFrom,p)>.086){this.setPhase('heel');return}
   mark=this.patPoint
   if(dist(d,mark)<.145&&p.speed<.32){
    face=p
    const h=this.patHeading
    p.h=turn(p.h,h,15,dt)
    if(abs(wrap(d.h-bearing(d,p)))<.21&&abs(wrap(p.h-h))<.11){
     this.setPhase('pat');this.pat=.001
     p.h=h;p.speed=0
    }
   }
  }else if(state==='pat'){
   mark={...d};face=p
  }else if(state==='chase'){
   pace=this.since<.138?0:9.14
   const end=this.shot.end
   mark=end
   const gap=dist(d,end)
   if(gap<.276){
    mark={...d};face=end
    if(this.since>this.shot.time-.21&&abs(wrap(bearing(d,end)-d.h))<.21)this.setPhase('pickup')
   }
  }else if(state==='pickup'){
   mark={...d};face=this.shot.end
   if(this.since>.258)this.carry=true
   if(this.since>.526){this.setPhase('bring');g.audio.note(594,.129,.023,'triangle',421)}
  }else if(state==='bring'){
   mark={x:p.x,z:p.z,y:p.y-p.zJump}
   pace=8.46
   if(distToPlayer<1.25){
    mark={...d};face=p
    if(distToPlayer>.58&&stopped&&abs(wrap(bearing(d,p)-d.h))<.24)this.setPhase('give')
    if(distToPlayer<=.58)mark=companySpot(g.geo,car,p,p.h)||mark
   }
  }else{
   mark={...d};face=p
   if(!stopped||distToPlayer>1.78){this.setPhase('bring');return}
   if(this.since>.606){
    const wins=g.profile.fetches=clamp(Math.floor(Number(g.profile.fetches)||0)+1,1,999999)
    g.audio.chime('ok')
    g.ui.toast('叼回来了！  '+this.shot.length.toFixed(1)+' 米  ·  已接回 '+wins+' 次',2.36)
    this.endGame()
    g.save()
   }
  }
  if(!mark)return
  const clear=dist2(d,mark)<.001
  const movingWithUser=state==='heel'||state==='bring'
  if(clear)this.target=null
  else if(!this.target||this.time>=this.nextPlan||dist2(d,this.target)<.034){
   this.target=this.trail.next(car,d,mark,this.time-(this.prevPlan||0),movingWithUser)
   this.prevPlan=this.time;this.nextPlan=this.time+(this.target?.065:.175)
  }
  const target=this.target
  const gap=target?dist(d,target):0
  if(gap>.018){
   const speed=min(pace,Math.sqrt(22.4*gap),gap*6.73)
   const h=bearing(d,target)
   d.h=turn(d.h,h,14.5,dt)
   d.speed=damp(d.speed,speed*clamp((1.466-abs(wrap(d.h-h)))*1.65),12.7,dt)
   // Stop with the mouth above the ball even after a long phone frame.
   const stop=state==='chase'&&target===this.shot.end ? .26 : 0
   const advance=min(gap-stop,d.speed*dt)
   if(advance>.00001){
    const q=ahead(d,h,advance)
    if(straight(g.geo,car,d,q)){
     d.x=q.x;d.z=q.z
     d.y=g.geo.support(q.x,q.z,d.y)
    }else{d.speed=0;this.target=null}
   }
   this.wait=0
  }else{
   if(face&&dist2(d,face)>.002)d.h=turn(d.h,bearing(d,face),11,dt)
   d.speed=damp(d.speed,0,14,dt)
   this.wait+=dt
  }
  if(!clear&&!target&&dist2(d,mark)>.9)this.stuck+=dt
  else this.stuck=0
  if(this.stuck>1.4&&this.shot){
   this.endGame();g.ui.toast('这条路不好走，换片空地试试')
  }
  if(this.stuck>3.76||distToPlayer>38){this.reset();return}
  if(this.shot&&this.since>23)this.endGame()
  d.low=(this.phase==='pickup'&&this.since<.40)||(this.phase==='give'&&this.since>.13)
  d.pat=this.pat>0;d.stroke=this.pat
  d.sit=(this.phase==='heel'&&this.wait>2.34)||(this.pat>.09)
  d.greet=this.welcome?ease(.62,1.64,this.time)*(1-ease(2.3,3.2,this.time)):0
  d.sniff=!this.welcome&&this.phase==='heel'&&!d.sit&&this.wait>.84&&this.wait<1.96&&this.cool<=0
  d.carry=this.carry;d.happy=this.cool>0||this.wind||d.carry
  d.look=stopped&&this.phase==='heel'?wrap(bearing(d,p)-d.h):0
  d.uplift=d.low||d.sniff?0:d.pat?.146:d.carry?.043:this.welcome?.226:this.wait>.24?.36:.03
 }
 // A low tracking shot leaves the player free to move or orbit at any time.
 camera(dt,input){
  if(!this.live||!this.available){this.follow=null;return}
  const g=this.g,p=g.p,d=this.d,cam=g.env.camera,m=g.motion.camera
  const greeting=this.pat>0,fetch=!!this.shot
  if(m.dragging||input.rx||input.ry||input.gas||input.lr||input.stop||m.mode>=2)this.manual=true
  if(this.manual||p.speed>.23||this.time>3.3)this.welcome=false
  let enabled=(greeting||fetch||this.welcome)&&!this.manual&&p.speed<.23
  if(m.mode===2||!enabled&&!this.follow){this.follow=null;return}
  const portrait=clamp((1.25-cam.aspect)*1.3)
  if(!this.follow)this.follow={pos:cam.position.clone(),aim:new T.Vector3(),strength:0}
  const f=this.follow
  if(enabled){
   let position,look,level
   const floor=d.y
   if(this.welcome){
    const h=bearing(d,p),gap=dist(d,p)
    position=ahead(d,h,min(1.05+.31*portrait,gap-.26),-.16+.096*portrait)
    level=floor+.584+.132*portrait
    look=ahead(d,h,.173);look.y=floor+.306
   }else if(greeting){
    const h=this.patHeading,distBack=-.374+portrait*.113,side=1.207+portrait*.656
    position=ahead(p,h,-distBack,-side)
    level=p.y+.536+portrait*.129
    look=ahead(p,h,.414,.127);look.y=p.y+.507
   }else{
    const h=this.shot.h,l=dist(d,p),side=ease(3.11,8.1,l),slow=1-ease(2.4,7.9,d.speed)
    const radius=2.45+1.31*portrait-.884*slow*side
    const flank=.78+.68*side+.76*slow*side
    position=ahead(d,h,-radius,-flank)
    const near=1-ease(1.6,6,l)
    const beside=ahead(d,h,-.826-portrait*.69,-1.72-portrait*.61)
    position.x=mix(position.x,beside.x,near);position.z=mix(position.z,beside.z,near)
    level=floor+.815+portrait*.46+.19*(1-side)+.22*(1-slow)
    look={x:mix(d.x,p.x,near*.203),y:floor+.39+.104*near+.1*portrait,z:mix(d.z,p.z,near*.203)}
    if(this.phase==='chase'){
     const ball=this.toy.position
     look.x+=clamp((ball.x-d.x)*.19,-1.12,1.12)
     look.z+=clamp((ball.z-d.z)*.19,-1.12,1.12)
     look.y+=clamp((ball.y-floor-.18)*.295,0,.82)
    }
   }
   const s=dist(look,position)
   let safe=1
   for(let t=.19;t<s;t+=.19){
    const x=mix(look.x,position.x,t/s),z=mix(look.z,position.z,t/s)
    if(g.geo.solid(x,z,.20,min(level,look.y)-g.geo.height(x,z))){
     safe=(t-.14)/s;break
    }
   }
   if(safe<.31)enabled=false
   position.x=mix(look.x,position.x,safe);position.z=mix(look.z,position.z,safe)
   position.y=max(level,g.geo.support(position.x,position.z,p.y)+.39)
   if(f.strength){
    f.pos.lerp(position,1-Math.exp(-dt*10.2))
    f.aim.lerp(look,1-Math.exp(-dt*16.2))
   }else{
    f.pos.copy(position);f.aim.copy(look)
   }
  }
  f.strength=clamp(f.strength+(enabled?2.76:-3.15)*dt)
  if(f.strength===0){this.follow=null;return}
  const q=smooth(f.strength)
  const yaw=bearing(f.pos,f.aim),pitch=Math.atan2(f.aim.y-f.pos.y,dist(f.aim,f.pos))
  cam.position.lerp(f.pos,q)
  cam.rotation.set(mix(cam.rotation.x,pitch,q),cam.rotation.y+wrap(-yaw-cam.rotation.y)*q,0,'YXZ')
  cam.updateMatrixWorld()
 }
 update(dt){
  if(!this.available){
   if(this.live)this.reset()
   return
  }
  if(!this.live&&((this.retry-=dt)>0||!this.enter()))return
  const g=this.g,p=g.p,d=this.d,puppy=this.pup
  this.time+=dt;this.since+=dt;this.trail.remember(p)
  this.plan(dt)
  if(!this.live)return
  this.tags-=dt
  if(d.speed>1.53&&this.tags<=0&&dist(d,g.p)<7){
   if(this.tags>-.32)g.audio.pup('bell')
   this.tags=.32+3.29/(d.speed+2)
  }
  puppy.sweater.visible=g.profile.pupSweater!==false
  puppy.pose(dt,d)
  puppy.mesh.position.set(d.x,d.y+.001,d.z);puppy.mesh.rotation.y=-d.h
  this.shadow.position.set(d.x,d.y-.024,d.z);this.shadow.rotation.y=-d.h
  const m=g.motion.walker.person
  if(this.pat){
   this.pat+=dt
   rubHead(m,puppy,this.pat)
   if(this.pat>=1.99){
    this.pat=0;this.setPhase('heel');this.cool=.8;this.focus=null
    g.audio.pup('soft')
   }
  }
  if(this.wind>0){
   const last=this.wind
   this.wind+=dt
   const hand=windUp(m,this.wind)
   if(last<.405&&this.wind>=.405)this.launch(hand)
   else if(this.wind<.405)this.toy.position.copy(hand)
   if(this.wind>.777)this.wind=0
  }
  const shot=this.shot
  this.toy.visible=this.dot.visible=!!shot||!!this.wind
  if(!this.toy.visible)return
  if(this.carry){
   puppy.muzzle.getWorldPosition(this.toy.position)
  }else if(shot){
   const pos=atTime(shot,this.phase==='chase'?this.since:shot.time)
   this.toy.position.copy(pos)
   this.toy.rotation.x=min(this.since,shot.time)*22
   if(this.phase==='chase'&&this.since>=shot.impacts[this.bounce]){
    g.audio.burst(449,.11,.166/(1+this.bounce))
    this.bounce++
   }
  }
  const pos=this.toy.position
  const y=g.geo.support(pos.x,pos.z,d.y)
  this.dot.position.set(pos.x,y+.005,pos.z)
  this.dot.scale.setScalar(clamp(1.08-(pos.y-y)*.18,.41,1))
 }
}
