import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {PerspectiveCamera,MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {Game} from '../src/game.js'
import {FollowCamera,initial} from '../src/motion.js'
import {placesFor,HOME} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {orientDistance} from '../src/math.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const geo=await readWorld(),all=placesFor(geo)
const m=new MeshBasicMaterial(),land=new Landmarks({g:geo,exhibition:{sync(){}},m:new Proxy({},{get(){return m}})})
land.collide=b=>geo.addCollider(b)
for(const item of land.items)item.make(new Place(land,item.x,item.z,item.a))
const cam=new PerspectiveCamera(61,1.7,.22,6500),game={geo,env:{camera:cam,time:0},motion:{}}
const c=game.motion.camera=new FollowCamera(game)
let samples=0,mind=Infinity,near,fail=[]
for(const q of all.filter(a=>a.kind===4||a.kind===7)){
 const loc=q.id==='leather'?HOME:q.kind===4&&!geo.solid(q.x,q.z,1.64)&&!geo.isWater(q.x,q.z)?q:geo.spawn(q,q.h)
 const p=initial(loc);p.y=geo.ground(p.x,p.z)
 for(const [w,h] of [[1380,786],[810,1080],[390,844],[320,712],[932,430]]){
  cam.aspect=w/h;c.snap(p)
  Game.prototype.faceView.call(game,q)
  c.update(p,.24,{})
  const {x,y,z}=cam.position,rel=y-geo.height(x,z)
  if(c.r<mind){mind=c.r;near=[q.id,w]}
  assert.ok([x,y,z,c.r,cam.fov].every(Number.isFinite))
  for(const b of geo.staticGrid.at(x,z)){
   if(rel>b.h+.22)continue
   const limit=b.scheme?1.33:b.type!=null&&rel<4.35?1.55:.18
   if(orientDistance(b,x,z,limit)<limit)fail.push({id:q.id,w,r:c.r,b:b.kind,rel})
  }
  samples++
 }
}
console.log({samples,min:mind,near,blocked:fail.length,examples:fail.slice(0,4)})
assert.equal(fail.length,0)
assert.ok(mind>3.41)

