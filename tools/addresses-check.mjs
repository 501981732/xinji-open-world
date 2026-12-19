import fs from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {placesFor,siteAt,byId,pinOf,HOME} from '../src/places.js'
import {coordinateSearch,earthLookAt} from '../src/coordinates.js'
import {selectedWays} from '../src/roadNames.js'
import {findCrossings} from '../src/districts.js'
import {evidence,referenceText} from '../src/siteEvidence.js'
import {dist} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const place=id=>all.find(q=>q.id===id)
const center=coordinateSearch('https://earth.google.com/web/@37.94542483,115.22068637,39.55003929a,716.40216666d,35y,0h,0t,0r',g)
assert.equal(center.siteId,'area-198')
assert.ok(center.name.includes('孔雀城（推定）'))
assert.deepEqual(evidence(center),evidence(place('area-198')))
const look=coordinateSearch(earthLookAt(115.22068637,37.94542483,39.55,716.402,49,-64,38),g)
assert.ok(dist(look,center)<.01&&look.viewpoint.bearing===296&&look.viewpoint.tilt===38&&look.viewpoint.fov===49)
for(const [x,z,name] of [[921,-2054,'九方文昌园'],[1058,-2076,'天润家园'],[730,-1779,'鑫瑞花园'],[895,-1710,'孔雀城'],[1392,-2034,'辛集万达广场'],[1458,-2034,'教育路'],[1611,-2065,'辛集国际皮革城']]){
 const {district,poi,road}=siteAt(g,{x,z})
 assert.equal(district?.name||poi?.name||road,name)
}
for(let x=760;x<835;x+=2)for(let z=-1820;z< -1760;z+=2)assert.notEqual(siteAt(g,{x,z}).district?.name,'金碧花园')
const order=['area-jiufang','area-tianrun','mall','leather'].map(id=>pinOf(place(id)).x)
assert.ok(order.every((x,i)=>i===0||x>order[i-1]))
assert.ok(byId.mall.anchor.x<1458&&byId.leather.anchor.x>1458)
const alias=place('road-wenan'),ways=selectedWays(g,alias)
assert.deepEqual(ways.map(q=>q.id).sort(),[0,785433046])
assert.equal(g.streetNames.has('文安街'),false)
for(const s of ['教育路','文昌路','和谐路','兴华路','妍园路','宴西路','朝阳路']){
 const near=['教育路','文昌路','和谐路'].includes(s)
 const items=findCrossings(s+'与文安街',g.crossings,HOME)
 assert.equal(items.length,near?1:0,s)
 if(near){
  assert.equal(items[0].id,findCrossings('永安街'+s,g.crossings,HOME)[0].id)
  assert.equal(evidence(items[0]),evidence(alias))
 }
}
for(const id of ['area-jiufang','area-tianrun','area-198','area-xinrui','area-jinbi','area-liufang','area-amber','mall','leather','road-wenan','shangchang']){
 const q=place(id)
 assert.ok(q)
 const route=g.plan(byId.lake,q)
 assert.ok(route&&route.len<14000&&route.segs.length>0,id)
 const refs=evidence(q)
 assert.ok(refs.length>=4&&referenceText(q).includes('https://'),id)
 for(const [title,href] of refs.slice(2)){
  assert.ok(title&&new URL(href).protocol==='https:')
  assert.ok(!/sid=/.test(href))
 }
}
console.log('Address references checked. WGS84 target, street sides, routing and alias scope passed.')
