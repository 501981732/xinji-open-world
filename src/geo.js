import {mallColliders} from './mallWalk.js'
import {xyColliders,xyReplace} from './xinyuSite.js'
import {shopColliders,storeReplacement} from './pictureHouse.js'
import {oldReplacement} from './oldTownSite.js'
import {prepareBasins,basinAt} from './basins.js'
import {channel,openStream} from './channels.js'
import {daningClearance,fitDaning} from './countryRoads.js'
import {planLife} from './produce.js'
import {classifyHamlets} from './hamlet.js'
import {installMarkers} from './verges.js'
import {roadInfo} from './roadNames.js'
import {unpack} from './unpack.js'
import {installInfill} from './outlineFill.js'
import {outlineReader} from './outlines.js'
import {jingColliders} from './nongmao.js'
import {groveCollisions} from './orchardSite.js'
import {fixedGardens} from './blossom.js'
import {settlements} from './registry.js'
import {isOldStationBox} from './coachSite.js'
import {hospitalReplace} from './medicalSites.js'
import {revisedBuilding,addHomes} from './homeBlocks.js'
import {reconcile,templeReplacement} from './groundTruth.js'
import {gunzipSync,strFromU8} from 'fflate'
import {PI,TAU,abs,cos,sin,floor,ceil,min,max,round,hypot,clamp,mix,ease,hash,dist,dist2,yaw,wrap,Grid,Heap,nearLine,distanceSq,bound,rect,inPoly,orientDistance,pushout} from './math.js'

export function decode64(s){
 const bin=atob(s),a=new Uint8Array(bin.length)
 for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i)
 return a
}
export async function asset(path){
 const data=globalThis.XJ_FILES?.[path]
 if(data)return typeof data==='string'?decode64(data):data
 const r=await fetch(path)
 if(!r.ok)throw Error(path+' · '+r.status)
 return new Uint8Array(await r.arrayBuffer())
}
export async function readWorld(){
 const names=['osm','gba','dem','cover','green','furrows','shape','fill','roof']
 const [osm,...layers]=await Promise.all(names.map(async (k,i)=>{
  const path='map/'+k+'.gz'
  if(globalThis.XJ_DOWNLOADS&&!globalThis.XJ_FILES?.[path])throw Error('地图数据不完整')
  if(i>3&&globalThis.XJ_FILES&&!globalThis.XJ_FILES[path])return null
  return unpack(gunzipSync(await asset(path)))
 }))
 return new Geography(JSON.parse(strFromU8(osm)),...layers)
}
const gridKey=(a,b)=>round(a*10)*2000000+round(b*10)
const tileKey=(x,z)=>floor(x/256)*65536+floor(z/256)
export function urban(x,z){
 return (x>-1375&&x<3110&&z>-3420&&z<3310)||(x>-1360&&x<2310&&z>=3310&&z<4590)
}
export const tileId=tileKey
export class Geography{
 constructor(data,bytes,dem,cover,green,furrows,outlines,fill,roof){
  this.data=reconcile(data);this.stats=data.stats
  this.dem=new Int16Array(dem.buffer,dem.byteOffset+24,(dem.length-24)/2)
  this.cover=new Uint8Array(cover.buffer,cover.byteOffset+20)
  if(green){
   const info=new Int32Array(green.buffer,green.byteOffset,8)
   if(info[3]!==2241||info[7]!==1024||green.length!==32+2241*3777+1024*1456)throw Error('植被数据尺寸异常')
   this.green=green.subarray(32,32+2241*3777)
   this.downtownGreen=green.subarray(32+2241*3777)
  }
  this.furrows=furrows
  this.hydroGrid=new Grid(96)
  this.boundary=data.boundary
  this.tiles=new Map()
  this.staticGrid=new Grid(64);this.streetGrid=new Grid(96);this.railGrid=new Grid(96);this.zoneGrid=new Grid(160);this.junctions=new Grid(128)
  this.roads=[];this.segments=[];this.nodemap=new Map();this.nodes=[];this.rails=[];this.streams=[]
  this.places=settlements(this)
  this.towns=this.places.filter(p=>p.kind===1)
  this.villages=this.places.filter(p=>!p.kind)
  this.streetNames=new Map()
  for(const [name,grade,flags,w,p,id,review] of data.roads)this.addLine(p,{grade,name,flags,w,id,review,type:0})
  for(const [name,bridge,p] of data.rails)this.addLine(p,{name,flags:bridge?2:0,grade:-1,w:3.1,type:1})
  for(const [name,w,p] of data.streams)this.addLine(p,{name,flags:0,grade:-2,w,type:2})
  this.finalizeNetwork()
  for(const [kind,list] of [['park',data.parks],['water',data.water],['land',data.land]]){
   for(const [name,sub,p] of list){
    const b={...bound(p),name,kind,sub,p};this.zoneGrid.add(b,b.x0,b.z0,b.x1,b.z1)
    if(kind==='water'&&(b.x1-b.x0>=1000||b.z1-b.z0>=1000))channel(this,b)
    else this.tile(b.x,b.z).zones.push(b)
   }
  }
  prepareBasins(this)
  const details=outlineReader(outlines)
  this.refined=0;this.courtyards=0
  this.count=0;this.tinted=0;this.originalCount=bytes.length/12
  const b=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
  for(let k=0;k<b.length;k+=6){
   const x=(b[k]+((b[k+2]>>12)<<16))*.1-10000,z=(b[k+1]+((b[k+3]>>12)<<16))*.1-24000
   const a=(b[k+5]&4095)*.001-PI/2,w=(b[k+2]&4095)*.1,d=(b[k+3]&4095)*.1,h=b[k+4]*.1
   const item=rect(x,z,w,d,a,h)
   details?.attach(item,k/6)
   if(xyReplace(x,z)||storeReplacement(x,z)||oldReplacement(x,z)||daningClearance(x,z)||isOldStationBox(x,z)||hospitalReplace(x,z)||revisedBuilding(item,this)||templeReplacement(item))continue
   if(item.rings){this.refined++;this.courtyards+=item.rings.length-1}
   if(roof?.[k/6]){item.roof=roof[k/6];this.tinted++}
   item.type=b[k+5]>>12;item.seed=hash(x*10,z*10);item.w=w;item.d=d
   fitDaning(this,item)
   this.addCollider(item)
   this.tile(item.x,item.z).buildings.push(item);this.count++
  }
  details?.assertComplete()
  this.fillCount=installInfill(this,fill,roof)
  if(roof&&fill&&roof.length!==this.originalCount+this.fillTotal)throw Error('屋面与建筑底图版本不一致')
  this.homeCount=addHomes(this);this.count+=this.homeCount
  fixedGardens(this);groveCollisions(this);jingColliders(this);shopColliders(this);xyColliders(this);mallColliders(this)
  installMarkers(this,urban)
  this.ruralStats=classifyHamlets(this,urban)
  planLife(this)
 }
 tile(x,z){
  const k=tileKey(x,z)
  if(!this.tiles.has(k))this.tiles.set(k,{roads:[],rails:[],streams:[],buildings:[],zones:[],nodes:[]})
  return this.tiles.get(k)
 }
 addCollider(b){
  const w=abs(b.hw*b.co)+abs(b.hd*b.si),d=abs(b.hd*b.co)+abs(b.hw*b.si)
  this.staticGrid.add(b,b.x-w-3,b.z-d-3,b.x+w+3,b.z+d+3)
  return b
 }
 height(x,z){
  const u=clamp((x+10240)/64,0,559.99999),v=clamp((z+24576)/64,0,943.99999),i=floor(u),j=floor(v),k=j*561+i,a=this.dem
  return mix(mix(a[k],a[k+1],u-i),mix(a[k+561],a[k+562],u-i),v-j)*.01-32
 }
 surface(x,z){
  const i=clamp(round((x+10240)/16),0,2240),j=clamp(round((z+24576)/16),0,3776)
  return this.cover[i+j*2241]
 }
 // Seasonal vegetation strength, NOT a botanical classification.
 greenness(x,z,preferCity=true){
  if(preferCity&&this.downtownGreen&&x>=-2304&&z>=-5504&&x<5884&&z<6140)
   return this.downtownGreen[round((x+2304)/8)+round((z+5504)/8)*1024]
  if(!this.green)return this.surface(x,z)===10?6:this.surface(x,z)===50?2:3
  const i=clamp(round((x+10240)/16),0,2240),j=clamp(round((z+24576)/16),0,3776)
  return this.green[i+j*2241]
 }
 rowAngle(x,z){
  const k=floor((x+10240)/256)+floor((z+24576)/256)*140
  return this.furrows?(this.furrows[k]-128)*.01:0
 }
 nearStream(x,z,d){
  for(const b of this.hydroGrid.at(x,z))if(distanceSq(b,x,z)<(d+b.r.w*.5)**2)return true
  return false
 }
 zone(x,z,kind){
  for(const b of this.zoneGrid.at(x,z))if((!kind||kind===b.kind)&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&inPoly(b.p,x,z))return b
 }
 within(x,z){return inPoly(this.boundary,x,z)}
 // Only earlier builds allowed a narrow strip outside the mapped outline.
 // Rescue a saved start there without admitting other out-of-area imports.
 restoreEdge(p){
  if(!p||this.within(p.x,p.z)||!inPoly(this.data.legacyBoundary,p.x,p.z))return
  for(const r of [4,8,16,24,32,48,80,128,256]){
   for(let i=0;i<16;i++){
    const x=p.x+r*cos(i*TAU/16),z=p.z+r*sin(i*TAU/16)
    if(!this.within(x,z)||this.isWater(x,z)||this.solid(x,z,1.5))continue
    p.x=x;p.z=z
    return
   }
  }
 }
 isWater(x,z){
  if(this.deck?.(x,z)!=null)return false
  if(this.ponds?.some(a=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&inPoly(a.p,x,z)))return true
  if(this.zone(x,z,'water')&&!this.noWater?.(x,z))return !this.nearRoad(x,z,.42)&&!this.nearRail(x,z,.19)
  if(basinAt(this,x,z))return true
  return openStream(this,x,z)&&!this.nearRoad(x,z,.42)&&!this.nearRail(x,z,.19)
 }
 toLonLat(x,z){let [x0,y0,sx,sy]=this.data.origin;return [x0+x/sx,y0-z/sy]}
 fromLonLat(lon,lat){let [x0,y0,sx,sy]=this.data.origin;return {x:(lon-x0)*sx,z:(y0-lat)*sy}}
 addLine(p,r){
  const road=!r.type,rail=r.type===1
  const list=road?this.roads:rail?this.rails:this.streams
  if(road)roadInfo(r)
  r.xinBridge=r.id===1424121192||r.id===1424121196
  r.index=list.length;r.segs=[];r.len=0;r.one=!!(r.flags&1);r.bridge=!!(r.flags&2);r.p=p;r.bounds=bound(p);list.push(r)
  if(road&&r.name&&!this.streetNames.has(r.name))this.streetNames.set(r.name,[])
  if(road&&r.name)this.streetNames.get(r.name).push(r)
  const node=(x,z)=>{
   if(!road)return {x,z}
   const k=gridKey(x,z);let pt=this.nodemap.get(k)
   if(!pt){
    pt={x,z,index:this.nodes.length,links:[],spokes:[],grade:0}
    this.nodes.push(pt);this.nodemap.set(k,pt)
   }
   pt.grade=max(pt.grade,r.grade)
   return pt
  }
  let a=node(p[0],p[1])
  for(let i=2;i<p.length;i+=2){
   const x1=p[i-2],z1=p[i-1],x2=p[i],z2=p[i+1],len=hypot(x2-x1,z2-z1)
   if(len<.01)continue
   const n=ceil(len/(rail?80:88))
   for(let j=1;j<=n;j++){
    const b=node(mix(x1,x2,j/n),mix(z1,z2,j/n)),l=dist(a,b)
    if(l<.01)continue
    const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
    const s={a,b,len:l,dx,dz,rx:-dz,rz:dx,h:yaw(dx,dz),x:(a.x+b.x)/2,z:(a.z+b.z)/2,start:r.len,r,index:r.segs.length}
    if(r.canalApproach&&s.z> -5771&&s.z< -5311)s.canal=true
    r.segs.push(s);r.len+=l
    const t=this.tile(s.x,s.z),rad=r.w*.5+12
    if(road||rail)(road?this.streetGrid:this.railGrid).add(s,min(a.x,b.x)-rad,min(a.z,b.z)-rad,max(a.x,b.x)+rad,max(a.z,b.z)+rad)
    if(road){
     t.roads.push(s);this.segments.push(s)
     a.spokes.push(s);b.spokes.push(s)
     a.links.push({to:b,s,rev:false})
     if(!r.one)b.links.push({to:a,s,rev:true})
    }else if(rail)t.rails.push(s)
    else{
     t.streams.push(s)
     this.hydroGrid.add(s,min(a.x,b.x)-rad,min(a.z,b.z)-rad,max(a.x,b.x)+rad,max(a.z,b.z)+rad)
    }
    a=b
   }
  }
 }
 finalizeNetwork(){
  const junctionList=[]
  for(const n of this.nodes){
   const roads=n.spokes
   if(roads.length<3)continue
   n.junction=true
   n.width=roads.reduce((w,s)=>max(w,s.r.w),0)
   const mains=roads.filter(s=>s.r.grade>=2)
   n.cross=mains.length>=3&&mains.some(s=>abs(mains[0].dx*s.dz-mains[0].dz*s.dx)>.36)
   n.signal=n.cross&&n.grade>=3&&urban(n.x,n.z)
   this.junctions.add(n,n.x-15,n.z-15,n.x+15,n.z+15)
   if(n.signal)junctionList.push(n)
   this.tile(n.x,n.z).nodes.push(n)
  }
  // A dual carriageway is four graph intersections, but one set of traffic lights.
  for(const n of junctionList){
   if(n.group)continue
   const same=junctionList.filter(j=>!j.group&&dist2(n,j)<38**2)
   const c={x:0,z:0,phase:hash(n.x,n.z)%19}
   for(const j of same){j.group=c;c.x+=j.x/same.length;c.z+=j.z/same.length}
   n.lights=c
  }
  this.signals=junctionList.filter(n=>n.lights)
  this.nodeId=0
  const components=[]
  for(const n of this.nodes){
   if(n.comp)continue
   const comp={id:components.length+1,size:0},work=[n];n.comp=comp
   while(work.length){const j=work.pop();comp.size++
    for(const s of j.spokes){
     const to=s.a===j?s.b:s.a
     if(!to.comp){to.comp=comp;work.push(to)}
    }
   }
   components.push(comp)
  }
  this.connected=components.sort((a,b)=>b.size-a.size)[0]
 }
 nearest(x,z,r=24,accept=null,heading=null){
  let d2=r*r,best=null
  const f=s=>{
   if(accept&&!accept(s))return
   let a=distanceSq(s,x,z)
   if(heading!=null)a+=s.r.one?14*(1-cos(heading-s.h)):9*(1-abs(cos(heading-s.h)))
   if(a<d2){d2=a;best=s}
  }
  if(r<=11){for(const s of this.streetGrid.at(x,z))f(s)}
  else this.streetGrid.query(x,z,r,f)
  return best?nearLine(best,x,z):null
 }
 nearRoad(x,z,pad=0){
  for(const s of this.streetGrid.at(x,z))if(distanceSq(s,x,z)<(s.r.w*.5+pad)**2)return true
  return false
 }
 nearRail(x,z,pad=0){for(const s of this.railGrid.at(x,z))if(distanceSq(s,x,z)<(2+pad)**2)return true;return false}
 solid(x,z,r=.3,y=0){
  for(const b of this.staticGrid.at(x,z))if(y<=b.h+.12&&orientDistance(b,x,z,r)<r)return b
  return null
 }
 resolve(p,r,y=0){
  let d=0
  for(const b of this.staticGrid.at(p.x,p.z)){
   if(y>b.h+.12)continue
   d=max(d,pushout(b,p,r))
  }
  return d
 }
 locality(p){
  let town,small,ds=1e12,dt=1e12
  for(const q of this.places){
   const d=dist2(p,q)
   if(q.kind===1&&d<dt){town=q;dt=d}
   if(q.kind===0&&d<ds){small=q;ds=d}
  }
  const street=this.nearest(p.x,p.z,60,s=>s.r.name!=='')?.s.r.name
  const zone=this.zone(p.x,p.z,'park')
  const city=urban(p.x,p.z)
  // A nearest-town test puts the Wanda intersection in Xinleitoutown.
  // Use the village registry near a settlement and avoid claiming an
  // administrative boundary in the gap between two towns.
  const village=ds<750**2?small:null
  const region=city?'辛集城区':village?.parent||(dt<610**2?town?.name:'辛集市')
  const name=zone?.name||street||(city?'辛集城区':village?.name||region)
  return {town:region,name,village:ds<650**2?small?.name:''}
 }
 // The same profile is sampled by cars, mesh generation and the pedestrian controller.
 lift(s,t){
  const r=s.r
  if(s.canal){
   const z=s.a.z+s.dz*t*s.len
   return 7.86*ease(0,183,min(-5310-z,z+5773))
  }
  if(!r.bridge)return 0
  const u=s.start+t*s.len
  if(r.xinBridge){
   const z=s.a.z+s.dz*t*s.len
   return 10.82*ease(0,318,min(z-3690.3,4603.3-z))
  }
  if(r.type===1)return 7*ease(0,90,min(u,r.len-u))
  if(r.len<32)return .19*Math.sin(PI*u/r.len)
  const peak=r.name==='教育路'?9.6:min(7,r.len*.042)
  return peak*ease(0,min(r.len*.49,peak*19),min(u,r.len-u))
 }
 // At a grade-separated crossing, the closest road in plan view may be underneath
 // the car. Stay on the surface connected to the previous wheel contact height.
 support(x,z,prev,near){
  const base=this.height(x,z)
  const first=near===undefined?this.nearest(x,z,11):near
  const deck=this.deck?.(x,z)
  if(deck!=null)return base+deck
  const raw=this.ground(x,z,first)
  if(prev==null||abs(raw-prev)<.57)return raw
  if(prev-base>.61||first?.s.r.bridge||first?.s.canal){
   let best=base+.055,score=abs(best-prev)+.18
   for(const s of this.streetGrid.at(x,z)){
    const hit=nearLine(s,x,z)
    if(hit.d>s.r.w*.5+.84)continue
    const y=base+.105+this.lift(s,hit.t),delta=abs(y-prev)+hit.d*.018
    if(delta<score){score=delta;best=y}
   }
   if(abs(best-prev)<.81||first?.s.r.bridge||first?.s.canal)return best
  }
  return raw
 }
 ground(x,z,near){
  const road=near===undefined?this.nearest(x,z,11):near
  const h=this.height(x,z)
  if(road&&road.d<road.s.r.w*.5+.88)return h+.105+this.lift(road.s,road.t)
  const deck=this.deck?.(x,z)
  return deck!=null?h+deck:h+.055
 }
 onCanalBridge(p){
  if(p.x<1461||p.x>1499||p.z> -5330||p.z< -5750||p.y==null)return false
  const hit=this.nearest(p.x,p.z,6.04,s=>s.canal)
  return !!hit&&abs(p.y-this.height(p.x,p.z)-this.lift(hit.s,hit.t)-.105)<1.98
 }
 onXinBridge(p){
  if(p.x<1423||p.x>1457||p.z<3690||p.z>4608||p.y==null)return false
  const r=this.nearest(p.x,p.z,6.65,s=>s.r.xinBridge)
  return !!r&&abs(p.y-this.height(p.x,p.z)-this.lift(r.s,r.t)-.105)<1.73
 }
 snap(p,main=false,permitLocal=false,slow=false){
  const level=p.y!=null&&p.mode!=='fly'&&p.x>1410&&p.x<1468&&p.z>3750&&p.z<4545
  const deck=level&&this.onXinBridge(p)
  const canal=p.y!=null&&p.mode!=='fly'&&p.x>1457&&p.x<1504&&p.z> -5581&&p.z< -5502
  const above=canal&&this.onCanalBridge(p)
  const filter=s=>(!canal||!!s.canal===above)&&s.r.grade>=(main?2:1)&&(!(main||slow)||s.r.grade<4)&&s.a.comp===this.connected&&!(s.r.flags&4)&&(!level||s.r.xinBridge===deck)
  let hit
  for(const d of [35,160,520,1800,4800]){hit=this.nearest(p.x,p.z,d,filter);if(hit)break}
  if(permitLocal&&(!hit||hit.d>135)){
   const local=this.nearest(p.x,p.z,300,s=>s.r.grade>=1)
   if(local&&(!hit||local.d+40<hit.d))hit=local
  }
  return hit
 }
 spawn(p,prefer){
  const hit=this.snap(p,false,true)
  if(!hit)return {...p,h:prefer||0}
  let {s,x,z}=hit,h=s.h
  if(!s.r.one&&prefer!=null&&cos(h-prefer)<0)h+=PI
  const side=s.r.one?(s.r.w>=7?1.45:0):min(2.4,s.r.w*.225)
  const surface=.105+this.lift(s,hit.t)
  const q={x:x+cos(h)*side,z:z+sin(h)*side,h,surface}
  if(!this.within(q.x,q.z)||this.solid(q.x,q.z,1.25))return {x,z,h,surface}
  return q
 }
 plan(from,dest,slow=false){
  const a=this.snap(from,false,false,slow),b=this.snap(dest,false,false,slow)
  if(!a||!b)return null
  const endpoints=[b]
  // Both carriageways reach the same landmark. Keep their directions separate
  // and never insert a cross-median link into the source road network.
  if(dest.id==='bridge'||dest.layerKey){
   const accept=dest.layerKey==='over'?s=>s.canal:dest.layerKey==='under'?s=>s.r.id===785445335||s.r.id===785445336:s=>s.r.xinBridge
   const other=this.nearest(dest.x,dest.z,19,s=>accept(s)&&s.r!==b.s.r)
   if(other)endpoints.push(other)
  }
  for(const reverse of slow?[true]:[false,true]){
   let best=null
   for(const end of endpoints){
    const paths=this.find(a,end,reverse,slow)
    if(!paths)continue
    const route=makeRoute(a,end,paths,dest)
    if(route&&(!best||route.len<best.len))best=route
   }
   if(best){best.reverseFallback=!slow&&reverse;return best}
  }
  return null
 }
 find(a,b,reverse,slow=false){
  if(a.s===b.s&&(!a.s.r.one||b.t>=a.t||reverse))return []
  const id=++this.nodeId,heap=new Heap()
  const put=(n,cost,prev,s)=>{
   if(n.vis===id&&n.cost<=cost)return
   n.vis=id;n.cost=cost;n.prev=prev;n.path=s
   heap.push(n,cost+dist(n,b)*.76)
  }
  put(a.s.b,dist(a,a.s.b),null,a.s)
  if(!a.s.r.one||reverse)put(a.s.a,dist(a,a.s.a),null,a.s)
  let solution=null,total=1e12
  while(heap.a.length){
   if(heap.a[0].p>total)break
   const n=heap.pop()
   if(n.closed===id)continue
   n.closed=id
   if(n===b.s.a||(n===b.s.b&&(!b.s.r.one||reverse))){
    const c=n.cost+dist(n,b)
    if(c<total){solution=n;total=c}
   }
   const expand=(to,s,rev)=>{
    if(to.closed===id||!slow&&s.r.review==='arcade'||slow&&(s.r.grade===4||s.r.flags&4))return
    let rate=[5,1.27,1,.87,.79][s.r.grade]
    if(s.r.flags&8)rate=1.69
    if(slow)rate=[.96,.97,1,1.13,Infinity][s.r.grade]
    else if(rev&&s.r.one)rate*=5
    let cost=n.cost+s.len*rate
    if(n.path&&n.path.r!==s.r)cost+=2+10*(1-abs(n.path.dx*s.dx+n.path.dz*s.dz))
    if(!this.withinCached(to))return
    put(to,cost,n,s)
   }
   for(const edge of n.links)expand(edge.to,edge.s,edge.rev)
   if(reverse)for(const s of n.spokes)if(s.b===n&&s.r.one)expand(s.a,s,true)
  }
  if(!solution)return null
  const path=[]
  for(let n=solution;n;n=n.prev)path.push({node:n,s:n.path})
  return path.reverse()
 }
 withinCached(n){return n.local??(n.local=this.within(n.x,n.z))}
}

export function makeRoute(a,b,paths,dest){
  const pts=[],segs=[]
  let len=0
  const add=(point,s)=>{
   const p={x:point.x,z:point.z,s},last=pts[pts.length-1]
   if(last){
    const l=dist(last,p)
    if(l<.1)return
    const dx=(p.x-last.x)/l,dz=(p.z-last.z)/l
    segs.push({a:last,b:p,len:l,h:yaw(dx,dz),dx,dz,rx:-dz,rz:dx,start:len,s,index:segs.length});len+=l
   }
   p.offset=len;pts.push(p)
  }
  add(a,a.s)
  for(const p of paths)add(p.node,p.s)
  add(b,b.s)
  if(!segs.length)return null
  const at=d=>{
   d=clamp(d,0,len)
   let i=0,j=segs.length-1
   while(i<j){let k=(i+j+1)>>1;if(segs[k].start<=d)i=k;else j=k-1}
   const s=segs[i],x=s.a.x+(d-s.start)*s.dx,z=s.a.z+(d-s.start)*s.dz
   return {x,z,h:s.h,s,index:i,offset:d}
  }
  const project=(p,cursor=0,all=false)=>{
   let best=1e16,out
   const evaluate=s=>{const d=distanceSq(s,p.x,p.z);if(d<best){best=d;out=s}}
   if(!all){
    const end=min(cursor+32,segs.length)
    for(let i=max(0,cursor-14);i<end;i++)evaluate(segs[i])
   }
   if(all||best>80*80)for(const s of segs)evaluate(s)
   return nearLine(out,p.x,p.z)
  }
  return {pts,segs,len,at,project,from:a,to:b,dest}
 }
