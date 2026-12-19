import {readWorld} from './geo.js'
import {Environment} from './env.js'
import {Game} from './game.js'
import {PageStore} from './pageStore.js'
import {nextFrame} from './math.js'
import {prepareFiles,compactMode,trackStart,clearStarts,modeURL} from './delivery.js'

const $=id=>document.getElementById(id)
const boot=$('boot'),canvas=$('game'),start=performance.now()
let game,started=false,paused=false,lost=false,hideTimer
const touch=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=1024
const lite=compactMode(location.href,touch)
function stage(text,fraction){
 if(paused)return
 $('phase').textContent=text
 $('bar').style.width=fraction+'%'
 $('percentage').textContent=String(fraction).padStart(2,'0')
}
function switchGraphics(mode){
 clearStarts()
 const next=modeURL(location.href,mode)
 if(next===location.href)location.reload()
 else location.replace(next)
}
function promptPlayer(title,message,primary,other){
 paused=true
 clearTimeout(hideTimer)
 boot.hidden=false;boot.classList.remove('leave');boot.dataset.issue='1'
 $('phase').textContent=title
 $('problem').textContent=message
 for(const [id,action] of [['restart',primary],['alternative',other]]){
  const button=$(id)
  button.hidden=!action
  button.textContent=action?.[0]||''
  button.onclick=action?.[1]||null
 }
}
function proceed(){
 paused=false
 delete boot.dataset.issue
 $('problem').textContent=''
 $('restart').hidden=$('alternative').hidden=true
 $('restart').onclick=$('alternative').onclick=null
}
function enter(){
 boot.classList.add('leave')
 hideTimer=setTimeout(()=>{if(!paused)boot.hidden=true},620)
}
const compatible=['以兼容模式重进',()=>switchGraphics(true)]
function stop(err){
 if(lost)return
 console.error(err)
 if(game){game.suspended=true;game.audio.quiet(true);game.controls.clear()}
 const gl=/webgl|context|图形加速/i.test(err?.message)
 promptPlayer(gl?'无法启动三维画面':started?'游戏已暂停':'启动未完成',
  gl?'请在支持 WebGL 2 的系统浏览器里打开，检查图形加速是否可用。':'请关闭其他占用内存的页面，或复制链接到手机自带浏览器重试。',
  lite?['重新进入',()=>switchGraphics(true)]:compatible)
}

// Register before the renderer exists. A loss during first paint must not
// fall through to the normal fade-out, or trigger a page navigation.
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault()
 if(lost)return
 lost=true
 if(game){
  game.suspended=game.graphicsPaused=true
  game.controls.clear();game.audio.quiet(true)
  if(started)game.save()
 }
 promptPlayer('画面已暂停','图形设备暂时不可用。恢复后可继续，也可以关闭其他页面，用兼容模式重进。',compatible)
})
canvas.addEventListener('webglcontextrestored',()=>{
 if(!lost)return
 lost=false
 if(!started||game.crash||!game.loaded){
  promptPlayer('图形设备已恢复','刚才的启动被打断了。请重新进入游戏。',compatible)
  return
 }
 promptPlayer('画面可以恢复了','继续会留在刚才的位置。如果画面经常中断，可以用兼容模式重进。',
  ['继续游戏',()=>{
   if(lost||game.env.renderer.getContext().isContextLost())return
   proceed()
   game.lastAction=game.last=performance.now()
   game.graphicsPaused=false;game.suspended=document.hidden;game.dirty=true
   enter()
  }],compatible)
})

async function fonts(){
 if(!('FontFace' in window))return
 await Promise.all([['Speed','speed',{weight:'800',style:'italic'}],['Display','display',{weight:'700'}]].map(async ([name,k,a])=>{
  const font=new FontFace(name,'url(data:font/woff2;base64,'+globalThis.XJ_FILES['media/'+k+'.woff2']+')',a)
  try{await font.load();document.fonts.add(font)}catch{}
 }))
}
async function localTools(){
 const tools={store:null,downloads:null}
 if(!window.claude?.use)return tools
 try{
  const [db,user,downloads]=await Promise.all(['db','user','downloads'].map(k=>window.claude.use(k).catch(()=>null)))
  tools.downloads=downloads
  if(db&&(await user?.isOwner())){
   try{localStorage.getItem('xj.return.v1');return tools}catch{}
   const store=new PageStore(db)
   tools.data=await store.open()
   tools.store=store
  }
 }catch{}
 return tools
}
async function main(){
 document.documentElement.dataset.graphics=lite?'lite':'standard'
 let repeated=false
 try{repeated=trackStart(sessionStorage,Date.now())}catch{}
 if(repeated){
  await new Promise(resolve=>promptPlayer('已暂停反复启动','刚才连续启动了两次。建议关闭其他页面，使用兼容模式继续。',
   ['兼容模式进入',()=>{
    if(lite){proceed();resolve()}
    else switchGraphics(true)
   }],lite?null:['按原画质继续',()=>{proceed();resolve()}]))
 }
 if(paused)return
 const client=localTools()
 const mib=n=>(n/1048576).toFixed(1)
 const label=lite?'兼容模式':'载入辛集'
 stage(label,1)
 await nextFrame()
 await prepareFiles(lite,(n,total)=>stage(label+'  '+mib(n)+' / '+mib(total)+' MiB',1+Math.floor(48*n/total)),
  name=>new Promise(resolve=>promptPlayer('下载中断',name+'没有下载完整。已下载好的部分会保留，网络恢复后再试。',
   ['重试未完成的下载',()=>{proceed();resolve()}])))
 if(paused)return
 stage('展开辛集地图',50)
 await nextFrame();await nextFrame()
 const fontTask=fonts()
 const g=await readWorld()
 if(paused)return
 stage('铺设道路与街区',69)
 await nextFrame();await nextFrame()
 if(paused)return
 const env=await Environment.init(canvas,g,lite)
 await fontTask
 // Do not keep the compressed packs alive alongside the decoded city.
 if(globalThis.XJ_DOWNLOADS)globalThis.XJ_FILES={}
 if(paused)return
 stage('点亮城市',83)
 await nextFrame();await nextFrame()
 const local=await Promise.race([client,new Promise(res=>setTimeout(()=>res({}),7000))])
 if(paused)return
 game=new Game(g,env,local)
 game.onCrash=stop
 game.switchGraphics=async mode=>{
  game.save()
  try{await game.localTools.store?.writes}catch{game.storage=false}
  if(game.storage&&!game.outdated)switchGraphics(mode)
  else game.ui.toast('当前进度未保存，请先导出旅程存档。')
 }
 if(__TEST__||location.hash==='#test')window.__game=game
 stage('准备出发',93)
 await nextFrame()
 if(paused)return
 game.begin()
 // Shared links open a map card or a guide. Travel and other actions
 // still require the player's own click, including on a restored journey.
 const link=location.hash.match(/^#go=([a-z][a-z0-9-]{0,31})$/)
 if(link)game.ui.guide(link[1])
 stage('欢迎回家',100)
 await nextFrame();await nextFrame()
 if(paused||game.crash)return
 started=true
 document.documentElement.dataset.live='1'
 enter()
 setTimeout(()=>{if(!paused)clearStarts()},20000)
 if(__TEST__)console.info('Xinji ready: '+Math.round(performance.now()-start)+' ms')
}
main().catch(stop)
