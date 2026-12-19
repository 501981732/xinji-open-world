import {REEL,cut,filmLength,frame} from './movie.js'
import {FilmScore} from './score.js'
import {byId} from './places.js'
import {min,max,clamp,atan2,ease} from './math.js'
import {$,btn,icon,esc} from './icons.js'
import {clockText} from './album.js'

const label=(n)=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0')
const control=(id,pic,title,name='')=>btn('skyAction',name,pic,'',id,title)
const put=(a,b)=>{if(a.textContent!==b)a.textContent=b}

export class Cinema{
 constructor(sky,q){
  this.sky=sky;this.game=sky.game;this.place=q;this.film=true;this.playing=true
  const g=this.game,e=g.env
  this.original={season:e.season,hour:e.hour,weather:e.weather,cloud:e.cloud,wet:e.U.xjWet.value,snow:e.U.xjSnow.value}
  this.music=new FilmScore(g.audio)
  this.clock=0;this.i=-1;this.atEnd=false;this.warm=true;this.elapsed=0
  this.ui()
  e.setSeason(2);e.cloud=e.weather=e.U.xjWet.value=e.U.xjSnow.value=0
  // No credit for a site visit, time, distance or a passenger trip.
  this.p={mode:'fly',h:0,x:0,z:0,y:0,speed:0,beam:false}
  this.game.dirty=true
 }
 ui(){
  const owner=this.sky.saved.page,back=owner==='map'?'返回地图':owner==='pause'?'返回设置':'离开放映厅'
  $('flyover').innerHTML=`<div id="projection" class="projection">
   <div id="pictureFade"></div>
   <div class="filmCaption" id="filmCaption"><span id="frameHour"></span><strong id="framePlace"></strong></div>
   <div class="endCard" id="endCard"><b>到家了</b><small>归 途　/　辛 集</small></div>
   <div class="filmTools">
    <div class="filmHeader">${control('back','chevronL',back,back)}<span>归途　<i>/</i>　辛集的一天</span>
     ${control('sound','sound','配乐')}${control('capture','photo','保存这帧到相册 · P')}</div>
    <div class="filmBottom">
     <div class="filmBar">${control('prev','chevronL','上一镜 · ←')}${control('toggle','pause','暂停 · 空格') }${control('next','chevronR','下一镜 · →')}
      <b id="filmTime">0:00</b><small>/　${label(filmLength)}</small>
      <button type="button" data-act="skyAction" data-val="pin" id="filmPin" title="在地图上查看这个地点">${icon('map')}<span id="filmDest"></span></button>
     </div>
     <div class="filmTrack">${REEL.map((s,i)=>`<button type="button" title="${label(i*cut)}　${esc(s.name)}" data-act="skyAction" data-val="scene${i}" aria-label="跳到${esc(s.name)}"><i></i></button>`).join('')}</div>
    </div>
   </div>
  </div>`
  const root=this.root=$('projection')
  this.bars=[...root.querySelectorAll('.filmTrack i')]
  this.toggle=root.querySelector('[data-val="toggle"]');this.sound=root.querySelector('[data-val="sound"]')
  this.nodes=['pictureFade','filmCaption','frameHour','framePlace','endCard','filmTime','filmDest'].map($)
  for(const button of root.querySelectorAll('button'))button.setAttribute('data-quiet','')
  root.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')this.wake()})
  root.addEventListener('focusin',()=>this.wake())
  root.addEventListener('pointerdown',e=>{
   if(e.target.closest('button'))return
   if(root.classList.contains('still')||document.body.classList.contains('clean')){this.wake();return}
   if(e.pointerType==='touch'&&this.playing){this.rest();return}
   this.act('toggle')
  })
  this.buttons();this.wake();this.showUntil=2.65
 }
 buttons(){
  const b=this.toggle,m=this.sound,muted=this.music.muted
  b.title=this.atEnd?'重新放映':this.playing?'暂停 · 空格':'继续放映 · 空格'
  b.setAttribute('aria-label',b.title);b.innerHTML=this.atEnd?icon('refresh')+'重播':icon(this.playing?'pause':'play')
  m.title=muted?'打开配乐':'关闭配乐';m.setAttribute('aria-label',m.title)
  m.innerHTML=icon(muted?'mute':'sound')
  m.setAttribute('aria-pressed',String(!muted))
 }
 wake(){
  this.showUntil=this.elapsed+3.6
  this.root.classList.remove('still')
  document.body.classList.remove('clean')
 }
 rest(){
  this.root.classList.add('still')
 }
 pause(){
  if(!this.playing)return
  this.playing=false;this.music.stop();this.wake();this.buttons()
 }
 jump(x){
  this.music.stop();this.clock=clamp(x,0,filmLength);this.atEnd=this.clock>=filmLength
  this.i=-1;this.warm=true;this.wake();this.buttons()
  this.game.dirty=true
 }
 chapter(i){
  // A paused chapter selection should present the subject, even if the
  // previous shot ended on a full fade to black.
  this.jump(i*cut+(!this.playing&&i<=1?.621:0))
 }
 orbit(){}
 wheel(){}
 act(cmd){
  const g=this.game,saved=this.sky.saved
  this.wake()
  if(cmd==='back'){
   g.open(saved.page||null,true)
   if(saved.page==='map'){
    $('search').value=saved.search;g.ui.tab=saved.tab;g.ui.places(false);g.ui.choose(this.place)
   }
   return
  }
  if(cmd==='pin'){
   const site=this.v?.site
   g.open('map',true);g.ui.choose(byId[site]||g.places.find(a=>a.id===site)||this.place)
   return
  }
  if(cmd==='toggle'){
   if(this.playing)this.pause()
   else{if(this.atEnd)this.jump(0);this.playing=true;this.buttons()}
  }else if(cmd==='sound'){
   this.music.muted=!this.music.muted
   if(this.music.muted)this.music.stop()
   this.buttons()
  }else if(cmd==='reset')this.chapter(0)
  else if(cmd==='prev')this.chapter(max(0,this.i-1))
  else if(cmd==='next')this.chapter((this.i+1)%REEL.length)
  else if(cmd.startsWith('scene')&&Number.isInteger(+cmd.slice(5)))this.chapter(+cmd.slice(5))
  else if(cmd==='capture'&&this.v){
   g.album.shoot({name:this.v.name,x:this.at.x,z:this.at.z,vista:this.v.vista})
  }else if(cmd==='download')g.album.save(g.profile.album[0])
  g.dirty=true
 }
 draw(dt){
  const g=this.game,e=g.env,c=e.camera,p=this.p
  if(this.playing){
   this.elapsed+=dt;this.clock=min(filmLength,this.clock+dt)
   if(this.clock>=filmLength){this.atEnd=true;this.pause()}
   else if(this.elapsed>this.showUntil&&!this.root.classList.contains('still')&&!this.root.contains(document.activeElement))this.rest()
   if(this.playing)this.music.update(this.clock)
  }else if(dt>0&&!g.dirty&&!this.warm&&!g.world.queue.length)return
  const {i,s,u,eye,target,fade,hour,fov}=frame(this.clock,g.geo,c.aspect,this.place?.id==='mall')
  const fresh=i!==this.i||this.warm
  this.i=i;this.v=s;this.at=eye
  const [mask,caption,when,where,end,timer,place]=this.nodes
  if(fresh){
   put(where,s.name);put(place,s.name)
   this.bars.forEach((m,j)=>{m.style.transform='scaleX('+(j<i?'1':'0')+')'})
   e.survey={x:0,z:0,y:0,size:s.size}
  }
  const last=i===REEL.length-1
  this.bars[i].style.transform='scaleX('+u.toFixed(4)+')'
  put(timer,label(this.clock));put(when,clockText(hour))
  caption.style.opacity=s.screen?'0':String(ease(0,.106,u)*(1-ease(.61,.824,u)))
  mask.style.opacity=String(fade)
  end.style.opacity=last?String(ease(.767,.952,u)):'0'
  c.position.set(eye.x,eye.y,eye.z);c.lookAt(target.x,target.y,target.z)
  const alt=max(1,eye.y-g.geo.height(eye.x,eye.z))
  c.fov=fov;c.near=s.screen?.111:clamp(alt*.009,.109,2.9);c.far=7400
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  p.h=atan2(target.x-eye.x,eye.z-target.z)
  p.x=target.x;p.z=target.z;p.y=g.geo.height(p.x,p.z)
  e.hour=hour
  g.world.update(p,min(207,alt),fresh)
  Object.assign(e.survey,target)
  const step=this.playing?dt:0
  e.update(step,p,alt)
  if(!s.screen){
   g.traffic.update(p,step,alt)
   if(s.train){
    const t=g.traffic.trains[0]
    t.distance=t.course.station-96+u*(88-11*u);t.docked=false;t.hold=0
    t.speed=(88-22*u)/cut;t.update(p,0)
   }
  }else{
   g.traffic.group.visible=false
   for(const train of g.traffic.trains)train.group.visible=false
  }
  e.draw();this.warm=false
 }
 restore(){
  const g=this.game,e=g.env,r=this.original,a=g.audio
  this.music.stop()
  if(a.ready)a.value(a.master.gain,a.muted?0:a.volume,.03)
  e.setSeason(r.season);e.hour=r.hour;e.cloud=r.cloud;e.weather=r.weather
  e.U.xjWet.value=r.wet;e.U.xjSnow.value=r.snow
  g.traffic.clear()
  for(const t of g.traffic.trains)t.jump=true
  g.traffic.update(g.p,0,g.p.mode==='fly'?g.p.alt:0)
 }
}


