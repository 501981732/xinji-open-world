import {groveCenter,groveZone,trailLines,groveRows,gatePoles} from './orchardSite.js'
import {MALL} from './mallSite.js'
import {inMall,arcadePoint,mallLanding,belts,plaza,cinemaFurniture} from './mallWalk.js'
import {earthLookAt} from './coordinates.js'
import {basinAt,basinMark} from './basins.js'
import {roadNote} from './roadNames.js'
import {inRetail,RETAIL,landing,stairs,decks} from './concourse.js'
import {planPark} from './parkSport.js'
import {Survey} from './survey.js'
import {abs,round,PI,TAU,min,max,cos,sin,floor,ceil,dist,dist2,clamp,wrap,bearing,asDist,mod} from './math.js'
import {footprints} from './groundTruth.js'
import {busRoute as routeForBus,stopList,transfer} from './service503.js'
import {POIS,closestPlace,pinOf} from './places.js'
const tint=['#344647','#536365','#89908c','#b3b4a8','#c2ad80']
const bright=['#717c79','#9da39b','#c2c4b3','#ebe5d2','#ebc780']
const mapYellow='#ffce4b'
const fonts='Inter, "PingFang SC", "Microsoft YaHei", sans-serif'
const pad=18
const path2=(ct,p)=>{
 ct.moveTo(p[0],p[1])
 for(let j=2;j<p.length;j+=2)ct.lineTo(p[j],p[j+1])
}
function parkingPin(ct,x,y,r){
  ct.save()
  ct.beginPath();ct.roundRect(x-r,y-r,r*2,r*2,r*.34)
  ct.fillStyle='#145ba8';ct.fill()
  ct.lineWidth=r*.157;ct.strokeStyle='#e5f5ff';ct.stroke()
  ct.font='bold '+Math.round(r*1.59)+'px '+fonts;ct.fillStyle='white'
  ct.textBaseline='middle';ct.textAlign='center';ct.fillText('P',x,y+r*.074)
  ct.restore()
}
function pin(ct,x,y,c,r=6,ring=false){
 ct.beginPath();ct.arc(x,y,r,0,TAU)
 ct.fillStyle=c;ct.strokeStyle='#112028';ct.lineWidth=1.9
 ct.fill();ct.stroke()
 if(ring){
  ct.beginPath();ct.arc(x,y,r*1.62,0,TAU)
  ct.strokeStyle=c;ct.lineWidth=1.5;ct.stroke()
 }
}
function arrow(ct,x,y,h,r=12){
 ct.save();ct.translate(x,y);ct.rotate(h)
 ct.beginPath();ct.moveTo(0,-r*1.27);ct.lineTo(r*.78,r*.85);ct.lineTo(0,r*.48);ct.lineTo(-r*.78,r*.85);ct.closePath()
 ct.lineWidth=3.4;ct.strokeStyle='#112024';ct.lineJoin='round';ct.stroke()
 ct.lineWidth=1.7;ct.strokeStyle='white';ct.stroke();ct.fillStyle='#ffcb3a';ct.fill();ct.restore()
}
// Number shields are tied to a visible OSM segment, including signed
// overlaps. A tap selects that segment rather than a city-wide midpoint.
function drawNumbers(ct,g,places,hits,batches,k,w,h,pos,p,goal){
 const candidates=new Map(),used=new Set()
 if(k<.012)return used
 const [ax,ay]=pos(p)
 const focus=pinOf(goal)||p,[fx,fz]=pos(focus)
 const cx=fx>=0&&fx<w?fx:w*.5,cy=fz>=0&&fz<h?fz:h*.43
 for(let i=4;i>0;i--)for(const r of batches[i]){
  if(!r.numbers||'XY'.includes(r.numbers[0][0])&&k<.053)continue
  const code=r.numbers.join('  '),pad=code.length*3.2+5
  const nearest=candidates.get(code)
  let best=nearest?.score??Infinity
  for(const s of r.segs){
   for(const f of (s.len*k>145?[.5,.19,.81,.35,.65]:[.5])){
    const x=s.a.x+s.dx*s.len*f,z=s.a.z+s.dz*s.len*f
    const [a,b]=pos({x,z})
    if(a<pad+12||a>w-pad-12||b<45||b>h-55||abs(a-ax)<pad+22&&abs(b-ay)<31)continue
    if(abs(x-1479)<16&&abs(z+5527)<17)continue
    const score=Math.hypot(a-cx,b-cy)-min(22,s.len*k*.17)
    if(score>=best||hits.some(t=>a-pad<t.right+5&&a+pad>t.left-5&&b<t.bottom+16&&b>t.top-16)||!g.within(x,z))continue
    best=score
    candidates.set(code,{a,b,pad,x,z,r,s,score})
   }
  }
 }
 ct.save();ct.textAlign='center';ct.textBaseline='middle';ct.font='bold 10.5px Arial, sans-serif'
 const sorted=[...candidates].sort((a,b)=>b[1].r.numbers.length-a[1].r.numbers.length||a[1].score-b[1].score)
 const stamps=[]
 for(const [code,{a,b,x,z,r,s,pad}] of sorted){
  if(stamps.some(t=>abs(t.b-b)<28&&abs(a-t.a)<pad+t.pad+8||r.numbers.some(n=>t.n.includes(n))&&Math.hypot(a-t.a,b-t.b)<191))continue
  const q=places.find(v=>v.kind===5&&v.name===r.name)
  if(!q)continue
  const highway=r.grade===4,county=code[0]==='X',province=code[0]==='S'
  ct.beginPath();ct.roundRect(a-pad,b-8.1,pad*2,16.2,3.5)
  ct.lineWidth=3.7;ct.strokeStyle='#14282b';ct.stroke()
  ct.fillStyle=highway?'#206353':county?'#465666':province?'#b37c26':'#924339';ct.fill()
  ct.lineWidth=1;ct.strokeStyle=highway?'#94dfc6':county?'#a8c6de':province?'#ffdf81':'#ffbba8';ct.stroke()
  ct.fillStyle='#fff9ed';ct.fillText(code,a,b+.8)
  stamps.push({a,b,pad,n:r.numbers});used.add(r.name)
  hits.push({left:a-pad,top:b-9,right:a+pad,bottom:b+9,item:{...q,x,z,h:s.h,note:roadNote(r)}})
 }
 ct.restore()
 return used
}
function retailPlan(ctx,w,h,g){
 const p=g.p,rot=g.motion.camera.yaw,{d,u,level}=landing(g.geo,p)
 const cx=w/2,cy=h*.546,r=w/2,k=w/41
 const pos=(a,b)=>[cx+((a-d)*cos(rot)+(b-u)*sin(rot))*k,cy+((b-u)*cos(rot)-(a-d)*sin(rot))*k]
 ctx.save();ctx.beginPath();ctx.arc(cx,h/2,r-1,0,TAU);ctx.clip()
 ctx.fillStyle='#182427';ctx.fillRect(0,0,w,h)
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-rot);ctx.scale(k,k);ctx.translate(-d,-u)
 ctx.fillStyle='#937b58';ctx.fillRect(1,-17,58.4,34)
 ctx.fillStyle='#405457';ctx.fillRect(1,-14.36,58.4,28.72)
 if(level>0){
  ctx.fillStyle='#1b2b2f'
  for(let i=1;i<decks.length;i++){
   const a=decks[i-1][1],b=decks[i][0]
   ctx.fillRect(a,-RETAIL.rail,b-a,RETAIL.rail*2)
  }
 }else{
  ctx.fillStyle='#638885';ctx.fillRect(-21,-2.84,23.1,5.68)
 }
 for(const sign of [-1,1]){
  ctx.fillStyle='#162225'
  for(let j=1;j<7;j++)ctx.fillRect(2.382+j*7.953,sign<0?-17:14.36,.471,2.64)
  for(const x of [13.56,27.53,43.4,56.82])ctx.fillRect(x-.45,sign*8.59-.45,.9,.9)
 }
 for(const item of stairs){
  const {x,a,b,w,ride}=item
  ctx.fillStyle=ride===1?'#ffcc69':ride?'#75dace':'#bcc9bf'
  ctx.fillRect(a,x-w,b-a,w*2)
  ctx.fillStyle='#19292991'
  for(let j=1;j<12;j++)ctx.fillRect(a+j*(b-a)/12,x-w,.29,w*2)
 }
 ctx.restore()
 ctx.textAlign='center';ctx.textBaseline='middle'
 const marker=(a,b,txt,color)=>{
  const [x,y]=pos(a,b)
  ctx.beginPath();ctx.arc(x,y,8.5,0,TAU);ctx.fillStyle='#172227';ctx.fill()
  ctx.fillStyle=color;ctx.font='bold 12px '+fonts;ctx.fillText(txt,x,y)
 }
 if(level===0)marker(.16,0,'出','#f4ffff')
 marker(20.66,-5.64,'↑','#ffcc69');marker(20.66,5.64,'↓','#7befe0')
 marker(37.73,0,'梯','#eef4e6')
 arrow(ctx,cx,cy,p.h-rot,w*.048)
 ctx.beginPath();ctx.arc(cx,h/2,r-2,0,TAU);ctx.lineWidth=4;ctx.strokeStyle='#b1c0bf42';ctx.stroke()
 marker(d-14.52*cos(rot),u-14.52*sin(rot),(level+1)+'F','#ffe2a4')
 ctx.restore()
}
function plazaPlan(ctx,w,h,g){
 const p=g.p,{u,d,level}=mallLanding(p)
 const yaw=g.motion.camera.yaw,rot=yaw-MALL.a,cx=w*.5,cy=h*.54,k=w/60,r=min(w,h)/2-1
 const pos=(X,Z)=>[cx+((X-u)*cos(rot)-(Z-d)*sin(rot))*k,cy-((Z-d)*cos(rot)+(X-u)*sin(rot))*k]
 ctx.save();ctx.beginPath();ctx.arc(cx,h*.5,r,0,TAU);ctx.clip()
 ctx.fillStyle='#182328';ctx.fillRect(0,0,w,h)
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-rot);ctx.scale(k,k);ctx.translate(-u,d)
 const block=(x,z,W,H,col)=>{ctx.fillStyle=col;ctx.fillRect(x-W*.5,-z-H*.5,W,H)}
 block(0,51,44.6,75.8,'#977e5f');block(0,51,39.3,70,'#44585a')
 if(level===0){
  block(0,7.47,14.74,19.88,'#977e5f');block(0,7.47,10.71,18,'#44585a')
  block(0,-14.01,4.72,26,'#6a958f')
  block(0,120.03,18.39,71.93,'#977e5f');block(-26.91,148,59.46,16.03,'#977e5f')
  block(0,119.98,14.43,68.37,'#44585a');block(-27.59,148,55.44,12.27,'#44585a')
  block(-66,148,22,4.719,'#689991')
  block(0,51,5.79,2.118,'#b79565')
 }else{
  ctx.beginPath();ctx.ellipse(0,-plaza.main,plaza.rx,plaza.rz,0,0,TAU)
  ctx.fillStyle='#19292b';ctx.fill();ctx.strokeStyle='#e7c589';ctx.lineWidth=.36;ctx.stroke()
 }
 if(level===2){
  block(0,79.42,38.9,12.99,'#5c4e4c')
  for(const [x,z,a,b] of cinemaFurniture)block(x,z,a*2,b*2,'#9c7458')
 }
 for(const {x,a,b,ride,w} of belts){
  block(x,(a+b)/2,w*2,b-a,ride===1?'#ffcc69':'#66c9cc')
  for(let j=1;j<9;j++)block(x,a+(b-a)*j/9,w*2,.344,'#142b2b88')
 }
 ctx.restore()
 function mark(x,y,label,color='#ecf1e9',edge=false){
  const [a,b]=pos(x,y),dist=Math.hypot(a-cx,b-cy)
  if(dist>r-5&&!edge||dist<9)return
  const m=min(1,(r-13)/dist)
  const X=(a-cx)*m+cx,Y=(b-cy)*m+cy
  ctx.beginPath();ctx.arc(X,Y,9.5,0,TAU)
  ctx.fillStyle='#12212a';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke()
  ctx.font='bold 12px '+fonts;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,X,Y+.36)
 }
 if(!level){
  if(d<82.1)mark(0,-1,'东','#d5efeb',d<48)
  if(d>=69.91)mark(-55.38,148,'南','#d5efeb',true)
 }
 if(level<2)mark(-14.78,35.55,'↑','#ffcf70',d<80.4)
 if(level>0)mark(14.78,49.6,'↓','#91f6ec',d>22)
 if(level===1)mark(arcadePoint.u,arcadePoint.d,'梨','#ffe08e',true)
 if(level===2)mark(0,81,'影','#ffebca',true)
 arrow(ctx,cx,cy,p.h-yaw,w*.045)
 ctx.beginPath();ctx.arc(cx,h/2,r-1,0,TAU);ctx.lineWidth=4;ctx.strokeStyle='#b1c0bf42';ctx.stroke()
 ctx.fillStyle='#132229de';ctx.beginPath();ctx.roundRect(cx-14,h-26,28,18,6);ctx.fill()
 ctx.font='bold 12px '+fonts;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffdc90';ctx.fillText((level+1)+'F',cx,h-16)
 ctx.restore()
}
export class Atlas{
 constructor(game){
  this.game=game;this.g=game.geo
  this.mini=document.getElementById('mini')
  this.map=document.getElementById('chart')
  this.full={x:0,z:0,k:.1}
  this.labelHits=[];this.satellite=false;this.review=false
  this.survey=new Survey(this)
  this.initInput()
 }
 canvas(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,res=min(devicePixelRatio||1,1.75)
  const ct=canvas.getContext('2d')
  const W=round(w*res),H=round(h*res)
  if(!w||!h)return
  if(canvas.width!==W||canvas.height!==H){
   canvas.width=W;canvas.height=H
  }
  ct.setTransform(res,0,0,res,0,0);ct.clearRect(0,0,w,h)
  return {ct,w,h,res}
 }
 initInput(){
  const el=this.map
  const pos=e=>{const r=el.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
  const pointers=new Map()
  let drag=null,pinch=null
  el.addEventListener('wheel',e=>{
   e.preventDefault()
   const p=pos(e);this.zoom(Math.exp(-e.deltaY*.0028),p.x,p.y)
  },{passive:false})
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   const pt=pos(e);pointers.set(e.pointerId,pt)
   if(pointers.size===2){
    const [a,b]=Array.from(pointers.values());pinch=Math.hypot(a.x-b.x,a.y-b.y);drag=null
   }else drag={...pt,cx:this.full.x,cz:this.full.z,moved:false}
  }
  el.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   const pt=pos(e);pointers.set(e.pointerId,pt)
   if(pointers.size===2&&pinch){
    const [a,b]=Array.from(pointers.values()),d=Math.hypot(a.x-b.x,a.y-b.y)
    this.zoom(clamp(d/pinch,.5,1.95),(a.x+b.x)*.5,(a.y+b.y)*.5);pinch=d
   }else if(drag){
    const x=pt.x-drag.x,y=pt.y-drag.y
    if(Math.hypot(x,y)>3)this.modified=drag.moved=true
    this.full.x=drag.cx-x/this.full.k;this.full.z=drag.cz-y/this.full.k
    this.schedule()
   }
  }
  el.onpointercancel=()=>{drag=null;pinch=null;pointers.clear()}
  el.onpointerup=e=>{
   const p=pos(e)
   if(drag&&!drag.moved&&pointers.size===1)this.click(p.x,p.y)
   drag=null;pinch=null;pointers.delete(e.pointerId)
  }
  el.oncontextmenu=e=>e.preventDefault()
 }
 click(x,y){
  const hit=!this.survey.covers(x)&&this.labelHits.find(a=>x>a.left-5&&x<a.right+5&&y>a.top-4&&y<a.bottom+4)
  if(hit){this.game.ui.choose(hit.item,false);return}
  const p={x:this.full.x+(x-this.map.clientWidth/2)/this.full.k,z:this.full.z+(y-this.map.clientHeight/2)/this.full.k}
  const place=POIS.find(q=>Math.hypot(pinOf(q).x-p.x,pinOf(q).z-p.z)<min(90,14/this.full.k))
  if(place&&!this.review){this.game.ui.choose(place,false);return}
  const best=closestPlace(this.game.places.filter(t=>!t.directory&&t.kind!==5),p,min(180,14/this.full.k))
  if(best&&!this.review){this.game.ui.choose(best,false);return}
  if(!this.g.within(p.x,p.z)){this.game.ui.toast('请在辛集边界内选点');return}
  const pond=basinAt(this.g,p.x,p.z)
  if(pond){this.game.ui.choose(basinMark(pond,p),false);return}
  const loc=this.g.locality(p)
  this.game.ui.choose({...p,name:loc.name+'附近',kind:6,id:'target'},false)
 }
 focus(q,scale){
  this.modified=false
  this.full.x=q.x;this.full.z=q.z
  if(scale)this.full.k=scale
  this.draw()
 }
 showWays(ways,el){
  const spans=ways.map(r=>r.bounds)
  const left=min(...spans.map(b=>b.x0)),right=max(...spans.map(b=>b.x1))
  const top=min(...spans.map(b=>b.z0)),bottom=max(...spans.map(b=>b.z1))
  const box=this.map.getBoundingClientRect(),w=box.width,h=box.height
  const tool=document.getElementById('mapTools').getBoundingClientRect()
  const x1=25,x2=max(w*.64,tool.left-box.left-18)
  const z1=this.survey.active?114:this.review&&w<710?96:42
  const z2=max(z1+42,el.getBoundingClientRect().top-box.top-28)
  const k=min(.92,(x2-x1)/max(1,right-left),(z2-z1)/max(1,bottom-top))
  this.focus({x:(left+right+(w-x2-x1)/k)*.5,z:(top+bottom+(h-z2-z1)/k)*.5},k)
 }
 region(){
  this.focus({x:7450,z:5200},min(this.map.clientWidth/33700,this.map.clientHeight/60700))
 }
 zoom(f,x=this.map.clientWidth/2,y=this.map.clientHeight/2){
  this.modified=true
  const m=this.full,k=m.k
  m.k=clamp(k*f,.004,3.3)
  m.x+=(x-this.map.clientWidth/2)*(1/k-1/m.k)
  m.z+=(y-this.map.clientHeight/2)*(1/k-1/m.k)
  this.schedule()
 }
 schedule(){
  if(!this.tick)this.tick=requestAnimationFrame(()=>{this.tick=0;this.draw()})
 }
 draw(mini=false){
  const canvas=mini?this.mini:this.map,area=this.canvas(canvas)
  if(!area)return
  const {ct,w,h}=area,g=this.g,game=this.game,p=game.motion.p,n=game.navigation
  if(mini&&inMall(p))return plazaPlan(ct,w,h,game)
  if(mini&&inRetail(p))return retailPlan(ct,w,h,game)
  const flying=p.mode==='fly'
  const x=mini?p.x:this.full.x=clamp(this.full.x,-9300,24300),z=mini?p.z:this.full.z=clamp(this.full.z,-23800,game.ui.overview?54500:34700)
  const k=mini?w/(flying?max(1160,p.alt*4.4):p.mode==='walk'?230:p.mode==='bike'?330:435+abs(p.speed)*5.05):this.full.k
  const rot=mini?game.motion.camera.yaw:0,c=cos(rot),s=sin(rot),cx=w/2,cy=h*(mini?.547:.5)
  const r=mini?min(w,h)*.5:0
  const pos=q=>[cx+((q.x-x)*c+(q.z-z)*s)*k,cy+((q.z-z)*c-(q.x-x)*s)*k]
  const radius=mini?r*1.28/k:Math.hypot(w,h)/k*.52
  const dx=mini?radius:w*.5/k,dz=mini?radius:h*.5/k
  const visible=b=>b.x0<=x+dx&&b.x1>=x-dx&&b.z0<=z+dz&&b.z1>=z-dz
  ct.save()
  if(mini){ct.beginPath();ct.arc(cx,h*.5,r-1,0,TAU);ct.clip()}
  ct.fillStyle=mini?'#132126':'#0d171d';ct.fillRect(0,0,w,h)
  ct.save();ct.translate(cx,cy);ct.rotate(-rot);ct.scale(k,k);ct.translate(-x,-z)
  const showSat=!mini&&this.satellite
  if(!mini){
   ct.beginPath();path2(ct,g.boundary);ct.closePath();ct.fillStyle='#1d2d2d';ct.fill()
   ct.save();ct.clip()
   ct.globalAlpha=showSat?.87:.16
   ct.drawImage(game.env.maps.satellite.image,-10240,-24576,35840,60420)
   ct.restore()
   const grid=k>.35?100:k>.08?500:k>.029?1000:5000
   ct.beginPath()
   for(let i=floor((x-dx)/grid);i<=(x+dx)/grid;i++){ct.moveTo(i*grid,z-dz);ct.lineTo(i*grid,z+dz)}
   for(let j=floor((z-dz)/grid);j<=(z+dz)/grid;j++){ct.moveTo(x-dx,j*grid);ct.lineTo(x+dx,j*grid)}
   ct.strokeStyle='rgba(202,222,205,.073)';ct.lineWidth=1/k;ct.stroke()
  }
  const zones=[]
  if(radius>3900){
   for(const [name,sub,p] of g.data.water)zones.push({p,kind:'water'})
   for(const [name,sub,p] of g.data.parks)zones.push({p,kind:'park'})
  }else g.zoneGrid.query(x,z,radius,o=>{if(visible(o))zones.push(o)})
  if(showSat)ct.globalAlpha=.29
  for(const o of zones){
   if(o.kind==='water'&&g.noWater?.(o.x,o.z))continue
   ct.fillStyle=o.kind==='water'?'#255b72':o.kind==='park'?'#345d47':'rgba(127,139,135,.19)'
   ct.beginPath();path2(ct,o.p);ct.fill()
  }
  for(const q of g.basins)if(visible(q)){
   ct.fillStyle='#2b6167';ct.beginPath();path2(ct,q.water);ct.fill()
   if(this.review&&!mini&&k>.063){
    ct.setLineDash([3/k,2.4/k]);ct.lineWidth=1.1/k;ct.strokeStyle='#5ad3c5';ct.stroke();ct.setLineDash([])
   }
  }
  for(const pond of g.ponds||[])if(visible(pond)){ct.fillStyle='#2a6176';ct.beginPath();path2(ct,pond.p);ct.fill()}
  ct.globalAlpha=1
  if(k>.112&&abs(x-groveCenter.x)<dx+87&&abs(z-groveCenter.z)<dz+163){
   ct.save()
   if(!showSat){
    ct.fillStyle='#304e41';ct.beginPath();path2(ct,groveZone);ct.fill()
    if(k>.58){
     ct.beginPath()
     for(const t of groveRows){
      const r=2.3*t.size
      ct.moveTo(t.x+r,t.z);ct.arc(t.x,t.z,r,0,TAU)
     }
     ct.fillStyle=game.env.spring?'#c999936c':'#598362b0';ct.fill()
    }
   }
   const dashed=this.review&&!mini
   if(dashed)ct.setLineDash([5/k,3/k])
   ct.strokeStyle=dashed?'#ff956e':'#d3bb8d'
   for(const [j,line] of trailLines.entries()){
    ct.lineWidth=max((j?1.24:1.71)/k,j?1.5:2.31)
    ct.beginPath();path2(ct,line);ct.stroke()
   }
   if(k>.4)for(const {x,z} of gatePoles){
    ct.fillStyle='#f3e4be';ct.beginPath();ct.arc(x,z,1.46/k,0,TAU);ct.fill()
   }
   ct.restore()
  }
  if(k>.167)for(const q of g.footbridges||[]){
   if(Math.abs(q.x-x)>dx+80||Math.abs(q.z-z)>dz+80)continue
   ct.beginPath();path2(ct,q.p)
   ct.lineWidth=max(1.31/k,q.w);ct.strokeStyle=q.stone?'#c3cbb2':'#b8aa85';ct.stroke()
  }
  if(k>.13&&!showSat&&abs(x-1610)<dx+159&&abs(z-2460)<dz+118)planPark(ct,k,mini)
  if(k>.135&&!showSat){
   ct.fillStyle=mini?'#364748':'#566666'
   ct.beginPath();for(const shape of footprints){path2(ct,shape);ct.closePath()}ct.fill()
  }
  const batches=[[],[],[],[],[]],rails=[],streams=[]
  const low=k<.015?2:k<.042?1:0
  if(radius>3100){
   for(const a of g.roads)if(a.grade>=low&&visible(a.bounds))batches[a.grade].push(a)
   for(const a of g.rails)if(visible(a.bounds))rails.push(a)
   for(const a of g.streams)if(visible(a.bounds))streams.push(a)
  }else{
   const stamp=++this.serial||1;this.serial=stamp
   const push=(a,arr)=>{if(a._mapId!==stamp){arr.push(a);a._mapId=stamp}}
   for(let i=floor((x-dx-80)/256);i<=floor((x+dx+80)/256);i++)for(let j=floor((z-dz-80)/256);j<=floor((z+dz+80)/256);j++){
    const t=g.tiles.get(i*65536+j)
    if(!t)continue
    if(k>.23&&!showSat){
     ct.fillStyle=mini?'#263639':'#405150'
     ct.beginPath()
     for(const b of t.buildings){
      if(b.rings){
       for(const loop of b.rings){path2(ct,loop);ct.closePath()}
       continue
      }
      const u=b.hw*b.co,v=b.hw*b.si,d=-b.hd*b.si,e=b.hd*b.co
      ct.moveTo(b.x+u+d,b.z+v+e);ct.lineTo(b.x+u-d,b.z+v-e);ct.lineTo(b.x-u-d,b.z-v-e);ct.lineTo(b.x-u+d,b.z-v+e);ct.closePath()
     }
     ct.fill()
    }
    for(const s of t.roads)push(s.r,batches[s.r.grade])
    for(const s of t.rails)push(s.r,rails)
    for(const s of t.streams)push(s.r,streams)
   }
  }
  for(const a of streams){
   ct.beginPath();path2(ct,a.p);ct.lineWidth=max(.91/k,a.w);ct.strokeStyle='#316d80';ct.stroke()
  }
  ct.lineCap='round';ct.lineJoin='round'
  ct.beginPath();for(const a of rails)path2(ct,a.p)
  ct.lineWidth=max(.95/k,2.25);ct.strokeStyle='#a18876';ct.stroke()
  ct.lineWidth=max(.63/k,1.76);ct.strokeStyle='#3c3a33';ct.setLineDash([3.1/k,3.1/k]);ct.stroke();ct.setLineDash([])
  for(let i=low;i<=4;i++){
   const roadWidth=[2.2,5.6,7.4,9.1,11.7][i],base=[.6,.87,1.18,1.8,2.24][i]
   const sw=max((k<.031?.77:1)*base/k,roadWidth)
   ct.beginPath()
   for(const a of batches[i])path2(ct,a.p)
   if(k>.14){ct.lineWidth=sw+1.32/k;ct.strokeStyle='#152226';ct.stroke()}
   ct.lineWidth=sw;ct.strokeStyle=(showSat?bright:tint)[i]
   ct.globalAlpha=showSat?.62:i===0?.89:1;ct.stroke();ct.globalAlpha=1
  }
  // Raise the two known decks above their lower crossing in map view.
  if(k>.09){
   ct.beginPath()
   for(const group of batches)for(const road of group){
    if(!road.xinBridge&&road.review!=='north')continue
    path2(ct,road.p)
   }
   ct.lineWidth=max(2.8/k,9.4)+3.7/k;ct.strokeStyle='#0d191d';ct.stroke()
   ct.lineWidth=max(2.8/k,9.4);ct.strokeStyle=showSat?'#ecede2':'#c0c0b0';ct.stroke()
  }
  if(!mini&&this.review){
   ct.beginPath()
   for(const group of batches)for(const a of group)if(a.flags&64)path2(ct,a.p)
   ct.lineWidth=3.6/k;ct.strokeStyle='#4013029e';ct.stroke()
   ct.setLineDash([5.7/k,4.8/k]);ct.strokeStyle='#ff977e';ct.lineWidth=2.2/k;ct.stroke();ct.setLineDash([])
  }
  if(!mini||!g.within(x+dx,z+dz)||!g.within(x-dx,z-dz)){
   ct.beginPath();path2(ct,g.boundary);ct.closePath()
   ct.strokeStyle='#f7dea3';ct.setLineDash([7/k,4/k]);ct.lineWidth=1.32/k;ct.stroke();ct.setLineDash([])
  }
  if(!mini&&game.ui.highlight?.length){
   ct.save();ct.beginPath()
   for(const r of game.ui.highlight)if(visible(r.bounds))path2(ct,r.p)
   ct.lineCap='round';ct.lineJoin='round'
   ct.lineWidth=8/k;ct.strokeStyle='#082931cd';ct.stroke()
   ct.lineWidth=4.4/k;ct.strokeStyle='#59e6f1';ct.stroke()
   ct.restore()
  }
  const route=mini?n.route:game.ui.overview?null:game.ui.previewRoute||n.route
  const goal=mini?n.dest:game.ui.selection?.ref||game.ui.selection||n.dest
  const busRoute=!mini&&(game.ui.tab===6&&!document.getElementById('search').value||goal?.kind===8)
  const code=goal?.kind===8?goal.code:game.ui.busCode
  if(busRoute){
   ct.save()
   ct.lineJoin='round';ct.lineCap='round'
   for(const dir of [1,-1]){
    const line=routeForBus(g,dir,code)
    ct.beginPath()
    for(const [i,q] of line.raw.pts.entries())if(i===0)ct.moveTo(q.x,q.z);else ct.lineTo(q.x,q.z)
    ct.lineWidth=6.41/k;ct.strokeStyle='#132422';ct.stroke()
    ct.lineWidth=3.42/k;ct.strokeStyle=code===2?'#ffb779':'#67e2ad';ct.stroke()
   }
   ct.restore()
  }
  if(!mini&&k>.077&&goal?.areas?.length){
   ct.save()
   ct.fillStyle='rgba(255,205,75,.125)';ct.strokeStyle='rgba(255,212,109,.83)'
   ct.lineWidth=1.32/k
   for(const a of goal.areas){
    ct.beginPath();path2(ct,a.p);ct.closePath();ct.fill();ct.stroke()
   }
   ct.restore()
  }
  if(route&&route.dest===goal){
   const from=route===n.route?n.cursor+1:1
   ct.beginPath();ct.moveTo(p.x,p.z)
   for(let j=from;j<route.pts.length;j++)ct.lineTo(route.pts[j].x,route.pts[j].z)
   ct.lineWidth=(mini?6.9:7.2)/k;ct.strokeStyle='#433828';ct.stroke()
   ct.lineWidth=(mini?3.8:4.3)/k;ct.strokeStyle=route.walk?'#72e9c3':mapYellow;ct.stroke()
   if(route.trail){
    ct.beginPath();ct.moveTo(route.to.x,route.to.z)
    for(const q of route.trail.pts)ct.lineTo(q.x,q.z)
    ct.lineWidth=4/k;ct.strokeStyle='#173632';ct.stroke()
    ct.lineWidth=2.73/k;ct.strokeStyle='#82f7c2';ct.setLineDash([5.1/k,3.9/k]);ct.stroke();ct.setLineDash([])
   }else if(route.to.d>10){
    ct.beginPath();ct.moveTo(route.to.x,route.to.z);ct.lineTo(goal.x,goal.z);ct.setLineDash([3/k,5/k]);ct.lineWidth=2/k;ct.stroke();ct.setLineDash([])
   }
  }else if(goal&&!goal.basin&&(mini||!game.ui.overview)){
   ct.beginPath();ct.moveTo(p.x,p.z);ct.lineTo(goal.x,goal.z);ct.lineWidth=2.2/k;ct.setLineDash([6/k,5/k]);ct.strokeStyle=mapYellow;ct.stroke();ct.setLineDash([])
  }
  ct.restore()
  if(mini){
   for(const t of POIS){
    const [a,b]=pos(pinOf(t))
    if(Math.hypot(a-cx,b-cy)<16||Math.hypot(a-cx,b-h*.5)>r-9)continue
    pin(ct,a,b,game.profile.visited[t.id]?'#71d6c2':'#fff6db',4.1)
   }
   if(game.motion.parked&&goal?.id!=='parked'){
    const [u,v]=pos(game.motion.parked),[px,py]=pos(p)
    if(Math.hypot(u-cx,v-h*.5)<r-11&&Math.hypot(u-px,v-py)>16)parkingPin(ct,u,v,7.18)
   }
   const home=game.profile.home
   if(home){const [u,v]=pos(home);pin(ct,u,v,'#e6a7d7',5.2)}
   if(goal){
    let [u,v]=pos(goal)
    const ratio=min(1,(r-12)/Math.hypot(u-cx,v-h/2));u=cx+(u-cx)*ratio;v=h/2+(v-h/2)*ratio
    pin(ct,u,v,mapYellow,5.2,true)
   }
   const [a,b]=pos(p);arrow(ct,a,b,p.h-rot,w*.051)
   ct.beginPath();ct.arc(cx,h*.5,r-2.5,0,TAU);ct.lineWidth=4;ct.strokeStyle='#b1c0bf42';ct.stroke()
   const compass=rot
   const nx=cx-sin(compass)*(r-12),ny=h*.5-cos(compass)*(r-12)
   ct.beginPath();ct.arc(nx,ny,9.6,0,TAU);ct.fillStyle='rgba(13,22,24,.84)';ct.fill()
   ct.fillStyle='#fff';ct.font='bold 11px Display, sans-serif';ct.textAlign='center';ct.textBaseline='middle';ct.fillText('N',nx,ny+.5)
   ct.restore();return
  }
  if(this.review){
   const q=game.ui.selection,selected=q?.ref||q
   const u=pinOf(selected)||{x,z}
   const [lon,lat]=g.toLonLat(u.x,u.z)
   const pair=lat.toFixed(6)+', '+lon.toFixed(6)
   document.getElementById('positionPair').textContent=pair
   document.getElementById('positionRole').textContent=q?.basin?'估算水面':q?.kind===8?'估算站位':q?.ref?'学校参照':q?.shared?'共用图钉':q?'图钉位置':'地图中心'
   const link=document.getElementById('reviewEarth')
   const view=q?.viewpoint
   link.href=earthLookAt(lon,lat,view?.elevation??g.height(u.x,u.z)+32,view?.range||clamp(h/k*1.08,350,35000),view?.fov??35,view?.bearing??0,view?.tilt??0)
   link.title='在 Google Earth 查看 WGS84 坐标 '+pair
   if(!q){
    ct.save();ct.beginPath()
    for(let j=0;j<4;j++){
     const l=j*PI*.5;ct.moveTo(cx+cos(l)*5,cy+sin(l)*5);ct.lineTo(cx+cos(l)*16,cy+sin(l)*16)
    }
    ct.strokeStyle='#112027';ct.lineWidth=4;ct.stroke()
    ct.strokeStyle='#fff';ct.lineWidth=1.4;ct.stroke();ct.restore()
   }
  }
  this.labelHits=[]
  const hits=this.labelHits
  const frame=this.map.getBoundingClientRect(),tools=document.getElementById('mapTools').getBoundingClientRect()
  const stamp=(q,priority=0)=>{
   const [a,b]=pos(pinOf(q))
   if(a<0||a>w||b<-4||b>h+4)return
   const town=q.kind===1,poi=q.kind===4,road=q.kind===5,area=q.kind===7
   const font=priority?15:q.kind===8?12.5:town||poi?13.5:road?10:11.5
   ct.font=(priority?800:poi||town?670:500)+' '+font+'px '+fonts;ct.textAlign='left';ct.textBaseline='middle'
   const right=b<tools.bottom-frame.top+font&&b>tools.top-frame.top-font?min(w-6,tools.left-frame.left-7):w-6
   const text=q.mapLabel||q.name,tw=min(max(48,right-8),ct.measureText(text).width)
   const gap=priority?13:7
   const preferWest=['mall','yiji','football','peace'].includes(q.id)
   const west=(a+gap+tw>right||preferWest&&a>gap+tw+3)
   const desired=west?a-gap-tw:a+gap
   const bx=clamp(desired<6&&a+gap+tw>right?a-tw*.5:desired,6,max(6,right-tw))
   const tagY=abs(bx-desired)>1?b+(b>34?-22:24):b
   const hit={left:min(bx,a-4),top:min(b-4,tagY-font*.78),right:max(a+5,bx+tw+2),bottom:max(b+4,tagY+font*.78),item:q}
   const collide=hits.some(h=>!(k>.06&&(q.id==='mall'&&h.item.id==='leather'||q.id==='leather'&&h.item.id==='mall'))&&hit.left<h.right+6&&hit.right>h.left-6&&hit.bottom>h.top-4&&hit.top<h.bottom+4)
   if(collide&&!priority){
    if(!road&&(poi||town))pin(ct,a,b,poi?'#f4c461':'#a5bdb5',3.4)
    return
   }
   hits.push(hit)
   const active=priority===2
   ct.strokeStyle='#112027';ct.lineWidth=3.6;ct.strokeText(text,bx,tagY+.4,tw)
   ct.fillStyle=active?mapYellow:priority?'#ffbedd':q.kind===8?'#a9fada':poi?'#ffe5a8':town?'#f3f6ea':area?'#a3dbc9':road?'#b1c7cf':'#d2dbd5'
   ct.fillText(text,bx,tagY+.4,tw)
   if(!road||priority)pin(ct,a,b,active?mapYellow:priority?'#ffc1d3':q.kind===8?'#80ffce':poi&&game.profile.visited[q.id]?'#62dfb9':poi?'#edc276':area?'#84cfb3':'#e1e8d8',priority?6.2:town||poi?4.6:2.75,!!priority)
  }
  if(goal?.anchor&&k>.077){
   const [u,v]=pos(goal),[fx,fz]=pos(goal.anchor)
   const gap=Math.hypot(u-fx,v-fz)
   if(gap>14){
    ct.beginPath();ct.moveTo(u,v);ct.lineTo(fx,fz);ct.setLineDash([2,4]);ct.lineWidth=1.24;ct.strokeStyle='#f1d982';ct.stroke();ct.setLineDash([])
    ct.beginPath();ct.arc(u,v,5.1,0,TAU);ct.fillStyle='#11232a';ct.fill();ct.lineWidth=2;ct.strokeStyle='#ffe591';ct.stroke()
   }
  }
  if(goal)stamp(goal,2)
  if(game.profile.home&&goal!==game.profile.home)stamp(game.profile.home,1)
  const show=q=>!q.directory&&(!goal||q.id!==goal.id&&!(goal.shared&&q.shared))
  if(busRoute){
   for(const q of stopList(code))if(show(q)){
    const [a,b]=pos(q)
    if(a<-8||b<-8||a>w+8||b>h+8)continue
    const shared=transfer(q)
    if(shared&&k>.05)pin(ct,a,b,'#e6f5ee',5.03)
    pin(ct,a,b,code===2?'#ffbd84':'#79e8bb',3.18)
    stamp(q)
   }
  }
  for(const q of game.places)if(show(q)&&(q.kind===1||q.kind===3))stamp(q)
  if(k>=.031)for(const q of POIS)if(show(q))stamp(q)
  const marked=drawNumbers(ct,g,game.places,hits,batches,k,w,h,pos,p,goal)
  if(k>.041)for(const q of game.places)if(!q.kind&&show(q))stamp(q)
  if(k>.118&&k<.236)for(const q of game.places)if(q.kind===5&&show(q)&&!q.layerKey&&!marked.has(q.name))stamp(q)
  if(k>=.236){
   // Label the visible part of a street here, where its overall midpoint
   // can be several kilometres off-screen. Upright Chinese on vertical roads.
   const seen=new Set()
   const taken=(x1,y1,x2,y2)=>hits.some(h=>x1<h.right+6&&x2>h.left-6&&y1<h.bottom+4&&y2>h.top-4)
   const point=pinOf(goal)||p
   ct.font='600 11px '+fonts;ct.textBaseline='middle';ct.textAlign='center'
   for(let grade=4;grade>0;grade--)for(const road of batches[grade]){
    const name=road.name
    if(road.review==='frontage'&&k<.96||road.numbers?.includes(name)&&marked.has(name))continue
    if(!name||name.length>10||seen.has(name)||goal?.name===name||['市府广场','皮革城广场'].includes(name))continue
    const width=ct.measureText(name).width*.5+5,list=[]
    for(const s of road.segs){
     if(s.len*k<width*.46)continue
     const vertical=abs(s.dx)<abs(s.dz)
     for(const frac of [.46,.7,.3,.86,.13]){
      const u={x:s.a.x+s.dx*s.len*frac,z:s.a.z+s.dz*s.len*frac}
      const [a,b]=pos(u)
      if(a<19||b<32||a>w-18||b>h-41)continue
      const sw=vertical?9:width,sh=vertical?width+3:9
      if(taken(a-sw,b-sh,a+sw,b+sh)||a-sw<5||a+sw>w-5||b-sh<13||b+sh>h-33)continue
      list.push({a,b,sw,sh,vertical,angle:s.h,score:dist(point,u)*k+abs(frac-.5)*20})
     }
    }
    list.sort((a,b)=>a.score-b.score)
    if(!list.length)continue
    const {a,b,vertical,sw,sh,angle}=list[0]
    seen.add(name)
    const roadX=x+(a-cx)/k,roadZ=z+(b-cy)/k
    const q=game.places.find(o=>o.kind===5&&o.name===name)
    if(q)hits.push({left:a-sw,right:a+sw,top:b-sh,bottom:b+sh,item:{...q,x:roadX,z:roadZ,h:angle,note:roadNote(road)}})
    ct.strokeStyle='#0f2028e0';ct.lineWidth=3.5;ct.fillStyle='#eaf1ee'
    const letters=vertical?Array.from(name):[name]
    for(let j=0;j<letters.length;j++){
     const t=b+(j-(letters.length-1)/2)*12.11
     ct.strokeText(letters[j],a,t);ct.fillText(letters[j],a,t)
    }
   }
   ct.textAlign='left'
  }
  if(k>.224)for(const q of g.districts)if(!q.searchOnly&&show(q))stamp(q)
  const [a,b]=pos(p)
  if(game.motion.parking){
   let [u,v]=pos(game.motion.parked)
   if(u>=0&&u<w&&v>0&&v<h){
    if(Math.hypot(u-a,v-b)<32){
     ct.beginPath();ct.moveTo(u,v)
     u=a+(a+45>w?-26:26);v=b+(b<40||b<h*.4?22:-22)
     ct.lineTo(u,v);ct.strokeStyle='#aad8ff';ct.lineWidth=1.55;ct.stroke()
    }
    parkingPin(ct,u,v,10)
    hits.unshift({left:u-11,right:u+11,top:v-11,bottom:v+11,item:game.motion.parking})
   }
  }
  if(a>0&&b>0&&a<w&&b<h){
   ct.beginPath();ct.arc(a,b,18,0,TAU);ct.fillStyle='rgba(255,202,76,.18)';ct.fill();arrow(ct,a,b,p.h,11)
  }
  if(this.survey.active)this.survey.draw({x,z,w,h,k,pin:pinOf(game.ui.selection?.ref||game.ui.selection),goal},ct)
  const scale=([5,10,25,50,100,200,500,1000,2000,5000,10000,20000].filter(n=>k*n<min(130,w*.26)).pop()||5)
  const cx0=w-28,cy0=h-24
  // Draw the scale on both canvases in split-screen mode.
  const paintScale=ct=>{
  ct.beginPath();ct.moveTo(cx0-scale*k,cy0-4);ct.lineTo(cx0-scale*k,cy0);ct.lineTo(cx0,cy0);ct.lineTo(cx0,cy0-4);ct.strokeStyle='#eee';ct.lineWidth=1.5;ct.stroke()
  ct.font='600 12px Display, sans-serif';ct.textAlign='right';ct.fillStyle='#fff';ct.fillText(scale>=1000?scale/1000+' km':scale+' m',cx0,cy0-9)
  }
  paintScale(ct)
  if(this.survey.active)paintScale(this.survey.raw.getContext('2d'))
  ct.restore()
 }
}
