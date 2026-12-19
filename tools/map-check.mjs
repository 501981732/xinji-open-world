import {readFileSync} from 'node:fs'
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
for(const p of g.places){const route=g.plan(start,p);if(!route||route.to.d>350)fail.push([p.name,Math.round(route?.to.d)])}
console.timeEnd('test')
console.log('far',fail.length,JSON.stringify(fail.slice(0,22)))
