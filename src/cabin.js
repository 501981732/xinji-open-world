import {Charm} from './pears.js'
import * as T from 'three'
import {TAU,PI,cos,sin,abs,round,min,max,floor,clamp,wrap,asDist} from './math.js'
import {Kit,tint,white,canvas,tex,lineShape} from './mesh.js'
import {clockText} from './album.js'
import {CHANNELS} from './audio.js'

const black=0x0d1217,trim=0x1c242c,satin=0x7b8792,silver=0x9a9ca0,light=0xeed48e
const glass=(map,lit=true)=>new T.MeshBasicMaterial({map,toneMapped:lit,side:T.DoubleSide})
function display(g,map,x,y,z,w,h,angle=0,lit=true){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),glass(map,lit))
 m.rotation.y=angle;m.position.set(x,y,z)
 g.add(m);return m
}
function dial(c,x,y,r,value,color){
 c.lineCap='round'
 for(let i=0;i<52;i++){
  const a=(.72+i/51*1.56)*PI,b=i%5===0?.81:.91
  c.lineWidth=i%5===0?7:4
  c.beginPath();c.moveTo(x+r*cos(a)*b,y+r*sin(a)*b);c.lineTo(x+r*cos(a),y+r*sin(a))
  c.strokeStyle=i/51<value?i>44?'#ff633c':color:'#33444e';c.stroke()
 }
 c.lineWidth=3;c.beginPath();c.arc(x,y,r+8,.72*PI,2.28*PI);c.strokeStyle='#a7bbbf55';c.stroke()
}
function board(c,p,game){
 const grad=c.createLinearGradient(0,0,0,256)
 grad.addColorStop(0,'#14242c');grad.addColorStop(.78,'#06121c');grad.addColorStop(1,'#132531')
 c.fillStyle=grad;c.fillRect(0,0,1024,256);c.textAlign='center';c.textBaseline='middle'
 const speed=round(abs(p.speed)*3.6)
 dial(c,193,137,112,speed/265,'#fcb245');dial(c,830,137,112,p.rpm,'#7fd2f0')
 c.fillStyle='#fef8eb';c.font='italic 800 108px Speed, Arial';c.fillText(speed,193,127)
 c.font='bold 24px Display, sans-serif';c.fillStyle='#bcccd2';c.fillText('KM/H',193,195)
 c.fillText('RPM',830,195)
 c.fillStyle='#ffd551';c.font='italic 800 80px Speed, Arial';c.fillText(p.gear<0?'R':speed?'D'+p.gear:'N',830,126)
 c.font='bold 30px Display, sans-serif';c.fillStyle='#e5f3f6'
 c.fillText(game?clockText(game.env.hour):'16:30',512,42)
 c.font='bold 26px "PingFang SC", system-ui';c.fillStyle='#bccecf'
 const route=game?.navigation
 c.fillText(route?.dest?route.hint:game?.motion?.car?.touring?'辛　集　/　S 960':'辛　集　/　GT 960',512,112,342)
 c.fillStyle='#ffd974';c.font='bold 30px Display, "PingFang SC", sans-serif'
  const ride=game?.active?.type==='ride'?game.active:null
 c.fillText(ride?asDist(route.turnAt)+'   平稳 '+round(ride.comfort)+'%':route?.dest?asDist(route.turnAt):p.boosting?'SPORT +':game?.motion?.car?.touring?'TOURING':'SPORT',512,158,340)
 c.fillStyle='#344549';c.fillRect(385,211,254,8)
 c.fillStyle=p.boosting?'#5ae3ff':'#fed665';c.fillRect(385,211,254*p.boost,8)
}
function consoleMap(c,p,game){
 const nav=game?.navigation,geo=game?.geo
 c.fillStyle='#0c1d28';c.fillRect(0,0,512,288)
 if(geo){
  c.save();c.translate(257,136);c.rotate(-p.h);c.scale(.6,.6);c.translate(-p.x,-p.z)
  const paths=[new Path2D(),new Path2D()]
  geo.streetGrid.query(p.x,p.z,430,s=>{
   const path=paths[+(s.r.grade>1)]
   path.moveTo(s.a.x,s.a.z);path.lineTo(s.b.x,s.b.z)
  })
  c.strokeStyle='#34464d';c.lineWidth=4.8;c.stroke(paths[0]);c.strokeStyle='#74848a';c.lineWidth=8.4;c.stroke(paths[1])
  if(nav?.route){
   c.beginPath();c.moveTo(p.x,p.z)
   for(let i=nav.cursor+1;i<min(nav.route.pts.length,nav.cursor+56);i++){const q=nav.route.pts[i];c.lineTo(q.x,q.z)}
   c.strokeStyle='#fec449';c.lineWidth=11;c.stroke()
  }
  c.restore()
 }
 c.fillStyle='#ffda67';c.beginPath();c.moveTo(257,110);c.lineTo(272,149);c.lineTo(257,142);c.lineTo(242,149);c.closePath();c.fill()
 c.fillStyle='#09131af7';c.fillRect(0,226,512,62)
 c.fillStyle='#f5f4e7';c.font='bold 24px "PingFang SC",system-ui';c.textBaseline='middle';c.textAlign='left'
 c.fillText(game?.audio?.radio?'♫  '+CHANNELS[game.audio.radio]:(game?.local?.name||'辛集'),22,258,310)
 c.fillStyle='#a3bdc7';c.font='700 21px Display,sans-serif';c.textAlign='right';c.fillText('XINJI  960',492,258)
}
function wheel(mats){
 const k=new Kit(mats),f=k.get('trim'),s=k.get('alloy'),n=k.get('dashlight')
 const ring=(t,r=0)=>[(.153+r)*cos(t),max(-.135,(.147+r)*sin(t)),-.035*sin(t)]
 for(let i=0;i<64;i++){
  const a=i*TAU/64,b=(i+1)*TAU/64
  const grippy=abs(cos(a))>.91
  f.tube(...ring(a),...ring(b),grippy?.023:.019,grippy?0x13191f:0x191e22,grippy?.023:.019,9)
  if(i%2===0)s.tube(...ring(a,-.017),...ring(a+.034,-.017),.0013,satin,.0013,4)
 }
 for(let i of [-1,1]){
  f.box(.094*i,-.009,0,.085,.039,.028,black)
  s.box(.097*i,-.027,.014,.076,.005,.004,satin)
  s.tube(.031*i,-.036,.008,.049*i,-.125,.017,.006,satin,.012,6)
  f.tube(.027*i,-.037,.011,.041*i,-.122,.019,.011,trim,.009)
  f.box(.086*i,-.006,.018,.052,.029,.009,0x282b32)
  for(let j=0;j<3;j++)n.box(i*(.07+.014*j),-.004,.023,.007,.003,.002,0x90abb7)
  f.box(.111*i,.04,-.037,.02,.075,.01,trim)
  s.tube(.11*i,.033,-.036,.11*i,.066,-.041,.006,satin,.007,6)
 }
 f.ellipsoid(0,-.008,.004,.071,.063,.034,0x191e23,18,9)
 s.tube(-.025,.014,.034,0,-.003,.04,.0025,0xdedcce,.0021,7)
 s.tube(.025,.014,.034,0,-.003,.04,.0025,0xdedcce,.0021,7)
 f.tube(...ring(PI*.5-.047),...ring(PI*.5+.047),.0196,0xffbd40,.0196,10)
 const obj=k.make(null,false,false)
 obj.position.set(-.117,-.244,-.456);return obj
}
export class Cabin{
 constructor(env,mats){
  this.env=env
  const mk={...mats,dashlight:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})}
  const k=new Kit(mk),f=k.get('trim'),s=k.get('alloy'),shell=k.get('shell'),n=k.get('dashlight')
  f.box(.186,-.371,-.975,2.38,.34,.416,trim)
  f.box(.186,-.460,-.649,2.38,.247,.428,trim)
  f.box(.186,-.313,-.691,2.38,.119,.110,0x1b2328)
  for(const side of [-1,1]){
   f.box(side===1?.953:-.891,-.323,-.62,.75,.225,.267,0x202830)
   s.tube(.11*side,-.246,-.592,.132*side,-.3,-.534,.005,satin,.006,7)
  }
  f.box(.174,-.216,-.92,2.34,.052,.328,0x20272c)
  f.box(.176,-.36,-.558,2.36,.112,.107,black)
  s.box(.176,-.315,-.5,2.41,.006,.006,satin)
  n.box(.176,-.311,-.5,2.4,.0016,.002,0x6ebfd0)
  f.box(-.151,-.222,-.65,.557,.147,.036,black)
  f.box(-.151,-.145,-.684,.57,.022,.154,0x202831)
  f.box(.361,-.211,-.738,.361,.222,.051,black,.238)
  f.box(.392,-.347,-.699,.434,.062,.061,trim,.22)
  for(let i=0;i<19;i++)f.box(.198+.0187*i,-.326,-.713+.0042*i,.006,.031,.013,black,-.239)
  for(let i of [-1,1]){
   s.box(.366+i*.18,-.333,-.693+i*.041,.008,.047,.021,silver)
   const x=i*.81
   // Broad curved A-pillars and slim interior stitching.
   f.tube(x,-.236,-.698,i*.534,.379,-.646,.066,trim,.047,8)
   f.tube(x-i*.046,-.241,-.691,i*.499,.383,-.642,.025,black,.016,6)
   f.tube(i*.56,.39,-.45,i*.811,.317,-.47,.044,black,.055,9)
   f.box(i*.59,-.239,-.496,.178,.075,.045,black)
   for(let h=0;h<=4;h++)s.box(i*.59,-.218-h*.011,-.471,.144,.002,.013,0x4c5458)
   shell.ellipsoid(i*.993,-.088,-.784,.149,.073,.115,white,16,7)
   f.ellipsoid(i*.99,-.082,-.748,.143,.066,.096,black)
   s.ellipsoid(i*.982,-.078,-.705,.126,.053,.065,0x5d7b8e)
   shell.tube(.163+i*.748,-.283,-1.11,.163+i*.65,-.275,-2.03,.082,white,.091,10)
  }
  shell.box(.164,-.294,-1.52,1.944,.111,1.211,white)
  f.box(0,.486,-.657,2.007,.098,.152,black)
  // Live rear camera monitor in the mirror.
  const mx=.231,my=.335,mz=-.722
  f.box(mx,my,mz,.357,.123,.025,0x0e1419)
  f.tube(mx,my+.05,mz-.02,mx,.52,mz,.017,trim,.028,7)
  n.box(mx+.132,my-.056,mz+.014,.012,.002,.002,0x6be2b0)
  const g=this.g=k.make(null,false,false)
  this.wheel=wheel(mk);g.add(this.wheel)
  this.instruments=tex(canvas(1024,256));this.console=tex(canvas(512,288))
  display(g,this.instruments,-.151,-.22,-.627,.526,.127,0,false)
  display(g,this.console,.361,-.211,-.704,.335,.188,-.238,false)
  this.monitor=new T.WebGLRenderTarget(464,144,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const mirror=display(g,this.monitor.texture,mx,my,mz+.016,.337,.105)
  mirror.scale.x=-1
  this.mirror=mirror
  this.charm=new Charm(g,mk,mx+.047,my-.057,mz+.018)
  this.cam=new T.PerspectiveCamera(29,464/144,.21,1100)
  g.traverse(o=>{if(o.isMesh){o.renderOrder=13;o.frustumCulled=false}})
  g.visible=false;this.last=-1;this.maps=-1;this.lastRear=-1
  env.monitor=()=>this.refresh()
 }
 update(p,game,inside){
  if(inside&&!this.g.visible){this.lastRear=-1;this.maps=this.last=-1}
  this.g.visible=inside
  if(!inside)return
  this.p=p
  this.wheel.rotation.z=-p.steer*2.8
  const time=this.env.time,cam=this.env.camera
  // Hang from the visible part of the mirror on portrait screens.
  this.charm.root.position.x=clamp(.338*cam.aspect,.106,.278)
  this.charm.update(game?.profile?.pears,p,time)
  if(time-this.last>.054){
   board(this.instruments.image.getContext('2d'),p,game)
   this.instruments.needsUpdate=true;this.last=time
  }
  if(time-this.maps>.191){
   consoleMap(this.console.image.getContext('2d'),p,game)
   this.console.needsUpdate=true;this.maps=time
  }
  // Interior is rigid in vehicle space even when the driver looks over their shoulder.
  const a=game?.motion.camera
  if(a){
   const delta=wrap(a.yaw-p.h)
   this.g.rotation.set((a.extraPitch||0),delta,0,'YXZ')
   if(abs(delta)>1.47)this.g.visible=false
  }
 }
 refresh(){
  const {g,env,p,cam}=this
  if(!g.visible||!p||env.time-this.lastRear<(env.quality==='low'?.084:.035))return
  this.lastRear=env.time
  const r=env.renderer
  cam.position.set(p.x-sin(p.h)*1.84,p.y+1.37,p.z+cos(p.h)*1.84)
  cam.rotation.set(-.086-p.pitch,-p.h+PI,0,'YXZ')
  const old=r.getRenderTarget(),auto=r.shadowMap.autoUpdate
  g.visible=false;r.shadowMap.autoUpdate=false
  r.setRenderTarget(this.monitor)
  r.render(env.scene,cam)
  r.setRenderTarget(old);r.shadowMap.autoUpdate=auto
  g.visible=true
 }
}
