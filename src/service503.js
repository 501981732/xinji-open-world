import {makeRoute} from './geo.js'
import {cityStops,cityWaypoints} from './cityBus.js'
import {abs,min,max,cos,sin,clamp,dist,ease,mix,wrap,bearing} from './math.js'

// Stop names, order and directional arrows from the municipal operator's
// 28 Aug 2026 diagram. That diagram has no coordinates. All anchors below
// are game estimates at nearby road frontages, never a departure timetable.
// Direction 1 north (Shenze), -1 south (rail station), 0 both directions.
const stops=[
 ['高铁站',-434,5247,0,'south'],
 ['应用技术职业学院',286,4370],
 ['孤马营南口',706,4438,-1],
 ['澳森嘉园',1152,4569],
 ['辛集中学',1440,3641,0,'school'],
 ['辛集中学北',1442,3324,0,'area-316'],
 ['学府花园',1444,2933],
 ['辛中公园',1446,2445,0,'area-park6'],
 ['众美家具城',1448,2186],
 ['种子公司',1448,1861,-1],
 ['四季春小区',1451,1237],
 ['芳华小区',1453,849,0,'area-242'],
 ['雷锋广场',1454,618,-1,'area-park34'],
 ['车管所',1454,311,1],
 ['九方丽都小区（达沃斯小区）',1459,-229],
 ['格林印象小区',1460,-512,0,'area-193'],
 ['第一幼儿园（建华中学）',1461,-941],
 ['奥林盛园',1462,-1121,0,'area-235'],
 ['奥林盛园北',1464,-1273,-1],
 ['翡翠园（第一中学）',1465,-1466,0,'area-216'],
 ['书香园',1466,-1754,-1],
 ['国际皮革城（万达广场）',1467,-2058,0,'leather'],
 ['国际皮革城北',1468,-2322],
 ['澳森大街路口',1471,-3142],
 ['观澜壹号南门',1244,-3325],
 ['九方世纪园',915,-3329],
 ['汽车贸易园',249,-3333],
 ['北外环路口',49,-4036,1],
 ['澳森钢厂',218,-4468],
 ['新垒头南口（新垒头粮库）',391,-4930],
 ['新垒头中街（迎宾药房）',421,-5105],
 ['新垒头村（封家庄路口）',432,-5287,0,'p104201'],
 ['新垒头镇政府',451,-5526,1,'p104000'],
 ['新垒头首末站',489,-6459],
 ['马兰新民居',512,-7284],
 ['马兰',537,-7699,0,'p104212'],
 ['南位伯',637,-8758,0,'p103212'],
 ['辛集高速口',620,-9490],
 ['位伯工业区',644,-10404],
 ['位伯镇政府',682,-11300,0,'p103000'],
 ['位伯卫生院',699,-11818],
 ['大白店',715,-12067,0,'p103210'],
 ['小白店',791,-13706,0,'p103220'],
 ['位伯镇中学（礼璨）',817,-14375],
 ['善城（仁慈、小舟）',816,-15049,0,'p103217'],
 ['百福（大冯村）',662,-16435,0,'p103218'],
 ['北李庄',473,-18024,0,'p206203'],
 ['小章南口',239,-20053],
 ['小章村口',138,-20880],
 ['小章村',101,-21218,0,'p206204']
]
export const STOPS=stops.map(([name,x,z,dir=0,link],i)=>({id:'s503-'+i,code:503,i,name,x,z,dir,link,kind:8,
 aliases:['503','503路','公交','公交站',...name.split(/[（、）]/).filter(Boolean),...(i===0?['辛集南站']:i===21?['皮革城','万达','万达广场']:[])],
 subtitle:'503 路 · '+(dir===1?'仅往小章村':dir===-1?'仅往高铁站':'双向停靠'),
 note:'辛集公交试运行站序，站位为游戏估算。仅模拟高铁站至小章村段。'
}))
export const stopList=code=>code===2?cityStops:STOPS
export const allStops=[...STOPS,...cityStops]
export const transfer=q=>q?.kind!==8?null:q.code===2?STOPS[q.interchange]:cityStops.find(s=>s.interchange===q.i)
export const canBoard=(q,dir)=>q&&q.dir!==-dir&&(dir===1?q.i<stopList(q.code).length-1:q.i>0)
export const nearStop=(p,r=175)=>{
 let best
 for(const q of allStops){
  const d=dist(q,p)
  if(d<r){best=q;r=d}
 }
 return best
}
function layout(g,dir,code){
 const north=dir===1
 const via=(id,x,z)=>{
  const h=g.nearest(x,z,66,s=>s.r.id===id)
  if(!h)throw Error('线路缺少道路 '+id)
  return {x:h.x,z:h.z}
 }
 const anchors=code===2?cityWaypoints(north,via):[
  via(785432709,-434,5247),via(north?1424121196:1424121192,1438,4096),
  via(north?785433114:785433115,1467,-2058),via(north?785433103:785433104,868,-3329),
  via(north?785453334:785453335,504,-6802),via(785453347,101,-21218)
 ]
 if(!north)anchors.reverse()
 const sections=anchors.slice(1).map((pt,j)=>g.plan(anchors[j],pt))
 if(sections.some(r=>!r||r.reverseFallback))throw Error(code+' 路分段缺少顺向连接 '+sections.map((q,i)=>!q||q.reverseFallback?i:'').join('/'))
 const path=sections.flatMap(r=>r.segs.map(s=>({node:s.b,s:s.s})))
 const raw=makeRoute(sections[0].from,sections.at(-1).to,path,anchors.at(-1))
 const stops=stopList(code).filter(q=>!q.dir||q.dir===dir).map(q=>{
  const point=raw.project(q,0,true)
  return {...q,x:point.x,z:point.z,offset:point.along,h:point.s.h,width:point.s.s.r.w,error:point.d}
 })
 if(!north)stops.reverse()
 stops[0].offset=0;stops.at(-1).offset=raw.len
 // Keep the estimated stop bar away from through traffic at junctions.
 const lights=[],bends=[]
 for(let i=0;i<raw.segs.length;i++){
  const s=raw.segs[i],v=s.s
  const end=s.dx*v.dx+s.dz*v.dz>0?v.b:v.a
  if(end.signal&&end.group!==lights.at(-1)?.group&&dist(end,s.b)<.34){
   lights.push({offset:s.start+s.len,group:end.group,axis:abs(s.dz)>abs(s.dx)?0:1})
  }
  const next=raw.segs[i+1]
  if(next){
   const turn=wrap(next.h-s.h)
   if(abs(turn)>.197)bends.push({offset:next.start,turn,speed:clamp(3.24/abs(turn)+2.72,4.74,12.3)})
  }
 }
 // A divided road can carry its only signal node on the second
 // carriageway. If we have already made a turn at that node, the
 // approaching driver must still stop on the inbound road.
 for(const L of lights){
  const bend=bends.find(b=>b.offset<L.offset-1&&b.offset>L.offset-14&&abs(b.turn)>.9)
  if(!bend)continue
  const approach=raw.at(bend.offset-12).s
  L.offset=bend.offset;L.axis=abs(approach.dz)>abs(approach.dx)?0:1
 }
 for(const station of stops.slice(1,-1)){
  for(const signal of lights)if(abs(signal.offset-station.offset)<41){
   station.offset=signal.offset+(station.offset<signal.offset?-45:45)
  }
  const end=raw.at(station.offset)
  station.x=end.x;station.z=end.z;station.h=end.h;station.width=end.s.s.r.w
 }
 return {raw,stops,lights,bends}
}
// A passenger's view follows the sprung chassis, not the nose. Sample an
// offset road centre and soften junctions over a bus wheelbase.
export class BusLine{
 constructor(g,dir,code=503){
  this.g=g;this.dir=dir;this.code=code
  Object.assign(this,layout(g,dir,code))
  this.len=this.raw.len
  this.target=this.stops.at(-1)
  this.smoothPath()
  this.north=this.dir===1
  this.heading=this.target.name+'方向'
 }
 lane(u,station){
  const a=this.raw.at(u),r=a.s.s.r,w=r.w
  const idle=1-ease(8,72,abs(u-station.offset))
  const edge=max(.09,w*.5-1.64)
  // One inbound and one outbound lane on the highway. The divided urban
  // road reserves the inner lane for through running until a stop.
  const lane=r.one?w>=8.2?mix(-1.61,edge,idle):min(edge,.29):min(edge,mix(2.1,edge,idle))
  return {x:a.x+a.s.rx*lane,z:a.z+a.s.rz*lane}
 }
 nearStop(u){
  let low=0,high=this.stops.length-1
  while(low<high){
   const i=low+high>>1
   if(u<(this.stops[i].offset+this.stops[i+1].offset)*.5)high=i
   else low=i+1
  }
  return this.stops[low]
 }
 smoothPath(){
  // Two symmetric moving averages form a triangular 39 m filter. The
  // continuous cubic avoids the lateral step of an abrupt lane-width change.
  const count=Math.ceil(this.len/1.4)
  this.step=this.len/count
  const raw=[],out=this.knots=[]
  for(let i=-18;i<=count+18;i++){
   const u=i*this.step,p=clamp(u,0,this.len),r=this.lane(p,this.nearStop(p))
   const f=this.raw.at(p)
   if(p!==u){r.x+=(u-p)*f.s.dx;r.z+=(u-p)*f.s.dz}
   const s=f.s.s
   const v=clamp(((r.x-s.a.x)*s.dx+(r.z-s.a.z)*s.dz)/s.len)
   r.y=this.g.height(r.x,r.z)+.117+this.g.lift(s,v)
   raw.push(r)
  }
  for(let i=0;i<=count+4;i++){
   let x=0,y=0,z=0
   for(let j=-13;j<=13;j++){
    const pt=raw[i+j+16],w=(14-abs(j))/196
    x+=pt.x*w;y+=pt.y*w;z+=pt.z*w
   }
   out.push({x,y,z})
  }
 }
 center(u){
  const k=clamp(u/this.step,-1,this.knots.length-4.0000001)
  const i=Math.floor(k),t=k-i,n=i+2
  const [a,b,c,d]=[this.knots[n-1],this.knots[n],this.knots[n+1],this.knots[n+2]]
  const cubic=(j)=>{
   const B=b[j],C=c[j],u=(C-a[j])*.5,v=(d[j]-B)*.5
   return B+t*(u+t*(3*(C-B)-2*u-v+t*(2*(B-C)+u+v)))
  }
  return {x:cubic('x'),y:cubic('y'),z:cubic('z')}
 }
 at(u){
  const a=this.center(max(0,u-2.56)),b=this.center(min(this.len,u+2.56))
  const point=this.center(u)
  point.h=bearing(a,b);point.pitch=Math.atan2(b.y-a.y,dist(a,b))
  return point
 }
}
const cache=new WeakMap()
export function busRoute(g,dir=1,code=503){
 if(!cache.has(g))cache.set(g,{})
 const table=cache.get(g),key=code*dir
 return table[key]??(table[key]=new BusLine(g,dir,code))
}
export const route503=(g,dir=1)=>busRoute(g,dir,503)
export const stationFor=(line,index)=>line.stops.find(q=>q.i===index)
export const matchingStop=(p)=>{
 if(p.kind===8)return p
 if(['mall','leather'].includes(p.id))return STOPS[21]
 if(['jinlu','area-220','area-coach','yizhong'].includes(p.id))return cityStops.find(q=>q.name===({jinlu:'河北一集','area-220':'市政府','area-coach':'火车站',yizhong:'翡翠园'})[p.id])
 return allStops.find(q=>q.link===p.id)||nearStop(p,128)
}
export function curbside(g,pose,roadWidth){
 // Start by the front door. At a bridge or junction prefer the adjoining
 // pavement, avoiding the underside of any elevated road.
 const c=cos(pose.h),s=sin(pose.h),near=g.nearest(pose.x,pose.z,13)
 const w=roadWidth??near?.s.r.w??7
 let best=null,bestCost=1e9
 for(let t of [3.14,4,5,6,w*.5+.45,7.08,9.44,12.13,15.13])for(const d of [2.86,.85,4.16,-1.51,-5,6.29]){
  const x=pose.x+s*d+c*t,z=pose.z-c*d+s*t
  if(g.solid(x,z,.7)||g.isWater(x,z)||!g.within(x,z)||g.nearRail(x,z,1.36))continue
  const y=g.support(x,z,pose.y)
  if(abs(y-pose.y)>1.11)continue
  const cost=abs(d-2.83)+t+(g.nearRoad(x,z,.14)?18:0)
  if(cost<bestCost){bestCost=cost;best={x,z,y,h:pose.h+1.155}}
  if(cost<4.53)return best
 }
 return best||{...pose}
}
export const stations503=(g,dir)=>stationsOf(g,dir,503)
export function stationsOf(g,dir,code=503){
 const line=busRoute(g,dir,code)
 return line.stops.map((s,index)=>{
  const p=line.at(s.offset),foot=curbside(g,p,s.width)
  const c=cos(p.h),v=sin(p.h)
  let marker=null
  for(const d of [2.94,-3.7,4.62,-5.02,6.47,-6.61]){
   const x=foot.x+v*d+c*.627,z=foot.z-c*d+v*.627
   if(g.nearRoad(x,z,.311)||g.solid(x,z,.49)||g.isWater(x,z)||g.nearRail(x,z,.52)||!g.within(x,z))continue
   marker={x,z,y:g.ground(x,z),h:p.h};break
  }
  return {...s,dir,index,heading:line.heading,marker,foot}
 })
}
export class BusProgress{
 constructor(line,index){
  this.line=line
  this.riders=0;this.travel=0;this.elapsed=0;this.visited=0
  this.arrive(index,true)
 }
 get current(){return this.line.stops[this.index]}
 get next(){return this.line.stops[this.index+1]}
 get remaining(){return this.next?this.next.offset-this.u:0}
 arrive(index,manual=false){
  this.index=index
  this.u=this.current.offset;this.v=0;this.a=0
  this.wait=manual?4.3:5.03
  this.door=manual?1:0;this.idle=0;this.departed=false
  this.pose=this.line.at(this.u)
  this.signal=this.line.lights.findIndex(q=>q.offset>this.u+6)
  this.bend=this.line.bends.findIndex(q=>q.offset>this.u-22)
  this.waitLight=false;this.holdBehind=null
  if(!manual)this.visited++
 }
 // Signal the part of the coach's swept path across opposing lanes.
 // Only build it near an actual turn, once per traffic frame.
 approachingTurn(){
  if(this.wait>0||this.waitLight||!this.next||this.bend<0||this.v<.24)return null
  const {line,u}=this
  let turn=null
  for(let j=this.bend;j<line.bends.length;j++){
   const b=line.bends[j],dist=b.offset-u
   if(dist>39)break
   if(dist>=-17&&abs(b.turn)>.71){turn=b;break}
  }
  if(!turn)return null
  const reach=min(this.remaining,34,this.v*3.8+6.4)
  if(reach<turn.offset-u-4)return null
  const arc=[]
  for(let s=1.4;s<=reach;s+=2){
   const q=line.at(u+s)
   arc.push({x:q.x,z:q.z,sin:sin(q.h),cos:cos(q.h),ahead:s})
  }
  return arc
 }
 // Only a temporary speed cap. This state does not rewrite the stop list
 // when the current signal phase changes or the driver's lane is occupied.
 speedLimit(phase,traffic){
  const {line,u,pose:p}=this
  const road=line.raw.at(u).s.s.r
  const urban=p.z> -5280&&p.z<4270||p.z< -10760&&p.z> -12230
  let cap=road.grade<2?8.3:urban?14.98:19.51
  const brake=(left,speed=0)=>{cap=min(cap,Math.sqrt(max(0,left)*4.73+speed*speed))}
  brake(this.remaining)
  for(let j=this.bend;j>=0&&j<line.bends.length;j++){
   const curve=line.bends[j],d=curve.offset-u
   if(d< -13){this.bend=j+1;continue}
   if(d>120)break
   brake(d-8.7,curve.speed)
  }
  this.waitLight=false
  while(this.signal>=0&&this.signal<line.lights.length){
   const L=line.lights[this.signal],d=L.offset-u-13.1
   if(d<-.76){this.signal++;continue}
   if(d>105)break
   if(phase!==L.axis&&this.remaining>d+.61){
    if(this.v>3&&d<this.v**2/8.1){this.signal++;continue}
    brake(d);this.waitLight=this.v<.76&&d<2.93
   }
   break
  }
  if(traffic){
   const co=cos(p.h),si=sin(p.h)
   let obstacle=null,nearest=92
   for(const c of traffic){
    if(!c.live||abs(c.y-p.y)>2.08)continue
    const x=c.x-p.x,z=c.z-p.z,along=x*si-z*co,side=x*co+z*si
    // Steering interpolates for display. At a short turn, use the
    // new lane tangent to see crossing traffic as the turn starts.
    const tangent=c.cross&&c.s?c.s.h+(c.dir===-1?Math.PI:0):c.h
    const rel=tangent-p.h,shared=cos(rel)
    if(along<0||along>nearest||shared<-.64)continue
    // Wait for vehicles already committed to the crossing. A car still
    // approaching the stop line otherwise yields to the longer coach.
    if(shared<.726){
     if(c.coachWait&&abs(side)>3.34||abs(side)>5.91||side*sin(rel)>1.72||c.speed<.25&&abs(side)>2.54)continue
     if(along>34||along<2.6)continue
    }else if(abs(side)>4.78)continue
    if(this.idle>4.3&&abs(side)>2.57)continue
    nearest=along;obstacle=c
   }
   if(obstacle){
    const alongSpeed=max(0,obstacle.speed*cos(obstacle.h-p.h))
    const d=nearest-(obstacle.kind===3?11.15:9.23)-max(this.v,alongSpeed)*.94
    brake(d,alongSpeed)
    cap=min(cap,max(0,alongSpeed+d*.71))
    if(d<1&&this.v<.3)this.holdBehind=obstacle
   }
  }
  return cap
 }
 advance(dt,phase,traffic){
  this.elapsed+=dt
  if(this.wait>0||!this.next){
   if(!this.next)this.door=min(1,this.door+dt*1.64)
   else{
    this.wait=max(0,this.wait-dt)
    this.door=min(1,this.door+dt*1.62,clamp((this.wait-.24)/.827))
   }
   return
  }
  this.departed=true
  const goal=this.speedLimit(phase,traffic),a=clamp((goal-this.v)*4.1,-4.55,2.28-this.v*.037)
  const previous=this.v
  this.a=clamp(a,this.a-dt*8.6,this.a+dt*4.7)
  this.v=max(0,this.v+this.a*dt)
  if(this.v<.1&&!this.waitLight)this.idle+=dt
  else this.idle=0
  const advance=min(this.remaining,(previous+this.v)*.5*dt)
  this.u+=advance;this.travel+=advance
  if(this.remaining<=.087){this.arrive(this.index+1);return true}
  this.pose=this.line.at(this.u)
 }
}
