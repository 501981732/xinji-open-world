import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {readWorld} from '../src/geo.js'
import {Batch} from '../src/mesh.js'
import {orientDistance,pushout} from '../src/math.js'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld()
let refined=0,holes=0,errors=0,area=0,whole=0,faces=0,wrongNormal=0,pointFailures=0,probe=0,shaft=0
const measure=(x,y,X,Y,a,b)=>.5*((X-x)*(b-y)-(a-x)*(Y-y))
for(const t of g.tiles.values()){
 for(const b of t.buildings){
  if(!b.rings)continue
  refined++
  const q=new Batch();q.footprint(b,0,0xffffff)
  const a=q.p
  const ext=b.rings[0]
  let expected=0,tri=0
  for(const r of b.rings){
   let ar=0
   for(let n=0;n<r.length;n+=2){
    const i=(n+2)%r.length
    ar+=measure(b.x,b.z,r[n],r[n+1],r[i],r[i+1])
    assert.ok(Math.abs((r[n]-b.x)*b.co+(r[n+1]-b.z)*b.si)<=b.hw+.0024)
    assert.ok(Math.abs((r[n+1]-b.z)*b.co-(r[n]-b.x)*b.si)<=b.hd+.0024)
   }
   if(r===ext)assert.ok(ar<0)
   else{assert.ok(ar>0);holes++}
   expected-=ar
  }
  // Every roof triangle has to be supported by solid wall mass, never
  // float over a hole. The up-facing winding is negative in the x/z plane.
  for(let i=0;i<q.index.length;i+=3){
   const u=q.index[i]*3,v=q.index[i+1]*3,w=q.index[i+2]*3
   const ar=measure(a[u],a[u+2],a[v],a[v+2],a[w],a[w+2])
   if(ar>.001)wrongNormal++
   tri+=Math.abs(ar);faces++
   if(ar<-.03){
    const x=(a[u]+a[v]+a[w])/3,z=(a[u+2]+a[v+2]+a[w+2])/3
    probe++
    if(orientDistance(b,x,z)>.0001)pointFailures++
   }
  }
  if(Math.abs(tri-expected)>.01)errors++
  area+=expected;whole+=b.w*b.d
  if(b.rings.length>1&&orientDistance(b,b.x,b.z)>1)shaft++
 }
}
console.log({refined,holes,faces,probe,pointFailures,errors,wrongNormal,shaft,area,whole})
assert.ok(refined>44000&&refined===g.refined&&holes===g.courtyards)
assert.equal(pointFailures+wrongNormal+errors,0)
const box={x:0,z:0,co:1,si:0,hw:6,hd:6,rings:[[-6,6,6,6,6,-6,-6,-6],[-2,-2,2,-2,2,2,-2,2]]}
assert.equal(orientDistance(box,0,0),2)
assert.equal(orientDistance(box,0,3),-1)
for(const [x,z] of [[-2,0],[2.1,0],[6.2,0],[-5.7,1],[6.1,6.1],[0,4]]){
 const p={x,z}
 assert.ok(pushout(box,p,.5)>0)
 assert.ok(Math.abs(orientDistance(box,p.x,p.z)-.5)<1e-6)
}

