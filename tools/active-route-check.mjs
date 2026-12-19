import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readWorld} from '../src/geo.js'
import {activePath} from '../src/footpaths.js'
import {placesFor,siteAt,byId} from '../src/places.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
const {school,bridge,mall,leather}=byId,park=byId['area-park6']
const south=g.plan(school,bridge)
assert(south.to.s.r.xinBridge&&south.to.x<1437&&south.len>700&&south.len<800&&!south.reverseFallback)
const north=g.plan({x:1444,z:4370},bridge)
assert(north.to.x>1440&&north.to.s.r.xinBridge&&north.len<330&&!north.reverseFallback)
for(const r of [south,north]){
 const {x,z}=r.to
 const under={x,z,y:g.height(x,z)+.06,mode:'car'}
 assert(!g.onXinBridge(under)&&siteAt(g,under)?.poi?.id!=='bridge')
 assert(!g.snap(under).s.r.xinBridge)
 const top={...under,y:g.ground(x,z)}
 assert(g.onXinBridge(top)&&g.snap(top).s.r.xinBridge&&siteAt(g,top)?.poi?.id==='bridge')
 for(const s of r.segs)if(s.s.r.one)assert(s.dx*s.s.dx+s.dz*s.s.dz>.99)
}
let n=0,hops=0
for(const [from,to] of [[park,school],[school,park],[bridge,school],[school,bridge],[mall,leather],[leather,mall],[byId.tower,byId.station],[byId.square,byId.painting]]){
 for(const mode of ['walk','bike']){
  const a={...from,mode,y:g.ground(from.x,from.z)}
  const route=activePath(g,a,to)
  assert(route&&route.walk&&route.cycle===(mode==='bike'))
  if(from===park||to===park)assert(route.len>1200&&route.len<1270)
  if(from===mall||to===mall)assert(route.len>200&&route.len<380&&route.segs.some(s=>s.s.r.name==='民安街'||s.s.r.name==='永安街'))
  for(let u=0;u<route.len;u+=.36){
   const {x,z,s}=route.at(u)
   assert(!g.solid(x,z,mode==='bike'?.72:.28))
   assert(g.within(x,z)&&(!g.isWater(x,z)||g.nearRoad(x,z)))
   assert(s.s.r.grade!==4&&(!g.nearRail(x,z,2)||s.s.r.bridge))
   hops++
  }
  n++
 }
}
console.log('Both carriageways OK. School–bridge',Math.round(south.len),'m. Park–school',Math.round(g.plan(park,school).len),'m car,',Math.round(activePath(g,park,school,'bike').len),'m bike.',n,'routes,',hops,'samples.')
