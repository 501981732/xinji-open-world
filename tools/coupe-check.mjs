import assert from 'node:assert/strict'
import * as T from 'three'
import {coupeProfile as cp,Coupe} from '../src/coupe.js'
import {loadTransfer,wheelSteer} from '../src/vehicles.js'
import {wheelSet} from '../src/wheel.js'

const {PI,sin,cos,min,abs}=Math
const material=new T.MeshBasicMaterial()
const mats=Object.fromEntries(['body','trim','fiber','alloy','autoGlass','running','rear','brake','plate'].map(n=>[n,material.clone()]))
const {rim,caliper}=wheelSet(mats)
const car=new Coupe(mats,{time:13.3})
let triangles=0
for(const probe of [rim,caliper,car.root]){
 probe.traverse(m=>{
  if(!m.geometry)return
  const g=m.geometry
  triangles+=g.index.count/3
  for(const key of ['position','normal','uv','color'])assert.ok(g.attributes[key].array.every(Number.isFinite))
 })
}
assert.ok(!car.driver.mesh.visible)
car.update({speed:34,braking:true},1.15)
assert.ok(car.driver.mesh.visible&&car.lift>.99&&car.deflect>.99)
const raised=car.foil.position.y
car.update({speed:0},2)
assert.ok(raised-car.foil.position.y>.124&&Math.abs(car.foil.rotation.x)<.03)
for(let i=0;i<=64;i++){
 const z=cp.cowl+(cp.hatch-cp.cowl)*i/64
 for(const s of [-1,1]){
  const [x,y]=cp.windowPt(s,z,1)
  assert.deepEqual([x,y,z],cp.roof(z,s))
  const [a,b]=cp.windowPt(s,z,0)
  assert.ok(abs(b-cp.top(z,a/cp.width(z)))<.003)
 }
}
// Check the entire tread envelope, including the shoulder, at both steering
// locks with combined pitch and roll, for both wheelbases.
for(const sedan of [false,true]){
 const sprung=new T.Group(),pt=new T.Vector3(),wheel=new T.Group(),relative=new T.Matrix4(),l=sedan?2.852:2.924
 let margin=1
 for(const j of [-1,1])for(const s of [-1,1]){
  const x=sedan?.812:j<0?.836:.859
  const z=sedan?(j<0?-1.453:1.399):j<0?cp.front:cp.rear
  const y=sedan?.331:.355,radius=sedan?.388:cp.radius
  wheel.scale.setScalar(sedan?.93:1)
  wheel.position.set(s*x,y,z)
  for(const steer of [-.7,-.51,-.315,0,.315,.51,.7]){
   if(j>0&&steer!==0)continue
   const curve=Math.tan(steer)/l
   wheel.rotation.y=-wheelSteer(curve,s,x,l)
   if(steer>0)assert.ok(wheelSteer(curve,1,x,l)>wheelSteer(curve,-1,x,l))
   wheel.updateMatrix()
   for(const roll of [-.086,-.039,0,.039,.086])for(const squat of [-.036,0,.036]){
    loadTransfer(sprung,roll,squat,sedan)
    sprung.updateMatrix()
    relative.copy(sprung.matrix).invert().multiply(wheel.matrix)
    for(const [width,r] of [[.129,.316],[.118,.348],[.098,.357]])for(const sign of [-1,1])for(let i=0;i<90;i++){
     const t=PI*2*i/90
     pt.set(width*sign,r*cos(t),r*sin(t)).applyMatrix4(relative)
     const d=pt.y-(sedan?.322:cp.hub)
     margin=min(margin,radius-Math.hypot(pt.z-z,Math.max(d,0)))
    }
   }
  }
 }
 assert.ok(margin>.001,'tyre and arch overlap, clearance '+margin)
 console.log(sedan?'Saloon':'Coupe','minimum sampled clearance',Math.round(margin*1000),'mm')
}
console.log('GT glazing, suspension, active spoiler, steering and geometry OK',triangles)

