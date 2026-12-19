import {nearArcade,nearScreen,inMall} from './mallWalk.js'
import {inXY} from './xinyuSite.js'
import {nearBoxOffice} from './pictureHouse.js'
import {rideHUD} from './ridebook.js'
import * as T from 'three'
import {clamp,floor,round,ceil,min,max,abs,PI,TAU,sin,cos,wrap,dist,bearing,asTime,asDist} from './math.js'
import {icon,esc,key,btn,logo,$} from './icons.js'
import {inRetail} from './concourse.js'
import {Panel} from './panels.js'
import {MODE_NAME} from './motion.js'
import {Atlas} from './atlas.js'
import {CHANNELS} from './audio.js'
import {RINGS} from './places.js'
import {clockText,LOOKS} from './album.js'
const value=(id,v)=>{const el=$(id);v=String(v);if(el.textContent!==v)el.textContent=v}
const html=(id,v)=>{const el=$(id);if(el._old!==v){el.innerHTML=v;el._old=v}}
const set=(id,v)=>$(id).hidden=!v
const qs=(name,code,svg,action=svg)=>btn(action,code?key(code):'',svg,'tool','',name+(code?' ('+code+')':''))
const radio=s=>s.indexOf('关闭')>=0?'':s
function shortcuts(m,g){
 const shift=['car','bike'].includes(m)?['Shift',m==='car'?'加速':'助力']:['Shift',m==='fly'?'疾飞':'跑步']
 const base=[['WASD',({car:'驾驶',walk:'移动',bike:'骑行',fly:'飞行'})[m]],shift,['E',m==='car'?'下车':'上车','car'],[m==='fly'?'Q':'B',m==='fly'?'下降':m==='bike'?'下车':'骑行',m==='fly'?null:'bike'],['F',m==='fly'?'降落':'飞行','fly'],['V','视角','camera']]
 if(inXY(g.p))return [['WASD','移动'],['Shift','跑步'],['V','视角','camera'],['P','拍照','photo'],['R','回门口','reset'],['E','上车','car']]
 if(inMall(g.p))return [['WASD','移动'],['Shift','跑步'],['V','视角','camera'],['P','拍照','photo'],['R','回东门','reset'],['E','回车内','car']]
 if(inRetail(g.p))return [['WASD','移动'],['Shift','跑步'],['V','视角','camera'],['P','拍照','photo'],['R','回西门','reset'],['E','回车内','car']]
 if(m==='walk'&&g.buddy.outside&&!g.buddy.enabled)base.splice(4,1,['5','遛狗','buddy'])
 if(m==='fly')base[1]=['空格','上升']
 if(g.p.skating)return [['W','蹬冰'],['A D','压弯'],['Shift','冲刺'],['空格','刹停'],['V','视角','camera'],['J','路书','tasks']]
 if(g.navigation.auto)return [['G','接管驾驶','auto'],['X',g.fastCruise?'标准车速':'快速巡航','boostMode'],['V','视角','camera'],['N','电台','radio'],['M','大地图','map']]
 if(g.active?.type==='ride')return [['W A S D','驾驶'],['空格','停车'],['V','视角','camera'],['J','行程','tasks'],['M','大地图','map']]
 if(g.active?.type==='air')return [['A D','转弯'],['W S','变速'],['空格','爬升'],['Q','下降'],['Shift','加速']]
 if(g.restricted)return [['WASD','驾驶'],['Shift','加速'],['空格','手刹'],['R','脱困','reset'],['V','视角','camera'],['J','路书','tasks']]
 if(g.navigation.dest&&!g.navigation.needWalk&&m==='car')base.splice(2,2,['G','自动领航','auto'])
 if(g.target)base.splice(1,1,['P','拍照','photo'])
 return base
}
const flag=new T.Vector3()
export class UI extends Panel{
 constructor(game){
  super(game)
  this.atlas=new Atlas(game)
  this.mapTime=0;this.refreshIn=0;this.hintLife=0;this.prevMode=''
  $('emblem').innerHTML=logo
  $('hudTools').innerHTML=[qs('路书','J','tasks'),qs('相机','P','photo'),qs('暂停与设置','','pause')].join('')
  $('mbadge').innerHTML='<span>M</span>'
  $('chargeIcon').innerHTML=icon('bolt')
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
  document.addEventListener('click',e=>{
   const btn=e.target.closest('button[data-act]')
   if(!btn||btn.disabled)return
   if(btn.hasAttribute('data-quiet')===false&&game.page)game.audio.chime('select')
   const {act,val}=btn.dataset
   btn.blur()
   this.action(act,val,btn)
  })
  this.resize()
 }
 get touch(){return matchMedia('(pointer:coarse),(max-width:600px)').matches}
 ready(){this.hintLife=0;this.update(.1,true)}
 crash(err){
  $('boot').hidden=false;$('boot').classList.remove('leave')
  value('phase','游戏已暂停');value('problem',err.message+'。请重新加载，回到上次保存的位置。')
  $('restart').hidden=false
 }
 hideTip(prefix){
  const n=$('notification')
  if(n.textContent?.startsWith(prefix))n.classList.remove('show')
 }
 toast(msg,seconds=2.65){
  const n=$('notification')
  n.textContent=msg;n.classList.add('show')
  clearTimeout(this.hideMsg)
  this.hideMsg=setTimeout(()=>n.classList.remove('show'),seconds*1000)
 }
 flash(){$('flash').animate([{background:'#fff',opacity:.86},{background:'#fff',opacity:0}],{duration:220,fill:'none'})}
 resize(){
  this.mapTime=0;this.refreshIn=0
  if(this.game.page==='map')this.atlas.schedule()
 }
 update(dt,full=false){
  const g=this.game,{p,env,profile,navigation:n,active:m}=g
  if(this.prevBoarding!==g.motion.access.active){
   this.prevBoarding=g.motion.access.active
   $('gauge').hidden=this.prevBoarding
  }
  if(this.prevMode!==p.mode||this.prevSkating!==p.skating){
   this.prevSkating=p.skating;this.prevMode=p.mode;this.hintLife=0;full=true
   $('gauge').classList.toggle('other',p.mode!=='car')
   $('gauge').classList.toggle('onFoot',p.mode==='walk'&&!p.skating)
   value('touchSpace',p.skating?'刹停':p.mode==='car'?'手刹':p.mode==='fly'?'升高':'跳跃')
   set('touchQ',p.mode==='fly')
   document.body.dataset.mode=p.mode
  }
  if(abs(p.speed)>1)this.hintLife+=dt
  else if(this.hintLife>3)this.hintLife=max(0,this.hintLife-dt*3.3)
  if((this.mapTime-=dt)<=0||full){
   this.mapTime=.064
   if(!document.body.classList.contains('clean'))this.atlas.draw(true)
  }
  if((this.refreshIn-=dt)<=0||full){
   this.refreshIn=.127
   const area=g.local||g.location()
   value('location',area.name)
   value('district','河北 · 辛集'+(area.sub&&area.sub!=='辛集镇'&&area.sub!==area.name?'　/　'+area.sub:''))
   value('clock',clockText(env.hour))
   html('weathericon',icon(env.weather===0?env.night>.54?'moon':'sun':env.weather===1?'cloudy':env.season===3?'snow':'rain'))
   set('tipHoops',g.hoops.available())
   const invitation=g.craft.hint()
   set('tipCraft',!!invitation)
   if(invitation)value('craftInvite',invitation)
   const cinema=nearScreen(g),movie=cinema||nearBoxOffice(g)
   if(movie)value('filmInvite',cinema?'在万达看《归途》':'上五楼看《归途》')
   set('tipFilm',movie)
   const arcade=nearArcade(g)
   set('tipPear',arcade)
   const station=!arcade&&!movie&&!invitation&&g.bus?.nearby()
   set('tipBus',!!station)
   if(station)value('closeStop',station.code+' 路 · '+station.name)
   const dog=g.buddy
   set('dogPanel',dog.available)
   if(dog.available){
    const wins=profile.fetches>0?' · '+Number(profile.fetches):''
    $('dogPanel').classList.toggle('belowRoute',!!n.dest)
    html('dogPanel','<strong>'+icon('paw')+dog.status+(dog.status==='小麦'?wins:'')+'</strong>'+
     btn('boostMode',key('X')+' 扔球','','toss','','扔球')+
     btn('horn',key('H')+' '+dog.actionTitle,'','','',dog.actionTitle)+btn('buddy','','close','dismiss','','让小麦回家'))
   }
   const entry=g.street.info
   set('streetPanel',!!entry)
   if(entry){
    const el=$('streetPanel')
    el.classList.toggle('pet',dog.available)
    el.classList.toggle('behind',!!n.dest)
    html('streetPanel','<section><small>老街记忆　'+entry.count+' / 7　·　旧址估位</small><strong>'+entry.heading+'</strong><p>'+entry.line+'</p></section>'+
      btn('streetPause',key('回车')+entry.cue,'','streetToggle','',entry.cue)+btn('streetClose','','close','dismiss','','退出老街漫步'))
   }
   const choices=shortcuts(p.mode,g)
   html('hints',choices.map(([a,b,act])=>act?btn(act,key(a)+b,'',a==='G'||a==='P'?'call':'','',b):'<span>'+key(a)+b+'</span>').join(''))
   $('hints').classList.toggle('dim',this.hintLife>(m?7:12)&&!n.auto)
   html('touchModes',m?.type==='ride'?btn('tasks','','tasks','','','行程')+btn('camera','','eye','','','视角'):inRetail(p)||inXY(p)||inMall(p)?btn('car','','car','','','回车内')+btn('reset','','refresh','','',inXY(p)?'回门口':inMall(p)?'回东门':'回西门')+btn('camera','','eye','','','视角'):btn('car','',p.mode==='car'?'walk':'car','','','上下车')+btn('bike','','bike','','','骑行')+btn('fly','','fly','','','动力伞')+btn('camera','','eye','','','视角')+(dog.outside&&!dog.enabled?btn('buddy','','paw','','','带小麦散步'):'')+(n.dest&&!g.restricted&&!n.needWalk&&p.mode==='car'?btn('auto','','route',n.auto?'on':'','','领航'):''))
   const target=n.dest
   set('instruction',!!target);set('navdist',!!target)
   if(target){
    const near=g.target&&dist(p,g.target)<g.target.r
    html('turnIcon',icon(near?'photo':n.turn))
    value('turnAt',near?'按 P 拍照':n.turnAt<2?'现在':asDist(n.turnAt))
    value('turnText',near?g.target.name:n.hint)
    html('navdist',(n.route?.cycle?'骑行 · ':n.route?.walk?'步行 · ':n.auto?'领航 · ':'')+asDist(n.remain))
   }
  }
  this.dial(p)
  set('job',!!m)
  if(m?.type!=='ride'){
   $('words').hidden=$('kerb').hidden=true
  }
  if(m?.type==='ride'){
   set('count',false);rideHUD(g,m)
  }else if(m){
   value('jobLabel',m.name)
   const tour=m.type==='tour'
   html('jobValue',tour?(m.stage+1)+'<small> / '+m.stops.length+'</small>':asTime(max(0,m.goal-m.elapsed)))
   value('jobInfo',m.type==='skate'?'第 '+(1+floor(m.stage/12))+' 圈　标记 '+m.stage+' / 24':tour?g.target.name:m.type==='air'?'穿环  '+m.stage+' / '+RINGS.length:'终点  ·  '+m.end.name)
   set('count',m.count>0||!tour&&m.elapsed<.63)
   if(!$('count').hidden)value('count',m.count>0?min(3,ceil(m.count)):'出发')
  }else set('count',false)
  set('drift',g.combo>=28)
  if(g.combo>=28)html('drift','<i>漂移　</i>'+round(g.combo))
  this.marker()
 }
 marker(){
  const g=this.game,n=g.navigation,el=$('goal'),p=g.p
  const dest=n.dest
  if(!dest||n.direct<(g.active?.type==='ride'?9:17)||g.target&&dist(p,g.target)<g.target.r){el.hidden=true;return}
  const air=dest.alt!=null
  flag.set(dest.x,g.geo.height(dest.x,dest.z)+(air?dest.alt+43:Math.min(137,6+n.direct*.102)),dest.z)
  flag.project(g.env.camera)
  let x=(flag.x*.5+.5)*innerWidth,y=(-flag.y*.5+.5)*innerHeight
  const behind=flag.z>1||flag.z< -1,angle=wrap(bearing(p,dest)-g.motion.camera.yaw)
  if(behind)x=angle<0?0:innerWidth
  const edge=behind||x<81||x>innerWidth-81
  if(edge)y=innerHeight*.48
  el.hidden=false
  el.classList.toggle('out',edge)
  const outside=x<innerWidth/2?'chevronL':'chevronR'
  const label=!edge&&innerWidth>690&&(!g.active||g.active.type==='tour')?esc(dest.name):''
  html('goal',icon(edge?outside:air?'plane':g.active?.type==='ride'?'car':'flag')+label+'<span>'+asDist(n.direct)+'</span>')
  const pad=el.offsetWidth*.5+17
  el.style.left=clamp(x,pad,innerWidth-pad)+'px';el.style.top=clamp(y,innerHeight*.24,innerHeight*.63)+'px'
 }
 dial(p){
  if(p.mode==='walk'&&!p.skating)return
  const speed=round(abs(p.speed)*3.6)
  value('velocity',speed)
  value('zero',speed<10?'00':speed<100?'0':'')
  value('gear',p.skating?'滑冰':p.mode!=='car'?MODE_NAME[p.mode]:p.gear<0?'R':abs(p.speed)<.3?'N':p.gear)
  set('altitude',p.mode==='fly')
  if(p.mode==='fly')value('altitude','离地 '+round(p.alt)+' m')
  $('charge').style.transform='scaleX('+p.boost+')'
  const canvas=$('tach'),r=canvas.clientWidth,res=min(2,devicePixelRatio||1)*1.25
  const w=round(r*res)
  if(w<1)return
  if(canvas.width!==w)canvas.width=canvas.height=w
  const ct=canvas.getContext('2d')
  ct.setTransform(w/220,0,0,w/220,w/2,w/2);ct.clearRect(-111,-111,222,222)
  const bg=ct.createRadialGradient(0,0,0,0,3,104)
  bg.addColorStop(0,'rgba(8,22,26,.31)');bg.addColorStop(.77,'rgba(7,18,22,.37)');bg.addColorStop(1,'rgba(7,18,21,0)')
  ct.fillStyle=bg;ct.fillRect(-110,-110,220,220)
  const from=PI*.82,span=1.355*PI,rpm=clamp(p.mode==='car'?p.rpm:speed/(p.skating?47:p.mode==='bike'?60:295))
  ct.lineWidth=3.7;ct.strokeStyle='#fcfbf5a0'
  ct.beginPath();ct.arc(0,0,96,from,from+span);ct.stroke()
  ct.strokeStyle=p.boosting?'#5ff7ff':rpm>.92?'#ff7448':'#ffcd42';ct.lineWidth=5.6
  ct.beginPath();ct.arc(0,0,96,from,from+span*rpm);ct.stroke()
  ct.lineWidth=1.5
  for(let i=0;i<=40;i++){
   const a=from+i/40*span,rad=i%5===0?81:86
   ct.strokeStyle=i>35?'#ff7250':i/40<rpm?'#ffcf48':i%5===0?'#fff':'#ffffff72'
   ct.beginPath();ct.moveTo(rad*cos(a),rad*sin(a));ct.lineTo(90*cos(a),90*sin(a));ct.stroke()
  }
 }
 photo(){
  const a=this.game.album
  $('photo').innerHTML=`<div class="finder"></div>
   <div class="cameraTop"><strong>${icon('photo')}取景器</strong>${btn('escape','返回','close')}</div>
   <div class="lens">
    <div class="cameraOpts">${btn('filter',LOOKS[a.look][0],'layers')}${btn('stamp',a.frame?'地名开':'地名关','pin',a.frame?'on':'')}</div>
    ${btn('shoot','','','shutter','','拍一张（空格）')}
    <div class="cameraOpts"><label>视野 <input id="fov" type="range" min="21" max="90" step="1" value="${Math.round(a.fov)}"></label>${btn('shotSave','导出','download','export')}</div>
   </div>
   <p class="camHint">${a.eye?'拖动观察　 滚轮变焦':'拖动环绕　 滚轮拉近'}　 WASD 平移　 空格拍照　 R / Q 升降　 U 隐藏界面</p>`
  $('fov').oninput=e=>{a.fov=Number(e.target.value)}
 }
}
