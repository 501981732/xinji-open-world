import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate'
import {readProfile,KEY,sameSlot} from './profile.js'

const MB=1024*1024
export const maxFile=160*MB
const hashes='checks.json',manifest='journey.json'
const image=i=>'photos/'+String(i+1).padStart(2,'0')+'.jpg'
const prefix='xj:trip:'
const data=info=>strToU8(JSON.stringify(info))
const parse=bytes=>JSON.parse(strFromU8(bytes))
const jpeg=b=>b.length>8&&b[0]===255&&b[1]===216&&b[2]===255&&b.at(-2)===255&&b.at(-1)===217
function check(condition){
 if(!condition)throw Error('这份存档不完整或已损坏。请重新选择原始 ZIP 文件。')
}
async function digest(bytes){
 if(!globalThis.crypto?.subtle)throw Error('请在本机浏览器中打开离线游戏，或使用 HTTPS 地址后重试。')
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
function checkSize(total){
 if(total>maxFile)throw Error('存档超过 160 MB。可取消包含照片原图后再导出。')
}
export async function packJourney(progress,original,withPhotos=true,when=Date.now()){
 const profile=readProfile(progress)
 const files={},sums={},photos=[]
 let total=0
 if(withPhotos){
  for(const [i,shot] of profile.album.entries()){
   const blob=await original(shot)
   if(!blob)continue
   if(blob.size>26*MB)throw Error('有一张原图超过 26 MB，请单独保存后取消包含原图。')
   total+=blob.size;checkSize(total)
   const bytes=new Uint8Array(await blob.arrayBuffer())
   check(jpeg(bytes))
   files[image(i)]=bytes;photos.push(i)
  }
 }
 files[manifest]=data({game:'xinji-returns',format:1,when,photos,profile})
 check(files[manifest].length<=7*MB)
 checkSize(total+files[manifest].length+8192)
 for(const [key,bytes] of Object.entries(files))sums[key]=await digest(bytes)
 files[hashes]=data(sums)
 // The entries are stored as-is. JPEG is already compressed. This also
 // gives the reader a strict bound on the memory it will need.
 return {bytes:zipSync(files,{level:0}),count:photos.length}
}
export async function unpackJourney(bytes){
 checkSize(bytes.length)
 let total=0
 const seen=new Set()
 const f=unzipSync(bytes,{filter:({name,compression,size,originalSize})=>{
  const limit=name===manifest?7*MB:name===hashes?8192:/^photos\/(0[1-9]|[12][0-9]|3[0-6])\.jpg$/.test(name)?26*MB:0
  check(limit&&size&&size<=limit&&compression===0&&size===originalSize&&!seen.has(name))
  total+=size;checkSize(total)
  seen.add(name)
  return true
 }})
 check(f[hashes]&&f[manifest])
 const sums=parse(f[hashes])
 for(const [name,raw] of Object.entries(f))if(name!==hashes)check(sums[name]===await digest(raw))
 const j=parse(f[manifest])
 check(j?.game==='xinji-returns'&&j.format===1&&Array.isArray(j.photos)&&Number.isSafeInteger(j.when))
 const profile=readProfile(j.profile),photos=new Map()
 check(j.photos.length<=profile.album.length&&Object.keys(f).length===j.photos.length+2)
 for(const i of j.photos){
  check(Number.isInteger(i)&&i>=0&&i<profile.album.length&&!photos.has(i))
  const a=f[image(i)]
  check(a&&jpeg(a))
  photos.set(i,new Blob([a],{type:'image/jpeg'}))
 }
 return {profile,when:j.when,photos}
}

// Photo originals and non-destructive checkpoints share the existing local
// database. Numeric keys are original photos. String keys identify saves.
function read(db,cb){
 return new Promise((resolve,reject)=>{
  const req=cb(db.transaction('frames','readonly').objectStore('frames'))
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}
export async function localCheckpoints(db){
 if(!db)return []
 if(db.list)return db.list()
 const keys=await read(db,s=>s.getAllKeys(IDBKeyRange.bound(prefix,prefix+'\uffff')))
 return keys.sort().reverse()
}
export async function openCheckpoint(db,key){
 if(!key.startsWith(prefix))throw Error('找不到本地备份。')
 const t=Number(key.slice(prefix.length))
 const {profile,when}=db.previous?{profile:await db.previous(t),when:t}:await read(db,s=>s.get(key))
 const next=readProfile(profile),photos=new Map()
 for(const [i,shot] of next.album.entries()){
  const blob=db.photo?await db.photo(shot.id):await read(db,s=>s.get(shot.id))
  if(blob)photos.set(i,blob)
 }
 return {profile:next,when,photos}
}
export async function installJourney(game,source){
 const db=await game.album.db,store=game.localTools?.store
 if(game.outdated)throw Error('请刷新后再载入。')
 if(!db&&!store)throw Error('当前窗口不能建立本机备份。请用普通浏览器窗口打开游戏后重试。')
 if(game.active)throw Error('请先结束正在进行的路书或接送任务。')
 if(game.album.composing)throw Error('照片还在保存，请稍后重试。')
 const before=readProfile(game.profile),after=readProfile(source.profile)
 game.geo.restoreEdge(after.last)
 if(after.last&&!game.geo.within(after.last.x,after.last.z))throw Error('存档的起点超出探索范围。')
 // Always assign different photo keys, including when importing a backup
 // from this device. Evicting a photo in one album must not affect another.
 const when=Date.now(),base=when*1000,token=prefix+when
 for(const [i,e] of after.album.entries())e.id=base+i
 after.slot=token
 if(after.last)after.last.restored=true
 if(store){
  await store.install(before,after,when,source.photos)
  game.loaded=false;game.suspended=true
  return
 }
 const current=localStorage.getItem(KEY)
 if(!sameSlot(game.profile,current))throw Error('另一窗口已载入新旅程，请先刷新此窗口。')
 const value=JSON.stringify(after)
 // Commit the backup and all imported originals together before switching.
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('frames','readwrite'),store=tx.objectStore('frames')
  tx.oncomplete=resolve
  tx.onabort=()=>reject(Error('写入本机备份失败，已保留当前进度。请检查浏览器储存空间。'))
  try{
   store.add({profile:before,when},token)
   for(const {id} of before.album){
    const pending=game.album.captured?.get(id)
    if(pending)store.put(pending,id)
   }
   for(const [i,blob] of source.photos)store.add(blob,after.album[i].id)
  }catch(e){tx.abort();reject(e)}
 })
 if(localStorage.getItem(KEY)!==current)throw Error('另一窗口刚刚更新了进度，请核对后再载入。')
 try{localStorage.setItem(KEY,value)}
 catch{throw Error('浏览器储存空间不足，当前进度未被替换。')}
 // The outgoing page listens to blur, visibilitychange and pagehide too.
 game.loaded=false;game.suspended=true
}
