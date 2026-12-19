import * as T from 'three'
import {cos,sin,max,round,mod,clamp,wrap,asDist} from './math.js'
import {clockText} from './album.js'
import {Coach} from './busModel.js'
import {BusProgress,curbside,busRoute,nearStop,transfer} from './service503.js'
import {$,btn,icon,key,esc} from './icons.js'

const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
const seats=[
 ['前排',.259,1.884,-2.504,.012,-.018,74],
 ['右窗',.834,2.102,1.854,1.553,.011,66],
 ['左窗',-.832,2.135,1.838,-1.731,.132,66],
 ['车外',0,0,0,-.351,.214,50],
 ['后排',.031,2.122,3.278,.003,-.136,76]
]
const atEye=new T.Vector3(),angles=new T.Euler(0,0,0,'YXZ'),gaze=new T.Quaternion()
const control=(v,name,svg,k,cls='')=>btn('onBus',name+(k?key(k):''),svg,cls,v,name+(k?' ('+k+')':''))
const forward=()=>window.innerHeight>window.innerWidth*1.22
const renderTools=()=>[
 control('map','选站','route','M'),
 control('camera','视角','eye','V'),
 control('boostMode','倍速','fast','X'),
 control('photo','拍照','photo','P'),
 control('car','下车','walk','E','offBus')
].join('')
export class BusJourney{
 constructor(game){
  this.g=game;this.view=0;this.menu=false;this.rate=1
  this.stop=null
  $('busTools').innerHTML=renderTools()
  for(const b of $('busTools').children){
   const label=b.childNodes[1]
   const span=document.createElement('span')
   label.replaceWith(span);span.textContent=label.textContent
  }
  this.labels=Array.from($('busTools').querySelectorAll('span'))
  this.drawPaper()
 }
 nearby(){
  const g=this.g
  if(g.p.mode!=='walk'||g.restricted||g.hoops.available())return null
  return g.world.stops.nearby(g.p,28)||nearStop(g.p,21)
 }
 select(q){
  const g=this.g
  if(!q||g.restricted)return
  if(g.page!=='map')g.open('map')
  const ui=g.ui
  ui.tab=6;ui.busCode=q.code;$('search').value='';ui.places(false);ui.choose(q)
  const row=$('results').querySelector('.selected')
  if(row){
   const list=$('results'),h=row.getBoundingClientRect(),a=list.getBoundingClientRect()
   if(list.scrollWidth>list.clientWidth+4)list.scrollLeft+=h.left-a.left-16
   else list.scrollTop+=h.top-a.top-57
  }
 }
 board(station,dir){
  const g=this.g
  if(!station||g.restricted)return
  const line=busRoute(g.geo,dir,station.code),index=line.stops.findIndex(q=>q.id===station.id)
  if(index<0||!line.stops[index+1]){g.ui.toast('这趟车不从该站发车');return}
  this.coach??=new Coach(g.env)
  this.coach.service(line.code)
  this.parked=g.motion.parked
  $('riding').style.setProperty('--transit',line.code===2?'#ffc592':'#a2edbc')
  g.ui.busCode=line.code
  g.navigation.clear()
  g.remember(station)
  this.run=new BusProgress(line,index)
  this.paused=false;this.menu=false;this.rate=1;this.stop=null;this.signTimer=0
  this.setView(0)
  this.place()
  g.open('bus')
  g.audio.quiet(false);$('routePaper').hidden=true
  this.mark();this.arrivalBell();this.update(.001,{})
  g.last=g.lastAction=performance.now()
 }
 place(){
  const g=this.g,run=this.run
  g.motion.locate(run.pose,'car',true)
  g.motion.car.root.visible=false;g.motion.car.cockpit.g.visible=false
  g.motion.walker.root.visible=false
  g.navigation.guides.hide()
  this.coach.lastH=run.pose.h;this.coach.sway=this.coach.roll=0
  Object.assign(g.p,run.pose,{mode:'car',transit:true,beam:true,speed:0,standing:true})
  this.rideExit=0
  this.g.traffic.update(g.p,0,0)
  this.stop=null;this.g.visit()
 }
 transfer(){
  const r=this.run
  if(!this.menu||!r||!r.wait&&r.next)return
  const link=transfer(r.current)
  if(!link)return
  this.alight()
  this.select(link)
 }
 alight(){
  if(!this.run)return
  const g=this.g,r=this.run,name=r.wait>0||!r.next?r.current.name:g.location().name
  const q=this.safeFoot(),parked=this.parked
  g.open(null)
  g.travel({...q,name},'walk',true)
  if(parked){
   g.motion.parked=parked;g.warm();g.save()
  }
 }
 safeFoot(){
  const r=this.run
  return {...curbside(this.g.geo,r.pose,r.wait?r.current.width:undefined),mode:'walk'}
 }
 end(){
  this.coach.root.visible=false;this.parked=null
  delete this.g.p.transit;delete this.g.p.standing
  this.run=null;this.menu=false;this.stop=null;this.g.audio.quiet(true)
  $('routePaper').hidden=true;this.g.motion.camera.mode=0
 }
 setView(id){
  this.view=id
  this.yaw=seats[id][4];this.pitch=seats[id][5];this.zoom=1
  // At the paired stop frame the two opposite facades, even on portrait displays.
  const r=this.run
  if(r?.current.link==='leather'&&r.u-r.current.offset<46){
   const north=r.line.north,portrait=forward()
   if(id===1&&!north){this.yaw=1.346;this.pitch=.185}
   if(id===2&&!north){this.yaw=portrait?-2.005:-1.679;this.pitch=.056}
   if(id===1&&north){this.yaw=portrait?1.077:1.134;this.pitch=.048}
   if(id===2&&north&&portrait){this.yaw=-1.723;this.pitch=.182}
  }
  this.labels[1].textContent=seats[id][0]
 }
 orbit(dx,dy){
  if(this.menu)return
  if(this.view===3){
   this.yaw=wrap(this.yaw-dx*.0058)
   this.pitch=clamp(this.pitch+dy*.0055,.005,1.39)
  }else{
   this.yaw=wrap(this.yaw+dx*.0058)
   this.pitch=clamp(this.pitch-dy*.0047,-1.34,1.28)
  }
 }
 wheel(delta){
  if(!this.menu)this.zoom=clamp(this.zoom*Math.exp(delta*.00085),.56,1.23)
 }
 look(dt,input){
  const {env,motion}=this.g,cam=env.camera,r=this.run,root=this.coach.root
  const back=this.view===3,t=r.elapsed,amp=clamp(r.v*.119)
  if(!this.menu){
   const small=dt*273
   if(input.rx||input.ry||input.lr||input.gas)this.orbit(((input.rx||0)+(input.lr||0))*small*(back?-1:1),((input.ry||0)-(input.gas||0))*small*(back?-1:1))
  }
  let [,x,y,z,,,fov]=seats[this.view]
  if(back){
   const a=this.pitch,b=this.yaw
   let arm=(forward()?18.7:14.66)*this.zoom
   const c=cos(a),s=sin(a)
   for(let d=5;d<arm;d+=1.25){
    const u=r.pose.x-d*sin(r.pose.h+b)*c,v=r.pose.z+d*cos(r.pose.h+b)*c
    if(this.g.geo.solid(u,v,.571)?.h>1.42+s*d){arm=max(6.45,d-.81);break}
   }
   atEye.set(-sin(b)*arm*c,1.428+s*arm,cos(b)*arm*c).applyQuaternion(root.quaternion)
   cam.position.copy(root.position).add(atEye)
   atEye.set(0,1.428,0).add(root.position)
   cam.lookAt(atEye);cam.near=.247
   if(forward())fov=68
  }else{
   if(!this.view&&forward()){x=.209;y=1.934;z=-2.193;fov=85}
   const breath=.004*sin(t*2.73)+amp*.0037*sin(t*13.4)
   atEye.set(x+this.coach.sway*.43,y+breath,z).applyQuaternion(root.quaternion)
   cam.position.copy(root.position).add(atEye)
   angles.set(this.pitch+breath*.14,-this.yaw,-this.coach.sway*.59)
   cam.quaternion.copy(root.quaternion).multiply(gaze.setFromEuler(angles))
   cam.near=.049
   fov=clamp((fov+(forward()?11:0))*this.zoom,39,98)
  }
  cam.fov=fov;cam.updateProjectionMatrix()
  motion.camera.yaw=wrap(r.pose.h+this.yaw)
  motion.camera.mode=back?0:2
 }
 drawPaper(){
  $('busSpeed').textContent='0'
  $('busTime').textContent='--:--'
 }
 showSheet(setOpen){
  this.menu=setOpen
  document.body.classList.remove('clean')
  $('routePaper').hidden=!this.menu
  this.g.audio.quiet(this.menu||this.paused)
  if(!this.menu)return
  $('notification').classList.remove('show')
  const r=this.run,line=r.line,has=r.wait>0||!r.next
  this.g.controls.clear()
  $('paperNote').textContent=line.code===2?'市区线　/　沿途可换乘 503 路':'辛集段　/　按试运行站序模拟'
  $('paperLabel').textContent=line.code+' 路  ·  '+line.heading
  const list=$('paperList')
  list.innerHTML=line.stops.map((s,i)=>{
   const past=i<r.index||i===r.index&&!has,here=i===r.index&&has
   const distance=past?'已过站':here?'本站':asDist(s.offset-r.u)
   const cls=here?'onStop':past?'pastStop':this.stop===i?'pickedStop':''
   const link=transfer(s)
   const jump=here&&link?btn('switchAtStop','换 '+link.code+' 路','','','', '下车换乘 '+link.code+' 路'):''
   const sub=past?'':here?jump+btn('onBus','下车','walk','leaveRoute','car'):btn('changeStop',this.stop===i?'取消':'到站下','',this.stop===i?'reserved':'',i)+btn('jumpStop','跳到此站','fast','',i)
   return `<div class="lineStop ${cls}"><i></i><div><b>${esc(s.name)}</b><small>${distance}${link&&!here&&!past?'　换乘 '+link.code+' 路':''}</small></div>${sub}</div>`
  }).join('')
  const first=list.children[r.index]
  list.scrollTop=max(0,first.offsetTop-list.offsetTop-23)
 }
 change(i,jump=false){
  const r=this.run
  if(!this.menu||!Number.isInteger(i)||i<r.index+1||i>=r.line.stops.length)return
  if(jump){
   r.arrive(i,true)
   this.place()
   this.paused=false;this.arrivalBell()
  }else{
   this.stop=this.stop===i?null:i
   this.paused=false
  }
  this.showSheet(false);this.mark()
  if(jump)this.g.save()
 }
 act(v){
  const g=this.g,r=this.run
  if(!r)return
  if(v==='escape'&&document.body.classList.contains('clean')){document.body.classList.remove('clean');return}
  if(['escape','map'].includes(v)){this.showSheet(!this.menu);return}
  if(v==='end'){this.alight();return}
  if(v==='car'){
   if(r.wait>0||!r.next)this.alight()
   else{
    if(this.menu)this.showSheet(false)
    this.stop=this.stop==null?r.index+1:null
    this.paused=false;this.mark()
   }
   return
  }
  if(this.menu)return
  if(v==='camera')this.setView((this.view+1)%seats.length)
  if(v==='reset')this.setView(this.view)
  if(v==='boostMode'){this.rate=this.rate===4?1:this.rate*2;this.paused=false}
  if(v==='pause'||v==='shutter'||v==='confirm'){
   this.paused=!this.paused;g.audio.quiet(this.paused)
  }
  if(v==='radio')g.audio.channel()
  if(v==='time')g.period()
  if(v==='weather')g.weather()
  if(v==='photo')g.album.shoot()
  if(v==='shotSave')g.album.save(g.profile.album[0])
  if(v==='hud')document.body.classList.toggle('clean')
  this.mark()
 }
 arrivalBell(){
  const a=this.g.audio
  a.note(659,.461,.082);a.note(494,.761,.085,'sine',494,.135)
  a.burst(945,.709,.18,.245)
  a.burst(216,.18,.31,.036)
 }
 closingBell(){
  const a=this.g.audio
  a.note(936,.156,.049);a.note(936,.156,.042,'sine',936,.209)
  a.burst(744,.61,.153,.234);a.burst(262,.112,.272,.623)
 }
 mark(){
  const r=this.run,at=!!r.wait||!r.next,line=r.line,focus=at?r.current:r.next
  const state=this.paused?'暂停':!r.next?'本段终点':at?'本站':r.waitLight?'等灯 · 下一站':'下一站'
  const extra=!r.next?'请选择下车':at?'开门停靠 · '+Math.ceil(r.wait/this.rate)+' 秒':asDist(r.remaining)
  set('busNumber',String(line.code))
  set('busHeading',line.heading)
  set('busStation',focus.name)
  set('busState',state)
  set('busDistance',this.paused?'继续乘车':extra)
  set('busTime',clockText(this.g.env.hour))
  set('busSpeed',round(r.v*3.6)+'')
  set('busCount',(r.index+(at?1:2))+' / '+line.stops.length)
  const progress=at?1:clamp((r.u-r.current.offset)/(r.next.offset-r.current.offset))
  $('busFill').style.transform='scaleX('+progress+')'
  $('busProgress').classList.toggle('idle',at)
  $('busPause').setAttribute('aria-label',this.paused?'继续乘车':'暂停乘车')
  $('busPause').title=this.paused?'继续乘车 (空格)':'暂停乘车 (空格)'
  if(this.nowPaused!==this.paused){$('busPause').innerHTML=icon(this.paused?'play':'pause');this.nowPaused=this.paused}
  this.labels[2].textContent=this.rate+'×'
  this.labels[4].textContent=this.stop!=null?'取消下车':at?'下车':'下站下车'
  $('busTools').lastElementChild.classList.toggle('selected',this.stop!=null)
  const change=at&&transfer(focus)
  const notice=this.stop!=null?'将在「'+line.stops[this.stop].name+'」下车':change?(forward()?'点选站':'按 M')+' 换乘 '+change.code+' 路':this.paused?forward()?'已暂停 · 拖动看景':'已暂停 · 拖动看景，按 P 拍照':r.elapsed<9?forward()?'拖动看景，点下方视角换座':'拖动看景 · V 换座 · M 选站':''
  $('rideNotice').hidden=!notice
  set('rideNotice',notice)
 }
 update(dt,input){
  const g=this.g,{env,traffic,p,world}=g,r=this.run
  if(this.menu){if(g.dirty){this.look(0,{});env.draw()}return}
  const span=this.paused?0:dt*this.rate
  if(span){
   const steps=Math.ceil(span/.034),step=span/steps
   for(let j=0;j<steps;j++){
    const was=r.wait
    if(r.advance(step,world.signalPhase(),traffic.cars)){
     this.arrivalBell()
     if(this.stop===r.index)this.rideExit=1.345
    }else if(was>1.41&&r.wait<=1.41)this.closingBell()
    if(this.rideExit>0&&(this.rideExit-=step)<=0){this.alight();return}
    Object.assign(p,r.pose,{speed:r.v,rpm:clamp(r.v*.04),braking:r.a<-.4,standing:!!r.wait||r.waitLight})
   }
   g.time+=span
   if(g.profile.autoTime&&r.v>.2)env.hour=mod(env.hour+span/246,24)
   world.update(p,0)
   traffic.update(p,span,0,r)
   if((g.townTime-=span)<=0){g.visit();g.townTime=.34}
   g.audio.update(g,{},span)
   if((g.autoSave-=dt)<0)g.save()
  }
  this.coach.update(r,span,this.view!==3)
  this.look(dt,input)
  env.update(span,p,0)
  if((this.signTimer-=dt)<0){this.signTimer=.083;this.mark()}
  env.draw()
 }
}
