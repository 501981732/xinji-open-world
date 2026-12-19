import {Traffic} from '../src/traffic.js'
import {Traveller} from '../src/people.js'
import {SportsCar} from '../src/vehicles.js'
import {readWorld} from '../src/geo.js'
import {Environment} from '../src/env.js'
import {World} from '../src/world.js'
;(async()=>{
 const g=await readWorld(),env=await Environment.init(document.querySelector('canvas'),g),world=new World(env,g),cam=env.camera
 const car=new SportsCar(env),traffic=new Traffic(env,world),walker=new Traveller(env)
 Object.assign(window,{car,g,world,env,cam})
 window.view=(q={})=>{
  let {x=1468,z=-2040,h=0.43,y=2.1,pitch=.055,hour=16.35,weather=0,fov=57}=q
  env.weather=weather;env.hour=hour
  const p={x,z,y:g.ground(x,z),h,beam:true}
  world.update(p,y,true)
  if(!q.lazy)while(world.queue.length)world.buildTile(world.queue.shift())
  traffic.clear();traffic.update(p,.06,y)
  walker.root.visible=false;p.speed=0
  if(q.mode){walker.root.visible=true;p.mode=q.mode;walker.update(p,.016,2);const az=h+(q.yaw||0); x-=Math.sin(az)*(q.r||3);z+=Math.cos(az)*(q.r||3);h=az}
  car.root.visible=false; env.camera.children.forEach(o=>o.visible=false)
  if(q.car){const az=h+(q.yaw||0),r=q.r||5.65;p.speed=0;car.color(q.color||0);car.update(p,0,false);x-=Math.sin(az)*r;z+=Math.cos(az)*r;h=az}
  cam.position.set(x,p.y+y,z);cam.rotation.set(-pitch,-h,0,'YXZ')
  cam.fov=fov;cam.updateProjectionMatrix()
  env.update(2,p,y);env.draw()
  console.info('rendered',JSON.stringify(world.renderStats()))
 }
 window.view(window.options??{})
 window.ready=true
})().catch(e=>console.error(e.stack))
