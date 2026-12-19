// Exercise the same per-frame input merge used by the touch HUD.
import assert from 'node:assert/strict'
import {Controls} from '../src/controls.js'

const game={p:{mode:'car'},page:null,street:{active:false}}
const keys=new Set(),hold=new Map()
const input=()=>{
 const {gas,fast,lr,stop}=Controls.prototype.poll.call({game,keys,hold})
 return [gas,fast,lr,stop]
}
const check=(...expected)=>assert.deepEqual(input(),expected)
const bolt={code:'ShiftLeft'},steer={axis:-.46,gas:0}
hold.set(1,bolt)
check(1,1,0,0)
hold.set(2,steer)
check(1,1,-.46,0)
hold.delete(1)
check(0,0,-.46,0)
hold.set(1,bolt)
check(1,1,-.46,0)
hold.delete(2)
check(1,1,0,0)
hold.set(2,{code:'KeyS'})
check(-1,0,0,0)
hold.set(2,{code:'Space'})
check(0,0,0,1)
hold.set(2,{code:'KeyW'})
check(1,1,0,0)
hold.delete(1)
check(1,0,0,0)
hold.clear()
check(0,0,0,0)
keys.add('ShiftLeft')
check(0,1,0,0)
keys.add('KeyW')
check(1,1,0,0)
keys.clear()
hold.set(1,bolt)
game.p.mode='bike'
check(1,1,0,0)
game.p.mode='walk'
check(1,1,0,0)
hold.set(2,steer)
check(0,1,-.46,0)
hold.set(2,{axis:.1,gas:-.65})
check(-.65,1,.1,0)
hold.clear()
hold.set(1,bolt)
game.street.active=true
check(0,1,0,0)
game.street.active=false
game.p.skating=true
hold.set(2,steer)
check(1,1,-.46,0)
hold.set(2,{code:'Space'})
check(0,0,0,1)
hold.delete(2)
game.p.skating=false
game.p.mode='fly'
check(0,1,0,0)
game.p.mode='car'
game.page='photo'
check(0,1,0,0)
console.log('Independent touch boost, steering, release, braking and keyboard controls passed.')
