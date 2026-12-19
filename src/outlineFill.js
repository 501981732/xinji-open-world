import {xyReplace} from './xinyuSite.js'
import {farmInfill} from './nongmao.js'
import {oldReplacement} from './oldTownSite.js'
import {daningClearance} from './countryRoads.js'
import {inEast} from './citySlabs.js'
import {inQing} from './qinghe.js'
import {hash,rect} from './math.js'

// Extra GBA roofs along the edges of the road network. The cuts for
// footways have been applied to each source polygon before export.
// The envelope is broad phase only. North is the negative z axis.
export function installInfill(g,data,roof){
 if(!data)return 0
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength)
 if(v.getUint32(0)!==0x58463031)throw Error('沿街建筑数据版本不兼容')
 const n=v.getUint32(4,true),pool=new Float32Array(2*v.getUint32(8,true))
 let at=16,offset=0,holes=0,kept=0,totalHoles=0
 g.fillTotal=n
 for(let i=0;i<n;i++){
  const X=v.getInt32(at,true),Z=v.getInt32(at+4,true)
  const w=v.getUint16(at+8,true)*.1,d=v.getUint16(at+10,true)*.1
  const h=v.getUint16(at+12,true)*.1,r=v.getUint16(at+14,true)
  const x=X*.1,z=Z*.1,item=rect(x,z,w,d,(r&4095)*.001-Math.PI*.5,h)
  const loops=data[at+16];at+=17
  item.rings=[]
  for(let j=0;j<loops;j++){
   const size=data[at++]*2,ring=pool.subarray(offset,offset+size)
   for(let k=0;k<size;k+=2){
    ring[k]=(X+v.getInt16(at,true))*.1
    ring[k+1]=(Z+v.getInt16(at+2,true))*.1
    at+=4
   }
   offset+=size;item.rings.push(ring)
  }
  totalHoles+=loops-1
  if(xyReplace(x,z)||farmInfill(x,z)||oldReplacement(x,z)||inQing(x,z)||inEast(x,z)||daningClearance(x,z))continue
  kept++
  item.type=r>>12;item.w=w;item.d=d;item.seed=hash(X,Z);item.infill=i+1
  if(roof?.[g.originalCount+i]){item.roof=roof[g.originalCount+i];g.tinted++}
  g.addCollider(item)
  g.tile(x,z).buildings.push(item)
  holes+=loops-1
 }
 if(offset!==pool.length||totalHoles!==v.getUint32(12,true)||at!==data.length)throw Error('沿街建筑索引错位')
 g.courtyards+=holes;g.refined+=kept;g.count+=kept
 return kept
}
