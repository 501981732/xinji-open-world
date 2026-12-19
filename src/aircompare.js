import * as T from 'three'
import {earthLookAt} from './coordinates.js'
import {footprints} from './groundTruth.js'
import {abs,ceil,clamp,max,round,rad} from './math.js'
import {btn,$} from './icons.js'
import {county,bindSwipe,swipeValue} from './survey.js'

// Both scenes share the game's camera and local coordinates. A moving
// 1536 px square fits even a 2K texture limit. Window bounds are multiples
// of both the 64 m DEM spacing and the 10 m raster spacing.
const cells=240,metres=64*cells,px=metres/10
const cropStep=2560
const stamp=v=>round(v/cropStep)*cropStep-metres/2
const margin=0x102129
export function photoWindow(x,z){
 // Snap relative to the raster edge. World z=0 is 0.6 pixels into a row.
 const west=stamp(x-county[0])+county[0],north=stamp(z-county[1])+county[1]
 return {west,north,u:(county[0]-west)/10,v:(county[1]-north)/10}
}
export function createGround(g,west,north){
 const geo=new T.PlaneGeometry(metres,metres,cells,cells)
 const p=geo.attributes.position
 for(let j=0,index=0;j<=cells;j++)for(let i=0;i<=cells;i++){
  const x=west+i*64,z=north+j*64
  p.setXYZ(index++,x,g.height(x,z),z)
 }
 return geo
}

function reproject(canvas,g,image,win){
 const c=canvas.getContext('2d',{alpha:false}),p=g.boundary
 c.fillStyle='#102129';c.fillRect(0,0,px,px)
 c.save()
 c.beginPath()
 for(let i=0;i<p.length;i+=2){
  const x=(p[i]-win.west)/10,y=(p[i+1]-win.north)/10
  if(!i)c.moveTo(x,y)
  else c.lineTo(x,y)
 }
 c.closePath();c.clip()
 c.imageSmoothingEnabled=false
 // A lower-resolution texture covers the same surveyed rectangle.
 c.drawImage(image,win.u,win.v,county[2]/10,county[3]/10)
 c.restore()
 c.strokeStyle='#ffe5aebf';c.lineWidth=.68;c.stroke()
}

// A footprint means the base of a game building, not the roof as it appears
// in a particular image. Preserve actual GBA rings (including courtyards)
// and the oriented rectangles for estimated buildings. Omit street props.
export function comparisonLines(g,x,z,reach){
 const road=[],house=[]
 const add=(a,x,z,X,Z)=>{a.push(x,g.height(x,z),z,X,g.height(X,Z),Z)}
 const outline=ring=>{
  let n=ring.length-2
  for(let i=0;i<ring.length;i+=2){add(house,ring[n],ring[n+1],ring[i],ring[i+1]);n=i}
 }
 for(const ring of footprints){
  if(abs(ring[0]-x)<reach+400&&abs(ring[1]-z)<reach+400)outline(ring)
 }
 g.staticGrid.query(x,z,reach,b=>{
  if(b.kind!=='楼体'||b.hw<1||b.hd<1||b.h<1.8)return
  if(b.rings){
   for(const ring of b.rings)outline(ring)
  }else{
   const u=b.hw*b.co,v=b.hw*b.si,d=-b.hd*b.si,e=b.hd*b.co
   add(house,b.x+u+d,b.z+v+e,b.x+u-d,b.z+v-e)
   add(house,b.x+u-d,b.z+v-e,b.x-u-d,b.z-v-e)
   add(house,b.x-u-d,b.z-v-e,b.x-u+d,b.z-v+e)
   add(house,b.x-u+d,b.z-v+e,b.x+u+d,b.z+v+e)
  }
 })
 g.streetGrid.query(x,z,reach,s=>{
  const n=ceil(s.len/50)
  for(let i=0;i<n;i++){
   const u=s.len*i/n,v=s.len*(i+1)/n
   add(road,s.a.x+s.dx*u,s.a.z+s.dz*u,s.a.x+s.dx*v,s.a.z+s.dz*v)
  }
 })
 return [road,house]
}

const dateButtons=['2025.06.10','2026.11.22']
const selected=(element,is)=>element.setAttribute('aria-pressed',String(is))
const layer=(label,id,title)=>btn('skyAction',label,'','',id,title)
export class AirCompare{
 constructor(sky,root){
  this.sky=sky;this.g=sky.game;this.holder=root
  this.active=false;this.pick=0;this.outline=false;this.intent=0
  this.toggle=root.querySelector('.airToggle')
  selected(this.toggle,false)
  this.bar=$('swipe').cloneNode(true)
  this.bar.id='airSwipe';this.bar.setAttribute('aria-label','拖动分界线，左侧卫星影像，右侧游戏')
  root.prepend(this.bar)
  root.insertAdjacentHTML('beforeend',`<div class="airUI airData" hidden>
   <div class="airSelector">
    <div><b>哨兵 2</b><span>${this.g.env.lite?'约 30':'10'} 米 / 像素</span></div>
    <div>${layer(dateButtons[0],'summer','2025 年 6 月 10 日影像')}${layer(dateButtons[1],'late','2026 年 11 月 22 日影像')}</div>
    ${layer('叠加游戏轮廓','outlines','叠加游戏楼体和道路中心线')}
   </div><b class="airGame">游戏模型</b>
   <span class="airCredit">Copernicus Sentinel-2<a href="#" rel="noopener noreferrer" target="_blank" title="用当前中心和角度打开 Google Earth">Earth ↗</a></span>
  </div>`)
  this.panel=root.querySelector('.airData')
  this.dates=['summer','late'].map(id=>root.querySelector('[data-val="'+id+'"]'))
  this.link=this.panel.querySelector('.airCredit a')
  this.wire=root.querySelector('[data-val="outlines"]')
  selected(this.wire,false);this.syncDates()
  bindSwipe(this.bar,this.holder,v=>this.shift(v),()=>this.ratio)
  this.shift(.468)
 }
 syncDates(){
  for(let i=0;i<this.dates.length;i++)selected(this.dates[i],this.pick===i)
 }
 shift(v){
  this.ratio=swipeValue(this.bar,this.holder,v)
  this.sky.rebuild=true
 }
 async select(i){
  this.intent=i
  if(i){
   this.dates[1].textContent='载入中'
   try{await this.g.ui.atlas.survey.loadLate();this.g.ui.hideTip('影像载入失败')}
   catch{if(!this.dead&&this.intent===i)this.g.ui.toast('影像载入失败，请重试');return}
   finally{this.dates[1].textContent=dateButtons[1]}
  }
  if(this.dead||this.intent!==i||!this.active)return
  this.pick=i;this.syncDates();this.sky.rebuild=true
 }
 act(cmd){
  if(cmd==='compare'){
   this.active=!this.active
   this.bar.hidden=this.panel.hidden=!this.active
   this.holder.classList.toggle('airComparing',this.active)
   selected(this.toggle,this.active)
   this.sky.rebuild=true
  }else if(cmd==='summer'||cmd==='late')this.select(Number(cmd==='late'))
  else if(cmd==='outlines'){
   this.outline=!this.outline
   selected(this.wire,this.outline)
   this.wire.innerHTML=this.outline?'<i></i>道路中线　<i></i>楼体底边':'叠加游戏轮廓'
   this.sky.rebuild=true
  }else return false
  return true
 }
 updateLink(lon,lat){
  if(!this.active)return
  const s=this.sky,q=s.focus
  const original=s.source.viewpoint
  const alt=s.target===s.source&&original?.elevation!=null?original.elevation:q.y+32
  this.link.href=earthLookAt(lon,lat,alt,s.range,s.fov,s.h/rad,s.tilt/rad)
 }
 setup(){
  this.canvas=document.createElement('canvas')
  this.canvas.width=this.canvas.height=px
  const t=this.texture=new T.CanvasTexture(this.canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  this.scene=new T.Scene()
  this.scene.background=new T.Color(margin)
  this.lines=[0x56fff1,0xffd357].map((color,i)=>{
   const material=new T.LineBasicMaterial({color,transparent:true,opacity:.89,depthTest:false,depthWrite:false,toneMapped:false})
   const lines=new T.LineSegments(new T.BufferGeometry(),material)
   lines.renderOrder=10+i;lines.frustumCulled=false
   this.scene.add(lines)
   return lines
  })
 }
 geometry(eye){
  const {geo,env,ui}=this.g
  const win=photoWindow(eye.x,eye.z)
  const moved=!this.win||win.north!==this.win.north||win.west!==this.win.west
  if(moved){
   this.win=win
   const geometry=createGround(geo,win.west,win.north)
   if(this.surface){this.surface.geometry.dispose();this.surface.geometry=geometry}
   else{
    const material=new T.MeshBasicMaterial({map:this.texture,toneMapped:false,side:T.DoubleSide})
    this.surface=new T.Mesh(geometry,material)
    this.surface.frustumCulled=false;this.scene.add(this.surface)
   }
  }
  if(moved||this.imageId!==this.pick){
   reproject(this.canvas,geo,this.pick?ui.atlas.survey.late:env.maps.satellite.image,win)
   this.imageId=this.pick;this.texture.needsUpdate=true
  }
  for(const item of this.lines)item.visible=this.outline
  if(!this.outline)return
  const {focus,range}=this.sky
  const reach=clamp(ceil(range*max(1.4,env.camera.aspect*.76)/512)*512,1024,4096)
  const x=round(focus.x/512)*512,z=round(focus.z/512)*512
  if(this.lx===x&&this.lz===z&&this.reach===reach)return
  this.lx=x;this.lz=z;this.reach=reach
  const sets=comparisonLines(geo,x,z,reach)
  this.lines.forEach((obj,i)=>{
   obj.geometry.dispose()
   obj.geometry=new T.BufferGeometry()
   obj.geometry.setAttribute('position',new T.Float32BufferAttribute(sets[i],3))
  })
 }
 draw(){
  if(!this.active)return
  if(!this.scene)this.setup()
  const {camera,renderer:r}=this.g.env
  this.geometry(camera.position)
  const size=r.getSize(new T.Vector2()),old=r.getScissor(new T.Vector4()),prev=r.getScissorTest()
  try{
   r.setScissor(0,0,size.x*this.ratio,size.y)
   r.setScissorTest(true)
   r.render(this.scene,camera)
  }finally{
   r.setScissor(old);r.setScissorTest(prev)
  }
 }
 dispose(){
  this.dead=true
  this.holder.classList.remove('airComparing')
  if(!this.scene)return
  for(const item of this.scene.children){item.geometry.dispose();item.material.dispose()}
  this.texture.dispose();this.canvas.width=this.canvas.height=1
 }
}
