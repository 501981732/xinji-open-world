// The left and right cameras must agree even when the crop changes and
// near the northern/western edge where parts of the crop are off-raster.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {comparisonLines,photoWindow,createGround} from '../src/aircompare.js'
import {coordinateSearch,earthLookAt} from '../src/coordinates.js'
import {readWorld} from '../src/geo.js'
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync(new URL('../map/'+k+'.gz',import.meta.url)).toString('base64')]))
const g=await readWorld()
const cameraLink=earthLookAt(115.22068637,37.94542483,39.55003929,716.40216666,35,-55.001,26.2)
const original=coordinateSearch(cameraLink,g)
assert.ok(Math.abs(original.x-939.5)<.1&&Math.abs(original.z+1712.08)<.1)
assert.deepEqual(original.viewpoint,{elevation:39.55,range:716.402,fov:35,bearing:304.999,tilt:26.2})
const cam=new T.PerspectiveCamera(35,1.66,.19,5400)
let count=0
for(const [X,Z] of [[939.50,-1712.08],[1434,-2000.3],[-1280.5,-875],[1279,1279],[1280,1280],[-10220,-24544],[25510,35612]]){
 const w=photoWindow(X,Z)
 assert.ok(Number.isInteger(w.u)&&Number.isInteger(w.v))
 assert.ok(Math.abs(w.west+7680-X)<=1280&&Math.abs(w.north+7680-Z)<=1280)
 const region=createGround(g,w.west,w.north)
 cam.position.set(X,716+g.height(X,Z),Z)
 cam.rotation.set(-Math.PI/2,0,0,'YXZ');cam.updateMatrixWorld()
 const {position:p,uv}=region.attributes
 assert.equal(p.count,241*241)
 for(let i=0;i<p.count;i+=23){
  const x=p.getX(i),z=p.getZ(i)
  const u=uv.getX(i),v=uv.getY(i)
  const xImage=-10240+(1536*u-w.u)*10
  const zImage=-24576+(1536*(1-v)-w.v)*10
  assert.ok(Math.abs(x-xImage)<.001&&Math.abs(z-zImage)<.001)
  assert.ok(Math.abs(p.getY(i)-g.height(x,z))<.0001)
  const a=new T.Vector3(x,p.getY(i),z).project(cam)
  const b=new T.Vector3(xImage,g.height(x,zImage),zImage).project(cam)
  assert.ok(a.distanceTo(b)*960<.01)
  count++
 }
 region.dispose()
}
const [r,h]=comparisonLines(g,939.5,-1712.08,1024)
assert.ok(r.length>1000&&h.length>1000)
for(const a of [r,h]){
 assert.ok(a.every(Number.isFinite))
 assert.equal(a.length%6,0)
 for(let i=0;i<a.length;i+=3)assert.equal(a[i+1],g.height(a[i],a[i+2]))
}
assert.ok(h.includes(1582)&&h.includes(-2290))
console.log('Projection samples',count,'road segments',r.length/6,'building edges',h.length/6)
