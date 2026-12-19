import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {placesFor} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {market} from '../src/commerce.js'
import {Motion,initial} from '../src/motion.js'
import {portico,RETAIL,atLevel,floorHeight,inRetail,landing} from '../src/concourse.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld()
placesFor(g)
const mat=new MeshBasicMaterial(),land=new Landmarks({g,m:new Proxy({},{get(){return mat}})})
const place=new Place(land,RETAIL.x,RETAIL.z,Math.PI/2)
market(place)
for(let d=0;d<60;d++)for(const u of [-13,0,13])assert(Math.abs(g.height(RETAIL.x+d,RETAIL.z+u)-place.y)<.001)
const p={...initial(portico),y:g.ground(portico.x,portico.z),mode:'walk'}
const mover=Object.assign(Object.create(Motion.prototype),{g,p,camera:{mode:0,yaw:p.h},game:{ui:{toast(){}},env:{time:4},navigation:{auto:false},profile:{distance:0,top:0}},car:{root:{},cockpit:{g:{}}},walker:{update(){}},hitTimer:0,boundaryTime:0})
let steps=0,walks=0
const u=()=>p.z-RETAIL.z,d=()=>p.x-RETAIL.x,y=()=>p.y-place.y
const at=level=>assert(Math.abs(y()-atLevel(level))<.003,JSON.stringify({level,u:u(),d:d(),y:y()}))
for(const dt of [.007,.014,.018,.02099]){
 const walk=(targetU,targetD,fast=true,wait=false)=>{
  for(let k=0;k<Math.ceil(19/dt);k++){
   const dx=targetD-d(),dz=targetU-u()
   if(Math.hypot(dx,dz)<(fast?.148:.061)){walks++;return}
   const prev=y()
   mover.camera.yaw=Math.atan2(dx,-dz)
   mover.update(dt,{gas:wait?0:1,lr:0,stop:0,fast})
   steps++
   assert(Math.abs(prev-y())<.12||d()<1.11)
  }
  throw Error(JSON.stringify({x:p.x,z:p.z,u:u(),d:d(),y:y(),targetU,targetD,dt,fast,wait}))
 }
 Object.assign(p,initial(portico),{mode:'walk',y:g.ground(portico.x,portico.z)})
 walk(.83,8);at(0)
 for(let i=0;i<3;i++){
  walk(.83,45.78);at(i+1)
  walk(10.47,45.78)
  if(i===2)break
  walk(10.47,28);walk(.83,28)
 }
 for(let i=2;i>=0;i--){
  walk(10.47,28);walk(5.64,28);walk(5.64,25.29,false)
  walk(5.64,15.32,false,true);at(i)
  walk(5.64,13.94);walk(10.47,14)
 }
 walk(-5.64,14)
 for(let i=0;i<3;i++){
  walk(-5.64,16.353,false)
  walk(-5.64,25.96,false,true);at(i+1)
  walk(-5.64,28.68);walk(-10.47,28.68)
  if(i===2)break
  walk(-10.47,14.29);walk(-5.64,14.29)
 }
 for(let i=2;i>=0;i--){
  walk(-10.47,46.23);walk(-.83,46.23)
  walk(-.83,29.28);at(i)
  if(i>0)walk(-10.47,29.28)
 }
 walk(-.83,-11.9);assert(!inRetail(p))
}
for(const level of [1,2,3]){
 assert(floorHeight(2,19,atLevel(level))===undefined)
 assert(floorHeight(5,38,atLevel(level))===undefined)
 assert(floorHeight(.8,9.5,atLevel(level))===undefined)
 assert(floorHeight(-5,0.3,atLevel(level))===undefined)
}
for(const level of [0,1,2,3]){
 assert(floorHeight(0,36,atLevel(level))===undefined)
 assert(floorHeight(14.256,8,atLevel(level))===undefined)
 assert(floorHeight(6,2.1,atLevel(level))===undefined)
}
assert(floorHeight(.83,2,atLevel(0))===atLevel(0))
console.log('West entrance · four levels · six belts and three flights in both directions · exit',{walks,steps})