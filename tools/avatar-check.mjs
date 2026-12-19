// Mesh, joint and local coordinates are tested without a GPU.
// Playable release shots are checked separately in Chromium.
import assert from 'node:assert/strict'
import * as T from 'three'
import {Human} from '../src/human.js'
import {applique,lid} from '../src/satchel.js'
import {POUCHES} from '../src/craftPatterns.js'
const mat=new T.MeshLambertMaterial(),r=new Human(mat,1996,true)
const mesh=r.mesh,geometry=mesh.geometry,bones=mesh.skeleton.bones
const {position,normal,uv,skinIndex,skinWeight}=geometry.attributes
assert(position.count<65536)
assert(geometry.index.count/3<75000)
assert(mesh.isSkinnedMesh&&mesh.material===mat)
assert.equal(bones.length,19)
for(const a of Object.values(geometry.attributes)){
 assert(a.count===position.count&&a.array.every(Number.isFinite))
}
assert(geometry.index.array.every(i=>i>=0&&i<position.count))
const parts=new Set(),bind=new Set(),p=new T.Vector3()
let minY=Infinity,maxY=0
for(let i=0;i<position.count;i++){
 assert(Math.abs(skinWeight.getX(i)+skinWeight.getY(i)-1)<.00001)
 for(const k of [0,1]){
  const weight=skinWeight.getComponent(i,k),index=skinIndex.getComponent(i,k)
  assert(weight>=0&&weight<=1&&index>=0&&index<bones.length)
  if(weight)bind.add(bones[index].name)
 }
 parts.add(Math.max(0,-uv.getX(i)))
 minY=Math.min(minY,position.getY(i))
 maxY=Math.max(maxY,position.getY(i))
 if(i%73===0){
  const before=p.fromBufferAttribute(position,i).clone()
  mesh.applyBoneTransform(i,p);assert(p.distanceTo(before)<.00001)
 }
}
assert(normal.count===position.count)
assert.deepEqual([...parts].sort(),[0,1,2,3,4,5,6])
assert.equal(bind.size,bones.length)
assert(Math.abs(minY+.002)<.0001&&maxY>1.72&&maxY<1.77)
const patch=new T.Mesh(new T.PlaneGeometry(.148,.148,12,14),mat)
applique(patch,r)
assert(patch.parent===r.ruck&&patch.visible)
const v=patch.geometry.attributes.position
for(let i=0;i<v.count;i++){
 const pt=p.fromBufferAttribute(v,i).add(patch.position).add(r.ruck.position)
 const gap=pt.z-lid(pt.x,pt.y)
 assert(gap>.0018&&gap<.0023)
}
r.expression(.781,1,.45,1)
assert(r.blink.scale.y<.04&&r.fingersL.rotation.z>.8&&r.fingersR.rotation.z<-.8)
assert(Math.abs(r.ruck.rotation.z)>.01)
r.expression(1,0,0,0)
assert.equal(r.blink.scale.y,1);assert.equal(r.ruck.rotation.z,0)
const driver=new Human(mat,1996,true,true)
r.packColor(0)
assert(!patch.visible&&r.mesh.geometry===driver.mesh.geometry)
assert(r.mesh.geometry.attributes.position.count<position.count)
for(const color of POUCHES){
 r.packColor(color.body)
 assert(patch.visible&&r.mesh.geometry.attributes.position.count===position.count)
}
r.packColor(0x96542a);assert(mesh.geometry===geometry)
const pass=new Human(mat,411)
for(const close of [false,true]){
 pass.detail(close);pass.animate(1/60,1.2,'walk',2)
 assert(pass.mesh.geometry.attributes.position.count<position.count/2)
 assert.equal(pass.rig.bones.length,15)
}
console.log({vertices:position.count,triangles:geometry.index.count/3,bones:bones.length,finish:[...parts],minY,maxY})
