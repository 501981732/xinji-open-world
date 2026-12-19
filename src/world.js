import * as T from 'three'
import {clamp,cos,sin,PI,TAU,hypot,min,max,round,floor,ceil,abs,random,hash,rnd,inPoly} from './math.js'
import {Batch,Kit,release,white} from './mesh.js'
import {cutBasins,addBasins,bankside} from './basins.js'
import {waterways} from './channels.js'
import {buildRoad,roadDecor,rail,signals,stream} from './roads.js'
import {blossomStreet} from './blossom.js'
import {courtyard} from './residences.js'
import {streetLife} from './produce.js'
import {building} from './buildings.js'
import {landscape,Grain} from './fields.js'
import {tree,bush,bench,lamp} from './flora.js'
import {StopSigns} from './busStops.js'
import {Landmarks} from './landmarks.js'

function terrain(m,g,x,z){
 const size=1024,n=32
 const geo=new T.PlaneGeometry(size,size,n,n);geo.rotateX(-PI*.5)
 const a=geo.attributes.position
 for(let j=0;j<a.count;j++){
  const y=g.height(x+a.getX(j),z+a.getZ(j))
  a.setY(j,y-.026)
 }
 cutBasins(geo,g,x,z)
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,m.ground);mesh.receiveShadow=true
 mesh.position.set(x,0,z);mesh.updateMatrix();mesh.matrixAutoUpdate=false
 mesh.name='地面'
 return mesh
}
export class World{
 constructor(env,geo){
  this.env=env;this.g=geo;this.m=env.mats
  const m=this.m
  m.go=m.on.clone();m.stop=m.on.clone()
  this.cells=new Map();this.surfaces=new Map();this.queue=[];this.desired=new Map()
  this.last={x:1e12,z:1e12,h:1e12}
  this.scenery=new T.Group();env.scene.add(this.scenery)
  this.landmarks=new Landmarks(this)
  addBasins(this.scenery,geo,m)
  this.grain=new Grain(this)
  this.stops=new StopSigns(this)
 }
 refresh(x,z,h,force=false){
  const active=this.env.quality
  const last=this.last
  if(!force&&active===last.active&&hypot(last.x-x,last.z-z)<31&&abs(h-last.h)<65)return
  this.last={x,z,h,active}
  const far=active==='low'?1000:active==='high'?2070:1580
  const middle=active==='low'?522:active==='high'?940:764
  const near=active==='low'?270:active==='high'?468:368
  const height=min(1000,h)
  this.range={near,middle,far}
  const visible=far+min(1300,height*1.75)
  const terrainR=min(9200,2950+max(0,h)*5.4)
  const surfaceKeep=new Set()
  for(let i=floor((x-terrainR)/1024);i<=floor((x+terrainR)/1024);i++){
   for(let j=floor((z-terrainR)/1024);j<=floor((z+terrainR)/1024);j++){
    const k=i*65536+j,X=i*1024+512,Z=j*1024+512
    if(hypot(X-x,Z-z)>terrainR+740)continue
    if(!this.surfaces.has(k)){
     const mesh=terrain(this.m,this.g,X,Z)
     this.scenery.add(mesh);this.surfaces.set(k,mesh)
    }
    surfaceKeep.add(k)
   }
  }
  for(const [key,val] of this.surfaces)if(!surfaceKeep.has(key)){release(val);this.surfaces.delete(key)}
  this.queue=[];this.desired.clear()
  const n=ceil(visible/256),tx=floor(x/256),tz=floor(z/256)
  for(let i=tx-n;i<=tx+n;i++)for(let j=tz-n;j<=tz+n;j++){
   const key=i*65536+j,dx=i*256+128-x,dz=j*256+128-z,d=hypot(dx,dz)
   if(d>visible)continue
   const old=this.cells.get(key)
   const level=d<near+(old?.level===2?104:0)&&h<275?2:d<middle+(old?.level===1?84:0)+min(205,h*.52)?1:0
   if(level===0&&!this.g.tiles.has(key))continue
   this.desired.set(key,level)
   if(!old||old.level!==level)this.queue.push({i,j,level,d,key,priority:d+(old&&level<old.level?780:0)})
  }
  this.queue.sort((a,b)=>a.priority-b.priority)
  for(const [key,val] of this.cells)if(!this.desired.has(key)){release(val.grp);this.cells.delete(key)}
  this.landmarks.refresh(x,z,h)
 }
 buildTile(a){
  const g=this.g,m=this.m,cell=g.tiles.get(a.key)
  const k=new Kit(m),rich=a.level===2
  if(cell){
   for(const b of cell.buildings)building(k,g,b,a.level)
   waterways(k,g,cell,a.level)
   if(rich&&cell.inlets)for(const q of cell.inlets)bankside(k,g,q)
   if(a.level){
    if(cell.stops)this.stops.draw(k,cell,rich)
    if(rich&&cell.life)for(const q of cell.life)streetLife(k,g,q)
    for(const s of cell.roads){buildRoad(k,g,s,rich);roadDecor(k,g,s,rich)}
    for(const s of cell.rails)rail(k,g,s,rich)
    for(const s of cell.streams)stream(k,g,s)
    if(rich)for(const n of cell.nodes)signals(k,g,n)
    for(const q of cell.zones){
     if(q.kind==='park'){
      if(q.name==='润泽湖公园'||q.name==='市府广场'||q.name==='浣溪园')continue
      k.get('park').draped(q.p,(x,z)=>g.height(x,z)+.026,0x86bd67,.102)
      const rand=random(hash(q.x,q.z)),count=min(42,round((q.x1-q.x0)*(q.z1-q.z0)/560))
      for(let i=0;i<count;i++){
       const x=q.x0+rand()*(q.x1-q.x0),z=q.z0+rand()*(q.z1-q.z0)
       if(g.noDecor?.(x,z)||g.nearRoad(x,z,1.5)||!inPoly(q.p,x,z)||g.zone(x,z,'water'))continue
       tree(k,x,g.height(x,z),z,6.2+rand()*4.5,i%4===1?1:0,rich&&i<14)
      }
     }
     if(q.kind==='water'&&q.z1-q.z0<1000&&q.x1-q.x0<1000&&!g.noWater?.(q.x,q.z))k.get('water').draped(q.p,(x,z)=>g.height(x,z)+.061,white,.02)
    }
   }else{
    const b=k.get('distant')
    for(const s of cell.roads){
     if(s.r.grade<1)continue
     b.flat(s.x,g.height(s.x,s.z)+.29,s.z,s.r.w+.88,s.len+.75,s.h,0x666568)
    }
   }
  }
  if(a.level){blossomStreet(k,g,a.i,a.j,rich);courtyard(k,g,a.i,a.j,rich);landscape(k,g,a.i,a.j,rich)}
  const group=k.make(null,rich,true)
  if(a.level===1)for(const o of group.children)if(o.name==='walls'||o.name==='yards'||o.name==='roof'||o.name==='solid'||o.name==='homes')o.castShadow=true
  group.name='街区 '+a.i+','+a.j+' L'+a.level
  const old=this.cells.get(a.key);if(old)release(old.grp)
  this.scenery.add(group)
  this.cells.set(a.key,{level:a.level,grp:group})
 }
 update(p,alt=0,force=false){
  this.refresh(p.x,p.z,alt,force)
  this.grain.update(p.x,p.z,alt,force)
  const start=performance.now(),limit=force?135:4.2
  while(this.queue.length&&(performance.now()-start<limit||force&&this.queue[0].priority<500))this.buildTile(this.queue.shift())
  this.m.go.color.setScalar(this.signalPhase()===0?1.48:.15)
  this.m.stop.color.setScalar(this.signalPhase()===1?1.68:.115)
  this.env.room=null
  this.landmarks.step(this.env.time,p)
 }
 signalPhase(){return floor(this.env.time/13)%2}
 renderStats(){
  return {loaded:this.cells.size,pending:this.queue.length,draw:this.env.finish?.last?.calls??this.env.renderer.info.render.calls,triangles:this.env.finish?.last?.triangles??this.env.renderer.info.render.triangles,geometries:this.env.renderer.info.memory.geometries}
 }
}
