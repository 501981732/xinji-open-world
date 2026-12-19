import {inMall,mallLanding,mallLocation} from './mallWalk.js'
import {inRetail,landing,LEVELS,RETAIL} from './concourse.js'
import {abs,min,max,clamp,hypot,dist,dist2,round,floor,PI,wrap,sin,cos,asDist,mod,bearing} from './math.js'
import {timeSlot} from './sun.js'
import {PERIODS} from './env.js'
import {RideService} from './rides.js'
import {BusJourney} from './bus.js'
import {Artisan} from './craft.js'
import {PearGame} from './pearGame.js'
import {ParkGame} from './hoops.js'
import {StreetWalk} from './streetWalk.js'
import {BallFriend} from './ballfriend.js'
import {Aerial} from './aerial.js'
import {World} from './world.js'
import {HOME,TRIPS,byId,POIS,RINGS,placesFor,closestPlace,siteAt} from './places.js'
import {Sound} from './audio.js'
import {Traffic} from './traffic.js'
import {CHECKS,stageIce} from './skate.js'
import {Motion} from './motion.js'
import {Navigation} from './navigation.js'
import {Album} from './album.js'
import {Controls} from './controls.js'
import {UI} from './ui.js'
import {fresh,KEY,sameSlot} from './profile.js'

export {fresh} from './profile.js'
function profile(fallback){
 let data=fresh()
 try{
  let f=fallback?JSON.parse(JSON.stringify(fallback)):null
  try{f=JSON.parse(localStorage.getItem(KEY))||fallback}catch{}
  if(f&&typeof f==='object'){
   for(const k in data)if((typeof f[k]===typeof data[k])&&(f[k]!==null||data[k]===null)&&Array.isArray(f[k])===Array.isArray(data[k]))data[k]=f[k]
   if(f.season==null&&data.spring)data.season=1
   if(!['low','auto','high'].includes(data.quality))data.quality='auto'
   if(!(Number.isInteger(data.paint)&&data.paint>=0&&data.paint<=TRIPS.length))data.paint=0
   if(!data.scores[TRIPS.find(q=>q.color===data.paint)?.id]&&data.paint>0)data.paint=0
  }
 }catch{}
 return data
}
const blank={gas:0,lr:0,rx:0,ry:0,stop:0,down:0,fast:0,back:0}
export class Game{
 constructor(geo,env,local={}){
  this.localTools=local
  this.profile=profile(local.data);this.geo=geo;this.env=env;this.places=placesFor(geo)
  this.favorites=new Set(this.profile.favorites)
  this.page=null;this.dirty=true;this.time=0;this.autoSave=0;this.combo=0;this.slideTime=0;this.fastCruise=false
  this.loaded=false;this.ticks=0;this.townTime=0;this.lastVisit=-5;this.skip=0;this.suspended=false
  this.fps=60;this.last=performance.now();this.gameTime=0;this.bestQuality=0;this.statTime=0
  this.audio=new Sound(this);this.audio.muted=this.profile.mute;this.audio.volume=this.profile.volume
  this.env.hour=16.92
  env.setSeason(this.profile.season)
  if(!env.lite&&this.profile.quality!=='auto')env.setQuality(this.profile.quality)
  this.world=new World(env,geo);this.traffic=new Traffic(env,this.world);this.motion=new Motion(this)
  this.buddy=new BallFriend(this);this.street=new StreetWalk(this)
  this.rides=new RideService(this);this.navigation=new Navigation(this);this.album=new Album(this);this.world.album=this.album;this.sky=new Aerial(this);this.craft=new Artisan(this);this.ui=new UI(this);this.hoops=new ParkGame(this);this.pear=new PearGame(this);this.bus=new BusJourney(this);this.controls=new Controls(this)
  this.motion.car.color(this.profile.paint)
  if(this.profile.sedan&&this.rides.unlocked)this.motion.car.useSaloon(true)
  this.motion.locate(HOME,'car',true);this.motion.camera.intro()
  this.active=null
  const old=this.profile.last
  geo.restoreEdge(old)
  geo.restoreEdge(old?.parked)
  if(old&&Number.isFinite(old.hour)&&old.hour>=0&&old.hour<24){
   env.hour=old.hour;env.weather=[0,1,2].includes(old.weather)?old.weather:0
  }
  if(old&&geo.within(old.x,old.z)&&(old.restored===true||dist(old,HOME)>105||old.hall!=null||old.parked&&old.mode!=='car')&&['car','fly','walk','bike'].includes(old.mode)){
   this.motion.locate(old,old.mode,true,old.alt||133)
   this.motion.restoreParking(old.parked)
   this.ui.toast('继续旅途  ·  '+this.location().name,3.7)
  }
  window.addEventListener('storage',e=>{if(e.key===KEY)this.currentJourney()})
  window.addEventListener('resize',()=>this.resize())
  this.frame=this.frame.bind(this)
  this.saveCount=0;this.storage=true
  this.localTools.store?.watch(()=>this.journeyChanged())
 }
 get restricted(){return this.active&&this.active.type!=='tour'}
 get p(){return this.motion.p}
 get target(){return this.active?.type==='tour'?byId[this.active.stops[this.active.stage]]:null}
 location(p=this.p){
  if(inMall(p))return {name:'辛集万达广场',sub:mallLocation(p),poi:byId.mall,town:'辛集镇'}
  if(inRetail(p)){
   const {level,flight,y}=landing(this.geo,p)
   const t=(y-RETAIL.base)/RETAIL.rise,between=flight&&abs(t-round(t))>.039
   const sub=between?((floor(t)+1)+'F – '+(floor(t)+2)+'F · '+(flight.ride?(flight.ride>0?'上行扶梯':'下行扶梯'):'步行楼梯')):(level+1)+'F · '+LEVELS[level]
   return {name:'辛集国际皮革城',sub,poi:byId.leather,town:'辛集镇'}
  }
  const {poi,district,road,nearby}=siteAt(this.geo,p)
  if(poi?.id==='orchard')return {name:poi.name,sub:poi.subtitle,poi,town:'前营乡'}
  const loc=this.geo.locality(p)
  if(road)loc.name=road
  if(nearby)return {name:loc.name,sub:nearby.name+'附近',town:loc.town}
  if(district)return {name:district.mapLabel||district.name,sub:loc.name!==district.name?loc.name:loc.town,poi:null,town:loc.town,district}
  const town=closestPlace(this.geo.towns,p,280)
  if(town&&!poi&&town.name!=='辛集镇')return {name:town.name,sub:loc.name!==town.name?loc.name:'',poi,town:town.name}
  let area=loc.name
  if(poi&&area===poi.name)area=loc.town
  return {name:poi?.name||loc.name,sub:poi&&area!==poi.name?area:loc.town,poi,town:loc.town}
 }
 currentJourney(){
  // An old tab can receive a delayed pagehide *after* another one has
  // restored a save. Never put the outgoing world back in that slot.
  if(this.outdated)return false
  try{if(sameSlot(this.profile,localStorage.getItem(KEY)))return true}
  catch{return true}
  return this.journeyChanged()
 }
 journeyChanged(){
  this.storage=false;this.outdated=true
  this.ui.toast('另一窗口已载入新旅程，刷新后继续。此窗口已暂停保存。',12)
  return false
 }
 save(){
  if(!this.motion||!this.loaded||this.localTools.store?.loading||!this.currentJourney())return
  const p=this.page==='bus'&&this.bus.run?this.bus.safeFoot():this.p,q=this.profile,env=this.env
  const play=this.sky?.finder?.original||env
  q.last={x:p.x,z:p.z,h:p.h,mode:p.mode,hour:play.hour,weather:play.weather,alt:p.alt}
  const parked=this.page==='bus'?this.bus?.parked:this.motion.parked
  if(parked&&p.mode!=='car'){
   const {x,z,h,y}=parked
   q.last.parked={x,z,h,surface:+(y-this.geo.height(x,z)).toFixed(4)}
  }
  if(inMall(p))q.last.hall=mallLanding(p).y
  else if(inRetail(p))q.last.hall=landing(this.geo,p).y
  else if(p.mode!=='fly'&&Number.isFinite(p.y))q.last.surface=+(p.y-(p.zJump||0)-this.geo.height(p.x,p.z)).toFixed(4)
  q.season=play.season;q.spring=play.season===1;q.volume=this.audio.volume;q.mute=this.audio.muted
  if(!env.lite)q.quality=env.quality
  q.favorites=[...this.favorites]
  this.autoSave=12
  try{
   localStorage.setItem(KEY,JSON.stringify(q));this.storage=true
   this.saveCount++
  }catch{
   try{
    localStorage.setItem(KEY,JSON.stringify({...q,album:q.album.slice(0,8)}))
   }catch{
    const store=this.localTools.store
    this.storage=!!store
    if(store){
     const json=JSON.stringify(q)
     if(this.lastSent!==json){
      this.lastSent=json
      store.save(q).catch(()=>{this.storage=false;this.lastSent=null})
     }
    }
   }
  }
 }
 resize(){
  this.env.resize();this.ui.resize();this.dirty=true
 }
 weather(index){
  this.env.weather=index??(this.env.weather+1)%3
  this.ui.toast('天气  ·  '+this.env.skies[this.env.weather])
  this.dirty=true
 }
 period(index){
  const sun=this.env.sunlight(this.p)
  const id=index??(timeSlot(this.env.hour,sun)+1)%4
  this.env.hour=sun.presets[id];this.dirty=true;this.ui.toast('时段  ·  '+PERIODS[id])
 }
 open(page,quiet=false){
  if(page)this.motion.access.finish()
  this.controls?.clear()
  if(page==='photo'&&this.restricted){this.ui.toast(this.active.type==='ride'?'结束接送后可以拍照':'完成计时挑战后可以拍照');return}
  if(page==='tasks'&&this.active?.type==='ride')page='rides'
  if(this.page==='photo'&&page!=='photo')this.album.end()
  if(this.page==='bus'&&page!=='bus')this.bus.end()
  if(this.page==='craft'&&page!=='craft')this.craft.exit()
  if(this.page==='pear'&&page!=='pear')this.pear.end()
  if(this.page==='hoops'&&page!=='hoops')this.hoops.end()
  if(this.page==='sky'&&page!=='sky')this.sky.end()
  document.body.classList.remove('clean')
  const prev=this.page
  if(this.env.chaseFocus&&['photo','sky','bus','hoops','pear'].includes(page))this.env.chaseFocus.value.w=0
  if(page==='pear'||page==='hoops'||page==='bus'||page==='craft')this.buddy.reset()
  this.page=page;this.last=performance.now();this.dirty=true
  if(page){
   if(prev==='pause'&&['credits','help','album','garage'].includes(page))this.returnTo='pause'
   if(!quiet)this.audio.chime('select')
   this.audio.quiet(true)
   this.save()
  }else{
   this.audio.quiet(false);this.returnTo=null
  }
  if(page==='photo')this.album.begin()
  this.ui.menu(page,prev)
 }
 back(){
  if(this.page==='bus'){this.bus.act('escape');return}
  if(this.page==='sky'){this.sky.act('back');return}
  if(this.page==='album'&&this.ui.viewer){this.ui.album();return}
  const exit=this.returnTo;this.returnTo=null;this.open(exit||null)
 }
 visit(){
  const p=this.p,loc=this.location()
  this.local=loc
  if(p.mode==='fly'&&p.alt>225)return
  const q=this.profile
  if(loc.poi&&!q.visited[loc.poi.id]){
   q.visited[loc.poi.id]=Date.now()
   if(this.time>3&&!this.restricted){
    this.ui.toast('点亮地标  ·  '+loc.poi.name+'    '+Object.keys(q.visited).length+' / '+POIS.length)
    this.audio.chime('mark')
   }
  }
  const town=closestPlace(this.geo.towns,p,575)
  if(town&&!q.towns[town.code]){
   q.towns[town.code]=Date.now()
   if(!this.restricted&&this.time>4&&!loc.poi)this.ui.toast('到达 '+town.name+'  ·  乡镇 '+Object.keys(q.towns).length+' / 15')
  }
 }
 remember(q){
  if(!q?.id||q.kind===6)return
  this.profile.recents=[q.id,...this.profile.recents.filter(id=>id!==q.id)].slice(0,10)
 }
 faceView(q){
  const camera=this.motion.camera
  camera.feature=camera.pan=camera.lift=camera.wide=0
  camera.angle=.315
  if(q.id==='leather'||q===HOME)camera.intro()
  else if(q.view!=null){
   camera.yaw=q.view;camera.hold=3.5;camera.open=1
   const shots={mall:[1,.274,.63,.122],xinyulou:[1,camera.cam.aspect<.86?-1.06:1.845,1.08,.155],shangchang:[1,1.36,.148,.213],'area-coach':[1,2.488,1.66,.084],'area-railhotel':[1,2.96,1.143,.117],'area-192':[1,3.82,.732,.164],'area-first':[.812,1.86,.754,.115],'area-newhospital':[1,2.96,2.37,.099],'area-furs':[1,3.7,1.21,.059],magnolia:[1,1.58,1.281,.147],'area-baiheeast':[1,2.131,.887,.124],express:[1,3.67,1.433,.227],'area-qingli':[1,.88,.76,.076],'area-park6':[.99,.72,1.29,.084],art:[.935,3.27,1.56,.117],sakura:[.39,.18,.047,.136],yizhong:[1,2.22,2.11,.12],ice:[1,.42,1.14,.14],peace:[.77,1.11,1.71,.073],square:[.84,.49,1.67,.078],north:[.81,.91,1.66,.087],yiji:[1,1.2,.12,.358],tower:[.715,0,0,.315],hotel:[1,4.26,.11,.413],school:[1,.65,1.27,.092],jinlu:[1,1.66,1.28,.068]}
   if(q.kind===7)[camera.feature,camera.wide,camera.lift,camera.angle]=[.91,1.32,2.09,.094]
   if(shots[q.id])[camera.feature,camera.wide,camera.lift,camera.angle]=shots[q.id]
   camera.extraPitch=q.id==='xinyulou'?-.188:q.id==='area-coach'?-.139:q.id==='area-railhotel'?-.18:q.id==='area-192'?-.242:q.id==='area-first'?-.188:q.id==='area-newhospital'?-.213:q.id==='area-furs'?-.281:q.id==='magnolia'?-.233:q.id==='express'?-.383:q.id==='area-qingli'?-.126:q.id==='sakura'?-.087:q.kind===7?-.104:q.id==='yizhong'?-.09:q.id==='tower'?-.31:q.id==='south'?-.149:q.id==='station'?-.107:q.id==='school'?-.132:q.id==='yiji'?-.359:q.id==='jinlu'?-.069:q.id==='mall'?-.223:q.id==='hotel'?-.291:q.id==='aosen'?-.192:0
  }
 }
 travel(q,mode='car',manual=false){
  if(this.restricted){this.ui.toast('请先在路书中结束计时挑战');return}
  if(!q||!this.geo.within(q.x,q.z)){this.ui.toast('这个位置不在可探索范围内');return}
  this.street.close();this.remember(q)
  this.navigation.clear();this.motion.locate(q,mode,manual)
  if(mode!=='fly')this.faceView(q)
  this.warm();this.visit()
  if(this.target)this.navigate(this.target,false,true)
  this.open(null);this.save()
  this.ui.toast('已抵达  ·  '+(q.name||this.location().name))
  this.audio.chime('ok')
 }
 navigate(q,auto=false,quiet=false){
  if(q&&auto&&this.restricted){this.ui.toast('计时挑战不能使用领航');return}
  this.navigation.set(q,auto,quiet)
 }
 go(q,auto=false){
  if(this.restricted||!q)return
  this.remember(q)
  if(auto&&this.p.mode!=='car')this.motion.change('car')
  this.navigate(q,auto)
  this.open(null)
 }
 autoDrive(dt){this.navigation.drive(dt)}
 startTrip(trip,restart=false){
  if(!trip)return
  this.combo=0;this.slideTime=0
  if(trip.type!=='tour')this.motion.car.useSaloon(false)
  const m=this.active={...trip,stage:0,count:trip.type==='tour'?0:3.05,elapsed:0,penalty:0}
  this.navigation.clear()
  if(m.type==='tour'){
   if(restart)this.profile.tour=0
   m.stage=clamp(this.profile.tour,0,m.stops.length-1)
   if(m.stage===0)this.motion.locate(HOME,'car',true)
   if(m.stage===0)this.motion.camera.intro()
   this.navigate(this.target,false,true)
  }else{
   if(m.hour!=null)this.env.hour=m.hour
   this.motion.locate(trip.start,m.type==='air'?'fly':m.type==='skate'?'walk':'car',true,138)
   if(m.type==='skate')stageIce(this,true)
   else if(m.type==='air')this.navigate(RINGS[0],false,true)
   else this.navigate({...trip.end,radius:m.id==='pear'?72:28},false,true)
  }
  this.open(null);this.warm();this.visit()
  const touch=this.ui.touch
  const gas=touch?'按住黄色踏板出发 · 闪电键加速':'按住 W 出发  Shift 加速'
  const air=touch?'按升高或下降调整飞行高度':'空格上升  Q 下降'
  this.ui.toast(m.type==='tour'?'采风  ·  到'+this.target.name+(touch?'附近点相机':'附近按 P 拍照'):m.name+'  ·  '+(m.type==='skate'?'蹬冰前进 · 左转过弯':m.type==='air'?air:gas),2.6)
 }
 quitTrip(){
  if(this.active?.type==='ride')return this.rides.quit()
  this.active=null;this.motion.car.useSaloon(this.profile.sedan&&this.rides.unlocked);stageIce(this,false);this.navigation.clear()
  this.p.speed=0;this.p.side=0;this.ui.toast('已结束本次挑战')
  this.open(null)
 }
 complete(win){
  const m=this.active
  if(!m)return
  const before=this.profile.scores[m.id]
  const score=m.type==='tour'?Date.now():m.elapsed
  const best=win&&(!before||score<before)
  if(best)this.profile.scores[m.id]=score
  if(win&&m.type==='tour')this.profile.tour=0
  this.result={...m,win,best,previous:before}
  this.active=null;this.motion.car.useSaloon(this.profile.sedan&&this.rides.unlocked);stageIce(this,false)
  this.p.speed=0;this.p.side=0;this.p.boosting=false;this.navigation.clear();this.navigation.guides.hide()
  this.audio.chime(win?'win':'fail')
  this.open('result',true);this.save()
 }
 onPhoto(entry){
  if(entry.vista){this.ui.toast('「'+entry.name+'」已存入相册  ·  Z 导出原图');return}
  if(this.page==='bus'){this.ui.toast('沿途照片已存入相册 · Z 导出原图');return}
  if(this.active?.type==='tour'){
   const q=this.target,m=this.active
   if(dist(this.p,q)<q.r){
    const name=q.name
    m.stage++;this.profile.tour=m.stage
    if(m.stage>=m.stops.length){this.complete(true);return}
    this.open(null)
    this.navigate(this.target,false,true)
    this.ui.toast('已收录 '+name+'  ·  下一站 '+this.target.name,4)
    this.audio.chime('ok');return
   }else this.ui.toast('已保存  ·  还需靠近 '+q.name)
  }else this.ui.toast('已存入相册  ·  Z 导出原图')
  this.ui.photo()
 }
 updateTrip(dt){
  const m=this.active
  if(!m||m.type==='tour')return
  if(m.type==='ride')return this.rides.update(dt)
  if(m.count>0){
   const n=min(3,Math.ceil(m.count))
   m.count=max(0,m.count-dt)
   if(n!==min(3,Math.ceil(m.count)))this.audio.chime(m.count===0?'go':'tick')
   return
  }
  const p=this.p
  m.elapsed+=dt
  if(m.elapsed>m.goal){this.complete(false);return}
  if(m.type==='skate'){
   const q=CHECKS[m.stage]
   if(dist(p,q)<3.48){
    m.stage++
    if(m.stage===CHECKS.length){this.complete(true);return}
    this.audio.chime(m.stage===12?'win':'tick')
    if(m.stage===12)this.ui.toast('第一圈完成 · 还剩一圈',1.73)
   }
   stageIce(this,true)
   return
  }
  if(m.type==='air'){
   const q=RINGS[m.stage]
   const v=q.alt+this.geo.height(q.x,q.z)-p.y
   if(Math.hypot(p.x-q.x,p.z-q.z,v)<38){
    this.audio.chime('ok')
    if(++m.stage===RINGS.length){this.complete(true);return}
    this.navigate(RINGS[m.stage],false,true)
    this.ui.toast('穿环  '+m.stage+' / '+RINGS.length,1.26)
   }
  }else if(dist(p,m.end)<(m.id==='pear'?72:27))this.complete(true)
 }
 warm(){
  const p=this.p,alt=p.mode==='fly'?p.alt:0
  this.traffic.update(p,0,alt);this.motion.update(0,blank)
  this.buddy.update(0)
  this.motion.camera.update(p,.5,blank)
  this.env.update(.03,p,alt)
  this.navigation.update(p,0)
  this.ui.update(.2,true)
  this.env.draw()
  this.last=performance.now()
 }
 begin(){
  this.loaded=true;this.warm();this.visit();this.autoSave=6
  this.ui.ready();this.last=this.lastAction=performance.now()
  requestAnimationFrame(this.frame)
 }
 tick(dt,input){
  const p=this.p,env=this.env,nav=this.navigation,access=this.motion.access
  input=access.prepare(dt,input)
  if(nav.auto&&(abs(input.lr)>.06||abs(input.gas)>.06||input.stop)){
   nav.auto=false;this.ui.toast('已切换为手动驾驶')
  }
  const alt=p.mode==='fly'?p.alt:0
  this.world.update(p,alt)
  this.time+=dt
  if(this.profile.autoTime&&abs(p.speed)>.21)env.hour=mod(env.hour+dt/246,24)
  const waiting=this.active?.count>0||this.rides.locked||access.active
  this.traffic.parked=this.motion.parked
  this.traffic.update(p,dt,alt)
  if(this.street.active)input=this.street.update(dt,input)
  if(!waiting){
   const steps=clamp(Math.ceil(dt/.021),1,6)
   for(let i=0;i<steps;i++)this.motion.update(dt/steps,input)
  }
  if(!access.active)this.buddy.update(dt)
  this.motion.camera.update(p,dt,input)
  if(access.active)access.pose(dt,input)
  else this.buddy.camera(dt,input)
  if(this.active?.type==='ride'){
   this.updateTrip(dt);env.update(dt,p,alt)
  }else{env.update(dt,p,alt);this.updateTrip(dt)}
  nav.update(p,dt)
  if(this.slideTime>0)this.slideTime-=dt
  if(this.combo&&this.slideTime<=0){
   if(this.combo>this.profile.drift)this.profile.drift=round(this.combo)
   this.combo=0
  }
  if((this.townTime-=dt)<=0){this.townTime=.23;this.visit()}
  this.audio.update(this,input,dt)
  if((this.autoSave-=dt)<0)this.save()
  this.ui.update(dt)
  env.draw()
 }
 frame(time){
  if(this.crash)return
  try{
   const raw=(time-this.last)*.001
   const dt=clamp(raw,.0001,.096)
   if(!this.suspended){
    const input=this.controls.poll()
    // Keep the tab responsive to keyboard, touch and gamepads without
    // redrawing a parked, unattended scene at the monitor's refresh rate.
    const engaged=this.controls.keys.size||this.controls.drag.size||this.controls.hold.size||input.gas||input.lr||input.rx||input.ry||input.stop||input.fast||input.down
    if(engaged||this.dirty||this.page==='pear'&&this.pear.q.phase!=='aim'||this.sky?.finder?.playing||this.page==='bus'&&!this.bus.menu&&!this.bus.paused||!this.page&&(this.restricted||this.navigation.auto||this.motion.access.active||abs(this.p.speed)>.06||this.p.zJump))this.lastAction=time
    const idle=time-this.lastAction
    const delay=idle>90000?1:idle>45000?.434:idle>20000?.114:0
    if(delay&&raw<delay){requestAnimationFrame(this.frame);return}
    this.last=time
    if(!this.page||this.page==='bus'){
     this.ticks++
     if(!delay&&raw>0&&raw<.2)this.fps=mixFPS(this.fps,1/raw)
     if(!delay&&this.loaded&&this.ticks%150===0&&this.env.quality==='auto'){
      const res=this.env.res
      if(this.fps<32&&res>.65)this.env.res=max(.64,res-.105)
      else if(this.fps>53&&res<1)this.env.res=min(1,res+.055)
      if(res!==this.env.res)this.env.resize()
     }
     if(this.page==='bus')this.bus.update(dt,input)
     else this.tick(dt,input)
    }else if(this.page==='pear'){
     this.pear.update(dt,input)
    }else if(this.page==='hoops'){
     this.hoops.update(dt,input)
    }else if(this.page==='sky'){
     this.sky.draw(dt,input)
    }else if(this.page==='photo'){
     this.album.update(dt,input)
     this.env.draw()
    }else if(this.dirty){
     this.env.update(.02,this.p,this.p.mode==='fly'?this.p.alt:0)
     this.env.draw()
    }
    this.dirty=false
   }
   requestAnimationFrame(this.frame)
  }catch(e){
   this.crash=e
   this.onCrash(e)
  }
 }
}
const mixFPS=(a,b)=>a*.953+.047*min(144,b)
