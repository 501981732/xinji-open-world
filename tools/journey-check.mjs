import assert from 'node:assert/strict'
import {zipSync,unzipSync} from 'fflate'
import {fresh,readProfile,sameSlot} from '../src/profile.js'
import {packJourney,unpackJourney} from '../src/journeyFile.js'
import {TRIPS,POIS} from '../src/places.js'

assert(sameSlot(fresh(),'{}'))
assert(sameSlot({slot:'next'},'{"slot":"next"}'))
assert(!sameSlot(fresh(),'{"slot":"next"}'))
assert(!sameSlot({slot:'previous'},'{"slot":"next"}'))
assert.equal(readProfile({...fresh(),slot:'other'}).slot,'')
const id=TRIPS[0].id
const input={...fresh(),distance:113208.9876,top:127,drift:148,paint:TRIPS[0].color,season:3,
 last:{mode:'bike',hour:18.25,weather:2,x:101,z:203,h:1.92,alt:10.8,parked:{x:114,z:281,h:1.11,surface:.107}},
 home:{id:'mine',name:'我家',x:145,z:123,h:1.2,kind:6,area:'村口'},
 pears:{won:29,item:2,rounds:17},artisan:{choice:0,worn:0,stock:15,finished:7},journal:3,pup:true,fetches:7,
 rides:{'share-0':{time:43,stars:4,rating:84,runs:2,met:true}},sedan:true,rideBrake:false,basket:240,
 visited:Object.fromEntries(POIS.map((p,i)=>[p.id,1700000000000+i])),towns:{'100000':1711111111111},
 scores:{[id]:49.8},favorites:['orchard','p201204','mall'],recents:['orchard','mall'],
 album:[{id:2401,x:802,z:624,thumb:'data:image/jpeg;base64,/9j/AAAA/9k=',name:'雨后',time:'08:54',season:1,weather:1,w:1240,h:896}]}
const full=readProfile(input)
assert.equal(full.pears.item,2)
assert.equal(full.artisan.worn,0)
assert.deepEqual(full.rides,input.rides)
assert.deepEqual(full.visited,input.visited)
assert.deepEqual(full.home,input.home)
assert.deepEqual(readProfile(full),full)
assert.deepEqual(readProfile({...full,home:null}).home,null)
const fake=new Blob([new Uint8Array([255,216,255,4,7,53,71,55,17,255,217])],{type:'image/jpeg'})
const orig=await packJourney(input,()=>fake,true,1780000000000)
const {profile,photos}=await unpackJourney(orig.bytes)
assert.deepEqual(profile,full)
assert.equal(photos.size,1)
assert.deepEqual(await photos.get(0).arrayBuffer(),await fake.arrayBuffer())
const lite=await packJourney(full,()=>assert.fail('Must not read originals'),false)
assert.equal((await unpackJourney(lite.bytes)).photos.size,0)
const file=unzipSync(orig.bytes)
assert.deepEqual(Object.keys(file),['photos/01.jpg','journey.json','checks.json'])
assert.throws(()=>readProfile({...input,album:[{...input.album[0],thumb:'https://example.com'}]}))
assert.throws(()=>readProfile({...input,last:{...input.last,x:Infinity}}))
assert.throws(()=>readProfile({...input,last:{...input.last,mode:'railway'}}))
assert.throws(()=>readProfile({...input,rides:{'share-0':{stars:9}}}))
assert.throws(()=>readProfile({...input,album:Array(37).fill(input.album[0])}))
assert.equal(readProfile({...input,rides:{...input.rides,unknown:input.rides['share-0']}}).rides.unknown,undefined)
const withExtra={...input,unknownValue:'ignore'}
assert(!('unknownValue' in readProfile(withExtra)))
await assert.rejects(unpackJourney(orig.bytes.slice(0,-48)))
await assert.rejects(unpackJourney(zipSync(file,{level:6})))
await assert.rejects(unpackJourney(zipSync({...file,'other.txt':new Uint8Array(8)},{level:0})))
file['photos/01.jpg'][6]^=8
await assert.rejects(unpackJourney(zipSync(file,{level:0})))
console.log('Save format, photo forms, collection, parking, progress, invalid records and altered ZIP passed')
