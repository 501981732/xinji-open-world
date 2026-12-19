import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
console.time('read');const g=await readWorld();console.timeEnd('read')
console.log(g.stats,g.count,g.nodes.length,g.connected,g.segments.length,g.tiles.size,g.signals.length)
const start={x:1467,z:-2129}
for(const [x,z] of [[-40,-44],[80,-1350],[-741,-1150],[-12,2711],[-385,5063],[1520,-3400],[1429,4300],[1554,-2135]]){
 const dest={x,z},route=g.plan(start,dest),s=g.spawn(dest)
 console.log(dest,g.locality(dest),g.height(x,z).toFixed(2),Math.round(route?.len),Math.round(route?.to.d),s)
}
console.time('test');let fail=[]
for(const p of g.places){
 assert.ok(g.within(p.x,p.z),p.name)
 const spot=g.spawn(p)
 assert.ok(g.within(spot.x,spot.z),p.name)
 const route=g.plan(start,p)
 assert.ok(route,p.name)
 if(route.to.d>350)fail.push([p.name,Math.round(route.to.d)])
}
console.timeEnd('test')
console.log('far',fail.length,JSON.stringify(fail.slice(0,22)))

// Legacy saves can resume just inside the outline. Game movement,
// imported coordinates far away and new map picks use the outline as-is.
const old={x:-5992.36,z:13731.84,h:1.3,mode:'walk'}
assert.equal(g.within(old.x,old.z),false)
const moved={...old}
g.restoreEdge(moved)
assert.ok(g.within(moved.x,moved.z)&&!g.solid(moved.x,moved.z,1.5)&&!g.isWater(moved.x,moved.z))
assert.ok(Math.hypot(moved.x-old.x,moved.z-old.z)<40)
assert.equal(moved.h,old.h)
for(const pos of [start,{x:-32000,z:-38000}]){
 const copy={...pos};g.restoreEdge(copy);assert.deepEqual(copy,pos)
}
