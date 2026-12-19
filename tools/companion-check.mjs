import {strict as assert} from 'node:assert'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {fresh,readProfile} from '../src/profile.js'
import {accessPoint} from '../src/alight.js'
import {Pup} from '../src/pup.js'
import {Human} from '../src/human.js'
import {BallFriend} from '../src/ballfriend.js'
import {companySpot,lob,atTime,ballRadius,walkRound,straight} from '../src/dogPath.js'
import {readWorld} from '../src/geo.js'
import {dist,ahead} from '../src/math.js'
import {HOME} from '../src/places.js'

const mat=new T.MeshBasicMaterial({vertexColors:true}),pup=new Pup(mat)
// A saved companion should still be there after the change of model.
const legacy={...fresh(),fetches:12,pup:true}
delete legacy.pupSweater
const saved=readProfile(legacy)
assert(saved.pup&&saved.fetches===12&&saved.pupSweater)
assert.equal(readProfile({...saved,pupSweater:false}).pupSweater,false)
assert.equal(pup.sweater.skeleton,pup.mesh.skeleton)
for(const geo of [pup.mesh.geometry,pup.sweater.geometry]){
 assert(geo.index.array instanceof Uint16Array)
 for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite))
 const {skinWeight:w,skinIndex:ids}=geo.attributes
 for(let i=0;i<w.count;i++){
  assert(Math.abs(w.getX(i)+w.getY(i)-1)<1e-5)
  assert(ids.getX(i)<pup.mesh.skeleton.bones.length&&ids.getY(i)<pup.mesh.skeleton.bones.length)
 }
}
const at=node=>node.getWorldPosition(new T.Vector3())
for(const state of [{speed:0},{speed:0,sit:true},{speed:0,low:true},{speed:1.25},{speed:2.75},{speed:6.17},{speed:9}]){
 for(let n=0;n<126;n++){
  pup.pose(1/60,state);pup.mesh.updateMatrixWorld()
  const paws=['fl','fr','br','bl'].map(k=>at(pup[k+'Toe']).y)
  assert.ok(Math.min(...paws)>.018&&Math.max(...paws)<.266)
  if(n===125&&state.low)assert.ok(at(pup.muzzle).y>=.013&&at(pup.muzzle).y<.065)
  if(!state.speed&&!state.low&&n===125){
   assert(at(pup.head).y>.37&&at(pup.head).y<.47)
   assert(paws.every(y=>Math.abs(y-.032)<.006))
  }
 }
}

// A narrow obstacle must be walked around. A closed route is not walkable.
const lane={
 within:(x,z)=>Math.abs(x)<6&&Math.abs(z)<6,
 support:()=>0,isWater:()=>false,
 solid:(x,z,r)=>Math.abs(x)<.095+r&&Math.abs(z)<1.4+r
}
const a={x:-2,z:0},b={x:2,z:0}
assert.ok(!straight(lane,null,a,b))
const path=walkRound(lane,null,a,b)
assert.ok(path.length>=3)
for(let i=0;i<path.length;i++)assert.ok(straight(lane,null,i?path[i-1]:a,path[i]))
assert.equal(walkRound({...lane,solid:(x,z,r)=>Math.abs(x)<.25+r},null,a,b).length,0)
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld(),p={...ahead(HOME,HOME.h-.06,0,-2.17),h:HOME.h,zJump:0,speed:0,mode:'walk'}
p.y=g.support(p.x,p.z)
const mark=companySpot(g,HOME,p,p.h,true)
assert.ok(straight(g,HOME,p,mark))
const hand={...ahead(p,p.h,.42,.29),y:p.y+1.37}
const shot=lob(g,HOME,hand,p.h,10.6),wet=lob(g,HOME,hand,p.h,10.6,true)
assert.ok(shot.length>15&&wet.length<shot.length&&shot.impacts.length>=2)
assert.ok(!lob(g,HOME,hand,Math.PI*.5,10.6))
for(const k of [shot,wet]){
 for(let i=0;i<=k.time;i+=.01){
  const q=atTime(k,i)
  assert(q.y>=g.support(q.x,q.z)+ballRadius-.004)
  assert(!g.isWater(q.x,q.z)&&!g.solid(q.x,q.z,.28))
 }
 assert.ok(dist(k.end,atTime(k,k.time+1))<1e-6)
}
const fn=()=>{}
const walker={person:new Human(mat,1996,true)}
const game={
 p,geo:g,profile:{pup:true,fetches:0},ui:{toast:fn,hideTip:fn},save:fn,
 traffic:{group:new T.Group()},env:{mats:{pelt:mat,shadow:mat},weather:0},
 motion:{parked:HOME,walker,camera:{yaw:HOME.h}},
 audio:{pup:fn,chime:fn,burst:fn,note:fn}
}
const d=new BallFriend(game)
const step=dt=>{
 const man=walker.person
 man.animate(dt,0,'walk',d.time)
 man.mesh.position.set(p.x,p.y,p.z);man.mesh.rotation.y=-p.h
 d.update(dt)
 if(d.live)assert.ok(!g.solid(d.d.x,d.d.z,.23)&&!g.isWater(d.d.x,d.d.z))
}
for(let fps of [20,60,93]){
 d.reset();game.profile.pupSweater=fps!==60
 const phases=new Set(),before=game.profile.fetches
 for(let i=0;i<fps;i++)step(1/fps)
 assert.equal(d.pup.sweater.visible,game.profile.pupSweater)
 d.toss()
 let picked=false
 for(let i=0;i<fps*9;i++){
  step(1/fps);phases.add(d.phase)
  if(d.carry&&!picked){
   assert(at(d.pup.muzzle).distanceTo(d.shot.end)<.055)
   picked=true
  }
 }
 assert(picked)
 assert.deepEqual([...phases],['heel','chase','pickup','bring','give'])
 assert.equal(game.profile.fetches,before+1)
 assert.ok(d.live&&!d.shot&&!d.carry&&!d.toy.visible)
 d.recall()
 let reached=false
 for(let i=0;i<fps*4;i++){
  step(1/fps)
  if(d.pat>.6&&d.pat<1.35){
   const palm=walker.person.handR.localToWorld(new T.Vector3(0,-.062,0)),head=at(d.pup.head)
   if(palm.distanceTo(head)<.158&&palm.y-head.y>.093)reached=true
  }
 }
 assert(reached)
 assert.equal(d.phase,'heel')
 assert(!d.locked)
}
// A player using the driver's door steps out closer to the bodywork than
// the direct shortcut. A straight throw here would clip the parked car.
const car={...HOME,y:g.support(HOME.x,HOME.z)}
Object.assign(p,accessPoint(g,car,false),{h:car.h})
game.motion.parked=car
d.reset()
const baseline=game.profile.fetches
for(let i=0;i<75;i++)step(1/60)
d.toss()
for(let i=0;i<540;i++)step(1/60)
assert.equal(game.profile.fetches,baseline+1)
console.log('Pup weights, height limits, navigation, wet and dry projectile checks, delivery and petting at 20/60/93 Hz passed.')

