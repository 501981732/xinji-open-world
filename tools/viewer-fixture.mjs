// Test-only replica of the viewer's documented owner storage interface.
// It runs on the local test server. No viewer, account or saved game is opened.
import {fresh} from '../src/profile.js'
import assert from 'node:assert/strict'
const policy='sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads'
export async function sandbox(req){
 const r=await req.fetch()
 await req.fulfill({response:r,headers:{...r.headers(),'content-security-policy':policy}})
}
export async function fixture(ctx){
 const old={...fresh(),distance:2195}
 const db=new Map([['profiles/player',old]])
 await ctx.exposeBinding('readMockRecord',(_,key)=>structuredClone(db.get(key)))
 await ctx.exposeBinding('saveMockRecord',async(_,key,data)=>{
  assert(key.startsWith('profiles/'))
  assert(Buffer.byteLength(JSON.stringify(data))<132*1024)
  db.set(key,structuredClone(data))
  if(key==='profiles/journeys'){
   for(const p of ctx.pages())await p.evaluate(v=>window.mockNotify?.(v),data).catch(()=>{})
  }
 })
 await ctx.addInitScript(()=>{
  const db={doc:key=>({
   async get(){const val=await window.readMockRecord(key);return {data:()=>val}},
   set:v=>window.saveMockRecord(key,v),
   onSnapshot:cb=>{
    if(key==='profiles/journeys')window.mockNotify=v=>cb({data:()=>v})
   }
  })}
  const downloads={save:async({filename,data})=>{
   if(data.size>64*1024*1024)throw Error('too_large')
   const link=document.createElement('a')
   link.href=URL.createObjectURL(data);link.download=filename
   document.body.appendChild(link);link.click();link.remove()
  }}
  const user={isOwner:async()=>true}
  window.claude={use:async k=>({db,user,downloads})[k]||null}
 })
 return ()=>{
  assert.deepEqual(db.get('profiles/player'),old)
  const key='profiles/journey-'+(db.get('profiles/journeys')?.active||0)
  const value=structuredClone(db.get(key))
  if(value)for(const entry of value.album){
   entry.thumb=db.get('profiles/thumb-'+entry.id)?.thumb
   delete entry.original
  }
  return value
 }
}
