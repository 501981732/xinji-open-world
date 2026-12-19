import {imageFor} from './delivery.js'
import {indoor} from './dogPath.js'
import {saveDialog} from './saveDialog.js'
import {collection} from './pearGame.js'
import {mallEntry,nearScreen} from './mallWalk.js'
import {xyPoint} from './xinyuSite.js'
import {entrance} from './pictureHouse.js'
import {book,letter,rideAction} from './ridebook.js'
import {RIDES} from './rideStops.js'
import {allStops,matchingStop,stopList,transfer,canBoard} from './service503.js'
import {portico} from './concourse.js'
import {doorway} from './gallery.js'
import {basinMark,walkToShore} from './basins.js'
import {groveWalk} from './orchardSite.js'
import {poolStart} from './pondSite.js'
import {jingStart} from './nongmao.js'
import {walkStart} from './blossom.js'
import {coordinateSearch,earthLookAt} from './coordinates.js'
import {evidence} from './siteEvidence.js'
import {findCrossings} from './districts.js'
import {routeSearch as clean,rightLevel,selectedWays} from './roadNames.js'
import {clamp,min,max,round,PI,dist,dist2,asTime,asDist} from './math.js'
import {icon,esc,key,btn,logo,$} from './icons.js'
import {memoryStops} from './oldTownSite.js'
import {byId,POIS,TRIPS,HOME,catName,pinOf} from './places.js'
import {FINISHES} from './vehicles.js'
import {PERIODS} from './env.js'
import {clockText} from './album.js'
import {VISTAS,hasVista} from './vistas.js'
import {timeSlot,SEASONS} from './sun.js'
import {CHANNELS} from './audio.js'
import {approach,stopAtRoad,activePath} from './footpaths.js'
import {stopDistance} from './navigation.js'
const bar=[['map','地图','M'],['tasks','路书','J'],['album','相册','O'],['garage','车库','2'],['pause','设置','K']]
const section=(title,note='')=>`<div class="sectionTitle"><h2>${title}</h2>${note?'<span>'+note+'</span>':''}</div>`
const tripIcon=t=>t.type==='tour'?'photo':t.type==='air'?'fly':t.type==='parcel'?'route':'flag'
const placeIcon=q=>q.id==='parked'?'car':q.kind===8?'bus':q.kind===5?'route':q.id==='mine'?'home':q.kind===1?'flag':'pin'
const size=n=>String(n).padStart(2,'0')

const headline=(small,title)=>`<div class="chapter"><small>${small}</small><h1>${title}</h1></div>`
const radioBar=(items,selected,action)=>`<div class="pills">${items.map((n,i)=>btn(action,n,'',i===selected?'active':'',i)).join('')}</div>`
const choice=(label,content)=>`<div class="choice"><span>${label}</span>${content}</div>`
const url=(link,t)=>`<a href="${link}" target="_blank" rel="noopener">${t}</a>`
export class Panel{
 constructor(game){
  this.game=game;this.busCode=503;this.tab=0;this.selection=null;this.previewRoute=null;this.viewer=null;this.entries=null;this.trip=TRIPS[0]
  $('search').addEventListener('input',()=>{
   this.places()
   if(this.selection?.viewpoint){
    $('search').blur();$('search').scrollLeft=0
   }
  })
 }
 action(cmd,v='',el){
  const g=this.game,p=g.profile,u=this.selection
  switch(cmd){
   case 'back':g.back();break
   case 'saves':saveDialog(g);break
   case 'aerial':g.sky.begin(u);break
   case 'vista':if(g.restricted)this.toast('挑战结束后可以取景');else g.sky.begin(u&&hasVista(u.id)?u:byId.leather,true);break
   case 'skyAction':g.sky.act(v);break
   case 'show':g.open(v);break
   case 'guide':this.guide(v);break
   case 'pupOutfit':p.pupSweater=+v===1;g.save();g.dirty=true;this[g.page==='guaiguai'?'guaiguai':'pause']();break
   case 'meetPup':g.open(null);g.buddy.toggle(true);break
   case 'bringPup':g.open(null);g.buddy.toggle();break
   case 'resume':g.open(null);break
   case 'expand':this.fullscreen();break
   case 'tab':{
    const before=this.tab
    this.tab=+v;$('search').value=''
    if(this.tab===6||before===6||u?.kind===8)this.choose(null)
    this.places()
    if(this.tab===6){
     const near=stopList(this.busCode).reduce((a,b)=>dist2(g.p,a)<dist2(g.p,b)?a:b)
     this.atlas.focus({x:near.x,z:near.z},Math.max(.041,Math.min(.118,this.atlas.map.clientHeight/4570)))
     const list=$('results'),row=list.querySelector('[data-val="'+near.i+'"]')
     if(row&&list.scrollWidth>list.clientWidth+5)list.scrollLeft=max(0,row.offsetLeft-list.offsetLeft-14)
     else if(row)list.scrollTop=max(0,row.offsetTop-list.offsetTop-list.clientHeight*.29)
    }
    break
   }
   case 'busLine':{
    const line=+v
    if(line===this.busCode&&this.tab===6&&u?.kind===8)break
    const other=transfer(u),p=u||g.p
    const nearest=stopList(line).reduce((a,b)=>dist2(p,a)<dist2(p,b)?a:b)
    g.bus.select(other?.code===line?other:nearest)
    break
   }
   case 'busLink':g.bus.select(transfer(u));break
   case 'switchAtStop':g.bus.transfer();break
   case 'nearbyBus':g.bus.select(g.bus.nearby());break
   case 'station':g.bus.select(matchingStop(u));break
   case 'board':g.bus.board(u,+v);break
   case 'onBus':g.bus.act(v);break
   case 'jumpStop':g.bus.change(+v,true);break
   case 'changeStop':g.bus.change(+v);break
   case 'choose':this.choose(this.entries[+v]);break
   case 'basis':this.sources(u);break
   case 'placeBack':this.choose(u,false);break
   case 'baseSurvey':{
    const a=this.atlas
    a.review=true;$('mapReview').hidden=false;$('reviewMap').setAttribute('aria-pressed','true')
    a.survey.set(true);this.choose(u,true,false);break
   }
   case 'showRoad':this.choose(u,true,!this.overview);break
   case 'seeRef':if(u?.ref)this.choose(u.ref);break
   case 'clearChoice':this.choose(null);break
   case 'focus':this.atlas.focus(g.p,.151);break
   case 'region':this.atlas.region();break
   case 'reviewMap':{
    const t=this.atlas;t.review=!t.review
    if(!t.review&&t.survey.active)t.survey.set(false)
    $('mapReview').hidden=!t.review
    $('reviewMap').setAttribute('aria-pressed',t.review?'true':'false')
    if(t.review&&u&&!t.modified)this.choose(u)
    else t.draw()
    break
   }
   case 'reference':{
    const q=coordinateSearch('https://earth.google.com/web/@37.94542483,115.22068637,39.55a,716.40216666d,35y,0h,0t,0r',g.geo)
    $('search').value='';this.places(false);this.choose(q)
    if(!g.restricted)g.sky.begin(q)
    break
   }
   case 'zoom':this.atlas.zoom(+v);break
   case 'compare': {
    const t=this.atlas
    t.survey.set(!t.survey.active)
    if(u&&!t.modified)this.choose(u)
    else t.draw()
    break
   }
   case 'setSurvey':this.atlas.survey.choose(+v);break
   case 'satellite':if(this.atlas.survey.active)this.atlas.survey.set(false);this.atlas.satellite=!this.atlas.satellite;el?.classList.toggle('active',this.atlas.satellite);this.atlas.draw();break
   case 'favorite':{
    if(!u||u.kind===6)return
    const set=g.favorites
    if(set.has(u.id))set.delete(u.id);else set.add(u.id)
    g.save();this.places(false);this.choose(u,false);break
   }
   case 'markHome':{
    if(!u)break
    p.home={x:u.x,z:u.z,h:u.h||0,id:'mine',name:'我家',area:u.name,kind:6}
    g.save();this.atlas.draw();this.places(false);this.toast('我家已标在 '+u.name+' 附近');this.choose(u,false);break
   }
   case 'home':if(p.home)this.choose(p.home);else this.choose({x:g.p.x,z:g.p.z,id:'here',name:'当前位置',kind:6});break
   case 'rideRoute':{
    if(!u||g.restricted)break
    if(g.p.mode!=='bike')g.motion.change('bike')
    if(g.p.mode!=='bike')break
    g.go(u,false)
    const r=g.navigation.route
    if(r?.cycle&&r.len>8){
     const h=r.at(1).h;g.p.h=h
     g.motion.camera.snap(g.p)
    }
    break
   }
   case 'takeMe':g.go(u,true);break
   case 'route':g.go(u,false);break
   case 'bankSide':{
    if(!u?.basin||g.restricted)break
    const bank=walkToShore(g.geo,u.basin)
    if(!bank){this.toast('没有找到可站立的岸边');break}
    g.travel({name:'岸边 · 游戏估位',...bank},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.125;g.dirty=true
    break
   }
   case 'bankScenes':{
    const t=this.atlas
    t.review=true;$('mapReview').hidden=false;$('reviewMap').setAttribute('aria-pressed','true')
    t.survey.set(true);t.survey.shift(.5);this.choose(u)
    t.survey.choose(2)
    break
   }
   case 'screenFilm':if(!g.restricted)g.sky.begin(nearScreen(g)?byId.mall:byId.beiguo,'film');break
   case 'mallDoor':{
    if(g.restricted)break
    g.travel({name:'辛集万达广场 · 东门',...mallEntry},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.112;g.dirty=true
    break
   }
   case 'xyDoor':{
    if(g.restricted)break
    g.travel({name:'信誉楼商厦 · 门厅',...xyPoint(0,8.98)},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.153;g.dirty=true
    break
   }
   case 'cinemaDoor':{
    if(g.restricted)break
    g.travel({name:'北国商城 · 售票大厅',...entrance},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.103;g.dirty=true
    break
   }
   case 'jingzhou':{
    if(g.restricted)break
    g.travel({name:'京州幸福城 · 门楼',...jingStart},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.157;g.dirty=true
    break
   }
   case 'walkPond':{
    if(g.restricted)break
    g.travel({name:'东巴营村小游园',...poolStart},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.126;g.dirty=true
    break
   }
   case 'courtyard':{
    if(g.restricted)break
    g.travel({name:'清利寺 · 放生池',x:3680.47,z:-1072.96,h:-.03},'walk',true)
    g.motion.camera.mode=0;g.motion.camera.extraPitch=-.192;g.dirty=true
    break
   }
   case 'rideStart':case 'rideChoose':case 'rideAssist':case 'rideModel':rideAction(this,cmd,v);break
   case 'craft':g.craft.open();break
   case 'craftUse':g.craft.interact();break
   case 'sew':g.craft.act(v);break
   case 'cut':g.craft.form?.act(v);break
   case 'pear':g.pear.begin();break
   case 'pearLook':g.pear.rotate();break
   case 'pearGrip':g.pear.grip();break
   case 'pearSelect':g.pear.choose(+v);break
   case 'charmView':
    g.open(null);if(g.p.mode!=='car')g.motion.change('car')
    g.motion.camera.snap(g.p);g.motion.camera.mode=2;break
   case 'hoops':g.hoops.begin();break
   case 'moreShots':if(g.hoops.active)g.hoops.again();break
   case 'exhibition':
    if(g.restricted)break
    g.travel({id:'art',name:'家乡影像展 · 相册自动布展',...doorway},'walk',true)
    g.motion.camera.mode=2;g.motion.camera.extraPitch=-.02;g.dirty=true;break
   case 'orchard':
    if(g.restricted)break
    g.env.setSeason(+v)
    g.travel({...byId.orchard,...groveWalk},'walk',true)
    g.motion.camera.mode=2;g.motion.camera.extraPitch=-.071;g.dirty=true;break
   case 'bloom':
    if(g.restricted)break
    g.env.setSeason(true)
    g.travel({...byId.sakura,...walkStart},'walk',true);break
   case 'season':g.env.setSeason(+v);g.dirty=true;g.save();this.pause();break
   case 'oldWalk':g.street.begin(v===''?-1:+v);break
   case 'streetPause':g.street.toggle();break
   case 'streetClose':g.street.close();break
   case 'leatherVisit':g.travel({name:'辛集国际皮革城 · 西侧入口',...portico},'walk',true);break
   case 'iceFree':g.travel({id:'ice',name:'辛集滑冰馆',x:1926.83,z:-424.35,h:3.143},'walk',true);break
   case 'recoverParked':{
    const car=g.motion.parked
    if(car&&u?.id==='parked')g.travel({x:car.x,z:car.z,h:car.h,surface:car.y-g.geo.height(car.x,car.z),name:'我的车'},'car',true)
    break
   }
   case 'travel':g.travel(u);break
   case 'flyTo':g.travel(u,'fly');break
   case 'cancelNav':g.navigate(null);this.choose(null);this.toast('已结束导航');break
   case 'trip':this.trip=TRIPS[+v];this.tasks();break
   case 'startTrip':g.startTrip(this.trip,v==='reset');break
   case 'repeat':g.startTrip(TRIPS.find(t=>t.id===g.result.id),true);break
   case 'quit':g.quitTrip();break
   case 'returnGoal':g.navigate(g.target,false,true);g.open(null);break
   case 'attraction':g.open('map');this.choose(byId[v]);break
   case 'town':g.open('map');this.choose(g.places.find(q=>q.id===v));break
   case 'shoot':g.album.shoot();break
   case 'filter':g.album.filter();this.photo();break
   case 'stamp':g.album.frame=!g.album.frame;this.photo();break
   case 'shotSave':g.album.save(this.viewer||p.album[0]);break
   case 'viewPhoto':this.viewPhoto(+v);break
   case 'photos':this.album();break
   case 'fromPhoto':if(this.viewer){const q=this.viewer;g.open('map');this.choose({...q,id:'pic',kind:6})}break
   case 'apply':{
    if(g.active?.type==='ride'){this.toast('接送使用统一车色，送达后可换装');break}
    const target=TRIPS.find(t=>t.color===+v)
    if(target&&!p.scores[target.id]){this.trip=target;g.open('tasks');break}
    g.motion.car.color(+v);p.paint=+v;g.dirty=true;g.save();this.garage();this.toast('已换装  ·  '+FINISHES[+v][0]);break
   }
   case 'tryColor':g.open(null);if(g.p.mode!=='car')g.motion.change('car');g.motion.camera.snap(g.p);g.motion.camera.intro();break
   case 'useReward':g.motion.car.color(g.result.color);p.paint=g.result.color;g.save();g.open(null);this.toast('已换装  ·  '+g.result.reward);break
   case 'mute':g.audio.muted=!g.audio.muted;g.save();this.pause();break
   case 'music':g.audio.channel(+v);g.audio.muted=false;this.pause();break
   case 'graphicsMode':g.switchGraphics(!g.env.lite);break
   case 'quality':g.env.setQuality(['low','auto','high'][+v]);g.dirty=true;g.save();this.pause();break
   case 'period':g.period(+v);g.save();this.pause();break
   case 'sky':g.weather(+v);g.save();this.pause();break
   case 'flow':p.autoTime=!!+v;g.save();this.pause();break
   case 'toStart':g.travel(byId.leather);break
   case 'roadside':g.open(null);g.motion.rescue();break
   default:g.controls.run(cmd)
  }
 }
 async fullscreen(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
   else throw Error('fullscreen')
  }catch{this.toast('当前窗口不支持全屏，请用浏览器的全屏功能')}
 }
 menu(page,prev){
  const g=this.game
  this.revoke();this.viewer=null
  $('notification').classList.remove('show');$('hud').hidden=!!page
  const full=page&&page!=='photo'&&page!=='sky'&&page!=='hoops'&&page!=='pear'&&page!=='bus'
  $('pearGame').hidden=page!=='pear'
  $('hoops').hidden=page!=='hoops'
  $('riding').hidden=page!=='bus'
  $('flyover').hidden=page!=='sky'
  document.body.classList.toggle('survey',page==='sky')
  $('panel').hidden=!full;$('panel').dataset.menu=page||''
  $('photo').hidden=page!=='photo'
  document.body.classList.toggle('menu',!!full);document.body.classList.toggle('photo',page==='photo')
  $('mapPanel').hidden=page!=='map';$('menuContent').hidden=page==='map'
  if(page!=='map')$('search').blur()
  if(!page){this.resize();this.hintLife=0;return}
  if(page==='sky'||page==='hoops'||page==='pear'||page==='bus')return
  if(page==='photo'){this.photo();return}
  $('head').innerHTML=`<div class="brand">${logo}<b>归途<span>辛集</span></b></div>
  <nav>${bar.map(([a,n,k])=>btn('show',n+key(k),'',page===a?'current':'',a,n)).join('')}</nav>
  ${btn('resume',key('ESC')+' 继续','play','resume','','继续游戏')}`
  $('menuContent').innerHTML='';$('menuContent').scrollTop=0
  if(page==='rides'){book(this);return}
  if(page==='letter'){letter(this);return}
  if(page==='craft'){g.craft.mount();return}
  if(page==='tasks'){
   if(g.active)this.trip=TRIPS.find(t=>t.id===g.active.id)
   else if(prev==='result')this.trip=TRIPS.find(t=>t.id===g.result.id)
  }
  if(['map','tasks','pause','garage','album','help','credits','result','guaiguai'].includes(page))this[page]()
 }
 map(){
  const g=this.game,a=this.atlas
  $('mapTools').innerHTML=[btn('home','','home','','',g.profile.home?'查看我家':'标记当前位置'),btn('focus','','gps','','','回到当前位置'),btn('region','','expand','','','辛集全域'),btn('satellite','','layers',a.satellite?'active':'','','卫星底图'),btn('zoom','','plus','',1.64,'放大'),btn('zoom','','minus','',.61,'缩小')].join('')
  this.tab=0;$('search').value=''
  this.places();this.choose(g.navigation.dest||null,false)
  a.focus(g.p,max(.043,min(.131,a.map.clientWidth/7000)))
 }
 places(reset=true){
  const g=this.game,search=clean($('search').value).replace(/^(?:河北省)?(?:石家庄市)?辛集市(?=.+)/,'')
  const labels=['地标','乡镇','村街','道路','收藏','街区','公交']
  $('tabs').innerHTML=labels.map((n,i)=>btn('tab',n,'',i===this.tab&&!search?'active':'',i)).join('')
  const lines=$('lines')
  lines.hidden=!!search||this.tab!==6
  if(!lines.hidden)lines.innerHTML=[2,503].map(code=>btn('busLine','<b>'+code+' 路</b> '+(code===2?'范家庄':'小章村'),'',this.busCode===code?'active':'',code,code+' 路 · 高铁站至'+(code===2?'范家庄':'小章村'))).join('')
  const p=g.p,nearest=(a,b)=>dist2(a,p)-dist2(b,p)
  let arr=g.places,exact=null
  if(search){
   const water=/水面|池塘|水塘|水池|徐家庄村南/.test(search)?g.geo.basins.map(q=>basinMark(q)):[]
   arr=[...g.places,...(g.motion.parking?[g.motion.parking]:[]),...water,...allStops,...(g.profile.home?[g.profile.home]:[])].filter(a=>clean(a.name).includes(search)||a.aliases?.some(s=>clean(s).includes(search)))
   const quality=a=>(search==='x002'&&a.id==='road-X002'?1.5:0)+(clean(a.name)===search?0:a.aliases?.some(s=>clean(s)===search)?1:clean(a.name).startsWith(search)?2:3)+(a.kind===8&&!/公交|503|2路/.test(search)?1.28:0)
   const importance=a=>a.kind===4?10:a.kind===8?-.1:a.kind
   arr.sort((a,b)=>quality(a)-quality(b)||importance(b)-importance(a)||nearest(a,b))
   exact=coordinateSearch($('search').value,g.geo)
   if(exact){
    arr=exact.error?[]:[exact]
   }else if(search.length>=4){
    const nodes=findCrossings(search,g.geo.crossings,p)
    arr=[...nodes,...arr.filter(q=>!nodes.includes(q))]
   }
  }else{
   if(this.tab===4)arr=[...(g.profile.home?[g.profile.home]:[]),...[...arr,...allStops].filter(q=>g.favorites.has(q.id))]
   else if(this.tab===6)arr=stopList(this.busCode)
   else{
    arr=arr.filter(q=>!q.searchOnly&&(q.kind===[4,1,0,5,null,7][this.tab]||this.tab===1&&q.kind===3))
    if(this.tab>0)arr.sort(nearest)
   }
  }
  if(!search&&(this.tab===0||this.tab===4)&&g.motion.parking)arr=[g.motion.parking,...arr]
  this.entries=arr
  const results=$('results')
  const cap=search?'找到 '+arr.length+' 项':this.tab===2?arr.length+' 个村街 · 331 个地图点':this.tab===0?'已点亮 '+Object.keys(g.profile.visited).length+' / '+POIS.length:this.tab===4?'常去的地方':this.tab===6?'高铁站至'+arr.at(-1).name+' · 站位估算':arr.length+' 处 · 按距离排序'
  results.innerHTML=`<div class="miniTitle">${cap}</div>`+arr.map((q,i)=>{
   const seen=q.kind===4?g.profile.visited[q.id]:q.kind===1?g.profile.towns[q.code]:false
   const flag=g.favorites.has(q.id)
   const name=`<span>${search&&q.kind===8?'<em class="lineCode">'+q.code+' 路</em>':''}${esc(q.name)}${flag?icon('star','fave'):''}<small>${q.subtitle?esc(q.subtitle):q.id==='mine'?esc(q.area):catName[q.kind]}</small></span><b>${q.ref?'仅有参照':q.shared?'共用点':asDist(dist(p,q))}</b>`
   return btn('choose',name,seen?'check':placeIcon(q),'placeRow'+(seen?' seen':'')+(this.selection===q?' selected':''),i,q.name)
  }).join('')+(arr.length?'':`<p class="empty">${search?exact?.error||'没找到。也可以输入路口、WGS84 坐标或 Google Earth 长链接。':'选中地点后点星标，常去的地方就会出现在这里。'}</p>`)
  if(reset){results.scrollTop=0;results.scrollLeft=0}
  if(exact&&!exact.error&&reset)this.choose(exact)
  else if(reset&&this.selection&&(this.selection.id==='ll'||search&&!arr.includes(this.selection)))this.choose(null)
 }
 chooseFirst(){if(this.entries?.length>0){this.choose(this.entries[0]);$('search').blur()}}
 sources(q){
  const entry=evidence(q)
  if(!entry)return
  const [title,reason,...refs]=entry,geo=this.game.geo,at=pinOf(q),v=q.viewpoint
  const [lon,lat]=geo.toLonLat(at.x,at.z)
  const link=earthLookAt(lon,lat,v?.elevation??geo.height(at.x,at.z)+32,v?.range||716.4,v?.fov??35,v?.bearing??0,v?.tilt??0)
  $('selection').innerHTML=`<div class="selectInfo"><div><span>位置依据　·　${esc(q.name)}</span><h2>${title}</h2></div><div>${btn('placeBack','','close','','','返回地点')}</div></div>
  <div class="sourceText">${reason}</div><div class="sourceLinks">${refs.map(([name,u])=>url(u,name+' ↗')).join('')}</div>
  <div class="sourceBar">${btn('placeBack','返回地点','','secondary')}${url(link,'Earth ↗')}${btn('baseSurvey','卫星对照','layers','primary')}</div>`
 }
 choose(q,focus=true,overview=!focus&&q===this.selection&&this.overview){
  const g=this.game,n=g.navigation,p=g.p
  this.highlight=selectedWays(g.geo,q)
  this.overview=!!(overview&&this.highlight.length)
  this.selection=q;this.previewRoute=null
  const el=$('selection')
  for(const a of $('results').querySelectorAll('.placeRow'))a.classList.toggle('selected',!!q&&this.entries[+a.dataset.val]===q)
  el.hidden=!q
  if(!q){this.atlas.draw();return}
  if(q.basin){
   const actions=(g.restricted?'':btn('bankSide','到岸边','walk','primary')+btn('aerial','俯瞰','eye','secondary'))+btn('bankScenes','两期卫星图','gps','secondary')
   el.innerHTML=`<div class="selectInfo"><div><span>${esc(q.subtitle)}</span><h2>${esc(q.name)}</h2></div>
    <div>${btn('clearChoice','','close','','','收起')}</div></div>
    <p>${esc(q.note)}</p><div class="actionRow">${actions}</div>`
   if(focus){
    const t=this.atlas,m=t.map,a=q.basin
    const offset=(t.survey.active?m.clientWidth<710?143:120:t.review&&m.clientWidth<710?97:48)
    const free=m.clientHeight-el.offsetHeight-offset
    const k=clamp(min(m.clientWidth/(a.x1-a.x0+80),free/(a.z1-a.z0+67)),.27,1.56)
    t.focus({x:q.x,z:q.z+(el.offsetHeight-offset)*.5/k},k)
   }else this.atlas.draw()
   return
  }
  if(q.kind===8){
   const star=btn('favorite','','star',g.favorites.has(q.id)?'marked':'','',g.favorites.has(q.id)?'取消收藏':'收藏车站')
   let actions=''
   if(!g.restricted){
    const link=transfer(q)
    if(canBoard(q,1))actions+=btn('board','乘车往'+stopList(q.code).at(-1).name,'bus','primary',1)
    if(canBoard(q,-1))actions+=btn('board','乘车往高铁站','bus','primary',-1)
    if(link)actions+=btn('busLink','换乘 '+link.code+' 路','bus','secondary')
    actions+=btn('route','导航到站','route','secondary')
   }
   el.innerHTML=`<div class="selectInfo"><div><span>${q.subtitle}　·　距你 ${asDist(dist(p,q))}</span><h2>${q.name}</h2></div>
    <div>${star}${btn('clearChoice','','close','','','收起')}</div></div>
    <p>${g.restricted?'计时结束后可以乘车。':q.note}</p><div class="actionRow">${actions}</div>`
   if(focus){
    const k=clamp(this.atlas.map.clientHeight/2830,.149,.333)
    this.atlas.focus({x:q.x,z:q.z+(el.offsetHeight*.5-(this.atlas.review&&this.atlas.map.clientWidth<710?43:0))/k},k)
   }else this.atlas.draw()
   return
  }
  if(q.ref){
   const star=btn('favorite','','star',g.favorites.has(q.id)?'marked':'','',g.favorites.has(q.id)?'取消收藏':'收藏条目')
   el.innerHTML=`<div class="selectInfo"><div><span>辛集镇 · ${q.subtitle}</span><h2>${q.name}</h2></div>
     <div>${star}${btn('clearChoice','','close','','','收起')}</div></div>
     <p>${q.note}</p><div class="actionRow">${btn('seeRef','查看参照点 · '+q.ref.name,'pin','secondary')}</div>`
   if(focus)this.atlas.focus({x:q.ref.anchor.x,z:q.ref.anchor.z+el.offsetHeight*1.39},.349)
   else this.atlas.draw()
   return
  }
  const seen=g.profile.visited[q.id]
  const cap=q.kind===4?(seen?'已点亮':'未探索'):q.subtitle||catName[q.kind]||'目的地'
  const direct=dist(p,q),km=asDist(direct)
  const near=direct<=stopAtRoad(g.geo,q,stopDistance(q))&&rightLevel(g.geo,p,q)
  let route,car,ride
  if(!near)car=approach(g.geo,g.geo.plan(p,q))
  if(g.navigation.dest===q)route=g.navigation.route
  else route=(!g.active&&activePath(g.geo,p,q))||car
  if(!g.active&&p.mode==='car'&&route&&!route.walk&&direct>150&&direct<2460&&route.len>direct*1.68){
   const alt=activePath(g.geo,p,q,'bike')
   if(alt&&alt.len<route.len*.73)ride=alt
  }
  this.previewRoute=route
  const atHome=g.profile.home&&dist(g.profile.home,q)<2,saved=g.favorites.has(q.id),far=route?.to?.d>80
  const info=route?.walk?(route.cycle?'骑行 ':'步行 ')+asDist(route.len):route?'道路 '+asDist(route.len)+(route.trail?'　步行约 '+asDist(route.trail.len):far?'　余下直线 '+asDist(route.to.d):''):'直线 '+km
  const fav=q.kind!==6?btn('favorite','','star',saved?'marked':'','',saved?'取消收藏':'收藏地点'):''
  let actions=''
  if(g.active?.type==='ride')actions=btn('resume','继续接送','car','primary')+btn('show','行程','tasks','secondary','rides')
  else if(g.restricted)actions='<p class="restricted">正在挑战「'+g.active.name+'」。从路书结束挑战后可切换目的地。</p>'
  else{
   if(n.dest===q&&!g.target)actions+=btn('cancelNav','取消导航','close','secondary')
   else actions+=btn('route','导航','route','secondary')
   if(car&&!(n.needWalk&&q===n.dest))actions+=btn('takeMe','自动领航','car','secondary')
   if(ride)actions+=btn('rideRoute','骑行 '+asDist(ride.len),'bike','secondary')
   actions+=btn('travel','快速抵达','bolt',q.id==='shangchang'||q.id==='road-商场街'||q.id==='mall'||q.id==='beiguo'?'secondary':'primary')
   if(q.id==='mall')actions=btn('mallDoor','逛万达','walk','primary')+btn('pear','夹娃娃','star','secondary')+actions
   if(q.id==='xinyulou')actions+=btn('xyDoor','走到门前','walk','secondary')
   if(q.id==='beiguo')actions=btn('screenFilm','看电影','play','primary')+btn('cinemaDoor','进大厅','walk','secondary')+actions
   if(q.id==='area-172')actions+=btn('jingzhou','走进门楼','walk','secondary')
   if(q.id==='area-baying'||q.id==='p104206')actions+=btn('walkPond','走小桥','walk','secondary')
   if(q.id==='area-qingli')actions+=btn('courtyard','游园','walk','secondary')
   if(q.id==='area-park6')actions+=btn('hoops','投篮','flag','secondary')
   if(q.id==='art')actions+=btn('exhibition','看展','walk','secondary')
   if(q.id==='orchard'||q.id==='p201204')actions=btn('orchard','赏梨花','walk','primary',1)+btn('orchard','看挂果','sun','secondary',0)+actions
   if(q.id==='sakura')actions+=btn('bloom','赏樱','walk','secondary')
   if(q.id==='shangchang'||q.id==='road-商场街')actions=btn('oldWalk','逛老街','walk','primary')+actions
   if(q.id==='leather')actions+=btn('leatherVisit','逛皮革城','walk','secondary')
   if(q.id==='leather'||q.id==='area-furs')actions+=btn('craft','皮贴画','leather','secondary')
   const share=RIDES.find(t=>t.anchors[0][0]===q.id&&!g.profile.rides[t.id])||RIDES.find(t=>t.anchors[0][0]===q.id)
   if(share&&!g.active)actions+=btn('rideChoose','捎你一程','car','secondary',share.i)
   if(q.id==='ice')actions+=btn('iceFree','入馆','walk','secondary')
   if((q.kind===4||q.kind===7||q.link)&&matchingStop(q))actions+=btn('station','乘公交','bus','secondary')
   if(hasVista(q.id))actions+=btn('vista','取景','photo','secondary','','对照家乡取景机位')
   actions+=btn('aerial','俯瞰','eye','secondary')+btn('flyTo','','fly','secondary','','飞到上空')
  }
  if(q.id==='parked'&&!g.restricted)actions=(g.target||near?'':n.dest===q?btn('cancelNav','取消导航','close','secondary'):btn('route',p.mode==='walk'?'步行找车':'导航找车','route','secondary'))+btn('recoverParked','回到驾驶位','car','primary')
  if(this.highlight.length)actions=btn('showRoad',this.overview?'看落点':'看沿线',this.overview?'pin':'expand','secondary')+actions
  el.innerHTML=`<div class="selectInfo"><div><span>${cap}　·　${info}</span><h2>${esc(q.name)}</h2></div>
   <div>${evidence(q)?btn('basis','依据','','whyPlace','','查看位置依据'):''}${fav}${q.id==='parked'?'':btn('markHome','','home',atHome?'marked':'','','把这里标为我家')}${btn('clearChoice','','close','','','收起')}</div></div>
   ${this.overview?'<p class="lineLegend"><i></i> 青色为已知路段，导航至图钉。</p>':q.note?'<p>'+esc(q.note)+'</p>':''}
   <div class="actionRow">${actions}</div>`
  if(this.overview&&focus){
   this.atlas.showWays(this.highlight,el)
  }else if(focus){
   const pair=q.id==='mall'||q.id==='leather',w=this.atlas.map.clientWidth
   const oldTown=['shangchang','jinlu','yiji','peace','tower','football','aosen'].includes(q.id)
   const center=pair?{x:1491,z:-2073}:pinOf(q)
   const native=q.id==='parked'?.81:q.layerKey?clamp(w/1020,.51,1.32):pair?Math.max(.138,Math.min(.98,(w-266)/415)):oldTown?Math.max(.41,Math.min(.91,w/810)):q.kind===4||q.kind===7||q.names||q.id==='ll'?Math.max(.26,Math.min(.725,w/1170)):Math.max(.078,Math.min(this.atlas.full.k,.33))
   const split=this.atlas.survey.active,k=split?clamp(native,.246,.43):native
   this.atlas.focus({x:center.x,z:center.z+(el.offsetHeight*.494-(split?(w<710?71:60):this.atlas.review&&w<710?41:0))/k},k)
  }else this.atlas.draw()
 }

 tasks(){
  const g=this.game,p=g.profile,t=this.trip,a=g.active,tour=t.type==='tour',score=p.scores[t.id]
  const left=TRIPS.map((q,i)=>btn('trip',`<div><small>${q.tag}</small><strong>${esc(q.name)}</strong></div>${p.scores[q.id]?icon('check','tick'):a?.id===q.id?'<em>进行中</em>':icon('chevronR','quiet')}`,tripIcon(q),'tripRow'+(t===q?' selected':''),i,q.name)).join('')
  const stages=tour?`<div class="stops">${t.stops.map((s,j)=>btn('attraction',byId[s].name,j<p.tour||score?'check':'pin',p.tour===j?'on':'',s)).join('')}</div>`:`<div class="tripRoad"><span>${icon('pin')}${t.start.name}</span><i></i><span>${icon('flag')}${t.end.name}</span></div>`
  const meta=tour?['停靠',t.stops.length+' 站']:['限时',asTime(t.goal)]
  const active=a?.id===t.id
  const start=active?btn('resume','继续挑战','play','primary')+btn('quit','结束挑战','close','secondary')+(tour?btn('returnGoal','导航到下一站','route','secondary'):''):a?btn('quit','结束当前挑战','close','secondary'):btn('startTrip',tour&&p.tour?'继续采风':tour?'从皮革城出发':'从起点出发','play','primary')+(tour&&p.tour?btn('startTrip','重拍','refresh','secondary','reset'):'')
  const list=$('tripList'),scroll=list?.scrollTop||0
  $('menuContent').innerHTML=`<div class="trialbook">
    <div class="trialside">${section('路书','完成 '+Object.keys(p.scores).length+' / '+TRIPS.length)}<div id="tripList">${btn('show','<div><small>接送 · 4</small><strong>捎你一程</strong></div><em>'+Object.keys(p.rides).length+' / 10</em>','car','tripRow sharedLink','rides','捎你一程')}${left}</div>${btn('craft','<div><small>自由体验 · 3</small><strong>皮贴画</strong></div><em>'+g.craft.count+' / 12</em>','leather','tripRow studioLink','','皮贴画')}</div>
    <div class="trialDetails">
     <div class="badge">${icon(tripIcon(t))} ${t.tag} <b>/</b> ${size(TRIPS.indexOf(t)+1)}</div>
     <h1>${t.name}</h1>
     <p>${t.text}</p>
     ${stages}
     <div class="records"><div>${meta[0]}<b>${meta[1]}</b></div><div>${tour?'进度':'个人最佳'}<b>${tour?(score?'已完成':(p.tour||0)+' / 5'):score?asTime(score):'—'}</b></div>
     <div>${score?'已解锁':'完成奖励'}<b class="paintReward"><i style="background:#${FINISHES[t.color][1].toString(16).padStart(6,'0')}"></i>${t.reward}</b></div></div>
     ${a&&!active?'<p class="warn">当前正在进行「'+a.name+'」，结束后可以选择其他路线。</p>':''}
     <div class="actionRow">${start}</div>
    </div></div>`
  const row=$('tripList').querySelector('.selected'),scroller=$('tripList')
  scroller.scrollTop=scroll
  if(row){
   const rect=row.getBoundingClientRect(),edge=scroller.getBoundingClientRect()
   if(rect.left<edge.left||rect.right>edge.right)scroller.scrollLeft+=rect.left-edge.left-(edge.width-rect.width)*.5
   if(rect.top<edge.top||rect.bottom>edge.bottom)scroller.scrollTop+=rect.top-edge.top-(edge.height-rect.height)*.5
  }
 }
 result(){
  const {result:q}=this.game
  const tour=q.type==='tour'
  $('menuContent').innerHTML=`<div class="finish"><span>${icon(q.win?'award':'time')}　${q.name}</span>
   <h1>${q.win?(q.best&&q.previous?'刷新纪录':tour?'采风完成':'挑战完成'):'时间到'}</h1>
   <div class="finishTime">${tour?'5 / 5':asTime(q.elapsed)}</div>
   <p>${q.win?(q.previous?'已拥有车漆 ':'解锁车漆 ')+q.reward:'目标用时 '+asTime(q.goal)+'，再试一趟。'}</p>
   <div class="actionRow">${q.win?btn('useReward','换上'+q.reward,'car','primary'):btn('repeat','重新出发','refresh','primary')}${btn('resume','自由探索','route','secondary')}${btn('show','路书','tasks','secondary','tasks')}</div>
  </div>`
 }
 garage(){
  const g=this.game,p=g.profile
  $('menuContent').innerHTML=`<div class="garage">${headline('XINJI　/　'+(g.motion.car.touring?'S 960':'GT 960'),'车库')}
  <div class="actionRow motorChoice">${btn('rideModel','GT 960　跑车','car',g.motion.car.touring?'secondary':'primary',0)}${btn('rideModel','S 960　四门轿车',g.rides.unlocked?'car':'lock',g.motion.car.touring?'primary':'secondary',1)}${g.rides.unlocked?'':btn('show','首次接送解锁','chevronR','secondary','rides')}</div>
  ${p.pears.won?`<div class="garagePears"><div><b>车内挂件</b><small>点按佩戴或取下</small>${btn('charmView','驾驶舱查看','eye','secondary')}</div><div class="pearGallery">${collection(p.pears)}</div></div>`:''}
  <p>完成路书解锁车漆，点击色样即可换装。</p>
  <div class="paintGrid">${FINISHES.map(([name,c],i)=>{
   const hex=c.toString(16).padStart(6,'0')
   const t=TRIPS.find(t=>t.color===i),open=!t||p.scores[t.id]
   const text=`<div class="colorSample" style="--paint:#${hex}">${p.paint===i?icon('check'):open?'':icon('lock')}</div>
   <div class="colorName"><b>${name}</b><small>${p.paint===i?'使用中':open?'换装':'完成「'+t.name+'」'}</small></div>`
   return btn('apply',text,'','colorChoice'+(p.paint===i?' active':''),i,open?'换上'+name:'查看'+t.name)
  }).join('')}</div>
  <div class="actionRow">${btn('tryColor','回到车旁','car','primary')}${btn('show','去挑战','tasks','secondary','tasks')}</div>
  </div>`
 }
 revoke(){if(this.blobURL){URL.revokeObjectURL(this.blobURL);this.blobURL=null}}
 album(){
  this.revoke();this.viewer=null
  const g=this.game,p=g.profile
  $('menuContent').innerHTML=`<div class="gallery">
   <div class="albumTitle">${headline('XINJI　/　记忆','旅途相册')}${btn('photo','拍张照片','photo','primary')}</div>
   <p>${p.album.length?'保留最近 36 张。选中照片可下载，或在地图上重访拍摄地点。':'在旅途中按 P 取景，按空格拍照。'}</p>
   <div class="film">${p.album.map((e,i)=>btn('viewPhoto',`<img src="${esc(e.thumb)}" alt="${esc(e.name)}"><div>${esc(e.name)}<b>${esc(e.time)}</b></div>`,'','filmItem',i,e.name)).join('')}</div>
   ${section('地标足迹',Object.keys(p.visited).length+' / '+POIS.length)}
   <div class="stamps">${POIS.map(q=>btn('attraction',q.name,p.visited[q.id]?'check':'pin',p.visited[q.id]?'collected':'',q.id)).join('')}</div>
   ${p.journal?section('老街记忆',memoryStops.filter((q,i)=>p.journal&(1<<i)).length+' / 7')+'<div class="stamps">'+memoryStops.map((q,i)=>p.journal&(1<<i)?btn('oldWalk',q.name,'check','collected',i,'重访'+q.name):btn('attraction',q.name,'pin','','shangchang')).join('')+'</div>':''}
   ${section('乡镇足迹',Object.keys(p.towns).length+' / '+g.geo.towns.length)}
   <div class="stamps">${g.places.filter(a=>a.kind===1).map(q=>btn('town',q.name,p.towns[q.code]?'check':'pin',p.towns[q.code]?'collected':'',q.id)).join('')}</div>
  </div>`
 }
 async viewPhoto(i){
  const g=this.game,p=g.profile
  const shot=this.viewer=p.album[i]
  if(!shot)return
  this.revoke()
  $('menuContent').innerHTML=`<div class="viewer">
   <div>${btn('photos','相册','chevronL','secondary')}<h2>${esc(shot.name)}　<small>${esc(shot.time)}</small></h2>
   ${btn('fromPhoto','地图','pin','secondary')}${btn('shotSave','下载','download','primary')}</div>
   <div class="fullImage"><img src="${esc(shot.thumb)}" id="fullImage" alt="${esc(shot.name)}"></div></div>`
  const blob=await g.album.file(shot)
  if(blob&&this.viewer===shot&&$('fullImage'))$('fullImage').src=this.blobURL=URL.createObjectURL(blob)
 }
 pause(){
  const g=this.game,p=g.profile,e=g.env,hr=e.hour,sound=g.audio,sun=e.sunlight(g.p)
  const sc=$('menuContent').scrollTop
  $('menuContent').innerHTML=`<div class="preferences">
   <section class="journey">
    ${headline('旅途暂停　 /　 XINJI','归途 · 辛集')}
    <div class="stats"><div><b>${(p.distance/1000).toFixed(1)}</b> km<span>累计里程</span></div><div><b>${p.top}</b> km/h<span>最高时速</span></div><div><b>${p.drift}</b> 分<span>最佳漂移</span></div></div>
    ${btn('resume','继续游戏','play','primary wide')}
    <div class="pauseLinks">
     ${btn('show','玩法指南','help','secondary','help')}
     ${btn('expand','切换全屏','expand','secondary')}
     ${btn('roadside','道路救援','refresh','secondary')}
     ${!g.active?btn('show','捎你一程','car','secondary','rides'):''}${g.active?btn('quit',g.active.type==='ride'?'结束行程':'结束挑战','close','secondary'):btn('toStart','回到皮革城','home','secondary')}
     ${!g.restricted?btn('bringPup',g.buddy.enabled?'让乖乖回家':'带乖乖散步','paw','secondary'):''}
     ${!g.restricted?btn('screenFilm','看《归途》','play','secondary'):''}
     ${btn('saves','旅程存档','download','secondary')}${btn('show','地图与署名','info','secondary','credits')}
    </div>
    <small>${g.storage?'进度自动保存在当前设备':'当前窗口无法持久保存进度，请导出重要照片'}</small>
   </section>
   <section class="prefs">
    ${section('世界',sun.date+'　日出 '+clockText(sun.rise+1/120)+'　日落 '+clockText(sun.set+1/120))}
    ${choice('季节',`<div class="pills">${[1,0,2,3].map(i=>btn('season',SEASONS[i].name,'',e.season===i?'active':'',i,SEASONS[i].date+' '+SEASONS[i].name)).join('')}</div>`)}
    ${choice('天气',radioBar(e.skies,e.weather,'sky'))}
    ${choice('乖乖',radioBar(['不穿毛衣','穿毛衣'],Number(p.pupSweater!==false),'pupOutfit'))}
    ${choice('时段',radioBar(PERIODS,timeSlot(hr,sun),'period'))}
    ${choice('北京时间',`<div class="vol"><input id="daytime" type="range" min="0" max="1439" step="1" value="${Math.floor(hr*60)}" aria-label="北京时间（分钟）"><span id="dayText">${clockText(hr)}</span></div>`)}
    ${choice('时间流动',radioBar(['固定','移动时流动'],Number(p.autoTime),'flow'))}
    ${e.lite?'':choice('画质',radioBar(['流畅','均衡','精细'],['low','auto','high'].indexOf(e.quality),'quality'))}
    ${!g.active&&g.storage?choice(e.lite?'兼容模式':'标准模式',btn('graphicsMode',e.lite?'以标准模式重进':'以兼容模式重进','refresh','secondary')):''}
    ${section('声音')}
    ${choice('总音量',`<div class="vol">${btn('mute','',sound.muted?'mute':'sound','',0,'切换静音')}<input id="vol" type="range" min="0" max="100" value="${round(sound.volume*100)}" aria-label="总音量"><span id="volText">${round(sound.volume*100)}%</span></div>`)}
    ${choice('电台',radioBar(['关闭',...CHANNELS.slice(1)],sound.radio,'music'))}
   </section></div>`
  $('menuContent').scrollTop=sc
  $('daytime').oninput=ev=>{
   e.hour=Number(ev.target.value)/60;g.dirty=true
   $('dayText').textContent=clockText(e.hour)
   const now=timeSlot(e.hour,sun)
   for(const b of $('menuContent').querySelectorAll('[data-act="period"]'))b.classList.toggle('active',Number(b.dataset.val)===now)
  }
  $('daytime').onchange=()=>g.save()
  $('vol').oninput=e=>{
   sound.volume=e.target.value*.01;sound.muted=false
   $('volText').textContent=e.target.value+'%';$('vol').previousElementSibling.innerHTML=icon('sound')
  }
 }
 guide(id){
  const g=this.game
  const site=Object.hasOwn(byId,id)?byId[id]:id.startsWith('area-')&&g.places.find(q=>q.id===id)
  if(site){
   g.open('map',true)
   this.choose(site)
  }else if(id==='bus'){
   g.open('map',true);this.action('tab','6')
  }else if(['help','pause','rides','tasks','album','garage','map','guaiguai'].includes(id)){
   g.open(id,true)
  }
 }
 guaiguai(){
  const g=this.game,off=g.restricted||indoor(g.p)||g.p.skating
  const tip=off?'先回到室外自由漫步，点爪印就能叫它出来。':this.touch?
   '点「扔球」，等乖乖把球叼回来。站在它身边，点「摸一摸」。':
   '按 X 扔球。等它叼回来，走近按 H 摸摸头。'
  $('menuContent').innerHTML=`<div class="meetPup">
   <div class="pupPortrait"></div>
   <section class="journey">
    ${headline('归途 · 辛集　/　泰迪','带乖乖散步')}
    <p>${tip}</p>
    ${radioBar(['不穿毛衣','穿毛衣'],Number(g.profile.pupSweater!==false),'pupOutfit')}
    ${off?btn('resume','继续游戏','play','primary'):btn('meetPup','叫乖乖过来','paw','primary')}
   </section>
  </div>`
  const box=$('menuContent').querySelector('.pupPortrait')
  imageFor(g.profile.pupSweater===false?'media/guaiguai-curls.webp':'media/guaiguai.webp').then(img=>{
   img.alt='乖乖抬头看着你';box.append(img)
  }).catch(()=>{box.hidden=true})
 }
 help(){
  const picks=[
   ['mall','万达广场','二楼夹梨宝，三楼看电影','star'],
   ['leather','皮革城','从西门进场，做皮贴画','leather'],
   ['shangchang','逛老街','从老图书馆走到旧日杂','walk'],
   ['rides','捎你一程','接送乘客，解锁四门轿车','car'],
   ['bus','坐公交','2 路进老城，503 路去位伯','bus'],
   ['art','我的影展','在赵望云艺术馆看相册上墙','photo'],
   ['area-park6','辛中公园','五点投篮，绿区松手','flag'],
   ['ice','滑冰馆','从北门进去，走上冰面','bolt'],
   ['orchard','百年梨园','选赏梨花或看挂果','sun'],
   ['sakura','府北街','沿樱花路走到教育路','pin'],
   ['tasks','路书与挑战','送画、采风、滑冰、空中穿环','tasks'],
   ['guaiguai','带乖乖散步','扔个球给它，再摸摸头','paw']
  ]
  const links=picks.map(([id,name,tip,mark])=>btn('guide',`<span><b>${name}</b><small>${tip}</small></span>${icon('chevronR')}`,mark,'',id,name+' · '+tip)).join('')
  const layouts=[
   ['在路上',[['W A S D','油门、刹车和转向'],['Shift','加速、跑步或骑行助力'],['空格','手刹漂移，步行或骑行时跳跃'],['E','开门上下车，行驶中会先停车。再按一次取消停车，离车较远可召回。地图上搜「我的车」可找回停车位。'],['B','骑车或步行'],['F','起飞或在附近降落'],['空格 / Q','飞行中升高或下降'],['R','回到道路，飞行中拉高'],['H / L','鸣笛 / 开关车灯'],['滑冰馆','步行上冰，W 蹬冰，A / D 压弯，空格刹停']]],
   ['皮都手作',[['3','看手作册和图案，已收集的皮料可以反复使用。'],['回车','在原辅材料市场挑选边角料，到皮革城一楼的皮艺手作店拼贴。'],['拖放','把每片皮料拖到对应轮廓，压印后缀在背包上。手作册里可以更换或导出作品。']]],
   ['看世界',[['电影','到万达三楼影城或北国商城售票大厅按回车，也可在暂停菜单看《归途》。空格暂停，左右换镜，P 照相。'],['6','去万达二楼夹梨宝。WASD 或点按瞄准盘，白圈变绿时按空格下爪。车库可换挂件。'],['5','带泰迪乖乖一起散步，再按一次送它回家。X 朝空地扔球，H 唤回或摸头。上车或进馆后它会暂时离开。'],['取景','地图选「取景」后用左右键切换机位，拖动调整，T 改时段，Y 换天气，空格拍照。'],['地图','粘贴 Google Earth 长链接，点「俯瞰」查看同一位置。按 G 或点「影像对照」左右比较。'],['公交','地图选 2 路或 503 路。V 换座，空格暂停，M 选站或换乘，X 倍速，E 下车。'],['投篮','地图搜辛中公园，选择「投篮」。按住空格或力度条，在绿区松开。'],['拖动','环绕观察，步行时控制朝向'],['滚轮','拉近或拉远镜头'],['V','切换视角，含第一人称'],['C','向后看'],['T / Y','切换时间 / 天气'],['画质','均衡、精细会按显卡能力启用近景阴影和柔光。画面卡顿时用流畅。'],['N','切换电台'],['U','显示或隐藏界面'],['P','取景或退出，空格拍照'],['O','打开相册与足迹']]],
   ['找回家乡',[['M','地图选点、搜索村街或核对坐标'],['G','跟随导航自动驾驶，再按接管'],['X','切换领航速度'],['J','路书与挑战'],['2','车库换车与换色'],['4','捎你一程 · 驶入黄框停稳，接送乘客，收集留言。'],['Esc / K','暂停、返回和设置'],['公交','2 路进老城，503 路往位伯。车上按 M 可选站，停在共同站点时可以换乘。'],['地图','拖动平移，滚轮或双指缩放'],['小房子','把选中的地方标为我家'],['星标','把地点放进收藏']]]
  ]
  $('menuContent').innerHTML=`<div class="manual">${headline('XINJI　/　玩法指南','今天去哪儿？')}
  ${this.game.restricted?'<p>当前行程结束后可从这里挑选玩法。</p>':`<div class="guideTrips">${links}</div>`}
  ${section('操作说明')}
  <div class="manualGrid">${layouts.map(([name,rows])=>`<div>${section(name)}${rows.map(([a,b])=>`<p>${key(a)}${b}</p>`).join('')}</div>`).join('')}</div>
  <p>手机上，左手按方向键，左右拖动微调转向。右手按住黄色踏板正常前进，或只按住闪电键加速前进，松手收油。步行时，按住闪电键就能跑，左手滑动选方向。标准手柄可用左摇杆转向、右摇杆观察、扳机加减速。计时挑战禁用传送和领航。</p>
  <div class="actionRow">${btn('back','返回','chevronL','secondary')}${btn('show','查看地图','map','primary','map')}</div></div>`
 }
 credits(){
  const g=this.game.geo
  $('menuContent').innerHTML=`<article class="sources">
   ${headline('XINJI　/　01','这座辛集从哪里来')}
   <p>《归途 · 辛集》是一款原创单人探索游戏。道路、地表和建筑位置取材于公开地理数据，城市立面、车辆、人物与任务为游戏创作。外观、村名、路况和地标落点存在估计与取舍，仅供游戏探索。</p>
   <h3>捎你一程</h3>
   <p>创作灵感来自${url('https://www.xinhuanet.com/politics/2018-02/09/c_1122395844.htm','新华社对辛集春运返乡活动的报道')}。原报道讲述出租车司机利用返程捎老乡回家。游戏里的市内行程、停车点、乘客、留言和车辆均为虚构。</p>
   <h3>世界与地图</h3>
   <p>辛集市政府《${url('https://www.xinji.gov.cn/html/zjxj_xjjs/135580.html','发展概况')}》列出 2025 年市域面积 951 km²。游戏采用开源地图近似轮廓，不用于界址认定。</p>
   <p>按${url('https://www.xinji.gov.cn/html/zjxj_xzqh/62118.html','市政府行政区划')}和${url('https://www.xzqh.org/show/china/2023/13/130181.html','2023 年统计区划目录')}核对 8 镇、7 乡和 344 个村街的名称。330 个村庄各有地图点，旧垒头一至四村共用 1 点。老城十街只列名称，另可查看${url('https://www.sohu.com/a/1055840350_121123992','2026 年招生通告')}提到的学校。地图点不代表辖区或村委会地址。</p>
   <p>道路层级及街区配色参考${url('https://www.xinji.gov.cn/html/gggs/170925.html','市国土空间总体规划公开稿')}。万达周边民安街、和谐路、永安街部分路段和进出口为估算。府北街附近住宅参考十期卫星影像的楼顶和阴影，矮楼、楼层数和入口仍有偏差。</p>
   <p>孔雀城按${url('https://zjj.sjz.gov.cn/attachments/1/202502/19/%E9%99%84%E4%BB%B62%EF%BC%9A2024%E5%B9%B4%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520250219135004209.pdf#page=16','地宝评估台账')}与${url('https://zjj.sjz.gov.cn/attachments/1/202411/21/%E9%99%84%E4%BB%B62.2024%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520241121114555716.pdf#page=16','城宇评估台账')}放在文昌路东、原平安街北。${url('https://www.thepaper.cn/newsDetail_forward_5057385','2019 年辛集发布名单')}写作路西，${url('https://zjj.sjz.gov.cn/attachments/1/202411/21/%E9%99%84%E4%BB%B62.2024%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520241121114555716.pdf#page=63','另一条评估记录')}把金碧花园记在路西。游戏标出推定位置。</p>
   <p>京州幸福城与澳森诚园在农贸街南侧，门楼和住宅沿用公开的街区位置，京州幸福城的墙面与门楼参考${url('https://mfang.58.com/sjz/xinfang/xq100514457/','小区实景')}。保留开放地图的院内通道，门楼朝向、楼层与花园为游戏估算。农化街和化工路北段的路名按公开地图对照推定。</p>
   <p>从文昌路往东依次为九方文昌园、天润家园、万达、皮革城。文昌园和天润之间的界线按楼群分布估算。万达南侧部分地图写作文安街，按商户登记与高德地址保留永安街。搜「文安街」可以查看对应路段。在地点卡点「依据」可核对地址和来源。</p>
   <p>路网与地名来自 ${url('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}，采用 ODbL 1.0。${url('https://www.openstreetmap.org/relation/3290463','辛集边界')}沿用开放地图的轮廓。图中双幅道路分别计长。</p>
   <p>乡间路名结合道路连接关系与公开资料推定。参考市交通运输局的${url('https://oldszbz.hbfzb.com/images/2018-08/31/04/hbfzb2018083104.pdf#page=1','天王线施工公告')}、${url('https://xinji.hebccw.cn/system/2026/10/29/102238081.shtml','故前线工程')}、${url('https://xinji.hebccw.cn/system/2026/07/10/102202515.shtml','大宁线通车报道')}和${url('https://ggzyfw.beijing.gov.cn/xtgghbzbhxr/20250708/5180237.html','小辛庄线改造记录')}。西小线、贾大线、六前公路结合沿途村庄位置推定。地图核对文件附路段来源。大宁线路幅参考${url('https://xinji.hebccw.cn/system/2026/03/30/102166934.shtml','施工设计')}，故前线北段和贾大线南段参考工程资料。局部建筑按游戏路肩裁切。其余路宽、标线和电杆位置为模拟。沿途的蓝绿地名牌根据乡镇、村名与附近可行驶路段放置，方便认路，位置不代表村界。</p>
   <p>商场街以东华路为界，往东接复康街。路名结合${url('https://map.baidu.com/search/辛集市商场街','百度地图的街道名称')}、${url('https://xinji.hebccw.cn/system/2024/07/30/101357741.shtml','公交站序')}和${url('https://www.hbswwkg.com/2021-11/15/content_8667013.html','皮店街实地走访')}与开放路网对应。旧址和商古巷参考${url('https://xy.xinji.gov.cn/article-details/qhddt/a08b4467-f1e8-4fec-abd2-201697915a60','辛集市公开报道')}、${url('https://www.fanshouji.com/zou-jin-xin-ji-shang-chang-jie-xun-bai-nian-shi-jing-bian/','《大河之北看辛集》走访记录')}与公开建筑轮廓重构。店面、楼层、巷道和屋顶有推测，不能据此判断现状或营业情况。</p>
   <p>酒厂路按${url('https://m.thepaper.cn/newsDetail_forward_32563054','施工路段公告')}与${url('https://www.thepaper.cn/newsDetail_forward_5057385','安泰丽园地址')}补名。教育路、市府大街等辅路依照平行车道推定，实际路名和通行方向待核。${url('https://www.openstreetmap.org/way/785433100','教育路北段桥梁')}上跨${url('https://www.openstreetmap.org/way/785445335','G307 / G230')}，共线关系参考${url('https://m.thepaper.cn/baijiahao_4226649','本地交通资料')}。坡度、净空和桥墩均按游戏表现估算。</p>
   <p>${url('https://github.com/zhu-xlab/GlobalBuildingAtlas','GlobalBuildingAtlas · Yang et al.')}，经 ${url('https://source.coop/tge-labs/globalbuildingatlas-lod1','TGE Labs')} 分发。按轮廓重建了 ${g.refined.toLocaleString('zh-CN')} 栋不规则建筑，并保留 ${g.courtyards.toLocaleString('zh-CN')} 处内院空洞。其中 ${g.fillCount.toLocaleString('zh-CN')} 处按沿街轮廓补回。其余建筑主要用有朝向的矩形近似。沿路建筑做过退让，高度经过估算，遵循 ${url('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')}，涉及 OSM 的部分适用 ODbL。限个人非商业使用。</p>
   <p>${g.tinted.toLocaleString('zh-CN')} 处屋面按 Sentinel-2 影像估计色系。像元宽约 10 米，小屋顶会混入周围地物颜色。缺少依据的屋面使用模拟材质。</p>
   <p>清河湾按${url('https://www.thepaper.cn/newsDetail_forward_5057385','辛集发布的登记地块')}、石家庄市住建局公开资料中的${url('https://zjj.sjz.gov.cn/attachments/1/202502/19/%E9%99%84%E4%BB%B62%EF%BC%9A2024%E5%B9%B4%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520250219135004209.pdf#page=150','C 区')}、${url('https://zjj.sjz.gov.cn/attachments/1/202509/10/2024%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E5%8F%B0%E8%B4%A620250910112429740.pdf#page=186','E 区')}方位以及${url('https://www.fang.com/xiaoqu/xinji-1328833955/','D 区')}、${url('https://m.fang.com/xiaoqu/strategy/xinji/1310785853.html','北区')}、${url('https://m.fang.com/xiaoqu/strategy/xinji/1328136409.html','东区')}的地址分开标识。朝阳路两侧楼群依 10 期卫星影像阴影位置估建，楼高、楼数、区界与实际出入通道存在误差。北区材质和绿化参考${url('https://mfang.58.com/sjz/xinfang/xq103973230/huxingtu/','社区实景图')}。</p>
   <p>对照了 Zhang、Zhao、Long 发布的 ${url('https://doi.org/10.17632/b4t2wxhn2y.1','CMAB 数据集')}（${url('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}）中辛集城区屋顶轮廓，并用季节阴影复核部分楼群。屋顶和地面有位置差，旧地块及预测楼高可能不符合现状。</p>
   <p>地形采用 Copernicus DEM GLO-30，土地覆盖采用 ESA WorldCover 2021 v200（© ESA WorldCover project 2021，CC BY 4.0）。地图用哨兵 2 的 10 米真彩影像重投影。2025 年 6 月 10 日、2026 年 11 月 22 日两期影像均覆盖游戏范围。图像有采样误差，不能用来判断店名、门牌或精确的墙线。Contains modified Copernicus Sentinel data 2025 and 2026. Contains modified Copernicus DEM data 2021.</p>
   <p>四季为游戏情景。太阳方向按当地经纬度与北京时间计算，参考${url('https://aa.usno.navy.mil/faq/sun_approx','美国海军天文台')}与${url('https://gml.noaa.gov/grad/solcalc/solareqns.PDF','NOAA')}。日出日落不计山体和楼宇遮挡。11 月田野参考${url('https://hebfb.hebccw.cn/system/2026/11/19/102245013.shtml','马兰农场冬小麦报道')}。树色、作物、天气与积雪均为模拟。</p>
   <p>「三月花期」取材于${url('https://www.hebtv.com/0/0rmhlm/qy/zhb/jzzcgq/11829630.shtml','河北广播电视台拍摄的府北街')}。樱花路在和谐路与教育路之间。岩色围墙、花池、路树、花量及行人均为场景创作。</p>
   <p>乡村灰砖院墙与沿街房屋参考${url('https://www.thepaper.cn/newsDetail_forward_19897105','孟章村等地照片')}、${url('https://www.thepaper.cn/newsDetail_forward_24295534','农村公路实景')}。工业用地、屋顶颜色、住区密度用于区分长排院落和厂房。院门、店铺、太阳能热水器与电杆均为游戏模拟，不对应具体住户。</p>
   <p>田野以 2025 年 6 月麦收前后为参考，绿地另以 2026 年 7 月的红光和近红外数据辅助区分。地垄方向根据卫星真彩影像估算。树种、麦穗、行道树和果园位置为场景模拟。</p>
   <p>2 路站序对照${url('https://www.modiauto.com.cn/cx/bus_81506.html','去程')}、${url('https://www.icauto.com.cn/chuxing/bl_71511.html','回程')}、${url('https://map.baidu.com/search/辛集市2路公交车','公开地图')}与${url('https://xinji.hebccw.cn/system/2026/04/21/102174777.shtml','辛集 2 路车队报道')}。不同资料有出入，游戏里往范家庄 42 站，往高铁站 44 站。北端落在工业路与 307 国道交会处附近。站位和换乘距离由路网与地标估算，未实测站杆。候车亭参考${url('https://www.fhgg.com.cn/county.html?city=%E8%BE%9B%E9%9B%86%E5%B8%82&county=%E8%BE%9B%E9%9B%86%E5%B8%82','辛集站牌及候车亭照片')}。有亭和无亭的具体位置是模拟的。</p>
   <p>503 路站序参照 ${url('https://xinji.hebccw.cn/system/2026/08/28/102217391.shtml','长城网报道')} 及 ${url('https://jiyun.hebyun.com.cn/upload/news/image/2026/08/27/1787818962964047362.png?h=3431&w=2480','辛集公交 503 路试运行线路图')}。游戏只模拟高铁站到小章村段，两个方向的单向停靠按原图区分。站牌、车道、行车时长和车辆细节为游戏估算。实际线路延伸到深泽汽车站，现实出行请以公交公司最新公告为准。</p>
   <p>皮革城只开放西侧中庭。1 楼箱包、2 楼皮衣、3 楼皮草参照长城网 2026 年 11 月 25 日报道。中庭参考北京旅游网历史照片，4 楼小吃参考《北京皮革》2020 年第 12 期。店铺、陈列、扶梯和楼层尺寸均为游戏设计，不能据此在现实中找店。</p>
   <p>「取景」提供 ${VISTAS.length} 个游戏机位。西广场机位根据${url('https://xinji.hebccw.cn/system/2026/11/25/102247127.shtml','长城网 2026 年 11 月航拍')}估计。其他机位用于看地标和街区相对方位，各处光线和镜头均为创作。点 Google Earth 可核对地标中心，点资料链接可看原报道。</p>
   <p>可把带 @纬度,经度 的 Google Earth 长链接粘贴到地图搜索框。打开「地理核对」，珊瑚色虚线表示游戏补绘路段，其他路段也可能有偏差。搜索「水面」可核对青绿色虚线圈出的推定水域。选点后点 Earth 可自行打开同一地理位置，未选点时显示地图中心。点「卫星对照」后左右拖动白线或用方向键调整影像范围。两个日期都能与游戏地图对照。点「两期」可拖动分界线，比较同一位置在两个日期的影像。季节、光照、作物和云影也会改变颜色。俯瞰中打开「影像对照」，左侧是贴合游戏地形的卫星图，右侧是同一相机下的游戏。可以把模拟道路中心线和楼体底边投在影像上。阴影、屋顶侧移、10 米像元和各底图采集年份差异会影响判断。游戏只在本地读取链接中的中心坐标、距离和角度。放大、倾斜和画幅可能与原视图不同。</p>
   <h3>地标是怎么还原的</h3>
   <p>北国商城参照${url('https://www.yuexiangsport.com/tyypls','兴华路西侧门店地址')}和${url('https://www.sohu.com/a/284453787_265495','2018 年五楼影城开业报道')}。入口、立面、售票大厅和银幕均为模拟，未核实当前营业状况。电影《归途》由本机实时生成，取景时间、配乐、车流和行人为游戏创作。</p>
   <p>教育路西的辛集万达广场采用营业名称，保留了“天润广场”搜索别名。位置参考${url('https://m.winshang.com/news690408.html','项目报道')}，东侧的国际皮革城参考${url('https://www.hebtv.com/2/2gfwz/xw/yw/10871105.shtml','河北广播电视台照片')}。澳森体育馆、足球场和停车场的相对方位参照${url('https://m.thepaper.cn/newsDetail_forward_34688129','赛事交通图')}。入口通道、广告和路边店铺为游戏化布置。</p>
   <p>万达地上三层，三楼有影城。参考${url('https://m.winshang.com/news706083.html','开业报道')}、${url('https://www.amap.com/place/B0I22S8RNS','影院地址')}、${url('https://www.thepaper.cn/newsDetail_forward_26492622','辛集发布的春节实拍')}和${url('https://m.winshang.com/news703331.html','商场设计图')}。按 M 搜「万达广场」，点「逛万达」从东门步行进入。转弯后沿小地图的黄色箭头上楼，青色箭头下楼。商场内部、南门和放映厅为模拟布局。二楼的「梨宝夹夹乐」和车内挂件是游戏原创。</p>
   <p>润泽湖南岸参照${url('https://www.thepaper.cn/newsDetail_forward_2485670','辛集发布的湖面全景')}。时代华府西美、格林印象、达沃斯小镇等小区，结合${url('https://www.thepaper.cn/newsDetail_forward_5057385','登记地址')}、屋顶轮廓和多季日照阴影调整。层数参考${url('https://www.xinjifangchan.com/house/view?id=803416','西美')}、${url('https://sjz.anjuke.com/sale/xinji/o4-p5/','格林印象')}等房源，仅表示楼群高低。门楼、绿化和部分商业外观为游戏设计。</p>
   <p>利用 2024 年 7 月、2025 年 6 月、2026 年 9 月及 11 月的 Sentinel-2 影像，根据${url('https://custom-scripts.sentinel-hub.com/custom-scripts/sentinel-2/ndwi/','绿光与近红外的差异')}，在底图之外估计了 ${g.basins.length} 处水面。局部季节变化、阴影、混合像元都可能带来偏差。岸坡、水位和植被为模拟。徐家庄村南侧${url('https://www.openstreetmap.org/way/785432660','村道')}末端与水色重合，游戏保留至北岸前。较大的干渠沿开放地图水域轮廓绘制。</p>
   <p>润泽湖和锦绣湿地水面依据 2025 和 2026 年 Sentinel-2 绿光与近红外波段估算。细小水系、园路、桥和亭廊按公开影像近似建模。浣溪园参考${url('https://www.thepaper.cn/newsDetail_forward_9125979','辛集发布的开园航拍')}。</p>
   <p>新垒头镇东巴营村小游园的两处塘、拱桥、围栏和亭子参考${url('https://www.thepaper.cn/newsDetail_forward_19897105','辛集发布 2022 年村景')}。按路网、屋顶间隙与多期 Sentinel-2 水色推定大致街段。小池塘接近影像分辨率，方位、岸线、水位及现貌均待实地核对。</p>
   <p>清利寺大殿立面参考${url('https://www.thepaper.cn/newsDetail_forward_2485670','辛集发布实景')}。主殿与两侧、前后建筑按公开建筑轮廓估位。放生池和三座金水桥参考${url('https://www.chanzl.com/archives/1576','释圣文化介绍')}，入口、步道、尺度、牌匾和彩绘为游戏近似。</p>
   <p>骑行和步行引导只供游戏使用，按场景模拟通行。教育路东侧辛中公园至学校之间的路边铺装为游戏补充。</p>
   <p>辛中公园的西门、园路和运动区参考${url('https://sport.hebei.gov.cn/tuji/xinji/2024/0517/24083.html','河北省体育局 2024 年航拍')}与${url('https://www.thepaper.cn/newsDetail_forward_2485670','辛集发布图文')}。公园位于教育路与农贸街交叉口东北角。雕像、石刻和浮雕为示意，园内设施的位置及尺度为估算。</p>
   <p>建设大街的${url('https://www.thepaper.cn/newsDetail_forward_2485670','河北一集市场')}在路北，街对面是${url('https://www.thepaper.cn/newsDetail_forward_6502460','金鹿公园')}。市场街巷、临停车道和喷泉形态为近似布置。辛中校门参考公开照片，校训参考${url('https://www.rmlt.com.cn/2020/0817/590289.shtml','学校介绍')}。</p>
   <p>皮革城西立面的菱格间距参考西侧航拍。夜间照明参考${url('https://www.thepaper.cn/newsDetail_forward_4564356','辛集发布夜景')}。东侧车道依据公开路网，车位、商铺、设备和出入口为模拟。正面机位向东移至教育路附近，避开万达上方的建筑。</p>
   <p>皮革城背后楼群结合${url('https://www.thepaper.cn/newsDetail_forward_24252007','辛集发布西侧航拍')}、公开屋顶轮廓与多季卫星阴影估计。楼层参考${url('https://m.fang.com/xiaoqu/sjz/1310157849.html','润城悦府')}和${url('https://sjz.58.com/fangjia/biguiyuantianyu27/','碧桂园天誉')}的公开房源，不能据此认定楼号。鑫苑国际城按${url('https://www.thepaper.cn/newsDetail_forward_5057385','市区小区登记地址第 167 项')}推定在永安街南、教育路东。</p>
   <p>古城大街北、教育路东的原辅材料市场参考${url('https://www.hebeilyxh.com/show-490.html','河北省旅游协会的项目介绍')}、${url('https://www.yfbzb.com/winbid/detail/20260204_575216575.html','公开中标地址')}及市场通道与建筑轮廓。西边的${url('https://www.visitbeijing.com.cn/article/47QpmWhAmzt?device=amp','裘皮创意广场规划地块')}按 2026 年 11 月航拍保留为空地。店面分组、门头与楼层为模拟。</p>
   <p>百合御景城东区的名称参考${url('https://www.xjfcw.com/community.php?n=%E7%99%BE%E5%90%88%E5%BE%A1%E6%99%AF%E5%9F%8E','辛集房产信息网')}和楼盘资料，东侧范围根据教育路西、古城大街北的地址关系与季节影像推定。小区内部道路、层数和范围未经测绘。</p>
   <p>古城大街、教育路交口西北侧的${url('https://hotels.ctrip.com/hotels/112101754.html','白玉兰酒店')}参考「百合 SOHO」地址和${url('https://hk.trip.com/hotels/xinji-hotel-detail-112101754/magnotel/','外观公开照片')}。门厅朝向、轮廓和周围楼群为估计。</p>
   <p>辛集中心智选假日酒店的位置按${url('https://www.ihg.com.cn/holidayinnexpress/hotels/cn/zh/xinji/sjwxi/hoteldetail','洲际酒店集团的街角说明')}，立面与入口参考${url('https://jp.trip.com/hotels/xinji-hotel-detail-102397943/holiday-inn-express-xinji-city-center-by-ihg/','酒店外观照片')}。地图标注在不同平台上有偏差，建筑边线和停车区按照片估计。</p>
   <p>赵望云艺术馆位置与外形参考${url('https://www.thepaper.cn/newsDetail_forward_24252007','辛集发布')}，三馆和连廊布局参考${url('https://www.governbond.org.cn/uploadFiles/13/attachFiles/202111/acea03d4-3b3a-4289-994c-39995635fc69.pdf#page=179','河北省专项债券项目资料')}和公开屋顶轮廓。门前车道、内景和家乡影像展均为创作。摄影展用本游戏场景和自己的游戏相册，不代表艺术馆真实陈设。</p>
   <p>城北「金鹿腾飞」雕塑的迁址、尺寸和造型参照${url('https://www.thepaper.cn/newsDetail_forward_2485670','辛集发布《辛集 18 景》')}。原安新线南段采用${url('https://k.sina.com.cn/article_6432893543_17f6e2a67001006eh1.html','兴华路')}现名。路口岛形、雕塑方向和路侧细节均为近似。</p>
   <p>客运站地块取自${url('https://www.openstreetmap.org/way/785439009','开放地图')}。兴华路南段店面参考${url('https://m.ctrip.com/html5/hotel/hoteldetail/19586627.html','临街照片')}。楼高、位置和出入口均为估计。</p>
   <p>市一院双弧门楼参考${url('https://www.thepaper.cn/newsDetail_forward_8962252','辛集发布交通现场照片')}，新院区位置参考${url('https://www.sdjzsj5y.com/news/717.html','迁建设计资料')}及卫星影像。两处均作外景展示，不能用来判断实际就诊地点。方碑大街工业路以东的八车道断面参考${url('https://xinji.hebccw.cn/system/2025/02/28/102036187.shtml','长城网施工报道')}。束鹿大街东段和两处掉头位置为游戏估算。</p>
   <p>裴辛庄新民居位置参考${url('https://sjz.bendibao.com/live/2022728/71150.shtm','公开招生资料')}、${url('https://m.fang.com/xiaoqu/strategy/xinji/1328136289.html','房天下位置记录')}和地图上的镇十二小。建筑高度依照影像阴影估计，楼栋分布有误差。</p>
   <p>两座火车站按地图轮廓与公开照片建模。辛集站参考${url('https://commons.wikimedia.org/wiki/File:Xinji_Railway_Station_20250703.jpg','站台一侧的照片')}，临街一面为近似造型。列车车型、停站和时刻仅用于游戏。</p>
   <p>辛集滑冰馆的白色气膜和入口参照${url('https://hebei.ifeng.com/c/827BkaDFUPY','冰雪运动会报道')}。看台与冰面是游戏布局。和平公园内烈士陵园的位置和外观参考${url('https://xy.xinji.gov.cn/article-details/qhddt/cbf8e66e-bdf1-434c-91aa-055bf6c06e68','辛集市公开信息')}与${url('https://jiyun.hebyun.com.cn/pages/2021/04/25/468f0170d23c473cbc534f025dc8dc58.html','长城网图文')}。清河湾公园名称沿用开放地图，内部布局仅作示意。</p>
   <h3>美术与声音</h3>
   <p>天空与路面材质来自 ${url('https://polyhaven.com/','Poly Haven')}（CC0）。字体 Barlow 与 Barlow Condensed 采用 SIL Open Font License。渲染引擎 Three.js，解压 fflate（MIT）。音乐、环境声及引擎声通过 Web Audio 实时合成。</p>
   <p>家乡建模的想法受到 ${url('https://quesma.com/blog/i-talked-my-hometown-into-a-3d-game-with-an-old-echo-dot/','Quesma 的库多瓦项目')}启发。辛集地标造型参考了${url('https://www.thepaper.cn/newsDetail_forward_24252007','当地公开报道和照片')}。游戏内模型与交互独立制作。</p>
   <div class="actionRow">${btn('back','返回','chevronL','secondary')}${btn('resume','继续游戏','play','primary')}</div>
  </article>`
 }
}
