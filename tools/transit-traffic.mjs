// Use the real routing, speed and traffic logic without a renderer.
import {readFileSync} from 'node:fs'
import {readWorld} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {Traffic} from '../src/traffic.js'
import {civilianPaint} from '../src/fleet.js'
import {random,ahead,wrap,dist,abs,sin,cos} from '../src/math.js'
import {busRoute,BusProgress} from '../src/service503.js'
import assert from 'node:assert/strict'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
placesFor(g)
const dt=+(process.argv[2]||.09),n=Math.ceil(dt/.034),seed=+(process.argv[3]||7832)
for(const dir of (process.env.XJ_DIR?[+process.env.XJ_DIR]:[1,-1])){
 const line=busRoute(g,dir,Number(process.env.XJ_BUS)||503),run=new BusProgress(line,0),p={...run.pose,speed:0,transit:true,mode:'car'}
 const world={g,signalPhase:()=>Math.floor((run.elapsed+seed%23)/13)%2}
 const env={quality:'auto',hour:17,time:0}
 const t=Object.assign(Object.create(Traffic.prototype),{g,world,env,r:random(seed),cars:[],walkers:[],trains:[],group:{},hub:{x:1e9,z:1e9},check:0,
   commute:{update(){},roads(){}},fleet:{draw(){}},feet:{instanceMatrix:{}}})
 for(let j=0;j<44;j++){
  const kind=j%12===4?3:j%8===1?1:j%5===2?2:j%7===5?4:j%3===2?5:j%6===3?6:0
  const paint=civilianPaint(kind,t.r)
  t.cars.push({kind,paint,id:j,x:1e8,z:1e8,live:false,gap:kind===3?7.4:4.45})
 }
 const traces=[],seen=new Set()
 let worst=0,maxHold=0,delayAt=0,red=0
 while(run.next&&run.elapsed<4900){
  t.update(p,dt,0,run)
  for(let j=0;j<n;j++)run.advance(dt/n,world.signalPhase(),t.cars)
  Object.assign(p,run.pose,{speed:run.v,standing:!!run.wait||run.waitLight})
  env.time+=dt
  if(run.idle>worst){worst=run.idle;delayAt=run.u}
  if(run.waitLight)red+=dt
  const a=sin(p.h),b=cos(p.h)
  if(process.argv[4]&&dir===Number(process.argv[4])&&abs(run.u-Number(process.argv[5]))<26&&Math.floor(run.elapsed*7)!==Math.floor((run.elapsed-dt)*7)){
   const c=t.cars[+process.argv[6]],x=c.x-p.x,z=c.z-p.z
   console.log([run.elapsed,run.u,run.v,run.a,c.speed,x*a-z*b,x*b+z*a,wrap(c.h-p.h),c.free,run.idle].map(n=>+n.toFixed(2)).join(' '))
  }
  const now=new Set()
  for(const c of t.cars)if(c.live&&Math.abs(p.y-c.y)<2.28&&dist(c,p)<9){
   const x=c.x-p.x,z=c.z-p.z,along=x*a-z*b,side=x*b+z*a,angle=wrap(c.h-p.h)
   // Conservative inner rectangle; detect material coach intersections.
   if(abs(side)>1.743||abs(along)>(c.kind===3?7.2:5.68))continue
   const f=sin(c.h),h=cos(c.h)
   if(abs(x*h+z*f)>1.84||abs(x*f-z*h)>(c.kind===3?6.2:5.31))continue
   now.add(c.id)
   if(!seen.has(c.id))traces.push([Math.round(run.u),c.id,along,side,angle,c.speed,p.speed].map(x=>+x.toFixed(2)))
  }
  for(const v of seen)if(!now.has(v))seen.delete(v)
  for(const i of now)seen.add(i)
  if(run.idle>35){
   const dump=JSON.stringify(t.cars.filter(c=>c.live&&dist(c,p)<21).map(c=>{
    const x=c.x-p.x,z=c.z-p.z
    return [c.id,Math.round((x*a-z*b)*10)/10,Math.round((x*b+z*a)*10)/10,c.s.r.id,+c.speed.toFixed(2),+wrap(c.h-p.h).toFixed(2),+c.free.toFixed(1),c.coachWait?1:0]
   }))
   console.log('stuck',dir,run.index,Math.round(run.u),run.holdBehind?.id,dump)
   break
  }
 }
 console.log(dir,dt,seed,'red',Math.round(red),'longest queue',+worst.toFixed(1),'at',Math.round(delayAt),'visited',run.visited,'time',Math.round(run.elapsed),'overlap',traces.length,JSON.stringify(traces.slice(0,7)))
 if(run.next||traces.length)process.exitCode=1
}
