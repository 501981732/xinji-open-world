import fs from 'node:fs'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {readWorld} from '../src/geo.js'
import {placesFor,byId,siteAt} from '../src/places.js'
import {Landmarks,Place} from '../src/landmarks.js'
import {fromShop,inShop,nearBoxOffice,storeReplacement} from '../src/pictureHouse.js'
import {REEL,cut,frame,filmLength} from '../src/movie.js'
import {scoreEvents} from '../src/score.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g),poi=byId.beiguo
const mat=new MeshBasicMaterial(),land=new Landmarks({g,exhibition:{sync(){}},m:new Proxy({},{get(){return mat}})})
land.collide=b=>g.addCollider(b)
let shop
for(const it of land.items){
 const p=new Place(land,it.x,it.z,it.a);it.make(p)
 if(it.name==='北国商城')shop=p
}
assert.ok(shop)
let triangles=0,passages=0,pairs=0,tests=0
for(const b of Object.values(shop.k.data)){
 assert.ok(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.uv.every(Number.isFinite))
 assert.ok(b.index.every(i=>i>=0&&i*3<b.p.length))
 triangles+=b.index.length/3
}
assert.ok(triangles>13000)
assert.equal([...g.tiles.values()].flatMap(t=>t.buildings).filter(b=>storeReplacement(b.x,b.z)).length,0)
assert.equal(siteAt(g,poi.anchor).poi?.id,poi.id)
for(let x of [-.345,0,.35]){
 let prev
 for(let v=9.8;v>-12.66;v-=.109){
  const p={...fromShop(x,v),mode:'walk'}
  const [a,b]=inShop(p.x,p.z)
  assert.ok(Math.abs(a-x)+Math.abs(b-v)<1e-6)
  assert.ok(!g.solid(p.x,p.z,.331),'Entrance blocked, u='+x+', v='+v)
  const h=g.ground(p.x,p.z)
  if(prev!==undefined)assert.ok(Math.abs(h-prev)<.17)
  prev=h;passages++
  assert.equal(nearBoxOffice({p}),v< -3.05)
  assert.ok(!nearBoxOffice({p,restricted:true}))
  assert.ok(!nearBoxOffice({p:{...p,mode:'car'}}))
 }
}
assert.ok(g.solid(fromShop(0,-13.76).x,fromShop(0,-13.76).z,.31))
assert.ok(g.solid(fromShop(0,1.78).x,fromShop(0,1.78).z,.93))
for(const q of all.filter(q=>q.kind===4&&q.id!==poi.id)){
 for(const [a,b] of [[q,poi],[poi,q]]){
  const start=g.spawn(a,a.h)
  assert.ok(!g.solid(start.x,start.z,.95))
  const route=g.plan(start,b)
  assert.ok(route,a.name+' → '+b.name)
  for(let k=0;k<route.len;k+=1.57){
   const p=route.at(k)
   if(Math.abs(p.x+74)>92||Math.abs(p.z-268)>91)continue
   assert.ok(!g.solid(p.x,p.z,.969),a.name+' → '+b.name+' blocked by '+g.solid(p.x,p.z,.969)?.kind)
  }
  pairs++
 }
}
for(let n=0;n<=filmLength*30;n++){
 const t=n/30,shot=frame(t,g)
 assert.equal(shot.i,Math.min(REEL.length-1,Math.floor(t/cut)))
 if(n%30===0)assert.ok(all.some(q=>q.id===shot.s.site),shot.s.name)
 for(const aspect of [1.778,.463,2.186]){
  const {eye:p,target,fov,fade}=frame(t,g,aspect)
  assert.ok([p.x,p.y,p.z,target.x,target.y,target.z,fov,fade].every(Number.isFinite))
  assert.ok(fov>20&&fov<=95&&fade>=0&&fade<=1)
  if(aspect===1.778&&shot.i!==0){
   const b=g.solid(p.x,p.z,.27,p.y-g.height(p.x,p.z))
   assert.ok(!b,shot.s.name+' '+t+' '+b?.kind)
  }
  tests++
 }
}
const score=scoreEvents()
assert.ok(score.length>400)
for(const e of score){
 assert.ok([e.start,e.n,e.g,e.life,e.p].every(Number.isFinite))
 assert.ok(e.start>=0&&e.life>0&&e.start+e.life<filmLength)
}
console.log({triangles,passages,pairs,shots:REEL.length,tests,notes:score.length})

