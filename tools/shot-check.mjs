import {SHOTS,fire,advanceShot,target} from '../src/shot.js'
import assert from 'node:assert/strict'
let passed=0
for(const spot of SHOTS){
 const {d,wide}=target(spot)
 const release={x:spot.x*(1-.418/d),z:spot.z*(1-.418/d),y:2.146}
 const scores=[]
 for(let k=-30;k<=30;k++){
  const error=k*.005
  for(const rate of [22,30,60,100,144]){
   let b=fire(release,error),sound=0
   while(b.age<4){
    advanceShot(b,1/rate,e=>{if(e==='net')sound++})
    assert.ok(b.y>=.119&&Number.isFinite(b.z))
   }
   assert.equal(sound,b.hit?1:0)
   if(!k)assert.ok(b.hit&&!b.rim&&!b.board,'a perfect release must swish')
   if(Math.abs(error)<=wide&&!b.hit)scores.push([error.toFixed(3),rate])
   if(k===-30)assert.ok(b.floor)
   passed++
  }
 }
 assert.deepEqual(scores,[])
 console.log(spot.name,'green ±'+wide.toFixed(3),scores.length,'misses',scores.slice(0,2))
}
console.log(passed,'shot simulations complete')

