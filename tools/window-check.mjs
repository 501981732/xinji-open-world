import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {facades,facadeAt,tangentView} from '../src/windowReflection.js'
import {mallPlans,mallLocal,mallPoint,towerSites} from '../src/mallSite.js'
import {inPoly} from '../src/math.js'
const g={height:()=>3.44},n=new Vector3(),ray=new Vector3()
let count=0
for(const front of facades){
 const {x,z,s,c}=front
 const look=ray.set(s,0,-c)
 const eye=new Vector3(x-s*12,5.1,z+c*12)
 assert.equal(facadeAt(eye,look,g),front,front.key+' normal')
 assert.notEqual(facadeAt(eye,look.clone().negate(),g),front,front.key+' behind')
 const shift=tangentView(front,eye,look,n)
 assert(Math.abs(n.length()-1)<1e-7)
 assert(n.dot(eye)+shift>10)
 assert.notEqual(facadeAt(eye.clone().addScaledVector(look,14),look,g),front)
 assert.notEqual(facadeAt(new Vector3(eye.x,240,eye.z),look,g),front)
 count++
}
const bow=facades.find(q=>q.key==='国际皮革城')
for(let u=-159;u<=159;u+=.5){
 const x=bow.x-11.41*(u/165)**2,z=bow.z+u
 const eye=new Vector3(x-8.4,5.2,z)
 const f=ray.set(1,0,0)
 assert.equal(facadeAt(eye,f,g),bow)
 const shift=tangentView(bow,eye,f,n)
 assert(Math.abs(n.dot(new Vector3(x,4,z))+shift+.85)<1e-6)
 assert(Math.abs(n.x)>.99&&n.z*u<=0)
 assert(n.dot(eye)+shift>7)
 count++
}
for(const [u,v,w,d,h] of towerSites){
 for(const j of [-1,1])for(const k of [-1,1]){
  const {x,z}=mallPoint(u+j*w*.5,v+k*d*.5),q=mallLocal(x,z)
  assert(Math.abs(q.u-(u+j*w*.5))<1e-7&&Math.abs(q.v-(v+k*d*.5))<1e-7)
  assert(inPoly(mallPlans[0],x,z)&&x<1440&&z< -1930)
 }
 assert(h>91&&h<104)
}
for(let v=-210;v<0;v++){
 const {x,z}=mallPoint(59,v)
 assert(!mallPlans.some(t=>inPoly(t,x,z)),'Keep the service lane separate from the podium.')
 count++
}
console.log('Glass, tower extents and north service lane',count)

