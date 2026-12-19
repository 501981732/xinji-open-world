import {PI,abs,max,min,cos,sin,clamp,round} from './math.js'
import {title} from './places.js'

export const LOOKS=[
 ['原色','none'],['暖阳','sepia(.22) saturate(1.22) contrast(1.06)'],['雨巷','saturate(.63) hue-rotate(9deg) contrast(1.17)'],['黑白','grayscale(1) contrast(1.29) brightness(.95)']
]
export function clockText(hr){
 const m=Math.floor((hr*60+.0001)%1440)
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
function imageFile(c,quality=.92){return new Promise(r=>c.toBlob(r,'image/jpeg',quality))}
function albumDB(){
 return new Promise(resolve=>{
  try{
   const q=indexedDB.open('Xinji-photos-1',1)
   q.onupgradeneeded=()=>q.result.createObjectStore('frames')
   q.onsuccess=()=>resolve(q.result)
   q.onerror=q.onblocked=()=>resolve(null)
  }catch{resolve(null)}
 })
}
export class Album{
 constructor(game){
  this.game=game;this.look=0;this.frame=true;this.composing=false;this.captured=new Map();this.db=albumDB()
 }
 begin(){
  const {motion,env}=this.game
  const p=motion.p,cam=env.camera,delta=cam.position
  const p0={x:p.x,z:p.z,y:p.y+(p.mode==='car'?1.04:p.mode==='fly'?2.73:1.18)}
  const d=Math.hypot(delta.x-p0.x,delta.z-p0.z)
  this.yaw=motion.camera.yaw
  this.eye=motion.camera.mode===2&&p.mode==='walk'
  this.pitch=this.eye?-cam.rotation.x:motion.camera.mode===2?.14:Math.atan2(delta.y-p0.y,d)
  this.r=motion.camera.mode===2?5.8:clamp(d/Math.cos(this.pitch),2.3,165)
  if(this.eye){
   p0.x=cam.position.x;p0.y=cam.position.y;p0.z=cam.position.z
   this.r=0
  }
  this.center={...p0};this.base=p0;this.fov=clamp(cam.fov,40,80)
  this.roll=0
  this.prevVisible=[motion.car.root.visible,motion.car.cockpit.g.visible,motion.walker.root.visible]
  if(p.mode==='car')motion.car.root.visible=true
  else motion.walker.root.visible=!this.eye
  motion.car.cockpit.g.visible=false
  this.game.navigation.guides.hide()
  env.renderer.domElement.style.filter=LOOKS[this.look][1]
 }
 end(){
  const {env,motion}=this.game
  if(!this.prevVisible)return
  env.renderer.domElement.style.filter=''
  const [a,b,c]=this.prevVisible;motion.car.root.visible=a;motion.car.cockpit.g.visible=b;motion.walker.root.visible=c
  this.prevVisible=null
 }
 orbit(dx,dy){this.yaw-=dx*.004;this.pitch=clamp(this.pitch+dy*.0043,-1.33,1.543)}
 wheel(d){
  if(this.eye){
   this.fov=clamp(this.fov*Math.exp(d*.0014),21,90)
   const wheel=document.getElementById('fov');if(wheel)wheel.value=String(round(this.fov))
  }else this.r=clamp(this.r*Math.exp(d*.0015),1.7,186)
 }
 filter(){
  this.look=(this.look+1)%LOOKS.length
  this.game.env.renderer.domElement.style.filter=LOOKS[this.look][1]
 }
 update(dt,input){
  const {env,geo}=this.game,m=this.center,b=this.base,cam=env.camera
  const speed=dt*(this.eye?(input.fast?8:2.72):input.fast?37:8.7)
  if(input.rx||input.ry)this.orbit(-input.rx*dt*417,input.ry*dt*347)
  const c=cos(this.yaw),s=sin(this.yaw)
  m.x=clamp(m.x+(s*input.gas+c*input.lr)*speed,b.x-110,b.x+110)
  m.z=clamp(m.z+(-c*input.gas+s*input.lr)*speed,b.z-110,b.z+110)
  m.y=clamp(m.y+(input.stop-input.down)*speed,b.y-42,b.y+135)
  if(this.eye){
   const blocker=geo.solid(m.x,m.z,.148)
   if(blocker&&geo.height(m.x,m.z)+blocker.h>m.y){m.x=cam.position.x;m.z=cam.position.z}
   m.y=max(m.y,geo.ground(m.x,m.z)+.218)
   cam.position.set(m.x,m.y,m.z)
   cam.rotation.set(-this.pitch,-this.yaw,this.roll,'YXZ')
   cam.near=.079;cam.fov=this.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   env.sky.position.copy(cam.position)
   return
  }
  const d=this.r*cos(this.pitch)
  const x=m.x-s*d,z=m.z+c*d,y=max(geo.ground(x,z)+.24,m.y+this.r*sin(this.pitch))
  cam.position.set(x,y,z)
  cam.rotation.set(-Math.atan2(y-m.y,d),-this.yaw,this.roll,'YXZ')
  cam.near=.112;cam.fov=this.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  env.sky.position.copy(cam.position)
 }
 async shoot(vista){
  if(this.composing||this.game.currentJourney?.()===false)return
  this.composing=true
  const game=this.game,{env}=game,canvas=env.renderer.domElement
  try{
   env.draw()
   const w=canvas.width,h=canvas.height
   const out=document.createElement('canvas');out.width=w;out.height=h
   const ct=out.getContext('2d')
   ct.filter=LOOKS[this.look][1];ct.drawImage(canvas,0,0);ct.filter='none'
   const place=vista?.name||game.location().name,t=clockText(env.hour),id=Date.now()
   if(this.frame){
    const v=min(w/1140,h/680)
    ct.save();ct.scale(v,v)
    const W=w/v,H=h/v
    const grd=ct.createLinearGradient(0,H-160,0,H)
    grd.addColorStop(0,'rgba(7,12,16,0)');grd.addColorStop(1,'rgba(10,14,14,.74)')
    ct.fillStyle=grd;ct.fillRect(0,H-160,W,160)
    ct.fillStyle='#ffd052';ct.fillRect(41,H-76,5,45)
    ct.fillStyle='#fff';ct.font='800 24px "PingFang SC",sans-serif';ct.fillText(place,59,H-55)
    ct.fillStyle='#f1eedf';ct.font='bold 14px Display,sans-serif';ct.fillText('HEBEI     /     XINJI       '+t,59,H-32)
    ct.textAlign='right';ct.font='italic 800 36px Speed,sans-serif';ct.fillText('XINJI',W-48,H-48)
    ct.font='800 13px "PingFang SC",sans-serif';ct.fillText('归 途   ·   辛 集',W-47,H-28);ct.restore()
   }
   const scale=min(1,360/out.width,300/out.height),small=document.createElement('canvas')
   small.width=round(out.width*scale);small.height=round(out.height*scale)
   small.getContext('2d').drawImage(out,0,0,small.width,small.height)
   const thumb=small.toDataURL('image/jpeg',.78)
   const p=vista||game.motion.p,entry={id,name:place,time:t,thumb,x:p.x,z:p.z,w,h,vista:vista?.vista,season:env.season,weather:env.weather}
   const arr=game.profile.album
   arr.unshift(entry)
   const old=arr.length>36?arr.pop():null
   const blob=await imageFile(out)
   const db=await this.db
   if(blob){
    this.captured.set(id,blob)
    if(!db&&game.localTools.store){
     try{await game.localTools.store.putPhoto(id,blob);game.lastSent=null}
     catch{game.ui.toast('原图暂时只在本窗口，请导出照片留存。',5)}
    }
    if(db)try{
     const store=db.transaction('frames','readwrite').objectStore('frames');store.put(blob,id)
     if(old&&game.currentJourney?.()!==false)store.delete(old.id)
    }catch{}
   }
   if(old)this.captured.delete(old.id)
   if(this.captured.size>10&&(db||game.localTools.store?.originals.has(this.captured.keys().next().value)))this.captured.delete(this.captured.keys().next().value)
   game.audio.chime('camera');game.ui.flash();game.onPhoto(entry)
   game.save()
  }catch(e){game.ui.toast('没有保存成功，请稍后重试');console.error(e)}
  finally{this.composing=false}
 }
 async file(entry){
  const blob=this.captured.get(entry.id)
  if(blob)return blob
  const db=await this.db
  if(!db&&this.game.localTools.store)return this.game.localTools.store.photo(entry.id).catch(()=>null)
  if(db)return new Promise(resolve=>{
   try{
    const r=db.transaction('frames').objectStore('frames').get(entry.id)
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)
   }catch{resolve(null)}
  })
 }
 async save(entry){
  if(!entry){this.game.ui.toast('先按快门拍一张照片');return}
  const blob=await this.file(entry),link=document.createElement('a')
  link.download='归途辛集-'+entry.name+'-'+String(entry.id)+'.jpg'
  const api=this.game.localTools.downloads
  if(api){
   try{await api.save({filename:link.download,data:blob||await (await fetch(entry.thumb)).blob()})}
   catch(e){if(e.code!=='declined')this.game.ui.toast('导出未完成，请在独立页面打开')}
   return
  }
  link.href=blob?URL.createObjectURL(blob):entry.thumb
  document.body.appendChild(link);link.click();link.remove()
  if(blob)setTimeout(()=>URL.revokeObjectURL(link.href),13000)
 }
}
