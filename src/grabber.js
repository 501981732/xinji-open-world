import {clamp,abs,hypot,cos,sin,max,min,sqrt,mix,smooth,PI} from './math.js'

// Dimensions in metres in the cabinet's own frame. Front is +z.
// The spring responds to *carriage acceleration*. Waiting for the
// cable to settle matters. The capture rule never calls a random source.
export const CASE={w:1.54,d:1.14,bed:.748,rail:2.062,high:1.803,low:1.008,dropX:-.523,dropZ:.323}
export const PEARS=[
 {name:'金秋',color:0xffc339,trim:0x517e3a,style:'leaf'},
 {name:'初雪',color:0xf5f1d7,trim:0xe15440,style:'scarf'},
 {name:'春芽',color:0xb5df67,trim:0x428559,style:'sprout'},
 {name:'花信',color:0xffa7af,trim:0xec4861,style:'flower'},
 {name:'星夜',color:0xa69bff,trim:0xffda5c,style:'star'},
 {name:'晴空',color:0x69c9ee,trim:0x36769b,style:'pilot'}
]
const slots=[[-.459,-.267],[.033,-.307],[.443,-.222],[-.255,.051],[.438,.224],[-.049,.296]]
export const pearSet=(rotation=0)=>slots.map(([x,z],i)=>({x,z,type:(i+rotation)%PEARS.length}))
export const wonCount=data=>PEARS.reduce((n,q,i)=>n+((data.won>>i)&1),0)
export const hasPear=(data,i)=>i>=0&&i<PEARS.length&&Number.isInteger(i)&&!!((data.won>>i)&1)
export function loadPears(v){
 const won=(Number.isInteger(v?.won)&&v.won>0?v.won:0)&((1<<PEARS.length)-1)
 const rounds=clamp(Number.isInteger(v?.rounds)?v.rounds:0,0,1000000)
 const item=hasPear({won},v?.item)?v.item:-1
 return {won,rounds,item}
}
const startJoint=()=>({pos:0,v:0,drift:0,sw:0})
const xLimit=.558,zLimit=.371
const stageDur={brake:.147,lower:.851,grip:.285,lift:.838,release:.214,fall:.647,empty:.229}
export function newCabinet(data){
 return {data,phase:'aim',stamp:0,cycle:0,toys:pearSet().filter(q=>!hasPear(data,q.type)),
  x:startJoint(),z:startJoint(),y:CASE.high,closed:0,aim:null,held:null,slip:false,clock:0,notice:null}
}
export function resetToys(q){
 q.cycle++
 q.toys=pearSet(q.cycle).filter(t=>!hasPear(q.data,t.type)||wonCount(q.data)===PEARS.length)
}
export const clawCenter=q=>({x:q.x.pos+q.x.drift,z:q.z.pos+q.z.drift})
export function nearestPear(q){
 const {x,z}=clawCenter(q)
 let distance=Infinity,closest
 for(const toy of q.toys){
  const r=hypot(toy.x-x,toy.z-z)
  if(r<distance){distance=r;closest=toy}
 }
 return {item:closest,distance}
}
export const isSteady=q=>hypot(q.x.v,q.z.v)<.081&&hypot(q.x.sw,q.z.sw)<.123&&hypot(q.x.drift,q.z.drift)<.027
function change(q,phase,event){
 q.phase=phase;q.stamp=0;q.notice=event
}
export function grab(q){
 if(q.phase!=='aim'||!q.toys.length)return false
 q.aim=null;q.held=null;q.retry=null;q.slip=false;q.awarded=null
 q.data.rounds++
 change(q,'brake','go')
 return true
}
export function aimAt(q,x,z){
 if(q.phase!=='aim')return
 q.aim={x:clamp(x,-xLimit,xLimit),z:clamp(z,-zLimit,zLimit)}
}
function axis(q,arm,key,limit,dt,desired,frozen){
 const old=arm.v
 const speed=.626,accel=4.27
 if(frozen){
  const u=clamp(q.stamp/q.travel)
  const from=arm.from,travel=arm.to-from
  arm.pos=from+travel*smooth(u);arm.v=travel*(6*u*(1-u))/q.travel
 }else{
  let v=key*speed
  if(desired!=null){
   const gap=desired-arm.pos
   v=clamp(Math.sign(gap)*min(abs(gap)*12.6,sqrt(2*accel*abs(gap))),-speed,speed)
  }
  arm.v+=clamp(v-arm.v,-accel*dt,accel*dt)
  arm.pos=clamp(arm.pos+arm.v*dt,-limit,limit)
  if(arm.pos<=-limit&&arm.v<0||arm.pos>=limit&&arm.v>0)arm.v=0
 }
 const length=clamp(CASE.rail-q.y,.161,1.1)
 const omega=sqrt(9.81/length)
 arm.sw+=(-omega*omega*arm.drift-1.09*omega*arm.sw)*dt-(arm.v-old)*.83
 arm.drift+=arm.sw*dt
 if(abs(arm.drift)>.084){arm.drift=clamp(arm.drift,-.084,.084);arm.sw*=-.18}
}
function placed(q,held,x,z){
 if(abs(x)>.535||abs(z)>.338||x<-.248&&z>.155)return false
 return q.toys.every(v=>v===held||hypot(v.x-x,v.z-z)>.273)
}
function moveAside(q,item,x,z,s){
 const t=Math.atan2(item.z-z,item.x-x)
 for(const offset of [0,.45,-.45,.93,-.93,PI]){
  const a=item.x+s*cos(t+offset),b=item.z+s*sin(t+offset)
  if(placed(q,item,a,b)){
   item.to={x:a,z:b}
   break
  }
 }
}
export function tickCabinet(q,dt,input,signal){
 const steps=Math.ceil(dt*150)
 if(!steps)return
 const d=dt/steps
 for(let iter=0;iter<steps;iter++){
  const phase=q.phase,aim=phase==='aim',moving=phase==='travel'
  const duration=moving?q.travel:stageDur[phase]
  q.clock+=d;q.stamp+=d
  const t=aim?0:clamp(q.stamp/duration)
  if(aim&&(input.gas||input.lr))q.aim=null
  axis(q,q.x,aim?input.lr:0,xLimit,d,q.aim?.x,moving)
  axis(q,q.z,aim?-input.gas:0,zLimit,d,q.aim?.z,moving)
  const {x,z}=clawCenter(q)
  for(const toy of q.toys){
   if(toy.to&&q.held!==toy){
    const f=1-Math.exp(-d*16)
    toy.x=mix(toy.x,toy.to.x,f);toy.z=mix(toy.z,toy.to.z,f)
    if(hypot(toy.x-toy.to.x,toy.z-toy.to.z)<.0002)toy.to=null
   }
   if(toy.y>0&&q.held!==toy){
    toy.v=(toy.v||0)-9.81*d
    toy.y+=toy.v*d
    if(toy.y<0){toy.v*=-.208;toy.y=abs(toy.v)<.21?0:.0003}
   }
  }
  if(phase==='lower')q.y=mix(CASE.high,CASE.low,smooth(t))
  if(phase==='grip')q.closed=smooth(t)
  if(phase==='lift'){
   q.y=mix(CASE.low,CASE.high,smooth(t))
   if(q.held&&q.slip&&t>.389){
    const item=q.held
    item.x=q.holdX;item.z=q.holdZ;item.y=q.y-CASE.low;item.v=.18
    q.held=null
    moveAside(q,item,x,z,.057)
    q.notice='slip'
   }
   if(!q.held&&t>.4)q.closed=1-smooth((t-.4)/.49)
  }
  if(phase==='release')q.closed=1-smooth(t)
  if(phase==='fall')q.fall=max(-.631,CASE.high-CASE.low-4.905*q.stamp*q.stamp)
  if(q.held&&phase!=='fall'){
   const ease=phase==='lift'?smooth(t*3.3):1
   q.holdX=mix(q.held.x,x,ease)
   q.holdZ=mix(q.held.z,z,ease)
  }
  if(!aim&&t>=1){
   if(phase==='brake')change(q,'lower','lower')
   else if(phase==='lower')change(q,'grip','close')
   else if(phase==='grip'){
    const {distance,item}=nearestPear(q)
    if(item&&distance<.108){
     q.held=item;q.slip=distance>.068;q.holdX=item.x;q.holdZ=item.z
    }else if(item&&distance<.233)moveAside(q,item,x,z,.036)
    change(q,'lift','raise')
   }else if(phase==='lift'){
    if(!q.held)change(q,'empty','miss')
    else{
     for(const [arm,to] of [[q.x,CASE.dropX],[q.z,CASE.dropZ]]){arm.from=arm.pos;arm.to=to}
     q.travel=.64+hypot(q.x.pos-CASE.dropX,q.z.pos-CASE.dropZ)*.57
     change(q,'travel','carry')
    }
   }else if(phase==='travel')change(q,'release','chute')
   else if(phase==='release'){q.fall=CASE.high-CASE.low;change(q,'fall','toss')}
   else if(phase==='empty'){
    q.retry=q.slip?'滑走了，再靠近中心一点':'没夹住，等吊线稳定再试'
    change(q,'aim','empty')
   }else if(phase==='fall'){
    const i=q.held.type
    q.data.won|=1<<i;q.data.item=i
    q.awarded=i
    q.toys.splice(q.toys.indexOf(q.held),1)
    q.held=null
    if(!q.toys.length)resetToys(q)
    change(q,'aim','prize')
   }
  }
  if(q.notice){signal?.(q.notice);q.notice=null}
 }
}
