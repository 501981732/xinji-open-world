// Keep the public guide and cinema links playable as map IDs change.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {placesFor,TRIPS,byId} from '../src/places.js'
import {RIDES} from '../src/rideStops.js'
import {REEL,cut,filmLength} from '../src/movie.js'
import {PEARS} from '../src/grabber.js'
import {Panel} from '../src/panels.js'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=p=>fs.readFileSync(p,'utf8')
const doc=read('README.md'),movie=read('docs/film/index.html')
const matches=(s,re)=>Array.from(s.matchAll(re),m=>m[1])
for(const file of matches(doc,/\]\((?!#|https?:)([^)]+)\)/g))assert(fs.existsSync(file),'Missing '+file)
for(const h of matches(doc,/\]\(#([^)]+)\)/g))assert(doc.includes('## '+h+'\n'),h)
for(const v of [...TRIPS,...RIDES,...PEARS])assert(doc.includes(v.name),v.name)
for(const r of RIDES)for(const x of r.anchors)assert(doc.includes(x[1]),x[1])
const reelNames=matches(movie.match(/^const names=.+$/m)[0],/'([^']+)'/g)
const reelPlaces=matches(movie.match(/^const places=.+$/m)[0],/'([^']+)'/g)
assert.deepEqual(reelNames,[...REEL.map(v=>v.name),'片尾署名'])
assert.equal(reelNames.length,reelPlaces.length)
for(const t of matches(doc,/film\/#t=(\d+)/g))assert(+t<=filmLength&&+t%cut===0)
globalThis.XJ_FILES=Object.fromEntries(fs.readdirSync('map').filter(k=>k.endsWith('.gz')).map(k=>['map/'+k,fs.readFileSync('map/'+k).toString('base64')]))
const places=placesFor(await readWorld())
let page,site
const viewer={
 game:{places,open(p){page=p}},
 action(code,id){assert.equal(code,'tab');assert.equal(id,'6');site='bus'},
 choose(q){site=q.id}
}
const ids=matches(doc,/#go=([a-z0-9-]+)/g)
for(const id of [...new Set([...ids,...reelPlaces])]){
 page=null;site=null
 Panel.prototype.guide.call(viewer,id)
 assert.equal(site||page,id,'No deep link for '+id)
 if(site)assert.equal(page,'map')
}
for(const id of ['constructor','prototype','__proto__','area-missing','not-a-place']){
 page=null;site=null
 Panel.prototype.guide.call(viewer,id)
 assert.equal(page,null)
}
for(const key of Object.keys(byId))assert(places.some(p=>p.id===key))
console.log(ids.length,'guide links,',REEL.length,'scenes, all rides and activities')
