import {readFileSync} from 'node:fs'
import {Course} from '../src/railway.js'
import {SOUTH,OLD} from '../src/terminals.js'
import {readWorld} from '../src/geo.js'
import {dist,wrap} from '../src/math.js'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
for(const fast of [false,true])for(const west of [false,true]){
 const q=new Course(g,fast,west)
 let maxGap=0,turn=0,minSpacing=Infinity,worst=null
 for(let s=30;s<q.len-30;s+=1){
  const p=q.at(s),other=q.at(s+25.35),gap=dist(p,other)
  if(gap<minSpacing){minSpacing=gap;worst=p}
  maxGap=Math.max(maxGap,gap);turn=Math.max(turn,Math.abs(wrap(p.h-other.h)))
 }
 const station=fast?SOUTH:OLD
 console.log(fast,west,'length',q.len.toFixed(2),'station',Math.round(q.station),'offset',q.near(station).d.toFixed(2),'spacing',minSpacing.toFixed(4),maxGap.toFixed(4),'turn°',(turn*180/Math.PI).toFixed(1),'at',Math.round(worst.x),Math.round(worst.z))
 assert(q.len>20000&&Math.abs(q.near(station).d)<52)
 assert(minSpacing>24.96&&maxGap<=25.36)
}
