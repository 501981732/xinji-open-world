import * as T from 'three'
import {abs,dist} from './math.js'
import {landing,inRetail,hallPoint,RETAIL} from './concourse.js'
import {byId} from './places.js'
import {btn,icon,key,$} from './icons.js'
import {tex} from './mesh.js'
import {restoreWork,MOTIFS,POUCHES,project,countBits,FULL,size} from './craftPatterns.js'
import {workSurface,badgeArt,swatch} from './craftArt.js'
import {CuttingMat} from './craftBoard.js'

// The activity and shop are fictional. Locations are stopping points for
// this game and do not identify a particular real-world shop or workshop.
const shop={name:'皮艺手作 · 一楼',...hallPoint(-10.37,6.34,0),hall:RETAIL.base}
const stalls={name:'原辅材料市场 · 选料',x:1765.63,z:-2388.103,h:0}
const button=(label,cmd,mark,cls='secondary')=>btn('sew',label,mark,cls,cmd)
const primary=(label,cmd,mark)=>button(label,cmd,mark,'primary')
const shortcuts=['裁料','工坊','作品']
export class Artisan{
 constructor(game){
  this.g=game
  this.data=game.profile.artisan=restoreWork(game.profile.artisan)
  this.form=null;this.ignore=0
  if(this.data.worn>=0)this.dress()
 }
 get code(){return this.data.choice}
 get current(){return this.data.choice&3}
 get ready(){return !!(this.data.stock&1<<this.current)}
 get owned(){return !!(this.data.finished&1<<this.code)}
 get count(){return countBits(this.data.finished)}
 place(){
  const g=this.g,p=g.p
  if(g.restricted||p.mode==='fly'||abs(p.speed)>1.36||g.navigation.auto||p.skating)return ''
  if(p.x>1641&&p.x<1922&&p.z>-2548&&p.z< -2372)return 'supplies'
  if(inRetail(p)){
   const f=landing(g.geo,p)
   if(f.level===0&&f.d<13.82&&f.u<2.85)return dist(p,shop)<6.2?'shop':'entry'
   return ''
  }
  if((this.data.stock&&!this.owned&&dist(p,byId.leather)<100&&p.x<1591)||(abs(p.z+2126)<15&&p.x>1566&&p.x<1592))return 'entry'
  return ''
 }
 hint(){
  const k=this.place()
  if(!k||this.g.time<this.ignore)return ''
  if(k==='supplies')return '挑选皮料'
  if(k==='entry')return '逛一楼手作店'
  return this.ready&&!this.owned?'动手拼贴':'皮贴画工坊'
 }
 interact(){
  const k=this.place()
  if(k==='entry')this.go(1)
  else this.open(k==='shop'&&this.ready&&!this.owned)
 }
 open(play=false){
  if(this.g.restricted){this.g.ui.toast('计时挑战结束后再来做手工');return}
  this.notice=''
  this.g.open('craft')
  if(play&&this.place()==='shop'&&this.ready&&!this.owned)this.play()
 }
 exit(){
  this.form=null
  this.notice=''
  this.g.save()
 }
 go(dest,auto=false){
  const g=this.g
  if(g.restricted)return
  this.ignore=0
  if(auto){
   const q=dest?byId.leather:g.places.find(p=>p.id==='area-furs')
   if(!q)return
   const curb=!dest&&g.geo.nearest(stalls.x,stalls.z,11,s=>s.r.id===785432184&&s.a.comp===g.geo.connected)
   g.go(curb?{...q,x:curb.x,z:curb.z,name:stalls.name,radius:1.965,view:0,anchor:stalls}:q,true)
   if(g.navigation.auto)g.ui.toast((g.ui.touch?'到达后点提示 · ':'到达后按回车 · ')+(dest?'逛一楼手作店':'挑选皮料'),3.3)
   return
  }
  g.travel(dest?shop:stalls,'walk',true)
  const c=g.motion.camera
  c.yaw=0;c.zoom=dest?.85:1;c.extraPitch=dest?-.091:-.171
  g.warm()
  if(this.hint())$('notification').classList.remove('show')
 }
 frame(step){
  const close=btn('resume',key('ESC')+' 继续游戏','play','cutBack','','继续游戏')
  $('menuContent').innerHTML=`<div class="craftRoom">
   <header class="cutHead">
    <div>${this.form?button('手作册','folio','chevronL','cutBack'):icon('leather')}<b>皮都手作</b></div>
    <div class="cutPath">${shortcuts.map((t,i)=>`<span class="${step===i?'picked':''}">0${i+1}　${t}</span>`).join('<em></em>')}</div>
    ${close}
   </header>
   <div id="workbench"></div>
  </div>`
  $('menuContent').scrollTop=0
  return $('workbench')
 }
 mount(){
  this.form=null
  const {data,ready,owned,current,code}=this,at=this.place()
  const isLocal=at==='shop',supplies=at==='supplies'
  const {art,color}=project(code),stored=data.worn===code
  const count=countBits(data.masks[code])
  const step=owned?2:ready?1:0
  const host=this.frame(step)
  const action=owned?'wear':ready?isLocal?'begin':'store':supplies?'take':'market'
  this.defaultAction=action
  const prompt=owned?stored?'已缀在背包上':'作品已收入手作册':ready?isLocal?'七片皮料，拼出家乡的图案。':'皮料齐了，去皮革城一楼拼贴。':supplies?'在店前挑一套边角料，能做三种图案。':'先去原辅材料市场，挑一套用得上的边角料。'
  const title=owned?stored?'已佩戴':'已完成':count?'拼贴 '+count+'/7':ready?'已备料':'样稿'
  const actions={
   wear:primary(stored?'看背包':'缀到背包','wear','leather')+button('导出贴画','save','download')+(stored?button('取下','remove','close'):'')+(isLocal?button('再拼','replay','refresh'):''),
   take:primary('收好'+color.name+'皮料','take','check'),
   begin:primary(count?'继续拼贴':'开始拼贴','begin','leather'),
   store:primary('到一楼手作店','store','walk')+button('领航至西广场','route1','route'),
   market:primary('到市场选料','market','walk')+button('领航去市场','route0','route')
  }
  host.innerHTML=`<div class="craftMatt">
   <div class="cutting">
    <canvas width="960" height="960" id="craftSample" aria-label="${art.name} · ${color.name}"></canvas>
    <div class="paperSeal">${title}</div>
   </div>
   <section class="cutTray cutBook">
    <small class="cutOver">手作册　/　已完成 ${this.count} 件　·　共 ${size} 件</small>
    <h1>${art.name}<em>${color.name}</em></h1>
    <div class="trayStatus">${icon('pin')}${art.place}　·　辛集皮贴画</div>
    <div class="motifRack">${MOTIFS.map((t,i)=>`<button data-act="sew" data-val="motif${i}" aria-pressed="${code>>2===i}" aria-label="${t.name}"><span></span>${t.name}${data.finished&1<<(i*4+current)?icon('check'):''}</button>`).join('')}</div>
    <div class="swatches">${POUCHES.map((v,i)=>`<button data-act="sew" data-val="tone${i}" aria-label="${v.name}皮料" aria-pressed="${i===current}"><canvas></canvas><span>${v.name}</span>${data.stock&1<<i?icon('check'):''}</button>`).join('')}</div>
    <p id="craftNotice" role="status">${this.notice||prompt}</p>
    <div class="stampRow">${actions[action]}</div>
    <div class="cutSource">取材自<a href="https://www.thepaper.cn/newsDetail_forward_28145376" target="_blank" rel="noreferrer noopener">辛集皮贴画 ↗</a>　游戏中的店铺与制作步骤为创作。</div>
   </section>
  </div>`
  workSurface($('craftSample'),code,FULL,true)
  host.querySelectorAll('.motifRack button span').forEach((el,i)=>el.append(badgeArt(i*4+current,128)))
  host.querySelectorAll('.swatches canvas').forEach((el,i)=>swatch(el,i))
  if(this.notice)$('craftNotice').classList.add('accent')
  this.notice=''
 }
 act(id){
  const d=this.data,g=this.g
  if(g.page!=='craft')return
  if(id==='folio'){this.mount();return}
  if(this.form)return
  if(/^tone[0-3]$/.test(id))d.choice=(d.choice&12)+Number(id.at(-1))
  else if(/^motif[0-2]$/.test(id))d.choice=Number(id.at(-1))*4+this.current
  else if(id==='take'&&this.place()==='supplies'){
   d.stock|=1<<this.current
   g.audio.chime('mark');this.notice='皮料已收好，去皮革城一楼的手作店。'
  }else if(id==='begin'){this.play();return}
  else if(id==='replay'&&this.owned){this.play(true);return}
  else if(id==='save'&&this.owned){this.download();return}
  else if(['market','route0','store','route1'].includes(id)){
   this.go(id==='store'||id==='route1',id.startsWith('route'));return
  }else if(id==='wear'&&this.owned){
   d.worn=this.code;this.dress();this.showPack();return
  }else if(id==='remove'){
   d.worn=-1;this.dress()
   this.notice='已换回原背包，贴画还在手作册里。'
  }
  g.save();this.mount()
 }
 play(replay=false){
  if(!this.ready||this.owned!==replay||this.place()!=='shop')return
  this.form=new CuttingMat(this,replay)
  this.form.mount(this.frame(1))
 }
 finish(){
  if(!this.form?.done||!this.ready||this.place()!=='shop')return
  const d=this.data,a=this.g.audio
  d.finished|=1<<this.code;d.worn=this.code
  this.dress()
  a.burst(485,.181,.558);a.note(172,.194,.337,'triangle',55)
  a.note(721,.43,.073,'sine',727,.17);a.note(963,.49,.098,'sine',962,.33)
  this.g.save()
  this.notice='落印完成，已经缀在背包上。'
  this.mount()
  $('craftSample').animate([{filter:'brightness(.77)',transform:'scale(.98)'},{filter:'brightness(1.19)',transform:'scale(1.018)'},{filter:'none',transform:'none'}],{duration:565})
 }
 key(k){
  if(k==='Escape'){
   if(this.form)this.mount()
   else this.g.back()
   return true
  }
  if(this.form){
   if(!/^(Digit[1-7]|ArrowLeft|ArrowRight|KeyH|KeyZ|Enter|Space)$/.test(k))return false
   this.form.key(k)
   return true
  }
  const i=this.code>>2,j=this.current
  if(k==='Enter'||k==='Space')this.act(this.defaultAction)
  else if(k==='ArrowRight'||k==='ArrowLeft')this.act('motif'+((i+(k==='ArrowRight'?1:2))%3))
  else if(k==='ArrowDown'||k==='ArrowUp')this.act('tone'+((j+(k==='ArrowDown'?1:3))%4))
  else if(k==='Digit3')this.g.open(null)
  else return false
  return true
 }
 dress(){
  const id=this.data.worn,player=this.g.motion.walker.person
  if(id===this.last)return
  this.last=id
  player.packColor(id<0?0x96542a:project(id).color.body)
  if(this.patch){
   this.patch.removeFromParent()
   this.patch.material.map.dispose();this.patch.material.dispose();this.patch.geometry.dispose()
   this.patch=null
  }
  if(id>=0){
   const art=tex(badgeArt(id,512))
   const m=new T.MeshLambertMaterial({map:art,alphaTest:.56,emissive:0x181616,emissiveMap:art})
   const o=this.patch=new T.Mesh(new T.PlaneGeometry(.148,.148,12,14),m)
   const v=o.geometry.getAttribute('position')
   for(let i=0;i<v.count;i++){
    const u=v.getX(i),y=v.getY(i)
    v.setZ(i,-u*u*.756-.058*y-1.72*y*y)
   }
   o.geometry.computeVertexNormals()
   o.position.set(0,.31,.285);o.receiveShadow=true
   player.spine.add(o)
  }
  this.g.dirty=true
 }
 showPack(){
  const g=this.g,p=g.p
  this.ignore=g.time+6
  g.open(null)
  if(p.mode==='walk'&&!p.skating){
   g.motion.camera.snap(p);g.motion.camera.showPatch=4.1
   p.speed=0;p.side=0
  }
  g.ui.toast(project(this.code).art.name+(p.mode==='walk'?'  ·  已缀在背包上':'  ·  步行时可见背包上的贴画'))
 }
 async download(){
  const {art,color}=project(this.code),g=this.g
  const content=badgeArt(this.code,1600)
  const blob=await new Promise(resolve=>content.toBlob(resolve,'image/png'))
  const filename='辛集皮贴画-'+art.name+'-'+color.name+'.png',save=g.localTools.downloads
  try{
   if(!blob)throw Error()
   if(save)await save.save({filename,data:blob})
   else{
    const a=document.createElement('a')
    a.download=filename;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),9000)
   }
  }catch(e){
   const msg=$('craftNotice')
   if(msg&&e?.code!=='declined')msg.textContent='这次没能导出，作品已保存在手作册。'
  }
 }
}

