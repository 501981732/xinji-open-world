import {clamp} from './math.js'
import {$} from './icons.js'
import {imageFor,raster} from './delivery.js'

// These are pixel edges, in local metres. Both TCI scenes have already
// been reprojected from WGS 84 / UTM zone 50N, with a ten-metre cell.
export const county=[-10240,-24576,35840,60420]


export function bindSwipe(bar,holder,shift,ratio){
 let dragId
 bar.onpointerdown=e=>{
  if(dragId!=null||e.button!==0)return
  e.preventDefault();dragId=e.pointerId
  bar.setPointerCapture(dragId)
  bar.focus({preventScroll:true})
 }
 bar.onpointermove=e=>{
  if(e.pointerId!==dragId)return
  const r=holder.getBoundingClientRect()
  shift((e.clientX-r.left)/r.width)
 }
 bar.onlostpointercapture=bar.onpointerup=bar.onpointercancel=e=>{
  if(e.pointerId===dragId)dragId=null
 }
 bar.onkeydown=e=>{
  const drive={ArrowLeft:-.025,ArrowRight:.025,ArrowUp:.025,ArrowDown:-.025,Home:-1,End:1}
  if(!Object.hasOwn(drive,e.key))return
  e.stopPropagation();e.preventDefault()
  shift(ratio()+drive[e.key]*(e.shiftKey?4:1))
 }
}
export function swipeValue(bar,holder,value){
 const ratio=clamp(value,.03,.97)
 holder.style.setProperty('--split',ratio*100+'%')
 bar.setAttribute('aria-valuenow',Math.round(ratio*100))
 bar.setAttribute('aria-valuetext','卫星影像占 '+Math.round(ratio*100)+'%')
 return ratio
}

export class Survey{
 constructor(atlas){
  this.atlas=atlas
  this.raw=$('rawScene')
  this.holder=$('mapSpace')
  this.bar=$('swipe')
  this.active=false
  this.pick=0;this.requested=0;this.late=null;this.loading=null
  this.labels=Array.from($('surveyDates').querySelectorAll('b'))
  this.ratio=.48
  this.buttons=Array.from($('surveyDates').querySelectorAll('button'))
  bindSwipe(this.bar,this.holder,v=>this.shift(v),()=>this.ratio)
 }
 shift(value){this.ratio=swipeValue(this.bar,this.holder,value)}
 set(active){
  this.active=active
  this.raw.hidden=this.bar.hidden=$('surveyDates').hidden=!active
  this.holder.classList.toggle('compare',active)
  $('compareBtn').setAttribute('aria-pressed',String(active))
  $('compareBtn').textContent=active?'退出对照':'卫星对照'
  if(active){
   this.atlas.satellite=false
   $('mapTools').querySelector('[data-act="satellite"]')?.classList.remove('active')
   this.shift(this.ratio)
  }else{
   this.raw.width=this.raw.height=1
  }
 }
 async loadLate(){
  if(this.late)return this.late
  if(!this.loading){
   const lite=this.atlas.game.env.lite
   this.loading=imageFor(raster('latecounty',lite)).then(img=>{
    if(img.naturalWidth!==(lite?1195:3584)||img.naturalHeight!==(lite?2014:6042))throw Error('影像尺寸不正确')
    this.late=img
    return img
   }).finally(()=>{this.loading=null})
  }
  return this.loading
 }
 async choose(index){
  if(!this.active||!this.buttons[index])return
  this.requested=index
  if(index&&!this.late){
   this.buttons[1].textContent='载入中'
   try{await this.loadLate();this.atlas.game.ui.hideTip('秋季影像读取失败')}
   catch{this.atlas.game.ui.toast('秋季影像读取失败，请重试');return}
   finally{this.buttons[1].textContent='2026.11.22'}
   if(this.requested!==index||!this.active)return
  }
  this.pick=index;this.atlas.draw()
 }
 covers(x){return this.active&&(this.pick===2||x<this.atlas.map.clientWidth*this.ratio)}
 draw(view,other){
  const area=this.atlas.canvas(this.raw)
  if(!area)return
  const split=this.pick===2
  const title=split?['左 · 2025 年 6 月','右 · 2026 年 11 月']:['左侧 · 哨兵 2','右侧 · 游戏地图']
  for(let i=0;i<2;i++)if(this.labels[i].textContent!==title[i])this.labels[i].textContent=title[i]
  for(let i=0;i<this.buttons.length;i++)this.buttons[i].setAttribute('aria-pressed',String(this.pick===i))
  const summer=this.atlas.game.env.maps.satellite.image
  this.scene(area.ct,this.pick===1?this.late:summer,view)
  if(split){
   this.atlas.labelHits=[]
   this.scene(other,this.late,view)
  }
 }
 scene(ct,image,{x,z,w,h,k,pin}){
  const {boundary}=this.atlas.g
  ct.save()
  ct.fillStyle='#0d171d'
  ct.fillRect(0,0,w,h)
  ct.save()
  ct.translate(w/2,h/2);ct.scale(k,k);ct.translate(-x,-z)
  ct.beginPath();ct.moveTo(boundary[0],boundary[1])
  for(let j=2;j<boundary.length;j+=2)ct.lineTo(boundary[j],boundary[j+1])
  ct.closePath()
  ct.save();ct.clip()
  ct.drawImage(image,...county)
  ct.restore()
  ct.lineWidth=1.32/k;ct.setLineDash([7/k,4/k]);ct.strokeStyle='#f7dea3';ct.stroke()
  ct.restore()
  ct.save()
  ct.translate(w/2+((pin?.x??x)-x)*k,h/2+((pin?.z??z)-z)*k)
  ct.beginPath()
  if(pin){ct.arc(0,0,9.7,0,Math.PI*2)}
  for(let i=0;i<4;i++){
   ct.moveTo(pin?11:5,0);ct.lineTo(16,0);ct.rotate(Math.PI*.5)
  }
  ct.lineWidth=3.75;ct.strokeStyle='#152329';ct.stroke()
  ct.lineWidth=1.5;ct.strokeStyle=pin?'#ffce4b':'#fff';ct.stroke()
  ct.restore();ct.restore()
 }
}
