import {clearStarts} from './delivery.js'
import {packJourney,unpackJourney,installJourney,localCheckpoints,openCheckpoint,maxFile} from './journeyFile.js'
import {icon,esc,logo} from './icons.js'
import {inMall,mallFloor} from './mallWalk.js'
import {inRetail,retailFloor} from './concourse.js'

function place(g,p){
 if(!p)return '教育路'
 if(inMall(p))return '万达广场 · '+(1+mallFloor(p.hall||0))+'F'
 if(inRetail(p))return '国际皮革城 · '+(1+retailFloor(p.hall||0))+'F'
 return esc(g.location(p).name)
}

const date=n=>new Date(n).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
const count=o=>Object.keys(o).length
const stats=p=>`<div class="saveStats"><div><b>${(p.distance/1000).toFixed(1)}</b> 公里</div><div><b>${count(p.visited)}</b> 处地标</div><div><b>${p.album.length}</b> 张照片</div></div>`
const action=(id,name,symbol,strong=false)=>`<button id="${id}" class="${strong?'primary':'secondary'}">${icon(symbol)}${name}</button>`
async function download(g,bytes){
 const blob=new Blob([bytes],{type:'application/zip'})
 const filename='归途辛集-'+new Date().toISOString().slice(0,19).replace('T','-').replace(/:/g,'')+'.zip'
 if(g.localTools.downloads){
  if(blob.size>64*1048576)throw Error('此窗口的下载上限为 64 MB，请取消包含照片原图后导出。')
  await g.localTools.downloads.save({filename,data:blob})
  return
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=filename
 document.body.appendChild(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

export function saveDialog(g){
 if(g.saves?.open)return
 g.controls.clear();g.save()
 const el=g.saves=document.createElement('dialog')
 el.id='journeySaves'
 el.setAttribute('aria-labelledby','saveTitle')
 document.body.appendChild(el)
 const get=id=>el.querySelector('#'+id)
 let busy=false
 el.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
 el.addEventListener('close',()=>{g.saves=null;el.remove();document.querySelector('[data-act="saves"]')?.focus({preventScroll:true})},{once:true})
 const msg=(t='',err=false)=>{
  const a=get('saveStatus')
  if(a){a.textContent=t;a.classList.toggle('danger',err)}
 }
 const lock=on=>{
  busy=on
  for(const b of el.querySelectorAll('button, input, select'))b.disabled=on
 }
 const task=async(message,fn)=>{
  if(busy)return
  lock(true);msg(message)
  try{await fn()}
  catch(e){
   if(e.code==='declined')msg('已取消保存。')
   else msg(/[\u4e00-\u9fff]/.test(e?.message)?e.message:'无法读取这份存档，请使用本游戏导出的原始 ZIP 文件。',true)
  }finally{lock(false)}
 }
 const screen=(title,body)=>{
  el.innerHTML=`<div class="saveHead"><span>${logo} 归途　/　辛集</span><button id="saveClose" aria-label="返回设置">${icon('close')}</button></div>
   <h2 id="saveTitle">${title}</h2>
   ${body}<p id="saveStatus" role="status" aria-live="polite"></p>`
  get('saveClose').onclick=()=>el.close()
 }
 const preview=(incoming,local=false)=>{
  const q=incoming.profile
  screen('载入这段旅程？',`<div class="saveTile">
    <em>${local?'本机备份':'存档文件'}　·　${esc(date(incoming.when))}</em>
    <strong>${place(g,q.last)}</strong>${stats(q)}
    <p>${count(q.scores)} 项路书　·　${count(q.rides)} 次接送记录　·　${incoming.photos.size} 张原图</p>
   </div>
   <div class="saveCompare"><span>当前旅程　·　${place(g,g.profile.last)}</span>${stats(g.profile)}</div>
   <p class="saveHint">确认后将备份当前旅程，再载入所选进度并重新打开游戏。可以从「本机备份」找回此前的旅程。</p>
   ${incoming.photos.size&&g.localTools.store?'<label class="saveOption"><input type="checkbox" id="restorePhotos" checked>载入照片原图<span>取消后只带缩略图</span></label>':''}
   <div class="saveActions">${action('saveBack','返回','chevronL')}${action('saveApply','备份并载入','check',true)}</div>`)
  get('saveBack').onclick=start
  get('saveApply').onclick=()=>task('正在备份当前旅程…',async()=>{
   const choice=get('restorePhotos')?.checked===false?{...incoming,photos:new Map()}:incoming
   await installJourney(g,choice)
   msg('已载入，正在重新打开游戏…')
   clearStarts()
   location.reload()
  })
 }
 async function start(){
  const n=g.profile.album.length
  screen('旅程存档',`<div class="saveTile"><em>当前旅程　·　${place(g,g.profile.last)}</em>${stats(g.profile)}</div>
    <p class="saveHint">存档包含上次位置、收藏、任务成绩、藏品和相册。${g.profile.home?'也包含「我家」的坐标。':''}请妥善保存，换设备时可用原始 ZIP 文件载入。</p>
    ${n?' <label class="saveOption"><input type="checkbox" id="fullPhotos" checked>包含照片原图<span>取消后只带缩略图</span></label>':''}
    <input id="chooseJourney" type="file" accept=".zip,application/zip,application/x-zip-compressed" hidden>
    <div class="saveActions">${action('saveExport','导出存档','download',true)}${action('saveImport','选择存档','folder')}</div>
    <label class="localTrips" hidden>本机备份<select id="localTrips" aria-label="选择本机备份"></select></label>
    <p class="saveFoot">${g.outdated?'另一窗口已载入新旅程。此窗口仅可导出，请刷新后继续。':g.active?'当前任务未结束，载入前请先结束任务。':'文件只在本机处理。未结束的任务不会随存档转移。'}</p>`)
  get('saveExport').onclick=()=>task('正在整理存档…',async()=>{
   if(g.album.composing)throw Error('照片正在保存，请稍后再导出。')
   const {bytes,count}=await packJourney(g.profile,e=>g.album.file(e),!!get('fullPhotos')?.checked)
   await download(g,bytes)
   msg('已生成 ZIP　·　'+(bytes.length/1048576).toFixed(2)+' MB'+(n?'　·　'+count+' 张原图':''),false)
  })
  const file=get('chooseJourney')
  get('saveImport').onclick=()=>{
   if(g.outdated){msg('请刷新后再载入。',true);return}
   if(g.active){msg('请先结束当前任务，再载入存档。',true);return}
   file.value='';file.click()
  }
  file.onchange=()=>{
   const x=file.files[0]
   if(!x)return
   task('正在校验存档…',async()=>{
    if(x.size>maxFile)throw Error('存档超过 160 MB，请选择较小的文件。')
    const incoming=await unpackJourney(new Uint8Array(await x.arrayBuffer()))
    preview(incoming)
   })
  }
  const menu=get('localTrips')
  try{
   const db=(await g.album.db)||g.localTools.store,keys=await localCheckpoints(db)
   if(!db||g.outdated||!keys.length||!el.open||menu!==get('localTrips'))return
   menu.append(new Option('选择时间查看旅程',''))
   for(const [i,k] of keys.entries())menu.append(new Option(date(Number(k.split(':').at(-1)))+(i===0?'　最近':''),k))
   menu.onchange=()=>{
    const key=menu.value
    if(key)task('正在读取本机备份…',async()=>preview(await openCheckpoint(db,key),true))
   }
   menu.closest('label').hidden=false
  }catch{msg('本机备份暂时无法读取。',true)}
 }
 start();el.showModal()
}
