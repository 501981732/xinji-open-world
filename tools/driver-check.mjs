import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {readWorld} from '../src/geo.js'
import {Human} from '../src/human.js'
import {accessPoint,CarAccess,approachDriver,parkedBody,keepClear,phaseAt} from '../src/alight.js'
import {ahead,dist,orientDistance,rect} from '../src/math.js'
import {straight} from '../src/dogPath.js'
import {HOME,placesFor} from '../src/places.js'
import {initial} from '../src/motion.js'
import {Landmarks,Place} from '../src/landmarks.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld();placesFor(g)
const mat=new T.MeshBasicMaterial(),land=new Landmarks({g,exhibition:{sync(){}},m:new Proxy({},{get(){return mat}})})
land.collide=b=>g.addCollider(b)
for(const it of land.items)it.make(new Place(land,it.x,it.z,it.a))
const makeCar=p=>({...initial(p),y:g.ground(p.x,p.z)})
let samples=0,cases=0,rotations=0
function drive(car,sedan,hz,enter,debug=false){
 const stop=accessPoint(g,car,sedan)
 assert.ok(stop)
 const camera=new T.PerspectiveCamera(57,1.763,.12,4800)
 camera.position.set(car.x,car.y+2.3,car.z+7)
 camera.lookAt(car.x,car.y+.79,car.z)
 const person=new Human(mat,1996,true),root=new T.Group()
 root.add(person.mesh)
 const game={env:{camera,time:0},navigation:{},geo:g,p:enter?car:stop,traffic:{cars:[]},audio:{burst(){},note(){}}}
 const chassis=new T.Group(),door=new T.Group()
 chassis.position.set(car.x,car.y+.028,car.z)
 chassis.rotation.set(0,-car.h,0)
 chassis.add(door);door.position.set(sedan?-.929:-.927,0,sedan?-1.043:-.977)
 const m={game,p:game.p,g,car:{root:chassis,update(){}},camera:{mode:0},walker:{person,root,bike:{},shadow:{position:{}},wing:{},update(){}}}
 const model={driverDoor:door,driver:{mesh:{}}},ac=new CarAccess(m)
 ac.state={enter,model,car,stop,old:{eye:camera.position.clone(),orientation:camera.quaternion.clone(),fov:57},oldH:car.h,sedan,path:{duration:0},elapsed:0,span:2.04,pack:person.p.pack}
 let angle=0,outer=Infinity,inner=Infinity,low=10,fast=0,old
 for(let j=0;ac.state&&j<hz*4;j++){
  const dt=1/hz;game.env.time+=dt
  ac.pose(dt,{})
  if(!ac.state)break
  root.updateMatrixWorld();chassis.updateMatrixWorld()
  const t=enter?ac.state.elapsed:2.04-ac.state.elapsed,q=phaseAt(t)
  assert.ok(Math.abs(door.rotation.y+q.door*(sedan?1.223:1.122))<.0001)
  angle=Math.max(angle,Math.abs(door.rotation.y))
  for(const obj of [...person.rig.bones,camera])assert.ok(obj.matrixWorld.elements.every(Number.isFinite))
  const L=person.handL.localToWorld(new T.Vector3(0,-.058,0))
  const R=person.handR.localToWorld(new T.Vector3(0,-.058,0))
  const gripL=door.localToWorld(new T.Vector3(sedan?.145:.253,sedan?.756:.684,sedan?.51:.539))
  const gripR=door.localToWorld(new T.Vector3(-.048,.836,sedan?.873:1.397))
  if(q.inner>.67)inner=Math.min(inner,L.distanceTo(gripL))
  if(q.outer>.67)outer=Math.min(outer,R.distanceTo(gripR))
  const head=person.head.getWorldPosition(new T.Vector3())
  if(old)fast=Math.max(fast,old.distanceTo(head)/dt)
  old=head
  for(const ankle of [person.footL,person.footR])low=Math.min(low,ankle.localToWorld(new T.Vector3(0,-.094,-.087)).y-car.y)
  if(debug&&j%5===0)console.log([t,q.door,q.outer,R.distanceTo(gripR),q.inner,L.distanceTo(gripL),head.y-car.y].map(v=>v.toFixed(3)).join(' '))
  samples++
 }
 assert.equal(ac.state,null);assert.ok(angle>1.114)
 assert.ok(person.p.pack);assert.equal(person.mesh.scale.x,1)
 assert.equal(door.rotation.y,0)
 return [outer,inner,low,fast].map(v=>+v.toFixed(4))
}
for(const sedan of [false,true]){
 const car=makeCar(HOME),stop=accessPoint(g,car,sedan)
 const body=parkedBody(car)
 for(let i=0;i<32;i++){
  const h=2*Math.PI*i/32,copy={...car,h}
  const q=accessPoint(g,copy,sedan)
  if(q){
   assert.ok(orientDistance(parkedBody(copy),q.x,q.z)>.39)
   const other={...ahead(copy,h,0,1.907),y:copy.y}
   const path=approachDriver(g,copy,other,q)
   assert.ok(path)
   assert.ok(path.len>=3.64&&path.len<=9.52)
   for(const k of path.path)assert.ok(straight(g,copy,k.a,k.b,.257))
   rotations++
  }
  const p={...ahead(car,h,.716,.542),y:car.y}
  keepClear(car,p,.27)
  assert.ok(orientDistance(body,p.x,p.z)>.2699)
 }
 assert.equal(accessPoint(g,car,sedan,[{...stop,live:true}]),null)
 assert.equal(approachDriver(g,car,{...car,x:car.x+9},stop),null)
 for(const hz of [18,60,121])for(const enter of [true,false]){
  const result=drive(car,sedan,hz,enter,!!process.env.TRACE&&hz===60&&enter)
  if(process.env.TRACE)console.log(sedan?'S':'GT',hz,enter,result)
  const [outer,inner,low,fast]=result
  assert.ok(outer<.052&&inner<.031&&low>-.012&&fast<4.1,JSON.stringify(result))
  cases++
 }
}
const car=makeCar(HOME)
const point=ahead(car,car.h,-.129,-1.984)
g.addCollider(rect(point.x,point.z,.32,2,car.h,2.5,'墙'))
assert.equal(accessPoint(g,car,false),null)
console.log({rotations,cases,samples})

