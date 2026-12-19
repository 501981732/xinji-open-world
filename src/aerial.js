import {AirCompare} from './aircompare.js'
import {Cinema} from './cinema.js'
import {Viewfinder} from './vistas.js'
import * as T from 'three'
import {rad,PI,min,max,clamp,cos,sin,abs,dist,dist2,round,turn,damp,wrap} from './math.js'
import {pinOf,siteAt} from './places.js'
import {$,btn,esc,key} from './icons.js'

const testPoint=new T.Vector3()
const label=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value}
const smallButton=(cmd,i,title)=>btn('skyAction','',i,'',cmd,title)
const modelRange=1900
// A separate viewing camera. It never moves or credits the player, changes
// the pinned home address or visits a place until the user chooses to go.
export class Aerial{
 constructor(game){this.game=game}
 begin(q,vista=false){
  if(!q||this.active||this.game.restricted)return
  const g=this.game,cam=g.env.camera
  this.source=q;this.selection=q;this.active=true
  this.saved={page:g.page,near:cam.near,far:cam.far,yaw:cam.quaternion.clone(),position:cam.position.clone(),fov:cam.fov,search:$('search').value,tab:g.ui.tab}
  const m=g.motion
  this.hidden=[m.car.root,m.car.cockpit.g,m.walker.root,g.buddy.group,g.traffic.group,g.env.guide,...(vista?g.traffic.trains.map(t=>t.group):[])].map(obj=>{
   const v=obj.visible;obj.visible=false;return [obj,v]
  })
  this.focus={...pinOf(q),y:0,h:0,beam:false,mode:'fly'}
  this.focus.y=g.geo.height(this.focus.x,this.focus.z)
  this.reset(false)
  this.labelled=true;this.updateLabels=0;this.prevTime=0
  g.open('sky')
  if(vista){
   this.finder=vista==='film'?new Cinema(this,q):new Viewfinder(this,q)
   this.finder.draw(.02,{})
   g.last=performance.now();return
  }
  const k=$('flyover')
  k.innerHTML=`<div class="airUI airTop">
   ${btn('skyAction','返回地图','chevronL','','back')}
   <div class="airPlace"><strong id="airName"></strong><small id="airCoords"></small></div>
   ${btn('skyAction','影像对照','layers','airToggle','compare','左右对照卫星影像与游戏画面')}
   ${btn('skyAction','地名','pin','labels visible','labels','显示或隐藏地名')}
  </div><div id="airLabels"></div>
  <div class="airUI airAdjust">
   ${smallButton('reset','gps','回到起点')}
   ${smallButton('north','forward','正北朝上')}
   ${smallButton('plus','plus','拉近')}
   ${smallButton('minus','minus','拉远')}
   ${btn('skyAction','斜视','','tilt','tilt','俯视与斜视')}
  </div>
  <span class="airCross" aria-hidden="true"></span>
  <div class="airUI airBottom">
   <div class="airScale"><span id="airScale"></span><b id="airMeter"></b></div>
   <small>${key('WASD')} 平移　${key('Q E')} 旋转　滚轮缩放　右键拖动调角度</small>
   <div>${btn('skyAction','起飞','fly','secondary','fly')}${btn('skyAction','到附近','bolt','primary','travel','快速抵达附近道路')}</div>
  </div>`
  this.compare=new AirCompare(this,k)
  this.north=k.querySelector('[data-val="north"] svg')
  this.tiltToggle=k.querySelector('.tilt')
  this.tiltToggle.textContent=this.tilt>.28?'俯视':'斜视'
  this.labels=g.places.filter(q=>!q.directory&&[0,1,4,7].includes(q.kind))
  this.warm=true;this.rebuild=true
  this.draw(.02,{gas:0,lr:0,rx:0,ry:0})
  g.last=performance.now()
 }
 reset(smooth=true){
  const p=pinOf(this.source),v=this.source.viewpoint
  this.selection=this.source
  this.focus.x=p.x;this.focus.z=p.z
  this.fov=v?.fov||42
  this.wantRange=v?.range||(this.source.kind===1?1010:this.source.kind===0?712:554)
  this.wantBearing=(v?.bearing||0)*rad
  this.wantTilt=(v?.tilt||0)*rad
  if(!smooth){this.h=this.wantBearing;this.range=this.wantRange;this.tilt=this.wantTilt}
  this.updateLabels=0;this.rebuild=true
 }
 end(){
  if(!this.active)return
  const g=this.game,cam=g.env.camera
  this.active=false
  this.compare?.dispose();this.compare=null
  this.finder?.restore();this.finder=null
  cam.near=this.saved.near;cam.far=this.saved.far
  cam.quaternion.copy(this.saved.yaw);cam.position.copy(this.saved.position)
  cam.fov=this.saved.fov;cam.updateProjectionMatrix()
  g.env.survey=null
  for(const [obj,v] of this.hidden)obj.visible=v
  g.world.update(g.p,g.p.mode==='fly'?g.p.alt:0,true)
  g.env.update(.001,g.p,g.p.mode==='fly'?g.p.alt:0)
  $('flyover').innerHTML=''
  this.labels=[];this.lastList=''
 }
 get target(){
  if(this.selection&&dist(this.focus,pinOf(this.selection))<7)return this.selection
  return {x:this.focus.x,z:this.focus.z,id:'ll',name:this.nearby(),kind:6}
 }
 nearby(){
  const g=this.game.geo,q=this.focus,p=siteAt(g,q)
  return p.poi?.name||p.district?.mapLabel||p.district?.name||p.road||g.nearest(q.x,q.z,128,s=>s.r.grade>0&&s.r.name)?.s.r.name||g.locality(q).name
 }
 act(cmd){
  const g=this.game
  if(!this.active)return
  if(this.finder)return this.finder.act(cmd)
  if(this.compare?.act(cmd))return
  if(cmd==='back'){
   const t=this.target,old=this.saved
   g.open('map');$('search').value=old.search;g.ui.tab=old.tab;g.ui.places(false);g.ui.choose(t)
  }else if(cmd==='north')this.wantBearing=0
  else if(cmd==='reset')this.reset()
  else if(cmd==='tilt')this.wantTilt=this.wantTilt>.28?0:.913
  else if(cmd==='plus'||cmd==='minus')this.wheel(cmd==='plus'?-214:214)
  else if(cmd==='fly'||cmd==='travel'){
   const q=this.target
   const t=cmd==='fly'?{...q,x:this.focus.x,z:this.focus.z,h:this.h}:q
   g.open(null)
   g.travel(t,cmd==='fly'?'fly':'car')
  }else if(cmd==='labels'){
   this.labelled=!this.labelled;this.updateLabels=0
   $('flyover').querySelector('.labels').classList.toggle('visible',this.labelled)
   $('airLabels').hidden=!this.labelled
  }else if(cmd.startsWith('label-')){
   const place=this.labels[+cmd.slice(6)]
   if(place){
    this.selection=place;this.focus.x=pinOf(place).x;this.focus.z=pinOf(place).z
    this.wantRange=min(this.wantRange,498);this.rebuild=true
   }
  }
 }
 wheel(d){if(this.finder)return this.finder.wheel(d);this.wantRange=clamp(this.wantRange*Math.exp(d*.00184),93,modelRange)}
 move(u,v){
  const x=this.focus.x+cos(this.h)*u+sin(this.h)*v
  const z=this.focus.z+sin(this.h)*u-cos(this.h)*v
  if(!this.game.geo.within(x,z))return
  this.focus.x=x;this.focus.z=z;this.updateLabels=0;this.rebuild=true
 }
 orbit(dx,dy,rotating=false){
  if(this.finder)return this.finder.orbit(dx,dy)
  if(rotating){
   this.wantBearing=wrap(this.wantBearing-dx*.0054)
   this.wantTilt=clamp(this.wantTilt+dy*.005,0,1.12)
   return
  }
  const scale=2*this.range*Math.tan(this.fov*rad*.5)/innerHeight
  this.move(-dx*scale,dy*scale/cos(this.tilt))
 }
 draw(dt,input){
  if(this.finder)return this.finder.draw(dt,input)
  const g=this.game,env=g.env,cam=env.camera,k=g.controls.keys
  const changing=cos(this.h-this.wantBearing)<.9999999||abs(this.tilt-this.wantTilt)>.0003||abs(this.range-this.wantRange)>.065
  const angle=Number(k.has('KeyE'))-Number(k.has('KeyQ'))+(input.rx||0)
  if(angle)this.wantBearing=wrap(this.wantBearing+angle*dt*1.49)
  if(k.has('Space'))this.wheel(-dt*513)
  if(k.has('KeyZ'))this.wheel(dt*513)
  if(input.ry)this.wantTilt=clamp(this.wantTilt+input.ry*dt,0,1.12)
  if(input.lr||input.gas){
   const s=dt*this.range*(input.fast?1.033:.364)
   this.move(input.lr*s,input.gas*s)
  }
  this.tilt=damp(this.tilt,this.wantTilt,10,dt)
  this.range=damp(this.range,this.wantRange,9.5,dt)
  this.h=turn(this.h,this.wantBearing,10.5,dt)
  const q=this.focus,alt=this.range*cos(this.tilt)
  q.y=g.geo.height(q.x,q.z);q.h=this.h
  const reach=this.range*sin(this.tilt)
  const x=q.x-sin(this.h)*reach,z=q.z+cos(this.h)*reach
  const coll=g.geo.solid(x,z,1.1)
  const lift=max(0,(coll?.h||0)+g.geo.height(x,z)+9-alt-q.y)
  const pitch=Math.atan2(reach,alt+lift)
  cam.position.set(x,q.y+alt+lift,z)
  cam.rotation.set(-PI*.5+pitch,-this.h,0,'YXZ')
  cam.fov=this.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  const groundLevel=max(0,alt+lift),tier=groundLevel>1330?groundLevel:min(groundLevel,218)
  g.world.update(q,tier,this.warm)
  env.survey={x:q.x,z:q.z,y:q.y,size:clamp(ceilAerial(this.range*.736),93,1060)}
  env.update(dt,q,groundLevel)
  this.updateLabels-=dt
  if(this.warm||changing||g.dirty||this.rebuild||this.updateLabels<=0){
   this.hud(alt+lift)
   this.updateLabels=.21
  }
  if(this.warm||g.dirty||this.rebuild||changing||g.world.queue.length||performance.now()-this.prevTime>51){
   env.draw();this.compare?.draw();this.prevTime=performance.now()
  }
  this.warm=false;this.rebuild=false
 }
 hud(alt){
  const g=this.game,q=this.focus,[lon,lat]=g.geo.toLonLat(q.x,q.z)
  this.compare?.updateLink(lon,lat)
  const road=this.nearby()
  const exact=dist(pinOf(this.source),q)<3&&this.source.viewpoint
  label('airName',exact&&this.source.basin?this.source.name:exact?'链接位置 · '+road+(road.endsWith('街')||road.endsWith('路')?'附近':''):road)
  label('airCoords',lat.toFixed(6)+'° N  '+lon.toFixed(6)+'° E')
  label('airMeter','离地 '+round(alt)+' m')
  this.north.style.transform='rotate('+(-this.h)+'rad)'
  this.tiltToggle.textContent=this.wantTilt>.28?'俯视':'斜视'
  const width=innerWidth,height=innerHeight,scale=height/(this.range*2*Math.tan(this.fov*rad/2))
  const unit=[1,2,5,10,20,30,50,100,200,300,500,1000].find(a=>a*scale>49)||1000
  label('airScale',unit+' m');$('airScale').style.width=round(unit*scale)+'px'
  if(!this.labelled)return
  const markers=[],distMax=this.range**2*max(1.28,(width/height)**2)
  const options=[]
  for(const [i,n] of this.labels.entries()){
   const point=pinOf(n),d=dist2(q,point)
   if(d>distMax)continue
   const y=g.geo.height(point.x,point.z)+min(72,g.geo.solid(point.x,point.z)?.h||2)
   testPoint.set(point.x,y,point.z).project(g.env.camera)
   if(abs(testPoint.z)>=1)continue
   const x=round((testPoint.x+1)*width*.5),z=round((1-testPoint.y)*height*.5)
   const w=16+(n.mapLabel||n.name).length*6
   if(this.compare?.active&&(x<width*this.compare.ratio+20+w||x>width-85-w))continue
   if(z>height/2-138&&z<height/2+165&&x>width-77-w)continue
   if(width<641&&z<135&&x<width*.77+w)continue
   if(x<62||z<104||x>width-58||z>height-86)continue
   if(abs(width*.5-x)<53&&abs(height*.5-z)<20)continue
   options.push({n,x,z,i,d,w})
  }
  options.sort((a,b)=>(b.n.kind===4)-(a.n.kind===4)||a.d-b.d)
  for(const option of options){
   const {x,z,w}=option
   if(markers.some(c=>abs(c.x-x)<w+c.w+8&&abs(c.z-z)<45))continue
   markers.push(option)
   if(markers.length>=12)break
  }
  const list=markers.map(e=>e.i).join('.')
  const root=$('airLabels')
  if(this.lastList!==list){
   root.innerHTML=markers.map(({n,i})=>btn('skyAction',esc(n.mapLabel||n.name),'',n.kind===4?'heroSpot':'','label-'+i)).join('')
   this.lastList=list
  }
  for(let j=0;j<markers.length;j++){
   const {x,z}=markers[j]
   root.children[j].style.transform=`translate(${x}px,${z}px) translate(-50%,-100%)`
  }
 }
}
const ceilAerial=r=>Math.ceil(r/24)*24
