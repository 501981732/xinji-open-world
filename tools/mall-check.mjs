import assert from 'node:assert/strict'
import fs from 'node:fs'
import {MeshBasicMaterial,Vector3,PerspectiveCamera,Group} from 'three'
import {Place,Landmarks} from '../src/landmarks.js'
import {roomView} from '../src/occlusion.js'
import {mallGeometry} from '../src/mallHall.js'
import {wanda} from '../src/commerce.js'
import {readWorld} from '../src/geo.js'
import {MALL,mallPoint,mallLocal,towerSites} from '../src/mallSite.js'
import {mallPortalVisible,plaza,mallEntry,southEntry,beltRate,mallSpot,stepMall,mallSurface,mallLevel,inMall,mallRoof,mallLanding,nearScreen} from '../src/mallWalk.js'

globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',fs.readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
const mat=new MeshBasicMaterial(),mats=new Proxy({},{get:()=>mat})
const land=new Landmarks({g,m:mats})
const exterior=new Place(land,MALL.x,MALL.z,MALL.a)
wanda(exterior)
const batch=mallGeometry(mats).k
for(const group of [exterior.k,batch])for(const [key,b] of Object.entries(group.data)){
 for(const a of [b.p,b.n,b.c,b.uv])assert.ok(a.every(Number.isFinite),key)
 assert.ok(b.index.every(i=>i>=0&&i*3<b.p.length),key)
}
assert.ok(batch.data.plazaFloor.index.length>200)
const scene=new Group(),root=new Group(),street=new Group(),closed=new Group(),eye=new PerspectiveCamera(58,16/9,.14,2000)
closed.visible=false;scene.add(street,root,closed)
const lens={camera:eye,inHall:true}
const single=roomView(root,[[mallEntry,5.6]])
const center=mallSpot(0,32)
assert(mallPortalVisible(center,0)&&!mallPortalVisible(center,1))
assert(mallPortalVisible(mallSpot(-43,148),1)&&!mallPortalVisible(mallSpot(-43,148),0))
eye.position.set(center.x,5.1,center.z)
for(const d of [-52,100]){
 const {x,z}=mallSpot(0,d)
 eye.lookAt(new Vector3(x,5.1,z));eye.updateMatrixWorld()
 assert.equal(single.enter(lens),d>0);assert.equal(street.visible,d<0)
 assert(root.visible&&!closed.visible)
 single.leave();assert(root.visible&&street.visible&&!closed.visible)
}
assert(Math.abs(g.height(MALL.x,MALL.z)-plaza.ground)<1e-5)
for(const [u,v,w,d,h] of towerSites){
 for(const i of [-1,1])for(const j of [-1,1]){
  const q=mallPoint(u+i*w*.5,v+j*d*.5)
  assert(mallRoof(q.x,q.z)>=h)
 }
}
for(const a of [mallEntry,southEntry])assert(!inMall(a)&&!g.solid(a.x,a.z,.421))
let n=0
const person=(u,d,i=0)=>({...mallSpot(u,d,0,i),mode:'walk',y:plaza.ground+mallLevel(i)})
const step=(p,u,d,t=0)=>{
 const prev={...p,jump:0}
 Object.assign(p,mallPoint(u,-d))
 g.resolve(p,.26,p.y-plaza.ground-plaza.base)
 p.y=stepMall(p,prev,t)??(plaza.ground+.107)
 assert(Math.abs(prev.y-p.y)<.24,'discontinuity '+JSON.stringify({prev,p}))
 if(inMall(p)){
  const {x,z}=p,{u,d,y}=mallLanding(p)
  assert(!g.solid(x,z,.252,y),JSON.stringify({u,d,y,obstacle:g.solid(x,z,.252,y)?.kind}))
  const level=mallSurface(u,d,y)
  assert(Math.abs(level-y)<.0005,'save/restore at '+[u,d,y,level])
 }
 n++
}
const walk=(p,u,d)=>{
 const {u:x,d:z}=mallLanding(p),count=Math.ceil(Math.hypot(x-u,z-d)/.116)
 for(let j=1;j<=count;j++){
  const x1=x+(u-x)*j/count,z1=z+(d-z)*j/count
  step(p,x1,z1)
  const m=mallLanding(p)
  assert(Math.abs(x1-m.u)+Math.abs(z1-m.d)<.01,'blocked '+[x1,z1,m.u,m.d])
 }
}
for(const lane of [-.327,0,.327]){
 const p=person(lane,-11.57)
 walk(p,lane,22);walk(p,-10,22);walk(p,-10,79);walk(p,lane,79);walk(p,lane,148+lane);walk(p,-62.4,148+lane)
 assert.equal(inMall(p),false)
 walk(p,1.4,148+lane);walk(p,1.4,81);walk(p,8,81);walk(p,8,23);walk(p,lane,23);walk(p,lane,-11.57)
 assert(!inMall(p))
}
for(const t of [1/120,1/60,.03,.05]){
 const p=person(0,-10.64)
 walk(p,0,26.12);walk(p,-14.78,26.12)
 const ride=(side,i)=>{
  const up=side<0
  walk(p,side*14.78,up?35.71:49.39)
  for(let j=0;j<(13.91/beltRate)/t;j++){
   const {u,d}=mallLanding(p)
   step(p,u,d,t)
  }
  const {d,y}=mallLanding(p)
  assert(up?d>49.45:d<35.65,'escalator '+[i,d])
  assert(Math.abs(y-mallLevel(i))<.003,'height '+[i,y])
 }
 for(let i=1;i<=2;i++){
  ride(-1,i);walk(p,-14.78,52.3);walk(p,-17.74,52.3)
  if(i===1){walk(p,-17.74,31.2);walk(p,-14.78,31.2)}
 }
 walk(p,-17.74,74.37);walk(p,-2.457,74.37);walk(p,-2.457,78.2)
 assert(nearScreen({p})&&!nearScreen({p,restricted:true}))
 walk(p,14.78,78.2);walk(p,14.78,54.165)
 for(let i=1;i>=0;i--){
  ride(1,i);walk(p,14.78,31.4);walk(p,17.34,31.4)
  if(i===1){walk(p,17.34,53.24);walk(p,14.78,53.24)}
 }
 walk(p,0,31.4);walk(p,0,-9.91);assert(!inMall(p))
}
for(let i=1;i<=2;i++){
 const p=person(0,29,i)
 for(let j=0;j<210;j++)step(p,0,-mallLocal(p.x,p.z).v+.095)
 assert(mallLanding(p).d<33.01&&mallLanding(p).level===i)
 assert(mallSurface(-14.78,42.55,mallLevel(i))==null)
}
console.log('Atrium, both exits, four belts, cinema, void guard and save snapshots verified over',n,'steps.')
