import * as T from 'three'
import {icon,$,key} from './icons.js'
import {hypot,max,min,clamp,mix,damp,PI} from './math.js'
import {arcadeArrival,arcadePoint,mallLanding,nearArcade} from './mallWalk.js'
import {getMachine} from './pearMachine.js'
import {CASE,PEARS,grab,aimAt,tickCabinet,newCabinet,resetToys,clawCenter,nearestPear,loadPears,isSteady,hasPear,wonCount} from './grabber.js'

const put=(id,s)=>{const a=$(id);if(a.textContent!==s)a.textContent=s}
const color=v=>'#'+v.toString(16).padStart(6,'0')
export function collection(data){
 return PEARS.map((p,i)=>{
  const got=hasPear(data,i),worn=data.item===i
  const title=(worn?'取下':got?'挂在车内 · ':'未夹到 · ')+p.name
  return `<button class="pearToken" data-act="pearSelect" data-val="${i}" aria-label="${title}" aria-pressed="${worn}" title="${title}" ${got?'':'disabled'} style="--fruit:${color(p.color)}"><i><em></em></i><b>${p.name}</b></button>`
 }).join('')
}
const stages={brake:'停稳',lower:'下爪',grip:'收紧',lift:'提起',travel:'送到出口',release:'松爪',fall:'出货',empty:'再试一次'}
function drawRadar(c,q,good){
 const {width:w,height:h}=c.canvas,k=w/CASE.w
 c.save();c.clearRect(0,0,w,h)
 const x0=w*.5,y0=h*.5
 c.translate(x0,y0);c.scale(k,k)
 c.lineWidth=.005;c.strokeStyle='#fff2';c.beginPath()
 for(let j=-3;j<=3;j++){c.moveTo(j*.2,-.6);c.lineTo(j*.2,.6)}
 for(let j=-2;j<=2;j++){c.moveTo(-.8,j*.2);c.lineTo(.8,j*.2)}
 c.stroke()
 c.beginPath();c.roundRect(-.755,.146,.452,.408,.083);c.fillStyle='#070d23';c.fill()
 c.setLineDash([.023,.033]);c.strokeStyle='#b1baf158';c.lineWidth=.009;c.stroke();c.setLineDash([])
 c.save();c.scale(1/k,1/k);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#a6b2cb';c.font='bold 25px system-ui';c.fillText('出口',-.523*k,.342*k);c.restore()
 const circle=(x,z,r,col)=>{
  c.beginPath();c.arc(x,z,r,0,PI*2);c.fillStyle=col;c.fill()
 }
 for(const t of q.toys){
  if(t===q.held&&q.phase==='fall')continue
  const x=t===q.held?q.holdX:t.x,z=t===q.held?q.holdZ:t.z
  const fruit=PEARS[t.type]
  circle(x,z,.114,'#08091aa5')
  circle(x,z,.092,color(fruit.color))
  circle(x-.025,z-.028,.018,'#ffffffa9')
  c.fillStyle='#80e4a2';c.beginPath();c.ellipse(x+.025,z-.091,.043,.019,-.49,0,PI*2);c.fill()
 }
 if(q.aim&&hypot(q.x.pos-q.aim.x,q.z.pos-q.aim.z)>.033){
  const {x,z}=q.aim
  circle(x,z,.023,'white');c.strokeStyle='#fff8';c.lineWidth=.006
  c.beginPath();c.arc(x,z,.082,0,PI*2);c.stroke()
 }
 const {x,z}=clawCenter(q)
 c.translate(x,z);c.lineCap='round'
 c.strokeStyle=good?'#73ffc3':'#fff';c.lineWidth=.018;c.beginPath()
 c.arc(0,0,.14,0,PI*2);c.stroke()
 for(let j=0;j<4;j++){c.rotate(PI*.5);c.beginPath();c.moveTo(.089,0);c.lineTo(.18,0);c.stroke()}
 circle(0,0,.018,'#07183f')
 c.restore()
}
export class PearGame{
 constructor(g){
  this.g=g;this.active=false
  this.data=g.profile.pears=loadPears(g.profile.pears)
  this.target=new T.Vector3();this.eye=new T.Vector3()
  const r=this.root=$('pearGame')
  r.innerHTML=`
   <div class="pearView" id="pearView"></div>
   <div class="pearHeader"><button data-act="resume" aria-label="回到万达">${icon('chevronL')}<span>回到万达</span></button><div><small>万达广场　/　2F</small><strong>梨宝夹夹乐</strong></div></div>
   <div class="pearKit">
    <div><span>车内挂件</span><small id="pearCount"></small></div>
    <div class="pearGallery" id="pearCollection"></div>
    <p id="pearCurrent"></p>
   </div>
   <div class="pearDeck">
    <small><span>俯视瞄准</span>${icon('gps')}</small>
    <canvas id="pearRadar" width="462" height="342" aria-label="俯视瞄准盘，点按或拖动移动抓钩"></canvas>
    <span class="pearControl">${key('WASD')}<span>点按或拖动</span></span>
   </div>
   <div class="pearAdvice" aria-live="polite"><span id="pearCue"></span><small id="pearHint"></small></div>
   <div class="pearActions">
    <button data-act="pearLook" id="pearLook" title="切换视角">${icon('eye')}<span>视角</span>${key('V')}</button>
    <button data-act="pearGrip" id="pearGrip" data-quiet><b id="pearPress">下爪</b>${key('空格')}</button>
   </div>`
  this.ctx=$('pearRadar').getContext('2d')
  this.bind($('pearRadar'),true);this.bind($('pearView'),false)
  window.addEventListener('blur',()=>{this.finger=null})
 }
 bind(el,radar){
  const drag=e=>{
   if(!this.finger||this.finger.i!==e.pointerId||!this.active)return
   const f=this.finger,box=el.getBoundingClientRect()
   if(radar)aimAt(this.q,((e.clientX-box.x)/box.width-.5)*CASE.w,((e.clientY-box.y)/box.height-.5)*CASE.d)
   else{
    const norm=1.89/min(box.width,box.height*1.4)
    aimAt(this.q,f.x+(e.clientX-f.u)*norm,f.z+(e.clientY-f.v)*norm)
   }
   this.clearNote()
  }
  el.onpointerdown=e=>{
   if(!this.active||this.finger||e.button!==0||this.q.phase!=='aim')return
   e.preventDefault();el.setPointerCapture(e.pointerId)
   this.finger={i:e.pointerId,u:e.clientX,v:e.clientY,x:this.q.x.pos,z:this.q.z.pos}
   if(radar)drag(e)
  }
  el.onpointermove=drag
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(this.finger?.i===e.pointerId)this.finger=null}
 }
 begin(){
  const g=this.g,m=g.motion
  if(this.active)return
  if(g.restricted){g.ui.toast('完成当前行程后可以夹梨宝');return}
  if(m.access.active)m.access.finish()
  if(!nearArcade(g)){
   const car=m.parked
   g.travel({name:'万达广场 · 二楼游戏区',...arcadeArrival},'walk',true)
   if(car&&hypot(g.p.x-car.x,g.p.z-car.z)<295)m.parked=car
  }
  const {d}=mallLanding(g.p)
  this.picker=getMachine(g,d-arcadePoint.d)
  if(!this.picker){g.ui.toast('设备还在加载，请稍后再试');return}
  this.active=true
  const crowd=g.world.scenery.getObjectByName('万达广场 · 室内模拟')?.children||[]
  this.hidden=[g.env.guide,m.car.root,m.car.cockpit.g,m.walker.root,...crowd.filter(o=>o.isSkinnedMesh||o.material===g.env.mats.shadow)].map(o=>{
   const shown=o.visible;o.visible=false;return [o,shown]
  })
  this.q=newCabinet(this.data)
  if(!this.q.toys.length)resetToys(this.q)
  this.finger=null;this.down=false;this.high=false;this.lift=0;this.doneUntil=0
  g.open('pear',true)
  // Capture only the cabinet. The walker, navigation and traffic remain
  // paused in place until the visitor leaves the machine.
  this.renderKit()
  this.look();this.update(.016,{lr:0,gas:0})
  g.audio.chime('start')
 }
 renderKit(){
  $('pearCollection').innerHTML=collection(this.data)
  put('pearCount',wonCount(this.data)+' / '+PEARS.length)
  put('pearCurrent',this.data.item<0?'夹到后自动挂上':PEARS[this.data.item].name+'在车内 · 再点取下')
 }
 choose(i){
  if(!hasPear(this.data,i))return
  this.data.item=this.data.item===i?-1:i
  this.g.save();this.renderKit()
  if(this.g.page==='garage')this.g.ui.garage()
 }
 clearNote(){
  this.doneUntil=0;this.q.retry=null
 }
 grip(){
  if(!this.active||!grab(this.q))return
  this.clearNote();this.finger=null
 }
 look(){
  $('pearLook').setAttribute('aria-pressed',String(this.high))
 }
 rotate(){
  this.high=!this.high;this.look()
 }
 sound(event){
  const g=this.g,a=g.audio
  if(event==='prize'){
   this.doneUntil=this.q.clock+4.3
   this.renderKit();g.save();a.chime('win')
  }else if(event==='empty')a.chime('fail')
  else if(event==='lower'||event==='raise')a.note(event==='lower'?350:119,.681,.017,'triangle',event==='lower'?144:380)
  else if(event==='close'||event==='chute'){a.burst(641,.18,.137);a.burst(1652,.079,.126,.095)}
  else if(event==='slip'||event==='toss')a.note(284,.35,.065,'sine',72)
  else if(event==='go')a.chime('ok')
 }

 update(dt,input){
  if(!this.active)return
  const q=this.q,g=this.g,e=g.env,c=e.camera
  const down=input.stop||input.fast
  if(down&&!this.down)this.grip()
  this.down=down
  if(q.phase==='aim'&&(input.gas||input.lr))this.clearNote()
  tickCabinet(q,dt,input,event=>this.sound(event))
  const {item,distance}=nearestPear(q),settled=isSteady(q)
  const ready=q.phase==='aim',good=ready&&distance<.053&&settled
  const won=q.clock<this.doneUntil
  let text,hint
  if(won){
   text=PEARS[q.awarded].name+'到手了！'
   hint=wonCount(this.data)===PEARS.length?'六款集齐 · 车库可换挂件':'已挂上后视镜 · 在车库可换'
  }else if(!ready){
   text=stages[q.phase]||'下爪'
   hint=q.held?PEARS[q.held.type].name+' · '+(q.phase==='fall'?'接住啦':'抓紧了'):'第 '+q.data.rounds+' 次尝试'
  }else if(q.retry){
   text=q.slip?'滑走了':'再来一次'
   hint=q.retry.split('，')[1]
  }else if(good){
   text='已对准 · '+PEARS[item.type].name
   hint='现在下爪'
  }else if(!settled){
   text='等吊线停稳'
   hint='白圈对准梨宝中心'
  }else{
   text='移动抓钩'
   hint='在左下角瞄准盘点一只梨宝'
  }
  const mode=won?'won':good?'ready':ready?'aim':'busy'
  if(this.root.dataset.mode!==mode)this.root.dataset.mode=mode
  put('pearCue',text);put('pearHint',hint);put('pearPress',ready?'下爪':stages[q.phase])
  if($('pearGrip').disabled===ready)$('pearGrip').disabled=!ready
  drawRadar(this.ctx,q,good)
  this.picker.apply(q,true)
  this.lift=damp(this.lift,this.high?1:0,7,dt)
  const h=this.lift,r=this.picker.rig
  r.updateWorldMatrix(true,false)
  r.localToWorld(this.eye.set(0,mix(1.54,2.038,h),mix(2.55,1.946,h)))
  r.localToWorld(this.target.set(0,mix(1.354,1.068,h),0))
  c.position.copy(this.eye);c.lookAt(this.target)
  c.fov=clamp(2*Math.atan(max(.81,.938/c.aspect)/mix(2.04,1.71,h))*180/PI,37,111)
  c.near=.029;c.far=380;c.updateProjectionMatrix();c.updateMatrixWorld()
  e.update(dt,g.p);e.draw()
 }
 end(){
  if(!this.active)return
  this.active=false;this.finger=null
  this.picker.reset()
  for(const [o,v] of this.hidden)o.visible=v
  this.hidden=null;this.picker=null
  const g=this.g
  g.motion.camera.snap(g.p)
  g.save()
 }
}
