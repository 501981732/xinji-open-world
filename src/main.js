import {readWorld} from './geo.js'
import {Environment} from './env.js'
import {Game} from './game.js'
import {PageStore} from './pageStore.js'
import {nextFrame} from './math.js'

const $=id=>document.getElementById(id)
const start=performance.now()
function stage(text,fraction){
 $('phase').textContent=text
 $('bar').style.width=fraction+'%'
 $('percentage').textContent=String(fraction).padStart(2,'0')
}
function error(e){
 const el=$('boot');el.hidden=false;el.classList.remove('leave')
 $('phase').textContent='加载遇到问题'
 $('problem').textContent=(e?.message||String(e))+'。请在启用图形加速的 Chrome 或 Safari 中重试。'
 $('restart').hidden=false
}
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
 $('restart').onclick=()=>location.reload()
 let client=localTools()
 stage('展开辛集地图',7)
 await nextFrame();await nextFrame()
 const fontTask=fonts()
 const g=await readWorld()
 stage('铺设道路与街区',38)
 await nextFrame();await nextFrame()
 const env=await Environment.init($('game'),g)
 await fontTask
 stage('点亮城市',70)
 await nextFrame();await nextFrame()
 const local=await Promise.race([client,new Promise(res=>setTimeout(()=>res({}),7000))])
 const game=new Game(g,env,local)
 if(__TEST__||location.hash==='#test')window.__game=game
 stage('准备出发',93)
 await nextFrame()
 game.begin()
 // Shared links open a map card or a guide. Travel and other actions
 // still require the player's own click, including on a restored journey.
 const link=location.hash.match(/^#go=([a-z][a-z0-9-]{0,31})$/)
 if(link)game.ui.guide(link[1])
 stage('欢迎回家',100)
 $('game').addEventListener('webglcontextlost',e=>{e.preventDefault();game.save();game.suspended=true;error(new Error('图形设备暂停了工作'))})
 $('game').addEventListener('webglcontextrestored',()=>location.reload())
 document.documentElement.dataset.live='1'
 await nextFrame();await nextFrame()
 $('boot').classList.add('leave')
 setTimeout(()=>{$('boot').hidden=true},620)
 if(__TEST__)console.info('Xinji ready: '+Math.round(performance.now()-start)+' ms')
}
main().catch(e=>{console.error(e);error(e)})
