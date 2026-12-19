// The private viewer has an opaque origin, so localStorage and IndexedDB
// cannot be used there. Its owner-only database is local to this computer.
// Use immutable checkpoint records and switch a single pointer *last*.
// Even a delayed save from a window running an old build only writes its
// own slot ("player" for legacy versions), never the newly selected one.
const partSize=90*1024
const current=n=>'journey-'+n
const checkpoint=n=>'backup-'+n
const pic=(id,n)=>'original-'+id+'-'+n
const preview=id=>'thumb-'+id
const encode=b=>{
 if(b.toBase64)return b.toBase64()
 let s=''
 for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192))
 return btoa(s)
}
const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const stringify=x=>JSON.parse(JSON.stringify(x))
const failed=()=>Error('本机存储空间不足或暂时不可用。当前旅程未切换，可尝试只载入缩略图。')

export class PageStore{
 constructor(db){
  this.doc=key=>db.doc('profiles/'+key)
  this.root=this.doc('journeys')
  this.previews=new Set()
  this.originals=new Set()
  this.writes=Promise.resolve()
 }
 async open(){
  this.meta=(await this.root.get()).data()||{active:0,history:[]}
  let p=await this.read(current(this.meta.active))
  if(!p&&!this.meta.active)p=await this.read('player')
  if(this.meta.active&&!p)throw Error('找不到当前旅程。')
  return p
 }
 watch(onChange){
  this.root.onSnapshot?.(snap=>{
   const active=snap.data()?.active||0
   if(active!==this.meta.active&&!this.loading)onChange()
  },()=>{})
 }
 async read(key){
  const raw=(await this.doc(key).get()).data()
  if(!raw)return null
  for(const shot of raw.album||[]){
   if(shot.original)this.originals.add(shot.id)
   delete shot.original
   if(shot.thumb)continue
   const record=(await this.doc(preview(shot.id)).get()).data()
   if(!record?.thumb)throw Error('未读到相册缩略图，请重新打开游戏。')
   shot.thumb=record.thumb;this.previews.add(shot.id)
  }
  return raw
 }
 async write(key,profile){
  const raw=stringify(profile)
  for(const shot of raw.album){
   if(!this.previews.has(shot.id)){
    await this.doc(preview(shot.id)).set({thumb:shot.thumb})
    this.previews.add(shot.id)
   }
   delete shot.thumb
   if(this.originals.has(shot.id))shot.original=true
  }
  await this.doc(key).set(raw)
 }
 save(profile){
  const next=stringify(profile)
  this.writes=this.writes.catch(()=>{}).then(()=>this.write(current(this.meta.active),next))
  return this.writes
 }
 async putPhoto(id,blob){
  if(this.originals.has(id))return
  const bytes=new Uint8Array(await blob.arrayBuffer())
  const parts=Math.ceil(bytes.length/partSize)
  for(let i=parts-1;i>=0;i--){
   const data=encode(bytes.subarray(i*partSize,(i+1)*partSize))
   await this.doc(pic(id,i)).set({parts,data})
  }
  this.originals.add(id)
 }
 async photo(id){
  if(!this.originals.has(id))return null
  const all=[]
  let parts=1
  for(let i=0;i<parts;i++){
   const v=(await this.doc(pic(id,i)).get()).data()
   if(!v?.data||!Number.isInteger(v.parts)||v.parts<1||v.parts>300)return null
   if(i===0)parts=v.parts
   all.push(decode(v.data))
  }
  return new Blob(all,{type:'image/jpeg'})
 }
 list(){return this.meta.history.map(t=>'xj:trip:'+t)}
 async previous(when){
  if(!this.meta.history.includes(when))throw Error('找不到这份备份，请刷新页面。')
  return this.read(checkpoint(when))
 }
 async install(before,after,when,photos){
  if(this.loading||this.meta.history.includes(when))throw failed()
  this.loading=true
  try{
   const checkActive=async()=>{
    const actual=(await this.root.get()).data()?.active||0
    if(actual!==this.meta.active)throw Error('另一窗口已载入新旅程，请先刷新本窗口。')
   }
   await this.writes.catch(()=>{})
   await checkActive()
   await this.write(checkpoint(when),before)
   for(const [i,blob] of photos)await this.putPhoto(after.album[i].id,blob)
   await this.write(current(when),after)
   await checkActive()
   await this.root.set({active:when,history:[when,...this.meta.history]})
  }catch(e){
   this.loading=false
   if(e.message?.startsWith('另一窗口'))throw e
   throw failed()
  }
 }
}
