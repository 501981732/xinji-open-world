import assert from 'node:assert/strict'
import {PageStore} from '../src/pageStore.js'
import {fresh,readProfile} from '../src/profile.js'
import {openCheckpoint,localCheckpoints,installJourney} from '../src/journeyFile.js'
const legacy={...fresh(),distance:9347}
const aShot={id:11,x:912,z:-778,thumb:'data:image/jpeg;base64,/9j/AAAA/9k=',w:1310,h:871,name:'梨园',time:'11:27',season:1,weather:0}
const next={...fresh(),distance:123456,album:[aShot],last:{x:1026,z:901,h:0,mode:'walk',weather:0,hour:12}}
const samples=new Uint8Array(345613).map((_,i)=>(i*7)%254)
const blob=new Blob([samples],{type:'image/jpeg'})
const source={profile:next,photos:new Map([[0,blob]])}
const current=store=>({profile:legacy,album:{db:null},localTools:{store},geo:{within:()=>true,restoreEdge(){}},loaded:true,suspended:false})
function database(fault){
 const docs=new Map([['profiles/player',structuredClone(legacy)]])
 let writes=0
 return {docs,get written(){return writes},doc:key=>({
  get:async()=>({data:()=>structuredClone(docs.get(key))}),
  set:async data=>{
   if(++writes===fault)throw Error('quota_exceeded')
   docs.set(key,structuredClone(data))
  }
 })}
}
const base=database(),owner=new PageStore(base),game=current(owner)
assert.deepEqual(await owner.open(),legacy)
assert.deepEqual(await localCheckpoints(owner),[])
const other=new PageStore(base)
await other.open()
await installJourney(game,source)
assert.equal(game.loaded,false)
assert.equal(game.suspended,true)
const goodWrites=base.written
assert(goodWrites>=7)
const freshOwner=new PageStore(base),after=await freshOwner.open()
assert.equal(after.distance,next.distance)
assert.notEqual(after.album[0].id,aShot.id)
assert.deepEqual(new Uint8Array(await (await freshOwner.photo(after.album[0].id)).arrayBuffer()),samples)
assert.deepEqual(readProfile(after).album[0].thumb,aShot.thumb)
assert.deepEqual(base.docs.get('profiles/player'),legacy)
const [key]=await localCheckpoints(freshOwner)
assert.equal((await openCheckpoint(freshOwner,key)).profile.distance,legacy.distance)
await other.save({...legacy,distance:33}) // late save from the previous tab
assert.equal((await new PageStore(base).open()).distance,next.distance)
await assert.rejects(installJourney(current(other),source),/另一窗口/)
for(let fault=1;fault<=goodWrites;fault++){
 const db=database(fault),store=new PageStore(db),before=current(store)
 assert.deepEqual(await store.open(),legacy)
 await assert.rejects(installJourney(before,source),/未切换/)
 assert(before.loaded&&!before.suspended)
 assert.deepEqual(await new PageStore(db).open(),legacy)
 assert.deepEqual(await localCheckpoints(store),[])
}
const db=database(),orig=new PageStore(db)
await orig.open()
await orig.save(next)
const mirror=new PageStore(db)
assert.deepEqual(await mirror.open(),next)
assert.equal(await mirror.photo(aShot.id),null)
console.log('Page viewer store: legacy read, independent slots, JPEG parts, quota failure at all',goodWrites,'write phases, late tab, thumbnails')
