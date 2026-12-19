import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {zipSync} from 'fflate'
import {compactMode,modeURL,trackStart,prepareFiles} from '../src/delivery.js'

const url='https://example.org/play/?test=1#go=mall'
assert(compactMode(url,true))
assert(!compactMode(url,false))
assert(!compactMode(modeURL(url,false),true))
assert(compactMode(modeURL(url,true),false))
assert.equal(modeURL(url,true),'https://example.org/play/?test=1&lite=1#go=mall')
let data
const storage={getItem:()=>data,setItem:(_,v)=>{data=v}}
assert(!trackStart(storage,1))
assert(!trackStart(storage,200))
assert(trackStart(storage,3500))
assert(!trackStart(storage,100000))
assert(!trackStart(storage,0))
data='{'
assert(!trackStart(storage,42))
assert(!trackStart({getItem(){throw Error('disabled')}},10))

// A bad response, a short body and a corrupt but same-size body must never
// be decoded as the city. Successful downloads should survive all retries.
for(const lite of [false,true]){
 const map='data/map.zip',texture='data/surface.zip',raster='media/satellite'+(lite?'-lite':'')+'.webp'
 const sources={
  [map]:zipSync({'map/osm.gz':new Uint8Array([7,5,4])}),
  [texture]:zipSync({'media/cloudy.webp':new Uint8Array([0,1,2])}),
  [raster]:new Uint8Array([3,8,1,5])
 }
 const info=Object.fromEntries(Object.entries(sources).map(([path,bytes])=>[path,{
  size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')
 }]))
 globalThis.XJ_DOWNLOADS=info
 globalThis.XJ_FILES={}
 const counts={},failures=[],progress=[]
 globalThis.fetch=async (key,options)=>{
  const [path,rev]=key.split('?')
  assert.equal(rev,'v='+info[path].sha256.slice(0,16))
  const i=counts[path]=(counts[path]||0)+1
  const bytes=sources[path]
  if(path===map){
   if(i===1)return new Response(null,{status:503})
   assert.equal(options.cache,'reload')
   if(i===2)return new Response(bytes.slice(3))
   if(i===3)return new Response(bytes.map(n=>n^1))
  }
  return new Response(bytes)
 }
 await prepareFiles(lite,(n,total)=>{assert(n>=0&&n<=total);progress.push(n/total)},name=>failures.push(name))
 assert.deepEqual(failures,['地图','地图','地图'])
 assert.deepEqual(counts,{[texture]:1,[map]:4,[raster]:1})
 assert.equal(progress.at(-1),1)
 assert.deepEqual([...XJ_FILES['map/osm.gz']],[7,5,4])
 assert.deepEqual(XJ_FILES[raster],sources[raster])
}
for(const name of ['satellite','latecounty']){
 // Validate encoded WebP dimensions without adding an image library to CI.
 const image=await readFile('media/'+name+'-lite.webp')
 assert.equal(image.toString('ascii',12,16),'VP8 ')
 assert.equal(image.readUInt16LE(26)&16383,1195)
 assert.equal(image.readUInt16LE(28)&16383,2014)
}
console.log('delivery: recovery, bad networks, lightweight maps, link and save isolation')
