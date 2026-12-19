import {nearArcade,nearScreen} from './mallWalk.js'
import {byId} from './places.js'
import {nearBoxOffice} from './pictureHouse.js'
import {clamp,abs,max,min} from './math.js'
const COMMAND={
 Escape:'escape',Space:'shutter',Enter:'confirm',KeyJ:'tasks',KeyM:'map',KeyP:'photo',KeyV:'camera',KeyB:'bike',KeyF:'fly',KeyE:'car',KeyL:'light',KeyH:'horn',KeyR:'reset',KeyN:'radio',KeyG:'auto',KeyX:'boostMode',KeyT:'time',KeyY:'weather',KeyO:'album',KeyU:'hud',KeyK:'pause',KeyI:'help',Digit1:'freeview',Digit2:'garage',Digit3:'craft',Digit4:'rides',Digit5:'buddy',Digit6:'pear',KeyZ:'shotSave'
}
const MOTION=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyC','ControlLeft','ControlRight','KeyQ','KeyZ']
export class Controls{
 constructor(game){
  this.game=game;this.keys=new Set();this.padButtons=[];this.drag=new Map();this.hold=new Map()
  const canvas=game.env.renderer.domElement
  const wake=()=>{
   const now=performance.now()
   if(game.lastAction&&now-game.lastAction>19000)game.last=now-16
   game.lastAction=now
  }
  const unlock=()=>{if(!game.graphicsPaused&&!game.crash){wake();game.audio.unlock()}}
  window.addEventListener('focus',wake)
  document.addEventListener('wheel',wake,{passive:true,capture:true})
  window.addEventListener('keyup',e=>{this.keys.delete(e.code)})
  window.addEventListener('keydown',e=>{
   if(game.graphicsPaused||game.crash||game.saves?.open)return
   unlock()
   if(e.metaKey||e.altKey||e.ctrlKey&&e.code!=='ControlLeft'&&e.code!=='ControlRight'&&!this.keys.has('ControlLeft')&&!this.keys.has('ControlRight'))return
   const field=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
   if(field&&e.code!=='Escape'){
    if(e.code==='Enter'&&e.target.id==='search')game.ui.chooseFirst()
    return
   }
   if(game.page==='craft'){
    if(e.code==='Tab'||(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)))return
    if(!e.repeat&&!e.isComposing&&game.craft.key(e.code))e.preventDefault()
    return
   }
   if(game.page==='sky'&&game.sky.finder?.film&&e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return
   if(game.page==='sky'&&game.sky.finder&&['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(e.code)){
    e.preventDefault()
    if(!e.repeat)game.sky.act(e.code==='Space'?(game.sky.finder.film?'toggle':'capture'):e.code==='ArrowLeft'||e.code==='KeyA'?'prev':'next')
    return
   }
   const cmd=COMMAND[e.code]
   if(!cmd&&!MOTION.includes(e.code))return
   if(e.code==='Enter'&&(e.target.tagName==='BUTTON'||e.target.getAttribute('role')==='slider'))return
   e.preventDefault()
   if(e.repeat||this.keys.has(e.code)||e.isComposing)return
   this.keys.add(e.code)
   if(cmd&&!(cmd==='shutter'&&game.page!=='photo'&&game.page!=='bus'&&game.page!=='pear'))this.run(cmd)
  })
  document.addEventListener('pointerdown',unlock,{capture:true})
  window.addEventListener('blur',()=>{this.clear();if(!game.page&&game.restricted)game.open('pause');game.audio.quiet(true);game.save()})
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){game.sky?.finder?.pause?.();this.clear();game.save();game.audio.quiet(true);game.suspended=true}
   else if(!game.graphicsPaused&&!game.crash&&game.loaded){game.last=performance.now();game.suspended=false}
  })
  window.addEventListener('pagehide',()=>game.save())
  document.addEventListener('contextmenu',e=>{if(e.target===canvas||e.target.closest('#touch'))e.preventDefault()})
  canvas.addEventListener('pointerdown',e=>{
   canvas.setPointerCapture(e.pointerId);this.drag.set(e.pointerId,{x:e.clientX,y:e.clientY})
   game.motion.camera.dragging=true
  })
  const aim=()=>game.page==='bus'?game.bus:game.page==='photo'?game.album:game.page==='sky'?game.sky:game.motion.camera
  const gap=()=>{const a=[...this.drag.values()];return Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y)}
  canvas.addEventListener('pointermove',e=>{
   const last=this.drag.get(e.pointerId)
   if(!last)return
   const dx=e.clientX-last.x,dy=e.clientY-last.y,old=this.drag.size===2?gap():null
   this.drag.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(old)aim().wheel((old-gap())*4.59)
   else aim().orbit(dx,dy,e.buttons===2||e.shiftKey)
   game.dirty=true
  })
  const end=e=>{this.drag.delete(e.pointerId);game.motion.camera.dragging=this.drag.size>0}
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
  canvas.addEventListener('wheel',e=>{
   e.preventDefault();aim().wheel(e.deltaY);game.dirty=true
  },{passive:false})
  for(const el of document.querySelectorAll('[data-hold]')){
   const code=el.dataset.hold
   const wheel=el.closest('.touchLeft')
   const adjust=e=>{
    const state=this.hold.get(e.pointerId)
    if(!state||state.el!==el||!wheel)return
    const {x,y,dir,scale}=state
    const dx=(e.clientX-x)/scale,dy=(y-e.clientY)/(scale*1.17)
    if(!state.slide&&Math.hypot(dx,dy)<.165)return
    state.slide=true
    const fine=q=>Math.sign(q)*clamp((abs(q)-.105)/.895)**1.27
    const foot=this.game.p.mode==='walk'
    state.axis=fine(dir*(foot?max(0,1-abs(dy)*1.57):1)+dx)
    state.gas=foot?fine(dy):0
    this.indicate()
   }
   el.onpointermove=adjust
   el.onpointerdown=e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId)
    const state={el,code,gas:0}
    if(wheel){
     const dir=code==='KeyA'?-1:1
     Object.assign(state,{axis:dir,dir,x:e.clientX,y:e.clientY,scale:wheel.getBoundingClientRect().width*.285})
    }
    this.hold.set(e.pointerId,state)
    el.classList.add('held')
    if(wheel)this.indicate()
   }
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
    if(!this.hold.delete(e.pointerId))return
    if(!Array.from(this.hold.values()).some(s=>s.el===el))el.classList.remove('held')
    if(wheel)this.indicate()
   }
  }
 }
 indicate(){
  const wheel=document.querySelector('.touchLeft')
  if(!wheel)return
  const axes=Array.from(this.hold.values()).filter(t=>t.axis!=null)
  const v=clamp(axes.reduce((a,s)=>a+s.axis,0),-1,1)
  wheel.style.setProperty('--turn',((1+v)*50)+'%')
  wheel.classList.toggle('active',!!axes.length)
 }
 clear(){
  this.keys.clear();this.drag.clear()
  this.game.motion.camera.dragging=false
  for(const {el} of this.hold.values())el.classList.remove('held')
  this.hold.clear();this.indicate()
 }
 run(cmd){
  const game=this.game,page=game.page
  if(game.saves?.open){if(cmd==='escape')game.saves.requestClose?.();return}
  if(page==='bus'){game.bus.act(cmd);return}
  if(cmd==='escape'){
   if(page)game.back()
   else if(document.body.classList.contains('clean'))document.body.classList.remove('clean')
   else game.open('pause')
   return
  }
  if(page==='pear'){
   if(cmd==='confirm'||cmd==='shutter')game.pear.grip()
   if(cmd==='camera')game.pear.rotate()
   return
  }
  if(page==='craft')return
  if(cmd==='hud'){
   if(!page||page==='photo'||page==='sky')document.body.classList.toggle('clean')
   return
  }
  if(page==='hoops'){
   if(cmd==='confirm'&&game.hoops.phase==='ending')game.hoops.again()
   if(cmd==='time')game.period()
   if(cmd==='weather')game.weather()
   if(cmd==='map')game.open('map')
   return
  }
  if(page==='sky'){
   if(game.sky.finder){
    const a=({time:'time',weather:'weather',photo:'capture',confirm:game.sky.finder.film?'toggle':'capture',map:'back',reset:'reset',shotSave:'download',camera:'next',pause:'back'})[cmd]
    if(a)game.sky.act(a)
    return
   }
   const op=({map:'back',confirm:'travel',fly:'fly',reset:'reset',camera:'tilt',light:'labels',auto:'compare'})[cmd]
   if(op)game.sky.act(op)
   return
  }
  if(page==='photo'){
   if(['photo','pause'].includes(cmd))game.open(null)
   if(cmd==='shutter'||cmd==='confirm')game.album.shoot()
   if(cmd==='shotSave')game.album.save(game.profile.album[0])
   if(cmd==='camera'){game.album.filter();game.ui.photo()}
   return
  }
  if(['map','tasks','rides','album','help','pause','garage','photo'].includes(cmd)){
   if(game.rides.locked&&cmd==='garage')return
   if(page==='rides'&&cmd==='tasks'&&game.active?.type==='ride'){game.open(null);return}
   game.open(cmd===page?null:cmd);return
  }
  if(page==='rides'&&cmd==='confirm'){if(game.active?.type==='ride')game.open(null);else game.ui.action('rideStart',game.ui.rideIndex);return}
  if(page==='letter'&&cmd==='confirm'){game.open(null);return}
  if(page==='result'&&cmd==='confirm'){game.open(null);return}
  if(page)return
  if(game.rides.locked)return
  if(game.motion.access.active&&['camera','buddy','auto','boostMode','confirm','horn'].includes(cmd))game.motion.access.finish()
  if(cmd==='buddy')game.buddy.toggle()
  else if(cmd==='horn'&&game.buddy.available){game.buddy.recall();return}
  else if(cmd==='boostMode'&&game.buddy.available){game.buddy.toss();return}
  if(cmd==='camera')game.motion.camera.switch()
  if(cmd==='light'){game.motion.headlights=!game.motion.headlights;game.ui.toast('车灯已'+(game.motion.headlights?'打开':'关闭'))}
  if(cmd==='car')game.motion.access.trigger()
  if(cmd==='fly'||cmd==='bike')game.motion.change(cmd)
  if(cmd==='reset')game.motion.rescue()
  if(cmd==='craft')game.craft.open()
  if(cmd==='pear')game.pear.begin()
  if(cmd==='confirm'&&game.street.active)game.street.toggle()
  else if(cmd==='confirm'&&nearArcade(game))game.pear.begin()
  else if(cmd==='confirm'&&nearScreen(game))game.sky.begin(byId.mall,'film')
  else if(cmd==='confirm'&&nearBoxOffice(game))game.sky.begin(byId.beiguo,'film')
  else if(cmd==='confirm'&&game.craft.hint())game.craft.interact()
  else if(cmd==='confirm'&&game.hoops.available())game.hoops.begin()
  else if(cmd==='confirm')game.bus.select(game.bus.nearby())
  if(cmd==='radio')game.audio.channel()
  if(cmd==='horn'){game.audio.horn();game.traffic.signal(game.p)}
  if(cmd==='auto')game.navigation.toggle()
  if(cmd==='boostMode'&&game.navigation.auto){
   game.fastCruise=!game.fastCruise;game.ui.toast('领航速度  ·  '+(game.fastCruise?'快速':'标准'))
  }
  if(cmd==='time')game.period()
  if(cmd==='weather')game.weather()
 }
 poll(){
  const key=k=>Number(this.keys.has(k))
  let boostPedal=false,reverse=max(key('KeyS'),key('ArrowDown'))
  const x={gas:max(key('KeyW'),key('ArrowUp'))-reverse,
   lr:max(key('KeyD'),key('ArrowRight'))-max(key('KeyA'),key('ArrowLeft')),
   rx:0,ry:0,stop:this.game.page==='photo'?key('KeyR'):key('Space'),down:key('ControlLeft')||key('ControlRight')||key('KeyQ'),
   fast:key('ShiftLeft')||key('ShiftRight'),back:key('KeyC')}
  for(const s of this.hold.values()){
   if(s.axis!=null){x.lr+=s.axis;x.gas+=s.gas}
   else if(s.code==='KeyW')x.gas++
   else if(s.code==='KeyS'){x.gas--;reverse=1}
   else if(s.code==='ShiftLeft'){x.fast=1;boostPedal=true}
   else if(s.code==='Space')x.stop=1
   else if(s.code==='KeyQ')x.down=1
  }
  x.lr=clamp(x.lr,-1,1);x.gas=clamp(x.gas,-1,1)
  let pad
  try{pad=navigator.getGamepads?.()[0]}catch{}
  if(pad?.connected){
   const axis=i=>{const v=pad.axes[i]||0;return abs(v)<.15?0:Math.sign(v)*(abs(v)-.15)/.85}
   const press=i=>pad.buttons[i]?.pressed
   const gas=pad.buttons[7]?.value||0,brk=pad.buttons[6]?.value||0
   x.gas=x.gas||gas-brk;x.lr=x.lr||axis(0)
   if(this.game.motion.p.mode==='walk')x.gas=x.gas||-axis(1)
   x.rx=axis(2);x.ry=axis(3)
   x.fast=x.fast||Number(press(0));x.stop=x.stop||Number(press(2));x.down=x.down||Number(press(4));x.back=x.back||Number(press(11))
   for(const [i,cmd] of [[1,'escape'],[3,'car'],[5,'camera'],[8,'map'],[9,'pause'],[12,'radio'],[13,'auto'],[14,'bike'],[15,'fly']]){
    if(press(i)&&!this.padButtons[i]){this.game.audio.unlock();this.run(cmd)}
    this.padButtons[i]=press(i)
   }
  }
  // Only the on-screen bolt supplies throttle. Keep explicit walking
  // directions and let the street tour and glider set their own pace.
  const {p,page,street}=this.game
  if(boostPedal&&!page&&!street?.active&&p.mode!=='fly'){
   const walking=p.mode==='walk'&&!p.skating
   const braking=x.stop&&(p.mode==='car'||p.skating)
   if(!walking&&(braking||reverse||x.gas<0)){
    x.fast=0
    if(reverse)x.gas=-1
   }else if(!x.gas&&!reverse&&!(walking&&x.lr))x.gas=1
  }
  return x
 }
}
