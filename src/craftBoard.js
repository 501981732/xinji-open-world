import {project,FULL,countBits} from './craftPatterns.js'
import {pressPoint,scrap,workSurface,fits} from './craftArt.js'
import {$,btn,key,icon} from './icons.js'

const choose=(mask,i,dir=1)=>{
 for(let k=0;k<7;k++){
  i=(i+7+dir)%7
  if(!(mask&1<<i))return i
 }
 return -1
}
export class CuttingMat{
 constructor(owner,replay=false){
  this.replay=replay;this.practice=0
  this.owner=owner;this.code=owner.code;this.g=owner.g
  this.info=project(this.code)
  this.art=this.info.art
  this.pos=choose(this.mask,-1)
  this.aim=-1;this.guide=false
  this.moves=[]
 }
 get mask(){return this.replay?this.practice:this.owner.data.masks[this.code]}
 get done(){return this.mask===FULL}
 set mask(v){if(this.replay)this.practice=v;else this.owner.data.masks[this.code]=v}
 mount(host){
  const {art,color}=this.info
  host.innerHTML=`<div class="craftMatt">
   <div class="cutting">
    <canvas width="1080" height="1080" aria-label="皮贴画拼板" id="cutMat"></canvas>
    <span id="craftFlash" hidden></span>
   </div>
   <section class="cutTray">
    <small class="cutOver">辛集国际皮革城　·　1F 手作台${this.replay?'　/　重拼练习':''}</small>
    <h1>${art.name}<em>${color.name}</em></h1>
    <div class="trayStatus"><b>拼贴进度</b><span id="stitched"></span></div>
    <div id="marks"></div>
    <div id="pieces"></div>
    <p id="pickHint" role="status"></p>
    <div class="stampRow" id="stampRow"></div>
    <div class="cutHelp">${key('1 – 7')} 选皮料　${key('← →')} 选轮廓　${key('回车')} 贴合</div>
   </section>
   <canvas hidden id="leatherGhost"></canvas>
  </div>`
  const surface=this.surface=$('cutMat')
  const holder=$('pieces')
  holder.innerHTML=art.parts.map((p,i)=>`<button aria-label="选取${p.name}" class="scrap" data-cut="${i}"><canvas></canvas><span>${p.name}</span><b>${icon('check')}</b></button>`).join('')
  this.list=Array.from(holder.children)
  this.list.forEach((b,i)=>{
   scrap(b.querySelector('canvas'),this.code,i)
   b.onpointerdown=e=>this.hold(e,b,i)
   b.onpointermove=e=>this.move(e)
   b.onpointercancel=b.onlostpointercapture=e=>this.drop(e,false)
   b.onpointerup=e=>this.drop(e,true)
   b.onclick=e=>{if(!e.detail&&!b.disabled)this.select(i)}
  })
  surface.onpointerdown=e=>{
   if(this.done||this.drag||!e.isPrimary||e.button!==0)return
   e.preventDefault();this.stick(...pressPoint(surface,e.clientX,e.clientY))
  }
  this.refresh()
 }
 say(text,alert=false){
  const n=$('pickHint')
  n.textContent=text;n.classList.toggle('miss',alert)
 }
 refresh(){
  const full=this.done,n=countBits(this.mask)
  const guide=full?-1:this.guide?this.pos:this.aim
  workSurface(this.surface,this.code,this.mask,false,guide)
  this.list.forEach((b,i)=>{
   b.classList.toggle('picked',this.pos===i)
   b.setAttribute('aria-pressed',String(this.pos===i))
   b.classList.toggle('fixed',!!(this.mask&1<<i))
   b.disabled=!!(this.mask&1<<i)
  })
  $('stitched').textContent=n+' / 7'
  $('marks').innerHTML=Array.from({length:7},(_,i)=>'<i'+(i<n?' class="solid"':'')+'></i>').join('')
  const hint=full?'七片齐了。最后压上「辛集」金印。':this.guide?'把「'+this.art.parts[this.pos].name+'」贴到亮边处。':this.aim>=0?'回车贴合「'+this.art.parts[this.pos].name+'」，左右键切换轮廓。':'把「'+this.art.parts[this.pos].name+'」拖到轮廓里，或直接点对应位置。'
  this.say(hint)
  $('stampRow').innerHTML=(full?btn('cut','压印收工','award','primary','press'):btn('cut',this.guide?'收起提示':'亮出位置','eye','secondary','guide'))+(this.mask?btn('cut','撤一步','refresh','secondary','undo'):'')
 }
 select(i){
  if(!this.art.parts[i]||this.mask&1<<i||this.drag)return
  this.pos=i;this.guide=false;this.aim=-1
  this.g.audio.burst(1770,.132,.053)
  this.refresh()
 }
 hold(e,b,i){
  if(this.drag||b.disabled||e.button!==0||!e.isPrimary)return
  e.preventDefault()
  const guided=this.pos===i&&this.guide
  if(this.pos!==i)this.select(i)
  this.guide=guided
  this.drag={i,b,x:e.clientX,y:e.clientY,id:e.pointerId,far:false}
  b.setPointerCapture(e.pointerId)
  scrap($('leatherGhost'),this.code,i,true)
 }
 move(e){
  const d=this.drag
  if(!d||d.id!==e.pointerId)return
  if(!d.far&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4.3)return
  d.far=true
  const ghost=$('leatherGhost')
  const w=this.surface.getBoundingClientRect().width
  const size=w*174/478
  ghost.hidden=false
  ghost.style.width=size+'px'
  ghost.style.transform=`translate3d(${e.clientX-size*.5}px,${e.clientY-size*.5}px,0)`
  d.b.classList.add('floating')
 }
 drop(e,commit){
  const d=this.drag
  if(!d||d.id!==e.pointerId)return
  this.drag=null
  const ghost=$('leatherGhost')
  if(ghost)ghost.hidden=true
  d.b.classList.remove('floating')
  if(commit&&d.far)this.stick(...pressPoint(this.surface,e.clientX,e.clientY))
 }
 stick(x,y){
  const i=this.pos
  if(this.done||i<0||this.mask&1<<i)return
  const good=fits(this.surface.getContext('2d'),this.code,i,x,y)
  if(!good){this.wrong();return}
  this.mask|=1<<i;this.moves.push(i)
  const a=this.g.audio
  a.burst(742,.142,.14);a.note(214,.133,.082,'triangle',82)
  if(this.done)a.chime('ok')
  this.g.save()
  this.pos=choose(this.mask,i);this.aim=-1;this.guide=false
  this.refresh()
  const highlight=$('craftFlash')
  highlight.hidden=false
  highlight.style.left=(x+39)/4.78+'%';highlight.style.top=(y+39)/4.78+'%'
  highlight.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:'translate(-50%,-50%) scale(1.3)',opacity:0}],{duration:470})
 }
 wrong(){
  this.g.audio.burst(330,.16,.28)
  this.say('再试试。点「亮出位置」可以看这一片放哪儿。',true)
  this.list[this.pos]?.animate([{transform:'translateX(4px)'},{transform:'translateX(-4px)'},{transform:'none'}],{duration:170})
 }
 act(key){
  if(this.drag)return
  if(key==='guide'&&!this.done){
   this.guide=!this.guide;this.aim=-1;this.refresh()
  }else if(key==='undo'&&this.mask){
   const old=this.moves.pop()??(31-Math.clz32(this.mask))
   this.mask&=~(1<<old);this.pos=old;this.aim=-1;this.guide=false
   this.refresh();this.g.save()
  }else if(key==='press'&&this.done){
   this.owner.finish()
  }
 }
 key(k){
  if(this.drag)return
  if(/^Digit[1-7]$/.test(k))this.select(+k.at(-1)-1)
  if(k==='ArrowRight'||k==='ArrowLeft'){
   if(this.done)return
   const dir=k==='ArrowRight'?1:-1
   this.aim=choose(this.mask,this.aim>=0?this.aim:dir>0?-1:0,dir)
   this.guide=false;this.refresh()
  }
  if(k==='KeyH')this.act('guide')
  if(k==='KeyZ')this.act('undo')
  if(k==='Enter'||k==='Space'){
   if(this.done)return this.act('press')
   if(this.guide||this.aim===this.pos){
    const v=this.art.parts[this.pos]
    this.stick(v.x,v.y)
   }else if(this.aim>=0)this.wrong()
   else{this.aim=choose(this.mask,-1);this.refresh()}
  }
 }
}
