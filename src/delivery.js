import {unzipSync} from 'fflate'

export function compactMode(url,touch){
 const mode=new URL(url).searchParams.get('lite')
 return mode==='1'||(mode!=='0'&&touch)
}
export function modeURL(url,lite){
 const next=new URL(url)
 next.searchParams.set('lite',lite?'1':'0')
 return next.href
}

// Only this tab, only the startup window. A browser can discard a process
// without firing pagehide or webglcontextlost. Never write this to a save.
const key='xj.boot.v1'
export function trackStart(storage,now){
 try{
  let old
  try{old=JSON.parse(storage.getItem(key))}catch{}
  const recent=old?.at<=now&&now-old.at<90000&&[1,2].includes(old.count)
  if(recent&&old.count===2)return true
  storage.setItem(key,JSON.stringify({at:now,count:recent?2:1}))
 }catch{}
 return false
}
export function clearStarts(){
 try{sessionStorage.removeItem(key)}catch{}
}

export const raster=(name,lite)=>'media/'+name+(lite?'-lite':'')+'.webp'
export function resourceURL(path,meta=globalThis.XJ_DOWNLOADS?.[path]){
 return meta?path+'?v='+meta.sha256.slice(0,16):path
}
export async function imageFor(path){
 const data=globalThis.XJ_FILES?.[path],img=new Image()
 const blob=data instanceof Uint8Array?URL.createObjectURL(new Blob([data],{type:'image/webp'})):null
 img.src=blob||(data?'data:image/webp;base64,'+data:resourceURL(path))
 try{await img.decode();return img}
 finally{if(blob)URL.revokeObjectURL(blob)}
}

// Real byte progress. A stall cancels one request, never a running game.
// Keep the good files in this page until the player retries the failed one.
async function fetchFile(path,meta,update,retry){
 const controller=new AbortController()
 let timer
 const arm=()=>{
  clearTimeout(timer)
  timer=setTimeout(()=>controller.abort(),25000)
 }
 arm()
 try{
  const res=await fetch(resourceURL(path,meta),{signal:controller.signal,cache:retry?'reload':'default'})
  if(!res.ok)throw Error('HTTP '+res.status)
  let bytes
  if(res.body?.getReader){
   const reader=res.body.getReader()
   bytes=new Uint8Array(meta.size)
   let n=0
   for(;;){
    const {value,done}=await reader.read()
    if(done)break
    if(n+value.length>bytes.length)throw Error('大小不符')
    bytes.set(value,n);n+=value.length
    update(n);arm()
   }
   if(n!==meta.size)throw Error('下载不完整')
  }else bytes=new Uint8Array(await res.arrayBuffer())
  if(bytes.length!==meta.size)throw Error('大小不符')
  if(globalThis.crypto?.subtle){
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
   const hash=Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('')
   if(hash!==meta.sha256)throw Error('内容不符')
  }
  update(meta.size)
  return bytes
 }catch(e){
  controller.abort()
  throw e
 }finally{clearTimeout(timer)}
}

export async function prepareFiles(lite,progress,askRetry){
 const info=globalThis.XJ_DOWNLOADS
 if(!info)return
 const list=[['data/map.zip','地图'],['data/surface.zip','街景纹理'],[raster('satellite',lite),'地表影像']]
 const total=list.reduce((n,[path])=>n+info[path].size,0)
 const completed=new Map(),loaded=new Map()
 let retry=false
 while(completed.size<list.length){
  const failed=[]
  await Promise.all(list.map(async ([path,label])=>{
   if(completed.has(path))return
   const update=n=>{
    if(loaded.get(path)===n)return
    loaded.set(path,n)
    progress(Array.from(loaded.values()).reduce((a,b)=>a+b,0),total)
   }
   update(0)
   try{
    const bytes=await fetchFile(path,info[path],update,retry)
    completed.set(path,path.endsWith('.zip')?unzipSync(bytes):{[path]:bytes})
   }catch{update(0);failed.push(label)}
  }))
  if(failed.length){
   await askRetry(failed.join('、'))
   retry=true
  }
 }
 for(const part of completed.values())Object.assign(globalThis.XJ_FILES,part)
}
