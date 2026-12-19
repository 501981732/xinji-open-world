import * as T from 'three'
import {abs,PI,TAU,sin,cos,smooth,mix,clamp,min,max,damp,hypot} from './math.js'
import {icon,key,$} from './icons.js'
import {canvas,tex} from './mesh.js'
import {COURT,XZ,parkWorld,parkLocal} from './parkSport.js'
import {SHOTS,BALL,height,target,fire,advanceShot} from './shot.js'

const hoopZ=COURT.z-COURT.offset
const north=parkWorld(COURT.x,hoopZ)
const angle=XZ.a,co=cos(angle),si=sin(angle)
const v3=new T.Vector3()
const smoothAt=(p,a,b)=>smooth(clamp((p-a)/(b-a)))
function location(j){
 const t=SHOTS[j]
 return {...parkWorld(COURT.x+t.x,hoopZ+t.z),h:angle+Math.atan2(-t.x,t.z)}
}
const label=(name,txt)=>{const el=$(name);if(el.textContent!==txt)el.textContent=txt}
const aim=(target,x,y,z)=>target.set(north.x+x*co-z*si,y,north.z+x*si+z*co)

function ballMesh(env){
 const map=tex(canvas(768,384,(c,w,h)=>{
  c.fillStyle='#df6222';c.fillRect(0,0,w,h)
  c.fillStyle='#b1451380'
  for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){
   c.beginPath();c.arc(i+(j%8?1:3),j,1.46,0,TAU);c.fill()
  }
  c.strokeStyle='#281d14';c.lineWidth=4.67
  c.beginPath()
  for(const i of [0,192,384,576,768]){c.moveTo(i,0);c.lineTo(i,h)}
  c.moveTo(0,h/2);c.lineTo(w,h/2)
  for(let d of [-1,1])for(let x=0;x<=768;x++){
   const y=h/2+d*(38+92*sin(x/w*TAU)**2)
   if(!x)c.moveTo(x,y);else c.lineTo(x,y)
  }
  c.stroke()
 }))
 const ball=new T.Mesh(new T.SphereGeometry(BALL,28,22),new T.MeshStandardMaterial({map,roughness:.79}))
 ball.castShadow=true;ball.receiveShadow=true
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),env.mats.shadow)
 shadow.geometry.rotateX(-PI/2)
 // Shadow uses vertex colour.
 const shade=new T.BufferAttribute(new Float32Array(12).fill(.024),3)
 shadow.geometry.setAttribute('color',shade)
 env.scene.add(ball,shadow)
 return {ball,shadow}
}

export class ParkGame{
 constructor(g){
  this.g=g;this.active=false
  this.show=$('hoops')
  const fire=$('courtPower')
  let id=null
  fire.onpointerdown=e=>{
   if(!this.active||id!=null||e.button>0)return
   e.preventDefault();id=e.pointerId
   fire.setPointerCapture(id)
   this.finger=true
  }
  fire.onpointerup=fire.onpointercancel=fire.onlostpointercapture=e=>{
   if(id!==e.pointerId)return
   this.finger=false;id=null
   if(e.type==='pointercancel'&&this.phase==='charge'){this.phase='ready';this.resetBar()}
  }
  this.hitSound=this.effect.bind(this)
  window.addEventListener('blur',()=>{
   this.finger=false
   if(this.phase==='charge'){this.phase='ready';this.resetBar()}
  })
 }
 available(){
  const g=this.g
  return !g.restricted&&g.p.mode!=='fly'&&(g.p.x-north.x)**2+(g.p.z-north.z)**2<27**2
 }
 begin(){
  const g=this.g
  if(g.restricted||this.active)return
  g.travel({id:'area-park6',name:'辛中公园 · 篮球场',...location(0)},'walk',true)
  g.open('hoops',true)
  this.g.audio.quiet(false)
  this.active=true
  const env=g.env
  if(!this.ball)Object.assign(this,ballMesh(env))
  this.ball.visible=this.shadow.visible=true
  this.savedGuide=env.guide.visible;env.guide.visible=false
  this.g.motion.car.root.visible=false
  this.floor=g.geo.height(north.x,north.z)+COURT.level
  this.again()
  g.audio.chime('start')
 }
 again(){
  this.score=0;this.hits=0;this.clock=0;this.finger=false;this.inputHeld=false;this.lastBounce=-1;this.made=[]
  $('ballSummary').hidden=true;$('courtPower').hidden=false
  this.go(0)
 }
 end(){
  if(!this.active)return
  const g=this.g
  this.active=false;this.phase=null;this.finger=false
  this.shadow.visible=this.ball.visible=false;g.env.guide.visible=this.savedGuide
  g.motion.camera.snap(g.p)
  g.motion.walker.update(g.p,.06,g.env.time,false)
  g.save()
 }
 go(j){
  this.j=j;this.stage=SHOTS[j];this.goal=target(this.stage)
  this.phase='ready';this.time=0;this.ballState=null;this.valid=false
  this.load=0;this.late=0;this.lastBounce=-1
  const p=this.g.p,geo=this.g.geo,point=location(j)
  Object.assign(p,point,{y:geo.height(point.x,point.z)+COURT.level,speed:0})
  label('hoopWhere',this.stage.name+'　'+this.goal.d.toFixed(1)+' m')
  label('hoopIndex','第 '+(j+1)+' / 5 球')
  $('shotPips').innerHTML=SHOTS.map((q,i)=>`<i class="${i<j?this.made[i]?'basket':'out':i===j?'at':''}">${q.worth}</i>`).join('')
  this.resetBar()
  this.board()
 }
 resetBar(){
  const {wide,at}=this.goal
  const el=$('shotBand')
  el.style.left=(at-wide)*100+'%';el.style.width=wide*200+'%'
  this.power=0;this.needle(0);this.charge=0
  this.show.dataset.state='ready'
  label('powerTip','按住蓄力，在绿区松开')
  label('basketReply','')
 }
 board(){
  label('hoopScore',String(this.score))
  label('hoopRecord','最佳 '+this.g.profile.basket+' 分')
 }
 needle(power){
  $('shotMarker').style.left=clamp(power)*100+'%'
 }
 effect(name,v){
  const s=this.g.audio
  if(name==='net'){
   s.burst(5700,.331,.162);s.burst(3260,.144,.094,.021)
   s.chime(this.stage.worth===3?'mark':'ok')
   this.valid=true;this.hits++;this.score+=this.stage.worth
   label('basketReply',(this.ballState.board?'擦板命中':this.ballState.rim?'弹框命中':'空心入网')+'   +'+this.stage.worth)
   $('shotPips').children[this.j].className='basket'
   this.show.dataset.state='goal'
   this.board()
  }else if(name==='floor'){
   const vol=clamp(v/5,.06,1)
   s.note(189,.192,.169*vol,'sine',67);s.burst(850,.12,.183*vol)
   s.note(297,.127,.069*vol,'triangle',130)
  }else if(name==='rim'){
   s.note(418,.211,.091,'triangle',298);s.burst(1673,.132,.198)
  }else if(name==='board'){
   s.burst(505,.163,.226);s.note(213,.144,.08,'triangle',113)
  }
 }
 finish(){
  const g=this.g,p=g.profile,win=this.score>p.basket
  this.phase='ending'
  label('basketReply','')
  p.basket=max(this.score,p.basket);this.board();g.save()
  $('courtPower').hidden=true
  $('ballSummary').hidden=false
  label('roundTitle',this.hits===5?'五投全中':win?'刷新纪录':'本轮结束')
  label('roundDetail','命中 '+this.hits+' / 5 球　·　'+this.score+' 分')
  g.audio.chime(win?'win':'ok')
 }
 submit(){
  this.error=this.power-this.goal.at
  this.phase='release';this.time=0
  this.show.dataset.state='shoot'
  label('powerTip',abs(this.error)<=this.goal.wide?'节奏正好':this.error<0?'出手偏轻':'出手偏重')
 }
 update(dt,input){
  const g=this.g,env=g.env,p=g.p
  this.clock+=dt;this.time+=dt
  const press=this.finger||input.stop
  if(this.phase==='ready'&&press&&!this.inputHeld){
   this.phase='charge';this.charge=0
   this.show.dataset.state='charge';label('powerTip','绿区松开出手')
  }
  if(this.phase==='charge'){
   if(!press)this.submit()
   else{
    this.charge+=dt
    this.power=1-abs(1-(this.charge*this.goal.speed)%2)
    this.needle(this.power)
   }
  }
  this.inputHeld=press
  g.world.update(p,0)
  g.traffic.update(p,dt,0)
  const player=g.motion.walker,man=player.person
  player.update(p,dt,env.time,false)
  const l=this.stage,aiming=this.phase==='charge'
  const shooting=this.phase==='release'||this.phase==='flight'
  const t=shooting?this.time:0
  const rise=smoothAt(t,.006,.22),lower=smoothAt(t,.34,.622),down=smoothAt(t,.49,.892)
  const jump=t>0?max(0,.235-4.905*(t-.29)**2):0
  this.load=damp(this.load,aiming||shooting&&t<.34?1:0,14,dt)
  const beat=(this.clock*1.529)%1,dribble=1-4*(beat-.5)**2
  man.shotPose(this.clock,this.load,rise*(1-lower),smoothAt(t,.158,.224)*(1-down),down,dribble*(1-this.load))
  man.mesh.position.y+=jump
  const right=man.handR.getWorldPosition(v3)
  const ground=parkLocal(right.x,right.z),carry=clamp(this.load+rise)
  if(this.phase==='release'&&t>=.168){
   const launch={
    x:ground.x-COURT.x+sin(p.h-angle)*.067,
    z:ground.z-hoopZ-cos(p.h-angle)*.067,
    y:right.y-this.floor+.14
   }
   this.ballState=fire(launch,this.error)
   this.phase='flight'
   this.g.audio.burst(1830,.104,.066)
  }
  if(this.phase==='flight'){
   const b=advanceShot(this.ballState,dt,this.hitSound)
   aim(this.ball.position,b.x,b.y+this.floor,b.z)
   this.ball.rotation.x=b.age*12.2
   this.ball.rotation.y=-p.h
   if(!this.valid&&b.floor&&this.show.dataset.state!=='miss'){
    this.show.dataset.state='miss'
    label('basketReply',b.rim?'弹框而出':this.error<0?'再多蓄一点力':'下次早一点松手')
    $('shotPips').children[this.j].className='out'
   }
   if(b.age>3.62||b.bounces>0&&b.age>2.25){
    this.made.push(this.valid)
    if(this.j===SHOTS.length-1)this.finish()
    else this.go(this.j+1)
   }
  }else{
   const h=right.y-this.floor
   const y=mix(BALL+max(.05,h-.147-BALL)*dribble,h-.131+.271*rise,carry)
   aim(this.ball.position,ground.x-COURT.x+sin(p.h-angle)*.068,this.floor+y,ground.z-hoopZ-cos(p.h-angle)*.068)
   this.ball.rotation.y=-p.h;this.ball.rotation.x=beat*TAU
   if(this.lastBounce>=0&&beat<this.lastBounce&&this.load<.12&&this.phase!=='ending')this.effect('floor',1.34)
   this.lastBounce=beat
  }
  const pos=this.ball.position,d=max(0,pos.y-this.floor)
  this.shadow.position.set(pos.x,g.geo.height(pos.x,pos.z)+COURT.level+.019,pos.z)
  this.shadow.scale.setScalar(.61+min(1.74,d*.154))
  this.shadow.visible=d<4.5&&hypot(pos.x-north.x,pos.z-north.z)<9
  this.view(dt,shooting,t)
  env.update(dt,p,0);env.guide.visible=false
  g.audio.update(g,input,dt)
  env.draw()
 }
 view(dt,shooting,t){
  const cam=this.g.env.camera,s=this.stage,r=this.goal.d
  const u=s.x/r,v=s.z/r
  const f=shooting?smoothAt(t,.25,1.23):0
  const aspect=cam.aspect,portrait=clamp((1.04-aspect)*1.72)
  const trail=3.28+portrait*.64+.304*(r-4)-f*1.54
  const side=mix(1.07-portrait*.424,1.88-portrait*.835,f)
  aim(cam.position,s.x+trail*u+side*v,this.floor+2.12+.636*f+portrait*.13,s.z+trail*v-side*u)
  const c=(1-f)*.29
  aim(v3,s.x*c+side*.535*(1-f)*v,this.floor+1.847+.553*f+.138*portrait+sin(f*PI)*.333,s.z*c-side*.535*(1-f)*u)
  cam.up.set(0,1,0);cam.lookAt(v3)
  cam.fov=49+.26*(r-4)+portrait*9.63-10.8*f
  cam.near=.064;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
}

